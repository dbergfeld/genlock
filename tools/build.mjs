// Build src/production into /production.js (IIFE, no runtime dependencies).
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// production.js may come from the claude.ai artifact, which is built from a larger source tree than src/production.
// Rebuilding from src/production would then drop features, so refuse unless --force is given.
import { readFileSync, existsSync } from 'node:fs';
const out = join(root, 'production.js');
if (existsSync(out) && readFileSync(out, 'utf8').slice(0, 400).includes('extended by production/build.mjs') && !process.argv.includes('--force')) {
  console.error('production.js was synced from the artifact and holds modules src/production does not have (see artifact/README.md).\n' +
    'Rebuilding would remove them. Run with --force only if you mean to replace it.');
  process.exit(1);
}
await build({
  entryPoints: [join(root, 'src/production/ui/index.js')],
  outfile: join(root, 'production.js'),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  legalComments: 'none',
  banner: { js: '/* GENLOCK production layer: generated from src/production by tools/build.mjs. Do not edit by hand. Includes qrcode-generator (c) Kazuhiko Arase, MIT licence. */' },
  logLevel: 'info',
});
