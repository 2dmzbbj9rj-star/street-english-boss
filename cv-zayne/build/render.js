const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 2400 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('requestfailed', r => errs.push('REQFAIL '+r.url().slice(0,80)));
  await p.goto('file://' + root + '/cv-zayne.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const h = await p.evaluate(() => document.getElementById('cv').getBoundingClientRect().height);
  console.log('hauteur', h, 'erreurs', errs);
  // contrôle débordements
  const over = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page *').forEach(el => {
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' && !el.classList.contains('ticker')) out.push(el.className||el.tagName);
    });
    const page = document.getElementById('cv').getBoundingClientRect();
    document.querySelectorAll('main *, header *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width>0 && (r.right > page.right+1 || r.left < page.left-1) && !el.closest('.ticker')) out.push('HORS:'+(el.className||el.tagName));
    });
    return out;
  });
  console.log('débordements', over);
  const el = await p.$('#cv');
  await el.screenshot({ path: path.join(root, 'cv-zayne.png') });
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: path.join(root, 'cv-zayne.pdf'), width: '1080px', height: Math.ceil(h) + 'px', printBackground: true, pageRanges: '1' });
  await b.close();
})();
