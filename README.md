# Yathra: intercity bus reservations for Sri Lanka

Book SLTB and private intercity bus seats across Sri Lanka. There are separate consoles for conductors, drivers, bus owners, companies and admins, with QR e-tickets and booking alerts sent by app, phone notification, SMS and email.

**Live demo:** https://meshannawod.github.io/yathra-bus-booking/ (enable GitHub Pages; see below)

> Demo build: accounts, bookings and payments live in your browser. SMS and email go out for real once you connect the relay (see *Real SMS & email*). See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the production plan.

## Features

**Passengers**
- 17 real routes (1, 2, 4, 5, 15, 17, 32, 48, 49, 79, 87, 99, 122, 240, EX1-1, EX1-22 …) and 46 stops. Board and get off at any stop.
- Fares follow the **NTC revision of 6 July 2026**. Colombo–Kandy (Rs. 521), Colombo–Galle (Rs. 496) and Colombo–Matara (Rs. 681) are the published fares. Semi-luxury is 1.5 × normal, and expressway uses the luxury fare structure.
- Interactive network map, 14-day date strip, filters, live seat map with ladies' seats, a 10-minute seat hold, and automatic seat choice.
- **Rs. 30 reservation fee**, as the Transport Minister announced in May 2026.
- **QR e-ticket** that works offline once the app is installed (PWA).
- **Seat-by-seat cancellation**, and a **full refund when the operator cancels a bus**.
- Booking, delay, check-in and cancellation alerts in the app, as phone notifications, and by SMS and email.

**Crew and operators**
- **Conductor:** passenger list for each departure, **scan the QR ticket with the camera** (or from a photo), check passengers in, report a delay.
- **Driver:** pickup and drop-off counts at each stop, report a delay.
- **Bus owner / company:** fleet, staff, assign driver and conductor (the person assigned is told), take a bus out of service, **cancel a departure** (passengers are refunded in full and alerted automatically).
- **Admin:** users and roles, companies, fleet, routes and fares, one-click NTC-style fare revision, choice of who is told what and how, SMS and email delivery log, integrations.

Why these features: see [docs/RESEARCH.md](docs/RESEARCH.md).

## Demo accounts

| Role | Email | Password |
|---|---|---|
| System admin | admin@yathra.lk | admin123 |
| Company manager | company@yathra.lk | demo123 |
| Bus owner | owner@yathra.lk | demo123 |
| Conductor | conductor@yathra.lk | demo123 |
| Driver | driver@yathra.lk | demo123 |
| Passenger | passenger@yathra.lk | demo123 |

The company, owner, conductor and driver accounts all work on the **same bus** on Route 1. Book as the passenger, then switch roles to watch the booking reach each console. Opening two tabs works too: alerts appear in the other tab straight away.

## Run it

It's static, so there's no build step.

```bash
# any static server works
npx serve .        # or: python3 -m http.server 8080
```

### Deploy on GitHub Pages
Settings → Pages → *Deploy from a branch* → `main` / root. The app is then at `https://<user>.github.io/<repo>/`. On Pages, the camera QR scanner, phone notifications, offline tickets and "Install app" all work.

## Real SMS & email (relay)

The `relay/` folder is a small Node 18+ server with no dependencies. It keeps the provider keys secret.

```bash
cd relay
cp .env.example .env      # fill in Notify.lk and Resend keys, RELAY_KEY, ALLOWED_ORIGINS
node --env-file=.env server.js
```

Deploy it to any Node host (Render, Railway, Fly.io…). Then in the app go to **Admin → Integrations**, enter the relay URL and key, tick *Send real SMS* / *Send real email*, and press **Send a test SMS to me**.

- SMS: [Notify.lk](https://developer.notify.lk/api-endpoints) (`NotifyDEMO` sender for testing)
- Email: [Resend](https://resend.com)
- `GET /health` shows which channels are set up.

## Project layout

```
index.html            the whole app (UI, fare engine, scheduler, consoles, notifications)
sw.js                 service worker: offline e-tickets, notification taps
manifest.webmanifest  install as an app
icon.svg
relay/                SMS + email relay server
docs/                 research notes, architecture
```

## Data sources
Fares, fees and policies are from public NTC and news reports (sources in [docs/RESEARCH.md](docs/RESEARCH.md)). Fares marked *Estimated* (calculated from the fare rules) and some route numbers should be checked against the official NTC fare table before real use. All of them can be edited in Admin.

## License

This project is licensed under the GNU General Public License v2.0 or later (GPL-2.0-or-later). See [LICENSE](LICENSE).
