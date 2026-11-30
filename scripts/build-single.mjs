// Bundles the game into one self-contained HTML file (dist-single/index.html),
// handy for sharing or hosting anywhere without a build step.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const res = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', loader: { '.jpg': 'dataurl' } });
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('index.html', 'utf8').replace(
  /<script type="module" src="\/src\/main.js"><\/script>/,
  () => `<script>${js}</script>`,
);
mkdirSync('dist-single', { recursive: true });
writeFileSync('dist-single/index.html', html);
console.log(`dist-single/index.html ${(html.length / 1024).toFixed(0)} KB`);
