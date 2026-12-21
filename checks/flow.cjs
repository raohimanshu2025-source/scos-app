// End-to-end check of the main flows in a real browser. Needs `npm run build && npm run preview` running.
// Run: npm run check:flow
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:4173';
const nav = { waitUntil: 'commit' };

(async () => {
  const browser = await chromium.launch();
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const ok = (m) => console.log('ok -', m);

  await p.goto(BASE + '/');
  await p.getByRole('button', { name: /मैं कानपुर में/ }).click();
  await p.waitForURL('**/home', nav);
  ok('resident door opens Home (Hindi first)');

  // First-open guide: 3 steps, then never again
  const dlg = p.getByRole('dialog');
  await dlg.waitFor();
  assert.match(await dlg.innerText(), /कदम 1 \/ 3/);
  await p.getByRole('button', { name: 'आगे' }).click();
  await p.getByRole('button', { name: 'आगे' }).click();
  await p.getByRole('button', { name: 'शुरू करें' }).click();
  assert.equal(await p.getByRole('dialog').count(), 0);
  await p.reload();
  await p.getByText('शहर की जीवन-रेखाएँ').waitFor();
  assert.equal(await p.getByRole('dialog').count(), 0);
  ok('first-open guide shows 3 steps once, and not again after reload');

  await p.goto(BASE + '/help');
  await p.getByRole('button', { name: 'गाइड फिर से देखें' }).click();
  await p.getByRole('dialog').waitFor();
  await p.getByRole('button', { name: 'छोड़ें' }).first().click();
  ok('Help can show the guide again');

  await p.context().setOffline(true);
  await p.goto(BASE + '/help', { waitUntil: 'commit' }).catch(() => {});
  await p.evaluate(() => window.dispatchEvent(new Event('offline')));
  await p.getByText('इंटरनेट नहीं है').waitFor();
  await p.context().setOffline(false);
  await p.evaluate(() => window.dispatchEvent(new Event('online')));
  ok('offline notice shows when the internet goes away');

  await p.goto(BASE + '/ask');
  await p.getByPlaceholder('या लिखकर पूछें').fill('LLR में कितने बेड खाली हैं');
  await p.getByRole('button', { name: 'पूछें' }).click();
  await p.waitForURL('**/city?focus=beds&h=llr', nav);
  await p.getByText(/18 बेड खाली/).first().waitFor();
  assert.match(await p.getByText(/18 बेड खाली/).first().innerText(), /डेमो/);
  ok('typed question opens the beds screen and the answer says "demo"');

  await p.goto(BASE + '/access');
  await p.waitForURL('**/home', nav);
  ok('resident cannot open the officials-only Access screen');

  await p.getByRole('button', { name: 'उपयोगकर्ता बदलें' }).click();
  await p.waitForURL(BASE + '/', nav);
  await p.getByRole('button', { name: /मैं अधिकारी हूँ/ }).click();
  await p.waitForURL('**/home', nav);
  await p.goto(BASE + '/access');
  await p.getByRole('button', { name: 'मंज़ूर करें' }).first().click();
  // Wait for the screen to update before counting (count() alone does not wait: this raced before).
  await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').waitFor();
  assert.equal(await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').count(), 1);
  await p.reload();
  await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').waitFor();
  assert.equal(await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').count(), 1);
  ok('official approves a request; it is in the audit log and survives a reload');

  await p.goto(BASE + '/data/cctv-junctions');
  assert.ok(p.url().endsWith('/data/cctv-junctions'));
  ok('official can open a confidential catalogue item');


  // Real weather + air: Open-Meteo answers are faked here so the check does not depend on the network.
  const hours = Array.from({ length: 48 }, (_, i) => `2026-12-${20 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
  const fake = {
    'api.open-meteo.com': { current: { time: '2026-12-21T03:45', temperature_2m: 9.6, relative_humidity_2m: 88, precipitation: 0, weather_code: 45 }, daily: { precipitation_probability_max: [70], precipitation_sum: [2.4] } },
    'air-quality-api.open-meteo.com': { current: { time: '2026-12-21T03:00', pm2_5: 120, pm10: 180 }, hourly: { time: hours, pm2_5: hours.map(() => 75), pm10: hours.map(() => 150) } },
  };
  const seen = async (ctx) => { await ctx.addInitScript(() => localStorage.setItem('mykanpur_guide_v1', 'done')); return ctx; };
  const real = await (await seen(await browser.newContext({ viewport: { width: 390, height: 844 } }))).newPage();
  real.on('pageerror', (e) => errors.push(e.message));
  await real.route(/open-meteo\.com/, (r) => r.fulfill({ json: fake[new URL(r.request().url()).host], headers: { 'access-control-allow-origin': '*' } }));
  await real.goto(BASE + '/');
  await real.getByRole('button', { name: /मैं कानपुर में/ }).click();
  await real.goto(BASE + '/city?focus=air');
  await real.getByText('AQI ~151, मध्यम').first().waitFor();
  assert.ok(await real.getByText(/Open-Meteo का असली अनुमान, 03:45/).first().isVisible());
  assert.ok(await real.getByText('इलाके (डेमो)').isVisible());
  await real.getByText(/आज बारिश की संभावना \(70%\)/).first().waitFor();
  ok('City shows real Open-Meteo weather + air with source and time; area values stay demo');

  await real.goto(BASE + '/ask');
  await real.getByPlaceholder('या लिखकर पूछें').fill('हवा कैसी है');
  await real.getByRole('button', { name: 'पूछें' }).click();
  await real.waitForURL('**/city?focus=air', nav);
  const said = await real.getByText(/लगभग 151/).first().innerText();
  assert.match(said, /असली अनुमान/);
  assert.doesNotMatch(said, /डेमो अंक/);
  ok('asking about air answers with the real estimate and names the source');

  const off = await (await seen(await browser.newContext({ viewport: { width: 390, height: 844 } }))).newPage();
  off.on('pageerror', (e) => errors.push(e.message));
  await off.route(/open-meteo\.com/, (r) => r.abort());
  await off.goto(BASE + '/');
  await off.getByRole('button', { name: /मैं कानपुर में/ }).click();
  await off.goto(BASE + '/city?focus=air');
  await off.getByText('182, मध्यम').first().waitFor();
  assert.equal(await off.getByText('असली अनुमान').count(), 0);
  ok('when Open-Meteo cannot be reached, weather + air fall back to demo, marked demo');

  assert.deepEqual(errors, []);
  ok('no page errors');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
