# Basic.Space Los Angeles: website (flow-bs)

A single static page: the Basic.Space Los Angeles 2027 holding page, on desktop and mobile.

Source: Figma `Basic Space LA 2027` (file `INl0ptee23AzJIY5WfAKeU`), page "working 02":

| Layout | Figma node | Mockup size | Built at |
|---|---|---|---|
| Desktop | `184:2142` "Desktop" | 1419 × 823 (a 1440 × 835 frame at 98.5%) | ≥ 768 px wide |
| Mobile | `186:2251` "Mobile" | 320 × 693 (a 390 × 844 frame at 82.1%) | < 768 px wide |

The mockups are drawn at reduced size, so `site/styles.css` uses their values unscaled to 1440 and 390 px, multiplied by `--u` (one design px), so each layout keeps its proportions at other widths. At 1440 × 835 and 390 × 844 the photo and title land within 0.5 px of Figma, and the text blocks within 2 px.

## System
| Rule | Value |
|---|---|
| Colour | Blue `#004DEE` background; text `#EBF9FA` on desktop, `#FFFCF9` on mobile; title yellow `#FFD500` |
| Info type | JJannon Book, tracking −4%. Desktop 23.33 px, line height 110% (contact 100%). Mobile 12.58 px, line height 116% |
| Photo | Palm over brick: two 2:1 crops stacked into a square, centred on the page. 304.4 px on desktop, 190 px on mobile. The palm's transparent sky sits on `#4C81A1`, as in Figma |
| Title | FT Basic Space Medium, tracking +2%, centred, black outside stroke. Desktop 34.3 px, 52 px above the bottom, 1 px stroke. Mobile 24.35 px, at 80.8% of the height, 0.42 px stroke |
| Desktop | Contact, dates and location in one row, spread edge to edge, 20 px in |
| Mobile | Two columns from x 109.6, y 29.2: dates over location (22.2 px apart) on the left, contact on the right, 35.1 px across |

Photos: `site/img/palm.jpg` and `site/img/brick.jpg`, 960 × 480 each, cut from the Figma image fills with their exact crop (Figma stretches each slightly to fill its half, and so do these).

## Links
`site/links.js` sends each link to the app that opens it on the device: Apple devices (iPhone, iPad, Mac) get Apple apps, everyone else Google's.

| Text | Apple devices | Others |
|---|---|---|
| Text 213-248-1532 | Messages (iMessage) with "Hey! RSVP for Basic.Space LA 2027" typed in (`sms:…&body=`) | the default messaging app with the same message (`sms:…?body=`) |
| amanda@basic.space | `mailto:`, subject "RSVP: Basic.Space Los Angeles" | same |
| February 25–28, 2027 / 11am–7pm | `basic-space-los-angeles.ics`, opens in Calendar | Google Calendar event, in a new tab |
| Melrose Hill / Exact address TBA | Apple Maps search for Melrose Hill, Los Angeles | Google Maps, in a new tab |

The calendar event is 11am–7pm Los Angeles time, every day from February 25 to 28, 2027 (one event repeated four times), titled "Basic.Space Los Angeles", at Melrose Hill, with the RSVP details. Change it in `links.js` (`EVENT`) and in the `.ics` file together. Without JavaScript, the date opens the `.ics` and the location opens Google Maps. When the exact address is announced, update the page text, `MAP_QUERY` and `EVENT.location` in `links.js`, and `LOCATION` in the `.ics`.

## Title: a subtitle cue
The yellow title with its black outline is set like a film subtitle, and `site/cue.js` makes it behave like one: it is not on the page when it loads, then appears on one frame. There is no fade, slide or typewriter, because subtitles cut.

- **Reel clock.** The page plays like a reel at 24 fps. The clock starts on the first frame the viewer can actually see: both fonts loaded, so the line never appears in a fallback face, and the tab visible, so a tab opened in the background holds the cue until it is looked at.
- **Cue-in.** `00:00:01:00`: 24 film frames after the clock starts (`CUE_IN` in `cue.js`).
- **Frame-accurate.** The cut is drawn on the display refresh that reaches the screen at the cue time, as a player does when 24 fps meets a 60, 120 or 144 Hz screen. Measured locally: drawn at 992 ms, on screen at about 1,000 ms.
- **Holds.** Once in, the title stays, as the page's main line.
- **Safe.** The title stays in the accessibility tree while held (opacity, not display), so screen readers read it on load. It shows at once with JavaScript off, when printing, and after a 4 s failsafe if `cue.js` fails to load.
- **Checking.** `?still` shows it at once, for screenshots. `performance.getEntriesByName('cue-clock')` and `'cue-in'` give the timings.

## Files
- `site/`: the deployed static site (no build step): `index.html`, `styles.css`, `cue.js`, `links.js`, `basic-space-los-angeles.ics`, `fonts/`, `img/`.
- `tools/serve.py`: local no-cache server: `python3 tools/serve.py 5181`.
- `tools/build-assets.sh`: rebuilds both woff2 subsets from `~/Library/Fonts`.
- `archive/poster-viewer/`: the previous site (the eight-poster viewer with motion) and its README. Not deployed.

Deploy: push to `main` on GitHub (`jonrrivera/flow-bs`, private). The Vercel project `flow-bs` (team `websessions`, root directory `site`) is connected to it: pushes to `main` go to production at https://flow-bs.vercel.app, and other branches get preview URLs. For a manual deploy, run `npx vercel@latest deploy --prod --yes --scope websessions` from the repo root (not from `site/`).

## Licences
- **JJannon** is © Optimo (Optimo EULA). **FT Basic Space** is the client's typeface. The site ships woff2 subsets of both.
- The palm and brick photos are taken from the Figma file as exported.

Confirm the web-embedding licences and photo rights before any public use. The site sends `noindex`.
