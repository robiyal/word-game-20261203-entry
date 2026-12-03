// Capture the 4 entry screenshots with Playwright (page.screenshot paints
// the full frame; Chromium's --screenshot CLI flag truncates paint below
// ~y632 on this page, so never use it here). Each shot is taken twice:
// the second run must be byte-identical to the first (determinism proof).
const { chromium } = require('/home/hatch/workspace/playwright-automation/node_modules/playwright-core');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = '/home/hatch/workspace/makefun/word-game-01';
const SHOTS = [
  ['start', '1-cover.jpg'],
  ['play', '2-play.jpg'],
  ['end', '3-end.jpg'],
  ['late', '4-late.jpg'],
];

(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  const outDir = path.join(ROOT, 'screenshots');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [shot, name] of SHOTS) {
    for (const suffix of ['', '-2nd']) {
      await page.goto('file://' + ROOT + '/game/index.html?shot=' + shot + '&seed=1');
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(outDir, name.replace('.jpg', suffix + '.jpg')),
        type: 'jpeg', quality: 85,
      });
    }
  }
  console.log('console errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
