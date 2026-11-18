# Architecture

## Today: a single-page app plus an optional relay

```
 Browser (index.html)                         relay/ (Node 18+)
 ┌──────────────────────────────┐   POST     ┌─────────────────────┐   ┌─────────────┐
 │ Views: Book · My trips ·     │  /notify   │ checks origin + key │──▶│ Notify.lk   │ SMS
 │ Console (crew/owner/company) │──────────▶ │ rate-limits per IP  │   └─────────────┘
 │ Admin                        │            │ keeps provider keys │──▶┌─────────────┐
 │ Data layer (localStorage)    │            └─────────────────────┘   │ Resend      │ Email
 │ Notification engine          │                                      └─────────────┘
 │ Service worker: offline +    │
 │ phone notifications          │
 └──────────────────────────────┘
```

* **Everything except SMS and email runs in the browser.** Routes, fares, users, the fleet, bookings and notifications live in `localStorage` under keys starting `yathra2_`. That's fine for a demo, and every role can be tried in one browser. Changes made in one tab show up in other open tabs straight away.
* **The data layer is the block marked `4b. ACCOUNTS, COMPANIES, FLEET, NOTIFICATIONS` in `index.html`.** It's the only part that has to change to move to a real server.

## Key ideas

| Concept | Where it is in the code | Notes |
|---|---|---|
| Fare engine | `fullFare`, `segFare` | Full-route fare for each class: a published NTC fare, the normal fare × class multiplier, or km × rate. Segment fare is proportional to distance, never below the minimum fare |
| Bus rotation | `schedule()` | Each departure goes to a real bus. A bus can only leave from the end stop where it last arrived, after a 20-minute turnaround, so crews see a realistic daily duty |
| Departures | `routeDepartures()` | A trip ID is `routeId|date|direction|index`, and bookings attach to it |
| Notifications | `notify()`, `send()`, `NSET` | Each event goes to each role over the channels Admin turned on (in-app, SMS, email) |
| Events | `EVENTS` | booking, cancel (including partial), opcancel (operator cancelled a departure), delay, board, assign |
| QR tickets | `qrPayload()`, `parseQR()` | `YATHRA|PNR|sig`. The signature catches edited codes. In production, sign it with a server key (HMAC) |

## Roles

| Role | Can do |
|---|---|
| Passenger | Search, book, cancel seats, see e-tickets and alerts |
| Conductor | Passenger list for their bus, scan or check tickets, check passengers in, report delays |
| Driver | Pickup and drop-off counts at each stop, report delays |
| Bus owner | Their buses and income, assign the driver and conductor, cancel a departure |
| Company manager | Fleet, staff, assignments, take buses out of service, cancel a departure |
| Admin | Everything: users, companies, fleet, routes, fares, fare revisions, notification settings, integrations |

## Moving to production

1. **Backend and database.** Use Postgres with Supabase or Firebase, or a Node API. Move the `4b` block to API calls and keep the rest of the UI as it is.
2. **Auth.** Use real password hashing (bcrypt or argon2) or phone OTP sign-in. Enforce roles on the server.
3. **Seat locking on the server.** Lock a seat in one transaction (for example `SELECT … FOR UPDATE` or a unique index on trip and seat) so two people can never book the same seat.
4. **Notifications on the server.** Send them when a booking is written, not from the browser. Reuse the relay code and add web push (VAPID or FCM) so phones get alerts when the app is closed.
5. **Payments.** Hand off to a CBSL-approved gateway (card, eZ Cash, mCash) and confirm through its webhook.
6. **QR signing.** Use HMAC-SHA256 with a server secret. Conductor phones verify offline with a public key, or online through the API.
