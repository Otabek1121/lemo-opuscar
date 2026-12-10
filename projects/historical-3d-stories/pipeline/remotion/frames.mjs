// Render chosen frames of a composition as stills for a quick check: node frames.mjs <compId> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [comp, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('../..')});
const opts = {serveUrl, id: comp, chromiumOptions: {gl: 'swiftshader'}, browserExecutable: process.env.REMOTION_CHROME || null};
const composition = await selectComposition(opts);
for (const f of frames) { await renderStill({...opts, composition, frame: Number(f), output: `/tmp/stills/f${f}.png`, scale: 0.4}); console.log(f); }
