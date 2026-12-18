// Single explicit application state, plus data derived from it.
export const state = { bookings: [], token: null, message: '' };

export function counts(bookings) {
  const c = { Pending: 0, Confirmed: 0, Completed: 0 };
  for (const b of bookings) c[b.status]++;
  return c;
}

export function summary(bookings) {
  const c = counts(bookings);
  return `${bookings.length} shown: ${c.Pending} pending, ${c.Confirmed} confirmed, ${c.Completed} completed`;
}
