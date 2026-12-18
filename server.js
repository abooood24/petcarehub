const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const SERVICES = ['Grooming', 'Vet Checkup', 'Boarding', 'Training'];
const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Other'];
// Business rule: a booking only moves forward through these states.
const NEXT = { Pending: 'Confirmed', Confirmed: 'Completed' };

function createApp({ dbFile = 'data.db', staffPassword = process.env.STAFF_PASSWORD } = {}) {
  const db = new DatabaseSync(dbFile);
  db.exec(`CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, name TEXT, email TEXT,
    pet TEXT, pet_type TEXT, service TEXT, date TEXT, notes TEXT,
    status TEXT DEFAULT 'Pending', note TEXT DEFAULT '', created TEXT)`);
  const sessions = new Set();
  const find = id => db.prepare('SELECT * FROM bookings WHERE id=?').get(id);
  const send = (res, code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
    res.end(body === undefined ? '' : JSON.stringify(body));
  };
  const fail = (status, message) => Object.assign(new Error(message), { status });
  async function readJson(req) {
    if (!(req.headers['content-type'] || '').startsWith('application/json')) throw fail(415, 'Send JSON');
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 10000) throw fail(413, 'Request too large');
    }
    let data;
    try { data = JSON.parse(raw); } catch { throw fail(400, 'Invalid JSON'); }
    if (!data || typeof data !== 'object') throw fail(400, 'Invalid body');
    return data;
  }
  function validate(d) {
    const t = {}, errors = [];
    for (const [key, min, max] of [['name', 2, 60], ['email', 5, 100], ['pet', 2, 60], ['notes', 0, 500]]) {
      t[key] = typeof d[key] === 'string' ? d[key].trim() : '';
      if (t[key].length < min || t[key].length > max) errors.push(`${key} must be ${min}-${max} characters`);
    }
    if (!/^\S+@\S+\.\S+$/.test(t.email)) errors.push('email is not valid');
    if (!SERVICES.includes(d.service)) errors.push('choose a valid service');
    if (!PET_TYPES.includes(d.petType)) errors.push('choose a valid pet type');
    // Business rule: bookings cannot be made for a day that has already passed.
    const today = new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || Number.isNaN(Date.parse(d.date))) errors.push('date is not valid');
    else if (d.date < today) errors.push('date cannot be in the past');
    if (errors.length) throw fail(400, errors.join('; '));
    return { ...t, service: d.service, petType: d.petType, date: d.date };
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const staff = sessions.has(req.headers.authorization);
      const [, api, resource, id] = url.pathname.split('/');
      if (api !== 'api') {
        const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' };
        const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
        const file = /^[a-z]+\.(html|js|css|svg)$/.test(name) && fs.existsSync(path.join(__dirname, 'public', name)) && [name, types[name.split('.')[1]]];
        if (!file || req.method !== 'GET') throw fail(404, 'Not found');
        res.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8', 'Content-Security-Policy': "default-src 'self'" });
        return res.end(fs.readFileSync(path.join(__dirname, 'public', file[0])));
      }
      // Bookings are private: reading them needs a staff login. Customers can only create.
      const view = ({ email, pet_type, ...b }) => ({ ...b, petType: pet_type, ...(staff && { email }) });

      if (resource === 'login' && req.method === 'POST') {
        const { password } = await readJson(req);
        if (!staffPassword || password !== staffPassword) throw fail(401, 'Wrong password');
        const token = randomUUID();
        sessions.add(token);
        return send(res, 200, { token });
      }
      if (resource === 'logout' && req.method === 'POST') {
        sessions.delete(req.headers.authorization);
        return send(res, 204);
      }
      if (resource !== 'bookings') throw fail(404, 'Not found');
      if (req.method === 'GET' && !staff) throw fail(401, 'Staff login required');
      if (!id && req.method === 'GET') {
        const q = (url.searchParams.get('q') || '').toLowerCase();
        const status = url.searchParams.get('status');
        const rows = db.prepare('SELECT * FROM bookings ORDER BY date ASC, id DESC').all()
          .filter(b => (!status || b.status === status) && `${b.pet} ${b.service} ${b.notes}`.toLowerCase().includes(q));
        return send(res, 200, rows.map(view));
      }
      if (!id && req.method === 'POST') {
        const b = validate(await readJson(req));
        const dup = db.prepare("SELECT id FROM bookings WHERE email=? AND pet=? AND service=? AND date=? AND status!='Completed'").get(b.email, b.pet, b.service, b.date);
        if (dup) throw fail(409, 'This pet already has that service booked on that date');
        const r = db.prepare('INSERT INTO bookings(name,email,pet,pet_type,service,date,notes,created) VALUES(?,?,?,?,?,?,?,?)')
          .run(b.name, b.email, b.pet, b.petType, b.service, b.date, b.notes, new Date().toISOString());
        return send(res, 201, view(find(r.lastInsertRowid)));
      }
      const booking = id && find(Number(id));
      if (!booking) throw fail(404, 'Booking not found');
      if (req.method === 'GET') return send(res, 200, view(booking));
      if (!['PATCH', 'DELETE'].includes(req.method)) throw fail(405, 'Method not allowed');
      if (!staff) throw fail(401, 'Staff login required');
      if (req.method === 'DELETE') {
        db.prepare('DELETE FROM bookings WHERE id=?').run(booking.id);
        return send(res, 204);
      }
      const d = await readJson(req);
      const note = typeof d.note === 'string' ? d.note.trim().slice(0, 500) : '';
      if (!d.status || NEXT[booking.status] !== d.status) throw fail(409, `Cannot move from ${booking.status} to ${d.status}`);
      if (d.status === 'Completed' && note.length < 5) throw fail(400, 'A service note (5+ characters) is required');
      db.prepare('UPDATE bookings SET status=?, note=? WHERE id=?').run(d.status, note, booking.id);
      return send(res, 200, view(find(booking.id)));
    } catch (e) {
      if (!e.status) console.error(e);
      send(res, e.status || 500, { error: e.status ? e.message : 'Server error' });
    }
  });
  server.on('close', () => db.close());
  return server;
}

module.exports = { createApp };
if (require.main === module) {
  if (!process.env.STAFF_PASSWORD) console.warn('STAFF_PASSWORD not set: staff login is disabled');
  const port = process.env.PORT || 3000;
  createApp().listen(port, '127.0.0.1', () => console.log('Open http://localhost:' + port));
}
