// usage: node render.mjs <mode> ...
//  stills <out_dir> t1 t2 ...      -> PNG stills at given seconds
//  video <out.mp4> <f0> <f1>       -> frames [f0,f1) to mp4 (no audio)
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const [mode, out, ...rest] = process.argv.slice(2);
const port = process.env.PORT || 8765;
const scale = process.env.SCALE || '1';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 600, height: 1000 } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/index.html?scale=${scale}`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
if (mode === 'stills') {
  fs.mkdirSync(out, { recursive: true });
  for (const s of rest) {
    const f = Math.round(parseFloat(s) * 30);
    const t0 = Date.now();
    const url = await page.evaluate(i => window.renderFrame(i, 'png'), f);
    fs.writeFileSync(`${out}/t${s.padStart(5, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log('still', s, Date.now() - t0, 'ms');
  }
} else if (mode === 'video') {
  const f0 = parseInt(rest[0]), f1 = parseInt(rest[1]);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = f0; i < f1; i++) {
    const url = await page.evaluate(k => window.renderFrame(k, 'jpeg'), i);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - f0) % 30 === 0) console.log(`frame ${i} (${((Date.now() - t0) / (i - f0 + 1) / 1000).toFixed(2)} s/f)`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close();
