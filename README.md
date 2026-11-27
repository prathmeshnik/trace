# TRACE — Watch the Watcher

An educational, local-only browser surveillance instrument. Log in with a generated fake identity, then scroll, click and watch as the page collects the same signals a commercial site would — and hands the whole report back to you.

**Live:** [trace.madebynik.in](https://trace.madebynik.in/)

> No real credentials are ever requested. No signal database. No server-side storage. The lesson is the point.

---

## What it does

TRACE demonstrates how much a website can learn from a browser using only free, publicly available signals. Every reading is computed live and kept in your browser's memory for the duration of the session.

| # | Category | Signals captured |
|---|----------|------------------|
| 01 | Entry | Simulated identity (fake email + passphrase), session ID, start time |
| 02 | Environment | User agent, platform, languages, timezone, screen, viewport, pixel ratio, CPU cores, device memory, touch points, cookie/DNT/GPC flags |
| 03 | Fingerprinting | Canvas hash, WebGL vendor/renderer, audio stack, WebRTC local IP, font list, media-query and CSS-feature profile |
| 04 | Performance | TTFB, FCP, LCP, INP, CLS, DOM-ready, full load, resource breakdown |
| 05 | Motion | Scroll depth/speed/reversals/stops, cursor quadrant, mouse moves, seconds in view, per-section dwell ledger |
| 06 | Media | Local video play / pause / seek / completion / buffer stalls |
| 07 | Interests | Time in view per article, outbound link destinations |
| 08 | Input | Field names and time-in-field, text selections, copy/paste events (typed values are discarded) |
| 09 | Embeds & tabs | Static third-party surfaces, tab focus/visibility, opener, referrer, `window.name`, same-origin tab heartbeats via `localStorage` |
| 10 | Location | Free IP geo/ASN lookups, weather and sunrise/sunset at the inferred coordinates, optional permission-gated GPS |
| 11 | Profile | A live "targeting profile" inferred from everything above — device tier, interest, engagement, trackability |

A full disclosure section lists every third-party endpoint actually called and every capability deliberately *not* implemented, followed by twelve practical countermeasures.

## Privacy model

- All demo signals are generated and held **on your own device**. Closing the tab destroys the session.
- The only outbound requests are to the free, no-key public sources disclosed in the page (IP geo, weather, daylight, Google Fonts, jsPDF CDN) and a self-hosted **Umami** instance for anonymous traffic counts.
- Umami receives pageviews, Core Web Vitals and JS errors only — never an email, fingerprint, IP result, scroll path, click, selection, form value or location. No cookies, no cross-site identifier.
- There is no account and no database anywhere in the project.

This is an educational instrument, not a tracker you can deploy against real visitors. Do not adapt it to silently collect data from people who have not opted in.

## Run locally

It is a static site — no build step, no dependencies to install.

```bash
# Serve the directory (any static server works)
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly via `file://` also works, though `localStorage` and some APIs may be restricted in that context. Click **[ ENTER SITE WITH SIMULATED ID ]** to start the instrument.

## Project structure

```
.
├── index.html      # page structure, all sections, disclosure table
├── styles.css      # Swiss-industrial print design system
├── script.js       # signal collectors, live readouts, report generators
├── 404.html
└── assets/         # favicon, OG card, local video files + posters
```

## Reports

Two exports are available from the menu bar:

- **HTML report** — self-contained file with every captured signal grouped by category, charts (SVG pie, bar, heatmap, scroll-velocity) and the inferred profile.
- **PDF report** — multipage A4 document generated client-side with [jsPDF](https://github.com/parallax/jsPDF), with graphs and a raw signal log. Falls back to the HTML report if the CDN is blocked.

Both are written to your own device by the browser.

## Stack

Plain HTML, CSS and vanilla JavaScript. No framework, no build tooling, no paid APIs. Typefaces from Google Fonts, PDF generation from jsPDF, traffic counts from Umami.

---

*TRACE — an educational instrument. © 2026.*
