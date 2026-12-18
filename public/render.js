import { state, summary, counts } from './state.js';

// Using textContent keeps user input from running as code.
function el(tag, text, parent, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}
const NEXT = { Pending: 'Confirmed', Confirmed: 'Completed' };
const STEPS = ['Pending', 'Confirmed', 'Completed'];
const slug = text => text.toLowerCase().replace(' ', '-');
const dateParts = iso => {
  const d = new Date(iso + 'T00:00:00Z');
  const part = opts => d.toLocaleDateString('en-GB', { timeZone: 'UTC', ...opts });
  return { mon: part({ month: 'short' }), day: part({ day: 'numeric' }), dow: part({ weekday: 'short' }) };
};

function renderStats(bookings) {
  const box = document.querySelector('#stats');
  box.replaceChildren();
  const c = counts(bookings);
  for (const [label, value, cls] of [['Shown', bookings.length, ''], ['Pending', c.Pending, 's-pending'], ['Confirmed', c.Confirmed, 's-confirmed'], ['Completed', c.Completed, 's-completed']]) {
    const li = el('li', '', box, 'stat ' + cls);
    el('b', String(value), li);
    el('span', label, li);
  }
}

function renderBooking(b, list, actions) {
  const li = el('li', '', list, 'booking');

  const when = el('div', '', li, 'when');
  const d = dateParts(b.date);
  el('span', d.mon, when, 'mon');
  el('span', d.day, when, 'day');
  el('span', d.dow, when, 'dow');

  const body = el('div', '', li, 'body');
  const h = el('h3', b.pet, body);
  el('span', `#${b.id}`, h, 'ref');
  el('p', `${b.service} · ${b.petType} · ${b.date}`, body, 'sub');
  el('p', `Owner: ${b.name}${b.email ? ' · ' + b.email : ''}`, body, 'meta');
  if (b.notes) el('p', b.notes, body, 'notes');
  if (b.note) {
    const n = el('p', '', body, 'note');
    el('b', 'Service note: ', n);
    n.append(b.note);
  }

  const side = el('div', '', li, 'side');
  el('span', b.status, side, 'badge status-' + slug(b.status));
  const track = el('span', '', side, 'track');
  track.setAttribute('aria-hidden', 'true');
  STEPS.forEach((s, i) => el('i', '', track, i <= STEPS.indexOf(b.status) ? 'on' : ''));

  if (!state.token) return;
  const bar = el('div', '', li, 'actions');
  let noteBox;
  if (b.status === 'Confirmed') {
    const label = el('label', 'Service note (needed to complete) ', bar);
    noteBox = document.createElement('input');
    noteBox.maxLength = 500;
    noteBox.placeholder = 'What was done during the visit?';
    label.append(noteBox);
  }
  if (NEXT[b.status]) {
    el('button', 'Mark ' + NEXT[b.status], bar, 'btn btn-ink btn-sm').onclick = () => actions.advance(b, NEXT[b.status], noteBox ? noteBox.value : '');
  }
  const del = el('button', 'Delete', bar, 'btn btn-danger btn-sm');
  del.setAttribute('aria-label', `Delete booking #${b.id} for ${b.pet}`);
  del.onclick = () => { if (confirm('Delete this booking?')) actions.remove(b); };
}

// actions = { advance(booking, next, note), remove(booking) }
export function render(actions) {
  const staff = !!state.token;
  document.body.classList.toggle('staff', staff);
  document.querySelector('#message').textContent = state.message;
  const toast = document.querySelector('#toast');
  toast.classList.toggle('is-empty', !state.message);
  document.querySelector('#dismiss').hidden = !state.message;
  toast.classList.toggle('is-error', state.message.startsWith('Error'));
  document.querySelector('#summary').textContent = summary(state.bookings);
  document.querySelector('#login').hidden = staff;
  document.querySelector('#logout').hidden = !staff;
  document.querySelector('#staff-area').hidden = !staff;
  document.querySelector('#staff-status').textContent = staff
    ? 'Signed in as staff. You can update and delete bookings.'
    : 'Staff only: sign in to view and manage all bookings.';
  renderStats(state.bookings);
  const list = document.querySelector('#list');
  list.replaceChildren();
  if (!state.bookings.length) {
    const empty = el('li', '', list, 'empty');
    el('b', 'No bookings found', empty);
    empty.append('Try a different search or status filter.');
  }
  for (const b of state.bookings) renderBooking(b, list, actions);
}
