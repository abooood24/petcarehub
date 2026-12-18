Run: 2026-12-18T19:48:55.121Z, Node v22.23.5

## PASS: Date in the past rejected

    POST /api/bookings {"name":"Sara","email":"sara@example.com","pet":"Rex","petType":"Dog","service":"Grooming","date":"2020-01-01","notes":"Nervous around dryers"}
    Expected 400, got 400
    {"error":"date cannot be in the past"}

## PASS: Empty pet name rejected

    POST /api/bookings {"name":"Sara","email":"sara@example.com","pet":"","petType":"Dog","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers"}
    Expected 400, got 400
    {"error":"pet must be 2-60 characters"}

## PASS: Unknown service rejected

    POST /api/bookings {"name":"Sara","email":"sara@example.com","pet":"Bella","petType":"Dog","service":"Food","date":"2026-12-25","notes":"Nervous around dryers"}
    Expected 400, got 400
    {"error":"choose a valid service"}
