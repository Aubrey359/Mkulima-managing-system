// Leave filled until the back-to-work date, time in only, logo on printouts,
// catalogue detail, and the bookings list as cards that fit a phone.
// Usage: node tests/leave-print.e2e.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const http = require('http');
const ROOT = path.resolve(__dirname, '..');
const TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/json'
};
// Served over http like the live site (a file:// page may not turn the logo into a data URL)
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const LIBS = {
  'xlsx.full.min.js': path.resolve(__dirname, '../node_modules/xlsx/dist/xlsx.full.min.js'),
  'chart.umd.min.js': path.resolve(__dirname, '../node_modules/chart.js/dist/chart.umd.js')
};
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const PAGE = 'http://127.0.0.1:' + server.address().port + '/index.html';
  const b = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/^https?:/, (r) => {
    const u = r.request().url();
    if (u.startsWith(PAGE.replace('index.html', ''))) return r.continue();
    for (const k in LIBS)
      if (u.endsWith(k))
        return r.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: fs.readFileSync(LIBS[k])
        });
    return r.abort();
  });
  await ctx.addInitScript(() => {
    localStorage.setItem('mk_tut_done_v3', '1');
    localStorage.setItem('mk_session_v3', JSON.stringify({ role: 'loise', u: 'loise' }));
    window.__prints = [];
    window.print = () => window.__prints.push(document.getElementById('printArea').innerHTML);
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.goto(PAGE);
  await p.waitForTimeout(700);

  // ---- leave: from 2026-12-10, back on 2026-12-15 → 10..14 filled as leave
  await p.evaluate(() => {
    DB.emp = [{ id: 'e1', name: 'Wanjiru', rank: 'SECURITY', status: 'Active' }];
    DB.att = [{ id: 'old', empId: 'e1', date: '2026-12-12', status: 'Present', in: '08:00', out: '—' }];
    saveDB();
    go('att');
    document.getElementById('a_date').value = '2026-12-10';
    rAttToday();
    markAtt('e1', 'Leave');
  });
  assert.strictEqual(await p.isVisible('#at_back'), true, 'leave asks for the back-to-work date');
  assert.strictEqual(await p.isVisible('#at_in'), false, 'leave does not ask for time in');
  await p.fill('#at_back', '2026-12-15');
  await p.click('#modalBox button[onclick^="attSave"]');
  const leave = await p.evaluate(() =>
    DB.att
      .filter((a) => a.empId === 'e1')
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map((a) => a.date + ':' + a.status + ':' + (a.back || ''))
  );
  assert.deepStrictEqual(
    leave,
    ['10', '11', '12', '13', '14'].map((d) => '2026-12-' + d + ':Leave:2026-12-15'),
    'every day until the day before they are back is leave: ' + leave
  );
  // Back early: edit the 13th as present → the rest of that leave goes
  await p.evaluate(() => {
    const r = DB.att.find((a) => a.date === '2026-12-13');
    attForm('e1', 'Present', r.id);
  });
  assert.strictEqual(await p.isVisible('#at_in'), true, 'present asks for time in');
  assert.strictEqual(await p.$('#at_out'), null, 'no time out field');
  await p.fill('#at_in', '07:45');
  await p.click('#modalBox button[onclick^="attSave"]');
  const after = await p.evaluate(() =>
    DB.att
      .filter((a) => a.empId === 'e1')
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map((a) => a.date.slice(8) + ':' + a.status + ':' + a.in)
  );
  assert.deepStrictEqual(
    after,
    ['10:Leave:—', '11:Leave:—', '12:Leave:—', '13:Present:07:45'],
    after.join(',')
  );
  console.log('leave fill + time in only  OK');

  // ---- every printout carries the logo, as an embedded picture
  await p.waitForFunction(() => /^data:image\/png/.test(LOGO_SRC));
  await p.evaluate(() => {
    printAtt();
    printPriceList();
  });
  await p.waitForFunction(() => window.__prints.length >= 2);
  const prints = await p.evaluate(() => window.__prints);
  prints.forEach((h, i) => {
    const logos = (h.match(/<img src="data:image\/png/g) || []).length;
    assert.ok(logos >= 2, 'printout ' + i + ' has the logo in the header and the watermark');
  });
  console.log('logo on printouts  OK');

  // ---- catalogue detail
  await p.evaluate(() => {
    DB.cat = [{ id: 'c1', group: 'Tomatoes', name: 'Zara F1', price: 4 }];
    catToInv();
    invFor('Tomatoes Zara F1').qty = 1200;
    saveDB();
    go('cat');
    catForm('c1');
  });
  await p.fill('#cg_days', '28');
  await p.fill('#cg_desc', 'Firm fruits, good for open field');
  await p.click('#modalBox button[onclick^="catSave"]');
  const cat = await p.evaluate(() => ({ c: DB.cat[0], text: document.getElementById('cat_list').innerText }));
  assert.strictEqual(cat.c.days, 28);
  assert.strictEqual(cat.c.desc, 'Firm fruits, good for open field');
  assert.ok(/Firm fruits/.test(cat.text) && /28 days/.test(cat.text) && /1,200/.test(cat.text), cat.text);
  console.log('catalogue detail  OK');

  // ---- bookings as cards, no sideways scroll on a phone
  await p.setViewportSize({ width: 375, height: 800 });
  await p.evaluate(() => {
    DB.bookings = [
      {
        id: 'b1',
        date: '2026-12-08',
        cname: 'Kamau',
        variety: 'Tomatoes Zara F1',
        qty: 3000,
        items: [
          { name: 'Tomatoes Zara F1 (very long variety name for checking wrap)', qty: 2000, price: 4 },
          { name: 'Cabbages Gloria star', qty: 1000, price: 2.5 }
        ],
        deposit: 2000,
        ready: '2026-12-30',
        type: 'Delivery',
        addr: 'Njoro',
        status: 'Pending',
        comm: 'WhatsApp'
      }
    ];
    saveDB();
    go('book');
  });
  await p.waitForTimeout(300);
  const bk = await p.evaluate(() => ({
    cards: document.querySelectorAll('.bkCard').length,
    items: document.querySelectorAll('.bkCard .bkItem').length,
    sw: document.documentElement.scrollWidth,
    w: window.innerWidth,
    wide: [...document.querySelectorAll('#book_tbl *')].filter(
      (e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible'
    ).length
  }));
  assert.strictEqual(bk.cards, 1);
  assert.strictEqual(bk.items, 2, 'each product on its own line');
  assert.ok(bk.sw <= bk.w, 'no sideways scroll: ' + bk.sw + ' > ' + bk.w);
  assert.strictEqual(bk.wide, 0, 'nothing inside the bookings list scrolls sideways');
  await p.evaluate(() => bookDel('b1'));
  await p.click('#modalBox button.red');
  assert.strictEqual(await p.evaluate(() => DB.bookings.length), 0, 'delete asks, then deletes');
  console.log('bookings cards on phone  OK');

  // ---- blank sowing sheet: logo, the four columns, empty rows
  await p.evaluate(() => {
    window.__prints = [];
    go('sow');
    printBlankSow();
  });
  await p.waitForFunction(() => window.__prints.length >= 1);
  const sheet = await p.evaluate(() => window.__prints[0]);
  assert.ok((sheet.match(/<img src="data:image\/png/g) || []).length >= 2, 'blank sheet has the logo');
  ['DATE', 'NAME', 'CROP', 'QUANTITY'].forEach((h) => assert.ok(sheet.includes('>' + h + '<'), h));
  assert.strictEqual((sheet.match(/<tr style="height:32px">/g) || []).length, 26, '26 empty rows');
  assert.ok(await p.evaluate(() => !!document.querySelector('button[onclick="printBlankSow()"]')));
  console.log('blank sowing sheet  OK');

  // ---- Sowing Team sees propagation jobs, view only, without money
  await p.evaluate(() => {
    DB.prop = [
      {
        id: 'j1',
        no: 'PRP-1',
        custId: 'x',
        variety: 'Tomato — Anna F1',
        qty: 1500,
        rate: 1,
        total: 1500,
        paid: 0,
        date: '2026-12-01',
        ready: '2026-12-20',
        status: 'Sown',
        src: 'Own seeds'
      },
      {
        id: 'j2',
        no: 'PRP-2',
        custId: 'x',
        variety: 'Cabbage',
        qty: 800,
        total: 800,
        paid: 800,
        status: 'Collected'
      }
    ];
    saveDB();
    session = { role: 'sowing', u: 'Sowing' };
  });
  assert.ok(await p.evaluate(() => ROLES.sowing.nav.includes('prop')), 'propagation in the sowing menu');
  await p.evaluate(() => go('prop'));
  const sv = await p.evaluate(() => ({
    text: document.getElementById('content').innerText,
    cards: document.querySelectorAll('#pjs_list .bkCard').length,
    btns: document.querySelectorAll('#content button').length
  }));
  assert.strictEqual(sv.cards, 1, 'collected jobs hidden by default');
  assert.ok(/Anna F1/.test(sv.text) && /1,500/.test(sv.text) && /2026-12-20/.test(sv.text), sv.text);
  assert.ok(!/KES|Paid|Balance|Fee/.test(sv.text), 'no money shown to the Sowing Team');
  assert.strictEqual(sv.btns, 0, 'view only');
  console.log('sowing sees propagation  OK');

  assert.deepStrictEqual(errs, [], 'no page errors');
  await b.close();
  server.close();
  console.log('ALL OK');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
