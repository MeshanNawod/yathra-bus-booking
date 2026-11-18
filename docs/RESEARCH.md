# Research notes: online bus booking in Sri Lanka (November 2026)

These notes shaped Yathra's features. The sources are listed at the end.

## What exists today

| Platform | Run by | What it does well | Gaps we saw |
|---|---|---|---|
| sltb.eseat.lk / 1315.lk | SLTB, with Hands Global | Seat booking for SLTB long-distance buses, a 24×7 trilingual hotline (1315), bus tracking and fleet management | SLTB buses only |
| BusSeat.lk | Techkitez (Pvt) Ltd, since 2015 | Many private operators, cards and eZ Cash/mCash, SMS tickets, first to offer "lady seats" | Refunds follow each operator's own policy and take up to 7 working days |
| NTC online seat reservation (pilot, May 2026) | National Transport Commission | Reservation fee capped at about Rs. 30 | Pilot started with private operators; many routes had no booking at launch |
| Agent portals (e.g. sbltbus.com) | Private agents | Phone and agent bookings | Cancellation up to 4 h before departure, no partial cancellation, refunds done by hand and taking up to 15 working days |

## Problems passengers reported

1. **High reservation fees.** Fees of Rs. 200–300 were reported. The Transport Minister said the fee should come down to about Rs. 30.
2. **Losing a reserved seat** and **buses cancelled without warning**.
3. **Slow refunds** (7–15 working days) and **no partial cancellation**, so one person in a group can't drop out alone.
4. **Bulk buying and resale.** Sri Lanka Railways had to cap seats per ID and check ID at boarding.
5. **Overcharging and no tickets issued.** The NTC asks passengers to report these on its 1955 hotline.
6. **Fares that keep changing.** There were three NTC revisions in 2026: 24 March (+12.19%, minimum Rs. 30), 6 July (minimum Rs. 34; Colombo–Kandy Rs. 521, Colombo–Galle Rs. 496, Colombo–Matara Rs. 681), and semi-luxury fixed at 1.5 × the normal fare.

## How Yathra responds

| Problem | Yathra feature |
|---|---|
| High fees | Default reservation fee is **Rs. 30**, with no service fee. Both can be changed in Admin → Fare rules |
| Lost seats | A seat is locked as soon as the booking is confirmed. While you check out it's held for 10 minutes, with a countdown |
| Sudden cancellations | Operators can **cancel a departure**. Every passenger is **refunded in full, fees included**, and gets an app, SMS and email alert straight away |
| Slow or rigid refunds | **Seat-by-seat cancellation**, with the refund shown before you confirm |
| Scalping | A **per-account seat limit for each departure** (default 6), plus a **signed QR ticket** the conductor scans and checks in |
| Overcharging | Every fare shows where it came from (NTC published, NTC-based, estimated, or set by the operator). The e-ticket shows the NTC 1955 hotline |
| Fare revisions | **One-click % revision** that can apply to routes under or over 100 km, matching how the NTC revises fares, with a change history |
| Crew not knowing about bookings | **Conductor and driver consoles**, live passenger list, pickup counts at each stop, and booking, cancellation and delay alerts |

## Sources
- NTC fare revision, 6 July 2026: https://hirunews.lk/goldfmnews/475949/bus-fare-revisions-effective-today
- NTC fare structure (semi-luxury 1.5×, expressway uses the luxury fare structure): https://adaderana.lk/news/cmr4mu97r0007356qgy6rbawn
- March 2026 revision: https://www.adaderana.lk/news.php?nid=120134
- Online reservation fee about Rs. 30, and the problems it addresses: https://www.adaderana.lk/news.php?nid=122076
- NTC booking pilot, routes missing at launch: https://lankasara.com/news/bus-booking-website-launched-but-no-buses-available/
- SLTB eSeat / 1315: https://apps.apple.com/lk/app/1315-lk/id6448901712
- BusSeat.lk help and refunds: https://busseat.lk/help · lady seats: https://seattleglobalist.com/?p=83157
- Agent cancellation and refund practice: https://www.sbltbus.com/faq
- NTC 1955 complaints hotline: https://www.adaderana.lk/news.php?nid=121420
- Railway ID checks against bulk buying: https://www.themorning.lk/articles/XuXN21n1okvDr7zD4kXR
- Notify.lk SMS API: https://developer.notify.lk/api-endpoints
