# Basic.Space LA: poster system (flow-bs)

The Basic.Space Los Angeles 2027 posters, rendered as live type, photos and Figma outlines at Figma scale, with subtle motion layered on top. This started as a copy of the USA Volleyball brand system prototype. The static, no-build scaffold is kept and everything USAV-specific was removed.

Source: Figma `Basic Space LA 2027` (file `INl0ptee23AzJIY5WfAKeU`), **Page 3** (node `83:1746`), the eight "AM Poster (Primary)" frames in canvas order.

| # | Poster | Figma node | Contents |
|---|---|---|---|
| 01 | Wordmark | 83:1747 | Intro paragraph, wordmark, info grid |
| 02 | Building | 83:1755 | Header, info grid, brick facade (lower 855 px) |
| 03 | Building, mark | 83:1762 | As 02, plus the Melrose Hill script |
| 04 | Mark | 83:1770 | Two-line header, info grid, large Melrose Hill script |
| 05 | Signs | 83:1777 | Four Melrose Hill sign tiles, name, info grid (outlined) |
| 06 | Manifesto | 83:1930 | Manifesto at 104 px, small info grid (outlined) |
| 07 | Manifesto, building | 83:2078 | Manifesto (bleeding off the frame), tall brick crop, info row (outlined) |
| 08 | Manifesto, steel | 83:2225 | As 07 in steel on mist, plus the script |

## System, as measured
All values are Figma px on the 1080 × 1350 frame.

| Rule | Value |
|---|---|
| Colour | Navy `#002863` on white; the steel variant is `#6E92B5` on `#F0F0F0` |
| Type | JJannon Book throughout, line height 100%, tracking −4% at every size: 22 (info), 24 (intro), 34 (header), 104 (manifesto), 105.59 (wordmark) |
| Baselines | 0.838 em below each line's top. That is JJannon's own metrics (ascent 0.938, descent 0.262) centred in a 100% line, and it is what Figma does here |
| Info grid | Columns at x 545 / 798, rows at y 40 / 138 (posters 2–4); x 540 / 793, y 1146 / 1244 on poster 1 |
| Outlined info | Posters 5–8: Figma converted the info to outlines, so those posters use the exported SVGs at Figma's boxes. Poster 6 scales them to 62.7% |
| Photos | Brick facade: 1080 × 855 at y 495, or 409 × 835 at the bottom left. Signs: four 243 px tiles, 10 px apart, each a different crop of one photo |
| Mark | Melrose Hill script, 340 × 185.2 (posters 3 and 8) or 996 × 542.5 (poster 4), exported from Figma |

Checked against Figma's renders of each node (`?ref` shows the difference overlay; `site/ref/measure.js` measures it). Every block of live type lands within 0.5 px of Figma's ink, in x and y, with the same ink weight (±1%). Outlines and marks land within 0.5 px. Photo crops match to a mean difference of 1–2/255 (resampling).

Known deviation: **Signs name.** Figma states y 658 for the 34 px name on poster 5 but renders it 1 px higher, so it is set at 657.

## Motion
Everything cuts: posters switch instantly, and motion turns on or off instantly. There are no fades, entrances or transitions. Motion is ambient only, and with it off every poster is exactly the Figma layout.

- **Photos.** Each photo slot has a WebGL2 layer (`site/src/motion/photo-gl.js`) drawn over its `<img>`. Its texture is the slot's own crop at on-screen pixel size, so at rest it matches the image. Effects are defined in photo space, so every crop of a photo shares one light:

  | Photo | Effect |
  |---|---|
  | Brick facade | A soft cloud shadow drifts across the building, about 11% at its darkest. The sky is never shaded. The window panes (keyed on their cool grey) catch a passing reflection |
  | Melrose Hill signs | The hedge leaves breathe in a light breeze (about 2 frame px, masked to green). Dappled sun moves slowly across sign and leaves (±6%) |
  | Both | Film grain, a new frame 12 times a second |

- **Mark.** A soft light sheen, masked to the script's exact shape, crosses the Melrose Hill mark every 8.5 s.
- **Reduced motion.** A reduced-motion setting on the device opens the viewer with motion off.
- **Cost.** About 1.7 ms a frame on the GPU for the brick at 1.2 megapixels. The four sign tiles are smaller.

Debugging: `__flow.debug(n)` in the console shows a motion mask over every photo: 1 cloud, 2 glass, 3 leaves, 4 dapple, 0 off.

## Use
The page shows the poster, the motion toggle (top right) and the eight posters (bottom). Keyboard shortcuts still work but are not shown:
- `← →` or `1–8`: poster. `M`: motion.
- `#wordmark #building #building-mark #mark #signs #manifesto #manifesto-building #manifesto-steel`: deep links.
- `?still`: open with motion off.
- `?t=12.5`: freeze motion at 12.5 s, for stills.
- `?ref`: Figma difference overlay (R). Local only: `site/ref/` is excluded from deploys. In the console, `(await import('/ref/measure.js')).measureAll()` measures every poster against Figma.

## Files
- `site/`: the deployed static site (no build step).
  - `src/posters.js`: the whole system as data: frame, themes, photos and their motion, and the eight posters as layered items.
  - `src/poster.js`: builds a poster as DOM at 1080 × 1350.
  - `src/motion/photo-gl.js`: the WebGL2 photo layer.
  - `src/main.js`: viewer, fit-to-screen, mark sheen and the motion loop.
  - `assets/img/`: `brick.jpg`, `signs.jpg`. `assets/svg/`: the Melrose Hill script (three sizes and colours) and the outlined info blocks.
- `tools/serve.py`: local no-cache server: `python3 tools/serve.py 5181`.
- `tools/build-assets.sh`: rebuilds the woff2 subset from `~/Library/Fonts`, and copies the Figma exports into `site/assets`.

Deploy: `cd site && npx vercel@latest deploy --prod --yes --scope websessions` (project `flow-bs`).

## Licences
- **JJannon** is © Optimo (Optimo EULA). The site ships a woff2 subset of it.
- The brick and street-sign photos and the Melrose Hill script are taken from the Figma file as exported.

Confirm the web-embedding licence and photo rights before any public or client-facing use. The site sends `noindex`.
