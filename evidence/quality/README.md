Regression check: run `npm test` and `npm run evidence` after every fix, and save the output here with the date.
Compatibility results from the UI checklist go in this folder too.


## Regression run 2026-12-18 (after UI redesign)

`npm test`:

```
TAP version 13
# Subtest: create, access control, business rules, delete
ok 1 - create, access control, business rules, delete
  ---
  duration_ms: 60.943266
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 159.176218
```

`npm run evidence`: All checks passed (23 PASS, 0 FAIL across http, validation, business-rule, security, persistence).
