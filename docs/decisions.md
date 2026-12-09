# Decisions

## Confirmed

- Home-screen web app via GitHub Pages. No Apple Developer account in this version.
- Timed Day A / Day B sessions stay under 30 minutes (excluding the neck orthotic).
- Neck rotation and levator use shortened hold counts so the full daily session fits that cap; longer library variants stay available outside the timed plan.
- Banded external rotation uses a 3-second pause, matching the other band drills on that sheet.
- Level asks after 10 finished daily sessions, and again after 7 if you stay. It does not change by itself.
- Form lines stay on the player: symmetry, heavy shoulders, long neck, and no upper-trap or neck takeover. Neck stretches tell the shoulders to stay down.
- Work-mode 30-minute breaks are parked for a later native app.
- The published site uses the project path `/thoracic-outlet-relief`. A local export stays at the site root. The repository name has to stay `thoracic-outlet-relief`.
- The daily reminder is stored in the web app and scheduled only in a future native build. The home-screen copy says lock-screen alerts wait for an Apple install.

## Rejected

- A push server for iPhone lock-screen alerts.
- Automatic level changes at 10 and 20 sessions.

## Open questions

- A paid Apple install, later, if lock-screen reminders are wanted.
