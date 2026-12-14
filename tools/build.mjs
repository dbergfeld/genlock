// Build src/production into /production.js (IIFE, no runtime dependencies).
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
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
