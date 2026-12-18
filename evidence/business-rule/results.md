Run: 2026-12-18T19:48:55.121Z, Node v22.23.5

## PASS: Duplicate booking rejected

    POST /api/bookings {"name":"Sara","email":"sara@example.com","pet":"Bella","petType":"Dog","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers"}
    Expected 409, got 409
    {"error":"This pet already has that service booked on that date"}

## PASS: Cannot skip Confirmed

    PATCH /api/bookings/1 {"status":"Completed","note":"skipped"}
    Expected 409, got 409
    {"error":"Cannot move from Pending to Completed"}

## PASS: Move to Confirmed

    PATCH /api/bookings/1 {"status":"Confirmed"}
    Expected 200, got 200
    {"id":1,"name":"Sara","pet":"Bella","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers","status":"Confirmed","note":"","created":"2026-12-18T19:48:55.072Z","petType":"Dog","email":"sara@example.com"}

## PASS: Resolve without note rejected

    PATCH /api/bookings/1 {"status":"Completed"}
    Expected 400, got 400
    {"error":"A service note (5+ characters) is required"}

## PASS: Stored data unchanged after rejected change

    GET /api/bookings/1 
    Expected 200, got 200
    {"id":1,"name":"Sara","pet":"Bella","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers","status":"Confirmed","note":"","created":"2026-12-18T19:48:55.072Z","petType":"Dog","email":"sara@example.com"}
