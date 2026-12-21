const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const OUT = process.argv[2] || 'screenshots';
const BASE = process.env.BASE || 'http://localhost:4173';
const resident = ['/home', '/home?guide=1', '/alerts', '/alerts/A1', '/city', '/city?focus=beds&h=llr', '/data', '/data/hospital-beds', '/help', '/ask'];
const official = ['/home', '/alerts', '/alerts/A1', '/data', '/data/cctv-junctions', '/access', '/insights', '/ask'];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report = [];
  const errors = [];
  const hours = Array.from({ length: 48 }, (_, i) => `2026-12-${20 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
  const FAKE_FEED = {
    'api.open-meteo.com': { current: { time: '2026-12-21T03:45', temperature_2m: 9.6, relative_humidity_2m: 88 }, daily: { precipitation_probability_max: [20], precipitation_sum: [0] } },
    'air-quality-api.open-meteo.com': { current: { time: '2026-12-21T03:00' }, hourly: { time: hours, pm2_5: hours.map(() => 75), pm10: hours.map(() => 150) } },
  };
  const run = async (role, lang, theme, routes, scale) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: scale, locale: lang === 'hi' ? 'hi-IN' : 'en-IN' });
    await ctx.addInitScript(([r, l, th]) => {
      if (r) localStorage.setItem('mykanpur_role', r); else localStorage.removeItem('mykanpur_role');
      localStorage.setItem('mykanpur_lang', l); localStorage.setItem('mykanpur_theme', th); localStorage.setItem('mykanpur_guide_v1', 'done');
    }, [role, lang, theme]);
    // Fixed Open-Meteo answers, so screens show the real weather + air layout without the network.
    await ctx.route(/open-meteo\.com/, (rt) => rt.fulfill({ json: FAKE_FEED[new URL(rt.request().url()).host], headers: { 'access-control-allow-origin': '*' } }));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${role} ${lang} ${page.url()}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(`${role} ${lang} console: ${m.text()}`); });
    for (const r of routes) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      const name = `${role || 'welcome'}_${lang}_${theme}_${r.replace(/[\/?=&]+/g, '-').replace(/^-|-$/g, '') || 'start'}.png`;
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: 390, height: Math.max(844, h) });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, name) });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addScriptTag({ content: axeSrc });
      const res = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes[0].target.join(' ') })));
      report.push({ role, lang, theme, route: r, violations: res });
    }
    await ctx.close();
  };
  await run(null, 'hi', 'light', ['/'], 2);
  await run(null, 'en', 'light', ['/'], 2);
  await run('resident', 'hi', 'light', resident, 2);
  await run('resident', 'en', 'light', resident, 2);
  await run('official', 'en', 'light', official, 2);
  await run('official', 'hi', 'light', ['/home', '/access'], 2);
  await run('resident', 'hi', 'dark', ['/home', '/city'], 2);
  await run('official', 'en', 'dark', ['/home', '/data'], 2);
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'axe.json'), JSON.stringify(report, null, 1));
  const v = report.flatMap(r => r.violations.map(x => `${r.role}/${r.lang}/${r.theme}${r.route}: ${x.id} (${x.impact}) x${x.n} e.g. ${x.ex}`));
  console.log('pages', report.length, 'violations', v.length);
  console.log([...new Set(v)].slice(0, 40).join('\n'));
  console.log('errors', errors.length, errors.slice(0, 10).join('\n'));
})();
