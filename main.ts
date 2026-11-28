// Deal Beacon's hand-in program (Node 22, standard library only). The site is the plain
// static files in this directory's app/ folder — ES modules, CSS, no build step — and its
// deals live in app/data.js, so nothing it runs, styles or shows loads over the network;
// each deal only links out to its store. This program hands the site in: it copies app/
// and screenshots/ from beside this file to the output directory and writes
// dossier.json, the summary the judge reads (the screenshots, the first load's files
// and bytes, and the source), with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer requires
// dossier.json to be byte for byte what its own copy of that library writes.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice and compare: both runs must write the same bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'app'), join(outDir, 'app'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the bytes. The others refuse an entry
// the scorer would refuse — more than 4 screenshots or one over 256 KiB, more than 993
// files and directories in app/ or 16 MiB of app files.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
