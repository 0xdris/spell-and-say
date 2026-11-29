// Offline check: loads the app, waits for the service worker, goes offline, and reloads.
// The app shell should still render.
import puppeteer from 'puppeteer-core';

const APP_URL = process.env.APP_URL || 'http://localhost:4173/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
  headless: true,
});
const page = await browser.newPage();
await page.goto(APP_URL, { waitUntil: 'networkidle0' });
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForFunction(() => navigator.serviceWorker.controller !== null, { timeout: 10000 }).catch(() => {});
await page.setOfflineMode(true);
await page.reload({ waitUntil: 'domcontentloaded' });
const text = await page.evaluate(() => document.body.innerText);
console.log(text.includes('Add a pupil') ? 'offline: app shell rendered' : 'offline: FAILED, page text was: ' + text.slice(0, 80));
await browser.close();
