const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../server');

test('create, access control, business rules, delete', async t => {
  const server = createApp({ dbFile: ':memory:', staffPassword: 'test-pass' }).listen(0);
  t.after(() => server.close());
  await new Promise(r => server.once('listening', r));
  const call = (path, method, body, token) => fetch(`http://localhost:${server.address().port}/api/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) }
  });
  const date = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const good = { name: 'Sara', email: 'sara@example.com', pet: 'Bella', petType: 'Dog', service: 'Grooming', date, notes: '' };

  assert.equal((await call('bookings', 'POST', { ...good, pet: '' })).status, 400);
  assert.equal((await call('bookings', 'POST', { ...good, date: '2020-01-01' })).status, 400);
  assert.equal((await call('bookings', 'POST', good)).status, 201);
  assert.equal((await call('bookings', 'POST', good)).status, 409);
  assert.equal((await call('bookings', 'GET')).status, 401);
  assert.equal((await call('bookings/1', 'GET')).status, 401);
  assert.equal((await call('bookings/1', 'PATCH', { status: 'Confirmed' })).status, 401);
  const { token } = await (await call('login', 'POST', { password: 'test-pass' })).json();
  assert.equal((await (await call('bookings', 'GET', undefined, token)).json())[0].email, 'sara@example.com');
  assert.equal((await call('bookings/1', 'PATCH', { status: 'Completed', note: 'skipped' }, token)).status, 409);
  assert.equal((await call('bookings/1', 'PATCH', { status: 'Confirmed' }, token)).status, 200);
  assert.equal((await call('bookings/1', 'PATCH', { status: 'Completed' }, token)).status, 400);
  assert.equal((await call('bookings/1', 'DELETE', undefined, token)).status, 204);
  assert.equal((await call('logout', 'POST', undefined, token)).status, 204);
  assert.equal((await call('bookings', 'GET', undefined, token)).status, 401);
});
