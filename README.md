# World Horse Race

An interactive browser MVP for a TikTok LIVE horse-racing game. View a live
simulated race between 10 countries, send demo gifts to boost a team, follow
the standings, and see the winner tracked automatically.

## Run locally

Open `index.html` in a modern browser. No build step or dependencies are
required.

## Play

- Select **Start race** to start the 60-second race clock and automatic tracking.
- Send a demo gift to add points to a country's live score and give its horse a
  short speed boost. Gifts can also be sent before the race starts.
- Use **Pause race** to pause the clock and **Reset** to start a fresh event.
- The race ends automatically when the clock expires or a horse reaches the
  finish line.

This version is a front-end simulation: gift buttons stand in for incoming
TikTok gifts. It does not connect to TikTok, process real payments, or persist
scores between sessions. A production integration would need an authorized
TikTok LIVE event source and server-side validation.
