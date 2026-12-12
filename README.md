# RapidDispatch

A small app to book and dispatch ambulances in Hyderabad. The dispatcher creates a booking, sends the nearest free ambulance, and updates the trip step by step until the patient reaches the hospital.

**Stack**

- Backend: Node.js 20, Express 5, TypeScript (strict mode), PostgreSQL 16
- Frontend: React 19 with Vite, TypeScript (strict mode), TanStack Query for data fetching, Leaflet for the map
- Tests: Vitest and Supertest, running against a real Postgres database

All data is made up. No real patient details are used anywhere.

## Live demo

- Dispatcher page: https://rapid-dispatch-kappa.vercel.app
- API: https://rapid-dispatch-l9gt.onrender.com (try `/ambulances` or `/health`)

The API and database are on Render's free plan and the page is on Vercel. The free API goes to sleep when nobody uses it, so the first visit can take about 50 seconds. The page shows "Offline · retrying" until it wakes up, then works normally. SMS messages show up in the Render logs.

## How to run

You only need Docker.

```bash
docker compose up --build
```

Then open:

- Dispatcher page: http://localhost:3000
- API: http://localhost:4000
- Postgres: localhost:5433 (user `rapid`, password `rapid`)

When the API starts for the first time, it creates the tables and adds 12 ambulances in different parts of Hyderabad.

If port 3000 or 4000 is already busy on your machine, you can pick other ports:

```bash
API_PORT=4001 WEB_PORT=3001 docker compose up --build
```

### Running without Docker (for development)

```bash
docker compose up -d db        # start only the database

cd backend
npm install
npm run dev                    # API on http://localhost:4000

cd frontend
npm install
npm run dev                    # page on http://localhost:5173
```

### Running the tests

```bash
docker compose up -d db
cd backend
npm test
```

There are 48 tests:

- `status.test.ts`: which status changes are allowed and which are not
- `assignment.test.ts`: picking the nearest ambulance, and the ALS rule for critical bookings
- `api/bookings.test.ts`: creating, listing, filtering and paging bookings
- `api/assign.test.ts`: assigning ambulances, including many "assign" requests sent at the same time
- `api/status.test.ts`: the full trip, cancelling, and every move that should be rejected
- `queue.test.ts`: the event queue delivers messages and retries when something fails

The tests use their own database (`rapiddispatch_test`), so they don't touch your normal data.

## API

If something goes wrong, the API always replies in the same shape:

```json
{ "error": { "code": "INVALID_TRANSITION", "message": "Cannot move booking from assigned to completed. Allowed: en_route, cancelled." } }
```

For bad input (400), there is also a `details` list that says which field is wrong.

| Method | Path | What it does |
| ------ | ---- | ------------ |
| POST | `/bookings` | Creates a booking. Needs `patientName`, `phone` (Indian mobile number), `pickup` (`lat`, `lng`), `destinationHospital` and `priority` (`critical`, `urgent` or `normal`). |
| GET | `/bookings` | Lists bookings. You can filter and page through them, for example `?status=requested,assigned&priority=critical&page=1&limit=20`. Critical bookings come first, then urgent, then normal. Older bookings come first within each group. |
| GET | `/bookings/:id` | One booking, with the full list of status changes and their times. |
| POST | `/bookings/:id/assign` | Sends the nearest free ambulance. Returns 409 if the booking already has one or if no ambulance is free. |
| PATCH | `/bookings/:id/status` | Moves the booking to its next status. Send `{ "status": "en_route" }` (or `cancelled`). Returns 409 for any other move. |
| GET | `/ambulances` | Lists ambulances and whether they are free. You can filter with `?status=available&type=ALS`. |

Quick example:

```bash
curl -X POST localhost:4000/bookings -H 'content-type: application/json' \
  -d '{"patientName":"Ravi","phone":"9876543210","pickup":{"lat":17.4375,"lng":78.4482},"destinationHospital":"Banjara Hills Care Centre","priority":"critical"}'

curl -X POST localhost:4000/bookings/1/assign

curl -X PATCH localhost:4000/bookings/1/status -H 'content-type: application/json' -d '{"status":"en_route"}'
```

## How it works and why

### Status changes

A booking can only move in this order:

`requested` > `assigned` > `en_route` > `at_pickup` > `to_hospital` > `completed`

It can be cancelled at any point before `to_hospital`. Any other move gets a 409.

A few choices I made here:

- **The request says which status you want, not just "go next".** If two dispatchers press "Start trip" at the same time, the first one works and the second gets a 409. If the API only had a "next" button, the booking could jump two steps by mistake.
- **Moving to `assigned` only happens through `/assign`.** An assigned booking needs an ambulance, so the PATCH endpoint refuses it.
- **Every status change is saved in a history table** along with its time. That's where the timestamps for each step come from.
- **When a booking is completed or cancelled, its ambulance becomes free again** in the same database transaction, so the two can never get out of sync.

All the rules are in one small file, `backend/src/domain/status.ts`, so they're easy to read and test.

### Choosing an ambulance

I use straight-line distance. For a critical booking, the app picks the nearest free ALS ambulance. If no ALS is free, it picks the nearest ambulance of any type. Urgent and normal bookings just get the nearest free one.

### Making sure one ambulance never gets two bookings

This was the part I was most careful about, because two dispatchers can press "assign" at the same moment. There are three safety checks:

1. The booking row is locked while it's being assigned, so the same booking can't be assigned twice.
2. The free ambulances are locked too. If a second request comes in at the same time, it waits. Once the first one finishes, Postgres checks again and the second request sees that ambulance as busy, so it takes a different one or gets a 409.
3. The database has a unique index that allows only one active trip per ambulance. Even if some future code forgets the locks, the database will still say no.

The tests send many assign requests at the same time to check this.

### Events and the SMS

When a booking is assigned or completed, the API puts an event on a queue. A separate consumer picks it up and "sends" the SMS by printing it in the logs, with most of the phone number hidden:

```
[sms] to ******3210: Hi Ravi, ambulance TS09EA1006 (ALS) is on its way. Booking #1. - RED.Health
```

The event is sent only after the database change is saved. That way a failed request never sends a message.

**Why an in-memory queue and not SQS / LocalStack:** I wanted `docker compose up` to stay simple, with nothing extra to set up. The queue sits behind a small interface with just two methods, `publish` and `subscribe`. To move to SQS you would write an `SqsQueue` class and change one line in `backend/src/queue/index.ts`. The in-memory version still behaves like a real queue: messages are handled in the background, not inside the API request, and a failed message is retried 3 times.

The downside is that messages are lost if the server restarts, and the consumer has to run in the same process. That's fine for this task but not for real use (see the list below).

### The dispatcher page

- Everything is on one page: a form to create bookings, a map, the list of ambulances, and a board with one column for each active status.
- Cards are coloured by priority, and critical ones always sit at the top of their column.
- The page checks for new data every 3 seconds and right after every button press, so you never need to reload. The top bar shows when it last updated, and shows "Offline" if the API can't be reached.
- To set the pickup, you choose an area from the list or click on the map. The dispatcher never types coordinates by hand.
- Errors show up on the card or form field, and as a small popup too.
- Cancel asks you to confirm first. Clicking a card shows its status history and highlights it on the map.

## What I would add with more time

- Save each event in the database together with the booking change, and send it from there. Right now, if the server crashes just after saving, the event could be lost.
- Use real SQS and run the SMS consumer as its own service.
- Push updates to the page (WebSockets or server-sent events) instead of checking every 3 seconds.
- Live ambulance locations from GPS, and real road distance and arrival time instead of straight-line distance.
- Keep ALS ambulances free for critical calls when a BLS one is close enough for a normal booking. This needs a decision from the ops team first.
- Login for dispatchers and a record of who changed what.
- Reject pickups outside Hyderabad, and keep hospitals in a proper table instead of free text.
- A proper migration tool, and tests for the frontend.
- The board shows up to 100 open bookings. Beyond that it would need paging.

## How I used AI tools

I planned the work and made the main decisions myself. I chose React with Vite over Next.js, and Express for the API. I kept the queue simple, with an in-memory version behind an interface instead of LocalStack, so anyone can run the project with one command. I added a map to the dispatcher page so pickups are set with a click instead of typing coordinates. I also kept the code comments short and only where they help.

I tested each flow from the brief myself: bad input, the full trip from assign to completed, cancelling at each step, and many assign requests at the same time to make sure one ambulance never goes to two bookings.

I used Claude Code as a helper to write parts of the code faster, mainly the project setup and the styling.
