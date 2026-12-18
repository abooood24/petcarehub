# UI evidence results
Run: 2026-12-18, Node v22.23.5, Google Chrome (headless, driven by Playwright) against `npm start`
with `STAFF_PASSWORD=123`, after `npm run seed`. Wide = 1360 px, narrow = 390 px.

## J1: staff search and filter — PASS
- After sign in the list showed 6 bookings (6 pending).
- Search "Max" + status "Pending" → `1 shown: 1 pending, 0 confirmed, 0 completed`, only Max listed. Same result wide and narrow.
- Screenshots: `J1-wide.png`, `J1-narrow.png`.

## J2: owner books a service — PASS
- Valid booking (Vet checkup, Cat, "Nala", date 10 days ahead) → "Booking received. Your reference number is #5. Our staff will confirm it." (narrow: #6).
- Invalid booking (same pet, service and date again) → "Error: This pet already has that service booked on that date". Shown in a red message bar.
- Empty pet name → blocked by the browser before sending ("Please fill out this field.").
- Saved row visible to staff: searching "Nala" shows the new booking with status Pending.
- Screenshots: `J2-form-*.png`, `J2-valid-*.png`, `J2-invalid-*.png`, `J2-saved-in-list.png`.

## J3: staff move a booking forward — PASS
- Luna (#2): Pending → "Mark Confirmed" → "Booking updated", status Confirmed.
- "Mark Completed" with an empty service note → "Error: A service note (5+ characters) is required", status stays Confirmed.
- With note "Vaccination given, healthy weight. Next check in 12 months." → status Completed, note shown on the card.
- Screenshots: `J3-1-pending.png` … `J3-4-completed.png`, `J3-narrow.png`.

## Keyboard only — PASS
- Public page Tab order (15 stops): Skip link, logo, Services, How it works, Staff sign in, Service choice,
  Pet type choice, Pet name, Your name, Email, Preferred date, Notes, Request booking, Password, Sign in.
- Staff view Tab order: Skip link, logo, Search, Status, Apply filters, then Mark … / Delete for each booking,
  the booking form, Sign out, and the message's close (×) button when a message is showing.
- Service and pet type change with the arrow keys (standard radio groups). Enter in the Email field submitted the
  booking (reference #7); Enter in the password field signed in.
- Focus is shown with a terracotta outline on every control (`keyboard-focus.png`). Nothing was unreachable.

## Second browser — TO DO
Not run here (only Chrome was available). Open the app in Firefox or Edge, repeat J2 and J3, and note any differences.

## Contrast and labels — PASS
Lighthouse 13 (Chrome): Accessibility 100, Best Practices 100, SEO 100. Full report: `lighthouse-report.html`.
