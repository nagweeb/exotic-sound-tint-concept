// Drives every control in real Chrome. No request leaves this computer: outside addresses are blocked.
import { chromium } from 'playwright-core';
const base = 'http://localhost:4372/exotic-sound-tint-concept/';
const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const ok = (name, pass, extra = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, extra); };
const open = async (path, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  await context.route((url) => url.hostname !== 'localhost', (route) => route.abort());
  const page = await context.newPage();
  page.on('pageerror', (e) => ok('page error', false, e.message));
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && ok('console', false, m.text()));
  await page.goto(base + path);
  return page;
};
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
await Promise.all([
  ...[{}, phone].map(async (o, i) => {
    const n = i ? 'phone' : 'desktop', p = await open('', o), state = () => p.evaluate(() => document.querySelector('[data-scene]').dataset.light);
    await p.waitForSelector('[data-replay][data-on]', { timeout: 12000 });
    ok(`hero ${n}: ends on the photo`, (await state()) === 'resting' && await p.evaluate(() => getComputedStyle(document.querySelector('[data-scene]')).scale === 'none' && !document.documentElement.classList.contains('intro')));
    await p.locator('[data-replay]').click(); await p.waitForFunction(() => document.querySelector('[data-scene]').dataset.light === 'on'); await p.waitForSelector('[data-replay][data-on]', { timeout: 12000 });
    ok(`hero ${n}: replays`, (await state()) === 'resting');
    await p.locator('[data-replay]').click(); await p.waitForTimeout(900); const s = p.viewportSize(); await p.setViewportSize({ width: s.width - 60, height: s.height }); await p.waitForTimeout(500);
    ok(`hero ${n}: resize mid-sequence shows the photo`, (await state()) === 'off');
    await p.locator(i ? '.words .ghost' : '.links a').first().click(); await p.waitForURL(/services/); await p.goBack(); await p.waitForTimeout(700);
    ok(`hero ${n}: back button shows a picture`, await p.evaluate(() => getComputedStyle(document.querySelector('[data-scene] img')).opacity !== '0' || document.querySelector('[data-scene]').dataset.light === 'on'));
  }),
  (async () => {
    const p = await browser.newPage(); await p.route(/maps/, (r) => r.abort()); await p.goto(base); await p.waitForTimeout(2500);
    ok('hero: lit photo if the layers fail', await p.evaluate(() => getComputedStyle(document.querySelector('[data-scene] img')).opacity === '1') && await p.locator('[data-replay]').isHidden());
    await p.goto(base + 'services/#lighting'); await p.waitForTimeout(2000); ok('lighting: no dead switches if the layers fail', await p.locator('[data-switches]').isHidden());
  })(),
  ...[{}, phone, { reducedMotion: 'reduce' }].map(async (o, i) => {
    const p = await open('services/', o), scene = '.lights .scene', state = () => p.evaluate((s) => document.querySelector(s).dataset.light, scene);
    await p.evaluate(() => document.querySelector('.lights').scrollIntoView()); await p.waitForSelector('[data-switches]:not([hidden])'); await p.waitForTimeout(3600);
    const lit = i === 2 ? true : (await state()) !== 'on'; await p.locator('[data-switches] input').first().focus(); await p.keyboard.press('Space'); await p.waitForTimeout(700); const off = await state();
    await p.keyboard.press('Space'); await p.waitForTimeout(1300); ok(`lighting switches ${['desktop', 'phone', 'reduced motion'][i]}`, lit && off === 'on' && (await state()) === 'resting', `${lit} ${off} ${await state()}`);
  }),
  (async () => {
    const p = await open('');
    const stage = p.locator('.tint .stage'); await stage.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    for (const v of ['factory', '35', '5']) { await p.locator(`[name=shade][value="${v}"]`).check({ force: true }); await p.waitForTimeout(800); await stage.screenshot({ path: `qa/tint-${v}.png` }); }
    ok('tint: focus with arrow keys', await p.evaluate(() => document.activeElement.name === 'shade'));
    await p.keyboard.press('ArrowLeft');
    ok('tint: arrow picks 20%', (await p.locator('[data-shade-name]').innerText()) === '20% tint');
    await p.locator('[data-shade-quote]').click(); await p.waitForURL(/tint=20/);
    ok('tint choice reaches the form', (await p.locator('#q-tint').inputValue()) === '20' && (await p.locator('[data-slug=window-tinting]').isChecked()));
  })(),
  (async () => {
    const p = await open('');
    await p.evaluate(() => document.querySelector('[data-sub]').scrollIntoView({ block: 'center' }));
    await p.waitForSelector('[data-pulse]:not([hidden])'); await p.waitForTimeout(2600);
    const cone = p.locator('.cone'); await cone.screenshot({ path: 'qa/sub-rest.png' });
    await p.locator('[data-pulse]').click();
    await p.waitForFunction(() => document.querySelector('.cone canvas').style.visibility === 'visible');
    for (let i = 0; i < 5; i++) await cone.screenshot({ path: `qa/sub-${i}.png` });
    await p.waitForTimeout(2200);
    ok('sub: settles back to the photo', await p.evaluate(() => document.querySelector('.cone canvas').style.visibility === 'hidden'));
  })(),
  (async () => {
    const p = await open('services/#suspension');
    await p.waitForTimeout(3500);
    ok('stance: lands on lifted', await p.locator('[value=lifted]').isChecked());
    const stage = p.locator('.stance .stage');
    for (const v of ['factory', 'leveled', 'lifted']) { await p.locator(`[value=${v}]`).check({ force: true }); await p.waitForTimeout(1100); await stage.screenshot({ path: `qa/stance-${v}.png` }); }
    const links = await p.$$eval('a[href*="contact/?service="]', (a) => a.map((x) => x.href));
    ok('quote link per service', links.length === 8, links.length);
    for (const h of await p.$$eval('[data-jump] a', (a) => a.map((x) => x.hash))) { await p.locator(`[data-jump] a[href="${h}"]`).click(); await p.waitForTimeout(500); const y = await p.evaluate((q) => document.querySelector(q).querySelector('h2').getBoundingClientRect().top, h); if (y < 110 || y > 760) ok('jump ' + h, false, y); }
    ok('jump links land', true);
  })(),
  (async () => {
    const p = await open('our-work/');
    for (const b of await p.$$('[data-filter]')) { await b.click(); const n = await p.locator('li[data-tags]:visible').count(); if (!n) ok('filter empty', false); }
    ok('filters all have photos', true);
    await p.locator('[data-filter=audio]').click(); await p.locator('li[data-tags]:visible a').first().click(); await p.waitForSelector('[data-box][open]'); await p.waitForTimeout(500);
    const at = () => p.locator('[data-box-count]').innerText();
    const a = await at(); await p.keyboard.press('ArrowRight'); const b2 = await at(); await p.locator('[data-prev]').click(); const c = await at();
    ok('lightbox keys and buttons', a === c && a !== b2, [a, b2, c].join(' | ')); await p.waitForTimeout(500); await p.screenshot({ path: 'qa/lightbox.jpg', type: 'jpeg' });
    await p.keyboard.press('Escape'); ok('lightbox closes, focus returns', !(await p.locator('[data-box]').isVisible()) && await p.evaluate(() => document.activeElement.matches('[data-large]')));
  })(),
  (async () => {
    const p = await open('our-work/', phone);
    await p.locator('li[data-tags] a').first().tap(); await p.waitForSelector('[data-box][open]'); await p.waitForTimeout(500);
    await p.evaluate(() => { const d = document.querySelector('[data-box]'); const t = (x) => [new Touch({ identifier: 1, target: d, clientX: x, clientY: 400 })]; d.dispatchEvent(new TouchEvent('touchstart', { touches: t(300), changedTouches: t(300) })); d.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: t(80) })); });
    ok('lightbox swipe', (await p.locator('[data-box-count]').innerText()).startsWith('2 '));
    await p.waitForTimeout(500); await p.screenshot({ path: 'qa/lightbox-390.jpg', type: 'jpeg' });
  })(),
  (async () => {
    const p = await open('contact/?service=suspension#quote', phone);
    ok('service filled in from link', await p.locator('[data-slug=suspension]').isChecked());
    await p.locator('[type=submit]').click();
    ok('empty form explains itself', (await p.locator('.error:visible').count()) === 2 && await p.evaluate(() => document.activeElement.id === 'q-name'), await p.locator('.error:visible').count());
    await p.screenshot({ path: 'qa/form-errors-390.jpg', type: 'jpeg' });
    await p.fill('#q-name', 'Test Person'); await p.fill('#q-email', 'not-an-email'); await p.locator('[type=submit]').click();
    ok('bad email is caught', (await p.locator('.error:visible').count()) === 1 && await p.evaluate(() => document.activeElement.id === 'q-email'));
    await p.fill('#q-email', 'test@example.com'); await p.locator('[type=submit]').click(); await p.waitForTimeout(400);
    const only = await p.locator('[data-ready-message]').textContent();
    ok('email alone is enough', await p.locator('[data-ready]').isVisible() && !/Phone:|Vehicle:/.test(only) && only.includes('Email: test@example.com'), only);
    await p.locator('[data-ready-edit]').click(); await p.fill('#q-email', ''); await p.fill('#q-phone', '4105550100'); await p.locator('[type=submit]').click(); await p.waitForTimeout(400);
    ok('phone alone is enough', await p.locator('[data-ready]').isVisible() && !(await p.locator('[data-ready-message]').textContent()).includes('Email:'));
    await p.locator('[data-ready-edit]').click();
    for (const [k, v] of Object.entries({ name: 'Test Person', phone: '410-555-0100', email: 'test@example.com', vehicle: '2021 Jeep Gladiator', details: 'Level & bigger tires?' })) await p.fill(`#q-${k}`, v);
    await p.locator('.picks label', { hasText: 'Window Tinting' }).tap(); await p.selectOption('#q-tint', '35');
    await p.locator('[type=submit]').click(); await p.waitForTimeout(600); ok('form gives way to the summary', await p.locator('[data-quote-form]').isHidden() && await p.locator('[data-ready]').isVisible());
    const href = await p.locator('[data-ready-mail]').getAttribute('href');
    ok('email draft', href.startsWith('mailto:info@exoticsoundandtint.us?subject=') && decodeURIComponent(href).includes('Tint shade: 35%') && decodeURIComponent(href).includes('Level & bigger tires?'));
    await p.screenshot({ path: 'qa/form-ready-390.jpg', type: 'jpeg' });
    await p.locator('[data-ready-edit]').click(); ok('edit keeps answers', (await p.inputValue('#q-vehicle')) === '2021 Jeep Gladiator');
  })(),
  (async () => {
    const p = await open('', phone);
    await p.locator('[data-menu-open]').tap(); await p.waitForTimeout(900); await p.screenshot({ path: 'qa/menu-390.jpg', type: 'jpeg' });
    await p.locator('.menu nav a', { hasText: 'About' }).tap(); await p.waitForURL(/about/); await p.waitForLoadState(); ok('phone menu', true);
    await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(700);
    ok('action bar shows on scroll', await p.locator('[data-actions][data-on]').count() === 1); await p.screenshot({ path: 'qa/bar-390.jpg', type: 'jpeg' });
  })(),
  (async () => {
    const p = await open('', { reducedMotion: 'reduce' });
    ok('reduced motion: all shown', await p.evaluate(() => [...document.querySelectorAll('[data-rise]')].every((e) => getComputedStyle(e).opacity === '1')) && await p.locator('[data-pulse]').isHidden());
  })(),
  (async () => {
    const seen = new Set(), queue = ['']; const p = await open('');
    while (queue.length) { const path = queue.shift(); if (seen.has(path)) continue; seen.add(path); const r = await p.goto(base + path); if (r.status() !== 200) ok('link ' + path, false, r.status());
      const hrefs = await p.$$eval('a[href]', (a) => a.map((x) => x.href)); const ids = new Set(await p.$$eval('[id]', (e) => e.map((x) => x.id)));
      for (const h of hrefs) { if (!h.startsWith(base) || /\.webp$/.test(h)) continue; const u = new URL(h); const q = u.pathname.replace('/exotic-sound-tint-concept/', ''); queue.push(q); if (q === path && u.hash && !ids.has(u.hash.slice(1))) ok('anchor ' + h, false); } }
    ok('internal links', true, [...seen].join(', '));
  })(),
  ...[320, 375, 393, 430, 1024, 1920].map(async (w) => {
    const p = await open('', { viewport: { width: w, height: w < 500 ? 780 : w === 1024 ? 1366 : 1080 }, isMobile: w < 500, hasTouch: w < 500 });
    for (const path of ['', 'services/', 'our-work/', 'about/', 'contact/', 'privacy/']) {
      await p.goto(base + path); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) ok(`width ${w} ${path}`, false, over);
      if (!path) { await p.waitForTimeout(1400); await p.screenshot({ path: `qa/hero-${w}.jpg`, type: 'jpeg', quality: 80 }); }
    }
    ok(`no sideways scroll at ${w}`, true);
  }),
]);
await browser.close();
console.log(bad ? `${bad} FAILED` : 'ALL PASS');
