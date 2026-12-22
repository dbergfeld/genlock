# Snapshot of the claude.ai GENLOCK artifact

Synced 2026-12-21 from live artifact version `1797893097-296d` (the baseline before the Utility & Support work). Earlier: release 2.0.0 (bundle v385), 2026-12-15. These are the files published to the public claude.ai artifact
"GENLOCK". The artifact variant loads `production.js` then `app.js` directly, with no `gl-connect.js`;
the root of `main` is the GitHub Pages "Connected" site and loads the same `app.js` and `production.js`
through `gl-connect.js`.

How `app.js` is made: start from the v382 base (the live build of 2026-12-15, commit 0c1a1cb), then
`node tools/apply-hooks.mjs app.js gl-connect.js` and `node tools/apply-ui.mjs app.js`. `production.js`
is built from `src/production` with `node tools/build.mjs`.

Live baseline (`1797893097-296d`):

| File | sha256 |
| --- | --- |
| index.html | 3d94305c00b485fc1ec0954610420ffde084f076a778ba38b1d6050d0c8a544d |
| app.js | ddfbae226e8fd3c2301582f05da7b930be6a8583429fa16aba9f17e7071a6412 |
| production.js | 843d2ff8d56de8000c01c9b613c80a9edaba1d986120afa895ada95568b25c7d |

Utility & Support (shared infrastructure), published 2026-12-22 as live version `1797898166-f10a`; then `1797898650-7de6` removed the "View system" button from the Screens system cards (owner comment), with the screen-picker hint pointing at Continue build / Edit system; `1797899330-db27` added Live signal with a signal-source picker to Screens › Outputs & 3D (owner comment); `1797899751-59e1` accepts Internal processor sync and notes it in the Show Binder LED surfaces table (owner comment): the baseline above plus
`node tools/apply-utility.mjs` (injects `src/utility/*.js` into `production.js`; one anchored patch in `app.js`
exposes the inventory catalog). Development report: `docs/utility-support-report.md`.

| File | sha256 |
| --- | --- |
| index.html | 3d94305c00b485fc1ec0954610420ffde084f076a778ba38b1d6050d0c8a544d (unchanged) |
| app.js | ddfbae226e8fd3c2301582f05da7b930be6a8583429fa16aba9f17e7071a6412 |
| production.js | b2a1996c73a5a1a873baf1b74d8501c88ef96ec843bf0723102c98a4d892cdb7 |
