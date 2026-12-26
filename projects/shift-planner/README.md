# Shift Planner

A small browser-based planner for recording work shifts, calculating paid hours, and checking scheduling conflicts. Useful for students balancing shifts, part-time workers, and personal schedule tracking.

## Getting started

No installation or package dependencies. Download the project folder, open a terminal in it, and start a local HTTP server:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in a modern browser. ES modules require an HTTP origin; opening the HTML directly with a file URL may not work. No network connectivity is required after the server starts.

1. Enter a date, start and end time, break in minutes, and an optional label.
2. Add the shift and review paid and gross hours.
3. Select any date to see its Monday-to-Sunday week. Remove shifts if needed.
4. Export all your shifts to CSV. Data is stored in your browser's local storage on this origin.

## Design and limitations

- An end time earlier than the start time means the next day. Same-time shifts are rejected as ambiguous.
- Weeks start on Mondays. Overnight shifts are assigned completely to their **starting date**, even across week boundaries.
- Overlapping shifts are flagged, including overnight overlaps. Warnings do not subtract conflicting time from totals.
- Times use wall-clock minutes; actual elapsed time across daylight-saving changes is not calculated.
- Breaks are unpaid whole minutes. No payroll, overtime, wage-law, or tax calculations.
- CSV values beginning with common spreadsheet formula markers are escaped.
- Local storage can be cleared by your browser, or be unavailable in private mode. Export before clearing data. The exported CSV is not imported back into this app.
- No accounts, analytics, paid services or runtime third-party dependencies.

## Architecture and testing

`core.mjs` is the pure calculation and validation module, `app.mjs` connects it to the form, `index.html` provides the interface, and `style.css` defines the responsive layout.

Run tests with Node.js 18+:

```sh
node --test test.mjs
```

11 tests passed for the core logic, covering normal and overnight shifts, malformed inputs, Monday week boundaries, cross-week overlaps and adjacent shifts. Browser UI interaction and persistence have not been end-to-end verified in the development environment (Chromium executable unavailable).

## License

MIT. Developed by [@infoarshad](https://github.com/infoarshad) with AI-assisted implementation and testing.
