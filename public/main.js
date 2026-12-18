// Event -> state -> render. Network calls live in api.js, drawing in render.js.
import { state } from './state.js';
import { api } from './api.js';
import { render } from './render.js';

const actions = {
  advance: (t, status, note) => run(() => api('bookings/' + t.id, 'PATCH', { status, note }), 'Booking updated'),
  remove: t => run(() => api('bookings/' + t.id, 'DELETE'), 'Booking deleted')
};
async function load() {
  if (!state.token) { state.bookings = []; return; }
  state.bookings = await api('bookings?' + new URLSearchParams(new FormData(document.querySelector('#filters'))));
}
async function run(action, success) {
  try { const result = await action(); await load(); state.message = (typeof result === 'string' && result) || success; }
  catch (e) { state.message = 'Error: ' + e.message; }
  render(actions);
}
function onSubmit(id, action, success) {
  document.querySelector(id).addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    run(() => action(Object.fromEntries(new FormData(form)), form), success);
  });
}
document.querySelector('[name=date]').min = new Date().toISOString().slice(0, 10);
onSubmit('#create', async (data, form) => { const b = await api('bookings', 'POST', data); form.reset(); return `Booking received. Your reference number is #${b.id}. Our staff will confirm it.`; }, '');
onSubmit('#login', async (data, form) => { state.token = (await api('login', 'POST', data)).token; form.reset(); }, 'Signed in as staff');
document.querySelector('#logout').addEventListener('click', () => run(async () => { await api('logout', 'POST'); state.token = null; }, 'Signed out'));
onSubmit('#filters', () => {}, '');
document.querySelector('#dismiss').addEventListener('click', () => { state.message = ''; render(actions); });
run(() => {}, '');
