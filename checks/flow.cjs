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
  assert.equal(await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').count(), 1);
  await p.reload();
  assert.equal(await p.getByText('मंज़ूर: स्वच्छ वार्ड NGO').count(), 1);
  ok('official approves a request; it is in the audit log and survives a reload');

  await p.goto(BASE + '/data/cctv-junctions');
  assert.ok(p.url().endsWith('/data/cctv-junctions'));
  ok('official can open a confidential catalogue item');

  assert.deepEqual(errors, []);
  ok('no page errors');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
