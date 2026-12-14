# Snapshot of the claude.ai GENLOCK artifact

Copied 2026-12-14 from the public claude.ai artifact "GENLOCK" (artifact version 1797239942-830c, the build
earlier notes call v381). These files are byte-for-byte copies; each one was checked against the sha256
the artifact lists.

| File | sha256 (artifact) |
| --- | --- |
| index.html | 53ff03327b1d9be9a27c74256e343517076859a1b0e11c669333b141bf124835 |
| app.js | b7619641936740efb034da46af46bba565a7a71e684d6922b38697f3ecd82362 (NOT YET IN THE REPO, see below) |

**app.js (4,633,969 bytes) is missing.** The artifact tools will not hand over a single file larger than 4 MiB, so
it has to be added by hand. Download it from the artifact and commit it here as `artifact/app.js`, and check that
`sha256sum artifact/app.js` matches the value above.

This artifact is a different variant from the root site. Its index.html loads app.js directly, with no
gl-connect.js and no production.js. The root of `main` is the live GitHub Pages site and is not changed by this
folder.
