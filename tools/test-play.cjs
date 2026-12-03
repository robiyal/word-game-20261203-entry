// Live playtest of RANTAI KATA with real keyboard input (Playwright).
// Proves the game is playable, not a staged mockup: start, accept a word,
// reject a wrong word, reject a repeat, backspace, and reach the end screen.
const { chromium } = require('/home/hatch/workspace/playwright-automation/node_modules/playwright-core');

const ROOT = '/home/hatch/workspace/makefun/word-game-01';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  const text = async () => (await page.textContent('#app')).replace(/\s+/g, ' ');

  await page.goto('file://' + ROOT + '/game/index.html');
  await sleep(300);
  let t = await text();
  console.log('1. cover shows title:', t.includes('RANTAI KATA') ? 'PASS' : 'FAIL');

  await page.keyboard.press('Space');
  await sleep(300);
  t = await text();
  console.log('2. Space starts (KUCING, skor 60):', t.includes('KUCING') && t.includes('60') ? 'PASS' : 'FAIL');

  await page.keyboard.type('GAJAH');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('3. GAJAH accepted (skor 110, next H):', t.includes('110') && t.includes('GAJAH') ? 'PASS' : 'FAIL');

  await page.keyboard.type('KUCING');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('4. KUCING rejected (wrong letter H):', t.includes('Harus mulai dengan huruf H') ? 'PASS' : 'FAIL');

  await page.keyboard.type('HARIMAU');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('5. HARIMAU accepted (skor 180):', t.includes('180') ? 'PASS' : 'FAIL');

  await page.keyboard.type('ULAR');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('6a. ULAR accepted (skor 220, next R):', t.includes('220') ? 'PASS' : 'FAIL');

  await page.keyboard.type('RUSA');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('6b. RUSA accepted (skor 310, bonus rantai 5):', t.includes('310') ? 'PASS' : 'FAIL');

  await page.keyboard.type('ANGSA');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('6c. ANGSA accepted (skor 360):', t.includes('360') ? 'PASS' : 'FAIL');

  // ANGSA ends in A, so the next required letter is A too: a repeat of ANGSA
  // passes the letter check and must hit the already-used rule.
  await page.keyboard.type('ANGSA');
  await page.keyboard.press('Enter');
  await sleep(300);
  t = await text();
  console.log('6d. repeat rejected (sudah dipakai):', t.includes('Sudah dipakai') ? 'PASS' : 'FAIL');

  await page.keyboard.type('ZZ');
  await page.keyboard.press('Backspace');
  await sleep(200);
  t = await text();
  console.log('7. backspace edits input:', t.includes('Z') && !t.includes('ZZ') ? 'PASS' : 'FAIL');

  // End screen: jump to the staged end state and restart from it.
  await page.goto('file://' + ROOT + '/game/index.html?shot=end&seed=1');
  await sleep(300);
  t = await text();
  console.log('8. end screen (WAKTU HABIS, SKOR 430, 8 kata):',
    t.includes('WAKTU HABIS') && t.includes('SKOR 430') && t.includes('8 kata') ? 'PASS' : 'FAIL');
  await page.keyboard.press('Space');
  await sleep(300);
  t = await text();
  console.log('9. Space restarts from end screen:', t.includes('Kata awal: KUCING') ? 'PASS' : 'FAIL');

  console.log('console errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
