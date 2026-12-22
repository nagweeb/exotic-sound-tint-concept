// node scripts/shots.mjs <width> <height> [page ...]: full-page pictures after scrolling through, plus overflow and console checks.
import { chromium } from 'playwright-core';
const [w, h, ...only] = process.argv.slice(2);
const base = 'http://localhost:4372/exotic-sound-tint-concept/';
const pages = { home: '', services: 'services/', work: 'our-work/', about: 'about/', contact: 'contact/', privacy: 'privacy/', lost: '404.html' };
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: +w, height: +h }, hasTouch: +w < 800, isMobile: +w < 800, deviceScaleFactor: 1 });
await Promise.all(Object.entries(pages).filter(([name]) => !only.length || only.includes(name)).map(async ([name, path]) => {
  const page = await context.newPage();
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(name, w, m.type(), m.text()));
  page.on('pageerror', (e) => console.log(name, w, 'ERROR', e.message));
  page.on('response', (r) => r.status() >= 400 && console.log(name, w, r.status(), r.url()));
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(name === 'home' ? 6000 : 1500);
  await page.screenshot({ path: `qa/${name}-${w}-top.jpg`, type: 'jpeg', quality: 80 });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += h * 0.6) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(160); }
  await page.waitForTimeout(1500);
  const wide = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 2 && !e.closest('[data-jump],[class*=filters],picture,.scene,.stage,.cone')).slice(0, 3).map((e) => e.tagName + '.' + e.className)]);
  if (wide[0] > wide[1] || wide[2].length) console.log(name, w, 'overflow', JSON.stringify(wide));
  await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  // Full-page pictures show each section in its own colours.
  await page.evaluate(() => { document.documentElement.classList.remove('motion'); scrollTo(0, 0); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `qa/${name}-${w}.jpg`, type: 'jpeg', quality: 78, fullPage: true });
  await page.close();
}));
await browser.close();
console.log('done', w);
