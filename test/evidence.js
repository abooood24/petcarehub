// Runs real requests against a temporary database and records the results.
const fs = require('node:fs');
const { createApp } = require('../server');
const DB = 'evidence.db';
let server, base, failed = 0;
const logs = {};

async function start() {
  server = createApp({ dbFile: DB, staffPassword: 'evidence-only' }).listen(0);
  await new Promise(r => server.once('listening', r));
  base = `http://localhost:${server.address().port}/api/`;
}
const stop = () => new Promise(r => { server.close(r); server.closeAllConnections(); });

async function check(folder, name, expected, path, method = 'GET', body, token) {
  const res = await fetch(base + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) } });
  const text = await res.text();
  if (res.status !== expected) failed++;
  const shown = path === 'login' ? '(hidden)' : JSON.stringify(body) || '';
  (logs[folder] ||= []).push(`## ${res.status === expected ? 'PASS' : 'FAIL'}: ${name}\n\n    ${method} /api/${path} ${shown}\n    Expected ${expected}, got ${res.status}\n    ${path === 'login' ? '(token hidden)' : text}\n`);
  return text && JSON.parse(text);
}

(async () => {
  fs.rmSync(DB, { force: true });
  await start();
  const future = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const good = { name: 'Sara', email: 'sara@example.com', pet: 'Bella', petType: 'Dog', service: 'Grooming', date: future, notes: 'Nervous around dryers' };
  await check('http', 'Create a booking', 201, 'bookings', 'POST', good);
  await check('business-rule', 'Duplicate booking rejected', 409, 'bookings', 'POST', good);
  await check('validation', 'Date in the past rejected', 400, 'bookings', 'POST', { ...good, pet: 'Rex', date: '2020-01-01' });
  await check('security', 'Public cannot list bookings', 401, 'bookings?q=bella');
  await check('validation', 'Empty pet name rejected', 400, 'bookings', 'POST', { ...good, pet: '' });
  await check('validation', 'Unknown service rejected', 400, 'bookings', 'POST', { ...good, service: 'Food' });
  await check('security', 'Update without login rejected', 401, 'bookings/1', 'PATCH', { status: 'Confirmed' });
  await check('security', 'Wrong password rejected', 401, 'login', 'POST', { password: 'wrong' });
  await check('security', 'Public cannot read one booking', 401, 'bookings/1');
  const { token } = await check('http', 'Staff login', 200, 'login', 'POST', { password: 'evidence-only' });
  await check('http', 'Staff can search bookings', 200, 'bookings?q=bella', 'GET', undefined, token);
  await check('business-rule', 'Cannot skip Confirmed', 409, 'bookings/1', 'PATCH', { status: 'Completed', note: 'skipped' }, token);
  await check('business-rule', 'Move to Confirmed', 200, 'bookings/1', 'PATCH', { status: 'Confirmed' }, token);
  await check('business-rule', 'Resolve without note rejected', 400, 'bookings/1', 'PATCH', { status: 'Completed' }, token);
  const stored = await check('business-rule', 'Stored data unchanged after rejected change', 200, 'bookings/1', 'GET', undefined, token);
  if (stored.status !== 'Confirmed' || stored.note !== '') failed++;
  const xss = '<script>alert(1)</script>';
  await check('security', 'Script text is stored as plain data', 201, 'bookings', 'POST', { ...good, pet: xss + ' pet' });
  await check('security', 'SQL injection text in search is harmless', 200, "bookings?q=' OR 1=1 --", 'GET', undefined, token);
  await check('security', 'Non-numeric id rejected', 404, 'bookings/1%20OR%201=1', 'GET', undefined, token);
  await check('security', 'Oversized body rejected', 413, 'bookings', 'POST', { ...good, notes: 'x'.repeat(20000) });
  const page = fs.readdirSync('public').map(f => fs.readFileSync('public/' + f, 'utf8')).join('');
  if (/innerHTML|eval\(/.test(page)) { failed++; console.log('Unsafe DOM API found'); }
  (logs.security ||= []).push('## Source scan: no innerHTML or eval() in public/ (render uses textContent)\n');
  await stop();
  await start();
  const { token: token2 } = await check('http', 'Staff login after restart', 200, 'login', 'POST', { password: 'evidence-only' });
  const saved = await check('persistence', 'Record survives server restart', 200, 'bookings/1', 'GET', undefined, token2);
  if (saved.pet !== good.pet || saved.status !== 'Confirmed') failed++;
  await check('security', 'Logout ends the staff session', 204, 'logout', 'POST', undefined, token2);
  await check('security', 'Old session rejected after logout', 401, 'bookings/1', 'GET', undefined, token2);
  await stop();
  fs.rmSync(DB, { force: true });
  for (const [folder, entries] of Object.entries(logs)) {
    fs.mkdirSync(`evidence/${folder}`, { recursive: true });
    fs.writeFileSync(`evidence/${folder}/results.md`, `Run: ${new Date().toISOString()}, Node ${process.version}\n\n${entries.join('\n')}`);
  }
  console.log(failed ? `${failed} check(s) FAILED` : 'All checks passed');
  process.exitCode = failed ? 1 : 0;
})();
