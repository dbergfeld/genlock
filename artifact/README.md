# Snapshot of the claude.ai GENLOCK artifact

Synced 2026-12-19 from the public claude.ai artifact "Genlock | FTG" (artifact version 1797663813-7742):
bundle v413, production layer 2.1.0-data.23. Every file here is a byte-for-byte copy, checked against the sha256
the artifact lists. The artifact variant loads `production.js` then `app.js` directly, with no `gl-connect.js`;
the root of `main` is the GitHub Pages "Connected" site and loads the same `app.js` and `production.js`
through `gl-connect.js`. The root `index.html` is this `index.html` with the title "Genlock | FTG · Connected"
and `gl-connect.js` in place of the two script tags.

| File | sha256 |
| --- | --- |
| index.html | 3d94305c00b485fc1ec0954610420ffde084f076a778ba38b1d6050d0c8a544d |
| app.js | 6237d9d402b44f6e4427d8c70d8efa3372b1062d1f10bb004bebed8930a509db |
| production.js | 5d0763448590ba7aa7765f19b18e1c48b9009f42ae2a810b8e50aa68719d460c |

The images (help/, vtp-*.jpg, icon.svg, glyph-mono.svg) were already identical.

## Source is behind the build

Since 2.0.0 the artifact has been changed from another Claude chat, which builds `production.js` from
`src/production` plus a second tree (`production/build.mjs`, `production/auto`) that is not in this repo, and patches
`app.js` with its own `/*glu:*/` hooks. So `src/production` here is still the 2.0.0 source: it lacks the modules
added since (changes, deploy, ledtemplates, lifecycle, links, screens, screentransport, shared, size, sysval,
transport, binderdocs, cablerecon, ui/menupins, ui/screenstatus, ui/sharededit, ui/stencilports and others) and older
modules have changed too. `npm run build` therefore refuses to overwrite this `production.js` unless given `--force`,
because a rebuild would remove those features. The browser checks in `test/e2e` were written for 2.0.0 and need
updating for v413 (for example Home is now application-level and new shows open on Production scope).
