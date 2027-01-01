# Contributing

Bug reports, logs from other cars, translations and code are welcome. Dutch and English are both fine.

- `www/` is the app: plain JavaScript without a framework. `android/` holds the native parts (Bluetooth, screen, OsmAnd).
- `npm test` runs the unit tests. The browser tests need Playwright and a Chromium: `CHROME=/path/to/chrome node tests/home-ui.cjs`, and the other `*-ui.cjs` and `dashboard.cjs`.
- `site/` is the website with the manual. `npm run site` builds it into `_site/`. Change the English and the Dutch text together.
- A new text needs all 29 languages; a test checks that.

## Rules that stay

- **Online in one place only.** `Release.java` talks to GitHub, only after the user pressed the button and confirmed, and sends nothing about the user or the car. The screens cannot go online at all. A test checks this.
- **Listen first.** `Guard.java` decides which adapter commands are possible, whatever the interface asks. Requests that read are fine to discuss. Requests that program, unlock, move or switch something in the car are not accepted.
- Clearing codes needs a parked car, a saved report and a confirmation. Never for brakes, steering or airbags.
- No firmware, manufacturer databases or manuals in this repository, and no code under a licence that does not fit MIT. Say where a formula comes from.
- Remove number plates and chassis numbers from logs.
