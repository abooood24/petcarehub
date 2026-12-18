# PetCareHub
Pet care service booking and management: owners book grooming, vet checkups, boarding or training;
staff sign in to review, confirm and complete bookings.

## Requirements
- Node.js 22.13 or newer (Node 24 LTS recommended). Check with `node --version`.
- No packages to install: the app uses only built-in Node modules (`node:http`, `node:sqlite`).
- A modern browser (Chrome, Edge or Firefox).

## Setup and run on Windows (PowerShell)
1. Open PowerShell in the folder that contains `server.js`
   (in File Explorer, open the folder, type `powershell` in the address bar and press Enter).
2. Set the staff password and port for this window:
   ```powershell
   $env:STAFF_PASSWORD = "123"
   $env:PORT = "3000"
   ```
3. Load the sample bookings (first time only; running it again adds the samples a second time):
   ```powershell
   npm.cmd run seed
   ```
4. Start the server:
   ```powershell
   npm.cmd start
   ```
5. Open http://localhost:3000 in your browser. Staff sign in at the bottom of the page with password `123`.

Stop the server with `Ctrl + C`. The two `$env:` settings only last for the current PowerShell window,
so set them again whenever you open a new window.

### "Port already in use" (EADDRINUSE)
Another program (often an earlier copy of this server) is using port 3000. Either:
- choose another port, then open that address instead:
  ```powershell
  $env:PORT = "3001"
  npm.cmd start
  ```
  and open http://localhost:3001, or
- find and stop the program holding port 3000:
  ```powershell
  netstat -ano | findstr :3000
  taskkill /PID <number in the last column> /F
  ```

### Windows Command Prompt (cmd) instead of PowerShell
```bat
set STAFF_PASSWORD=123
set PORT=3000
npm run seed
npm start
```

## Setup and run on macOS / Linux
```sh
STAFF_PASSWORD=123 PORT=3000 npm run seed
STAFF_PASSWORD=123 PORT=3000 npm start
```

## Tests and evidence
- Automated tests: `npm.cmd test` (macOS/Linux: `npm test`).
- HTTP, validation, business-rule, security and persistence evidence: `npm.cmd run evidence`.
  It runs real requests against a temporary database and writes `evidence/<area>/results.md`.
- UI evidence (screenshots and written checks for each user journey): `evidence/ui/`.
- Diagnosis: `evidence/diagnosis/` (one fixed defect with before/after, one insufficient-evidence case).
- Open defects and next actions: `evidence/quality/OPEN_DEFECTS.md`.
- Demo script: `DEMO_SCRIPT.md`.

The password `123` is for the demo only. Use a strong password for anything beyond local marking.

## Sample data and schema
`npm run seed` adds four sample bookings through the API. The `bookings` table is created automatically by
`server.js` on first start (id, name, email, pet, pet_type, service, date, notes, status, note, created).

## User journeys
1. J1 (staff): search bookings by pet, service or notes; filter by status.
2. J2 (owner): book a service; the server validates it, saves it in `data.db` and returns a reference number.
3. J3 (staff): sign in and move a booking Pending → Confirmed → Completed (service note required).

## Business rules
Bookings cannot be in the past; the same pet cannot book the same service on the same day twice;
status only moves forward; Completed needs a service note of 5 or more characters.
Only staff can read bookings; customers can only submit a booking and get a reference number.

## API
GET /api/bookings?q=&status=, GET /api/bookings/:id, POST /api/bookings, POST /api/login,
PATCH and DELETE /api/bookings/:id (staff only), POST /api/logout.

## Project layout
- `server.js`: routes, validation, business rules, static files.
- `seed.js`: loads sample bookings through the same validation as the app.
- `public/`: the web client. `index.html` (page), `style.css` (design), `state.js` (application state),
  `api.js` (network calls), `render.js` (drawing, using `textContent` only), `main.js` (events).
- `test/`: automated tests (`app.test.js`) and the evidence generator (`evidence.js`).
- `evidence/`: UI, HTTP, validation, business-rule, security, persistence, quality and diagnosis evidence.

## Limitations
Local use only. One shared staff password, sessions reset on restart, no login rate limit.
Dates use the server's UTC day.
