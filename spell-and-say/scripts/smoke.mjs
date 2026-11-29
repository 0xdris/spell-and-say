// Browser smoke test: adds a pupil, spells the first KG word correctly, and checks for page errors.
// Usage: start the preview server (npm run build && npm run preview -- --port 4173), then run:
//   node scripts/smoke.mjs
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

const kg = JSON.parse(readFileSync(new URL('../src/content/kg-p1.json', import.meta.url), 'utf8'));
const APP_URL = process.env.APP_URL || 'http://localhost:4173/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
  headless: true,
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.setViewport({ width: 390, height: 844 });
await page.goto(APP_URL, { waitUntil: 'networkidle0' });

// Single letters must match exactly, so "c" does not hit "Check".
async function clickText(text) {
  const test = text.length === 1 ? `normalize-space(.)="${text}"` : `contains(normalize-space(.), "${text}")`;
  const [el] = await page.$$(`xpath/.//*[self::button or self::a][${test}]`);
  if (!el) throw new Error(`No button with text: ${text}`);
  await el.click();
}

// 1. Add a pupil in class P1 with PIN 1234 and consent.
await clickText('Add a pupil');
await page.type('input[type=text], input:not([type])', 'Ada');
const inputs = await page.$$('input:not([type=checkbox])');
await inputs[1].type('7');
await page.select('select', 'P1');
await inputs[2].type('1234');
await page.evaluate(() => document.querySelector('input[type=checkbox]').click());
await clickText('Save');
await page.waitForFunction(() => document.body.innerText.includes('Ada'));
console.log('pupil added');

// 2. Practise. Ada has a PIN, so the PIN gate appears first.
await clickText('Practise');
await page.waitForFunction(() => document.body.innerText.includes('Type your PIN'));
await page.type('input[type=password]', '1234');
await clickText("Let's go");
await page.waitForFunction(() => document.body.innerText.includes('Listen carefully'));

// 3. Spell the first KG word using the on-screen keyboard.
const emoji = await page.$eval('.word-emoji', (el) => el.textContent);
const target = kg.words.find((w) => !w.sightWord && w.emoji === emoji);
console.log('word shown:', target?.word, emoji);
for (const ch of target.word) await clickText(ch);
await clickText('Check');
await page.waitForFunction(() => document.querySelector('.bubble')?.textContent.match(/Brilliant|did it|Super|clever|Star|Amazing|spot on/));
console.log('spelling accepted');

// 4. The next stage is the pronunciation step, with the record button.
await page.waitForFunction(() => document.body.innerText.includes('Record me'));
console.log('pronunciation step reached');
await page.screenshot({ path: '/tmp/practice.png' });
await browser.close();
console.log('page errors:', errors.length ? errors : 'none');
