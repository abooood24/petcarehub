# Open defects and next actions (M4)

| # | Issue | Impact | Next action |
|---|-------|--------|-------------|
| 1 | One shared staff password, no individual staff accounts | Cannot tell which staff member changed a booking | Add staff accounts with their own passwords and record who made each change |
| 2 | No rate limit on login | Password could be guessed by many fast attempts | Limit failed logins per IP (for example 5 per minute) |
| 3 | Sessions are kept in memory | Staff are signed out when the server restarts | Store sessions in the database with an expiry time |
| 4 | Dates use the server's UTC day | Near midnight in Cairo (UTC+2) "today" can differ by one day | Use the centre's local time zone for the past-date rule |
| 5 | Running `npm run seed` again on a later day adds the samples again | Duplicate sample data | Only seed when the bookings table is empty |
| 6 | Second-browser check (Firefox or Edge) not yet recorded | Compatibility not fully proven | Run J2 and J3 in Firefox or Edge and write the result in `evidence/ui/RESULTS.md` |
