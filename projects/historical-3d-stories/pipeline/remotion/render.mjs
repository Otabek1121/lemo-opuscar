// Usage: npm run render -- <story-id> <lang> [--animatic]
// Writes ../../out/<story-id>_<lang>.mp4 (1080x1920, 30 fps).
import {execSync} from 'node:child_process';
const [id, lang = 'uz'] = process.argv.slice(2);
if (!id) { console.error('usage: npm run render -- <story-id> <uz|ru|en>'); process.exit(1); }
const comp = `S${id.replace(/[^a-zA-Z0-9]/g, '')}-${lang}`;
const browser = process.env.REMOTION_CHROME ? `--browser-executable=${process.env.REMOTION_CHROME}` : '';
execSync(`npx remotion render src/index.ts ${comp} ../../out/${id}_${lang}.mp4 ${browser}`, {stdio: 'inherit'});
