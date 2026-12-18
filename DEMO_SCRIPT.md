# Demo script (about 5 minutes)

**Before the demo:** in PowerShell, in the project folder:
`$env:STAFF_PASSWORD = "123"; $env:PORT = "3000"; npm.cmd start` and open http://localhost:3000.
(Run `npm.cmd run seed` once beforehand so there are sample bookings.)

1. **Intro (30 s).** PetCareHub lets pet owners book grooming, vet checkups, boarding or training, and lets
   staff confirm and complete those bookings. Node.js server, SQLite database, plain HTML/CSS/JS client.

2. **J2: owner books a service (1 min).**
   - Pick Boarding, Cat, fill in pet name, your name, email, a future date. Click *Request booking*.
   - Point out the message with the reference number.
   - Submit the same booking again: show the duplicate error (server answers 409).
   - Open DevTools → Network to show the `POST /api/bookings` request and its JSON response.

3. **J1: staff search and filter (1 min).**
   - Scroll to *Staff access*, sign in with `123`.
   - Search for the pet you just booked; then filter by *Pending*. Show the counts at the top change.
   - In Network, show `GET /api/bookings?q=...&status=Pending` (200). Mention that without signing in it returns 401.

4. **J3: move a booking forward (1 min).**
   - Click *Mark Confirmed*. Then click *Mark Completed* with an empty note: show the error.
   - Type a service note and click *Mark Completed*: show the green note and the full progress bar.

5. **Persistence (30 s).** Stop the server (Ctrl + C), start it again, sign in, and show the booking is still Completed.

6. **Tests and evidence (1 min).** Run `npm.cmd test` and `npm.cmd run evidence` ("All checks passed").
   Open the `evidence/` folder: UI screenshots and results, HTTP/validation/security results, diagnosis files.

**Cross-layer journey to explain (J2):** click *Request booking* → `main.js` reads the form → `api.js` sends
`POST /api/bookings` → `server.js` `validate()` checks the fields and the duplicate rule → SQLite `INSERT` →
201 response with the new booking → `main.js` sets `state.message` → `render.js` shows the reference number.
