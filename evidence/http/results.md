Run: 2026-12-18T19:48:55.120Z, Node v22.23.5

## PASS: Create a booking

    POST /api/bookings {"name":"Sara","email":"sara@example.com","pet":"Bella","petType":"Dog","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers"}
    Expected 201, got 201
    {"id":1,"name":"Sara","pet":"Bella","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers","status":"Pending","note":"","created":"2026-12-18T19:48:55.072Z","petType":"Dog"}

## PASS: Staff login

    POST /api/login (hidden)
    Expected 200, got 200
    (token hidden)

## PASS: Staff can search bookings

    GET /api/bookings?q=bella 
    Expected 200, got 200
    [{"id":1,"name":"Sara","pet":"Bella","service":"Grooming","date":"2026-12-25","notes":"Nervous around dryers","status":"Pending","note":"","created":"2026-12-18T19:48:55.072Z","petType":"Dog","email":"sara@example.com"}]

## PASS: Staff login after restart

    POST /api/login (hidden)
    Expected 200, got 200
    (token hidden)
