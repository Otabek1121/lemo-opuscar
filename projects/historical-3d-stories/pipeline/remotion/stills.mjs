// Render one still per shot (middle frame) for a quick look: node stills.mjs <compId> <lang> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [comp = 'Film-temur-uz', lang = 'uz', scale = '0.4', only] = process.argv.slice(2);
const storyDir = fs.readdirSync(path.resolve('../../stories')).find((d) => d.includes(comp.split('-')[1])) || '01-temur-tomb';
const tl = JSON.parse(fs.readFileSync(path.resolve('../../stories/' + storyDir + '/timeline_' + lang + '.json')));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('../..')});
const opts = {serveUrl, id: comp, chromiumOptions: {gl: 'swiftshader'}, timeoutInMilliseconds: 240000, browserExecutable: process.env.REMOTION_CHROME || null};
const composition = await selectComposition(opts);
fs.mkdirSync('/tmp/stills', {recursive: true});
for (const s of tl.shots) {
  if (only && !only.split(',').includes(String(s.index))) continue;
  const frame = Math.round((s.start + s.duration * 0.6) * 30);
  await renderStill({...opts, composition, frame, output: `/tmp/stills/s${String(s.index).padStart(2, '0')}.png`, scale: Number(scale)});
  console.log('shot', s.index);
}
