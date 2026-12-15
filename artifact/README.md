# Snapshot of the claude.ai GENLOCK artifact

Release 2.0.0 (bundle v385), 2026-12-15. These are the files published to the public claude.ai artifact
"GENLOCK". The artifact variant loads `production.js` then `app.js` directly, with no `gl-connect.js`;
the root of `main` is the GitHub Pages "Connected" site and loads the same `app.js` and `production.js`
through `gl-connect.js`.

How `app.js` is made: start from the v382 base (the live build of 2026-12-15, commit 0c1a1cb), then
`node tools/apply-hooks.mjs app.js gl-connect.js` and `node tools/apply-ui.mjs app.js`. `production.js`
is built from `src/production` with `node tools/build.mjs`.

| File | sha256 |
| --- | --- |
| index.html | df52c77decc194848ae4a537c3500b8a37b4b162a5c21402499f19125e87ac4a |
| app.js | 6226cdd0d42d2dff6a70aaa82c6a82cd617f883852efe947030074f8a16fcea1 |
| production.js | f175a296a310af13b69487ef6653965faa03ff275d05917771abc7f872ecaddd |
