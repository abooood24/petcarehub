# UI evidence checklist
Screenshots alone are not enough, so write the result of each check in `RESULTS.md`.
Save screenshots in this folder, named J1-wide.png, J1-narrow.png and so on.
Wide = desktop browser window (about 1360 px). Narrow = DevTools device toolbar at 375–390 px.

- [x] J1 (staff search): sign in, search "Max" and filter by status "Pending". Wide and narrow.
- [x] J2 (owner booking): submit a valid booking and note the reference number; then submit an invalid one
      (for example a duplicate of the same pet, service and date) and note the error. Show the saved booking in the staff list.
- [x] J3 (staff workflow): sign in, move a booking from Pending to Confirmed, try Completed without a
      service note (rejected), then Completed with a note.
- [x] Keyboard only: Tab through every control and submit a form with Enter. Note anything unreachable.
- [ ] Second browser (for example Chrome and Firefox or Edge): note any difference.
- [x] Contrast and labels: run Lighthouse Accessibility in Chrome DevTools and save the score.
