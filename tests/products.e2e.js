// Product tidy-up, catalogue "New product", receipt edit/delete, Loise welcome card and the SeedPro page.
// Usage: node tests/products.e2e.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const PAGE = 'file://' + path.resolve(__dirname, '../index.html');
const LIBS = {
  'xlsx.full.min.js': path.resolve(__dirname, '../node_modules/xlsx/dist/xlsx.full.min.js'),
  'chart.umd.min.js': path.resolve(__dirname, '../node_modules/chart.js/dist/chart.umd.js')
};
(async () => {
  const b = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/^https?:/, (r) => {
    const u = r.request().url();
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
    window.print = () => {};
    window.open = () => ({ document: { write() {}, close() {} }, focus() {}, print() {}, close() {} });
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.goto(PAGE);
  await p.waitForTimeout(600);

  // ---- data shaped like the live data: catalogue seeded three times, same product under two names
  const r = await p.evaluate(() => {
    const d = today();
    const base = [
      ['Tomatoes', 'Zara F1', 4],
      ['Tomatoes', 'Nova F1', 5],
      ['Cabbages', 'Gloria star', 2.5],
      ['Trays (Empty)', 'Seedling Tray — 128-cell', 60]
    ];
    DB.cat = [];
    ['mxa', 'mxb', 'mxc'].forEach((pre) =>
      base.forEach((x, i) => DB.cat.push({ id: pre + i, group: x[0], name: x[1], price: x[2] }))
    );
    DB.cat.push({ id: 'mxd0', group: 'Cabbage', name: 'Gloria star', price: 2.5 }); // singular group
    DB.inv = [
      { id: 'i1', name: 'Black tray deposit', cat: 'Trays', qty: 10, unit: 'pcs', price: 100 },
      { id: 'i2', name: 'Black trays deposit', cat: 'Seedlings', qty: 5, unit: 'pcs', price: 100 },
      {
        id: 'i3',
        name: 'CABBAGE',
        variety: 'GLORIA STAR',
        cat: 'Seedlings',
        qty: 1000,
        unit: 'pcs',
        price: 2.5
      }
    ];
    DB.emp = [
      { id: 'e1', name: 'Otieno', rank: 'Sales', status: 'Active' },
      { id: 'e2', name: 'Wanjiru', rank: 'Sales', status: 'Active' }
    ];
    DB.cust = [{ id: 'c1', name: 'Joseph Kimani', phone: '0713000000' }];
    DB.orders = [
      {
        id: 'o1',
        no: 'RCP-0001',
        date: d,
        custId: 'c1',
        empId: 'e1',
        pay: 'Cash',
        items: [
          { name: 'Cabbage — Gloria star', qty: 100, price: 2.5 },
          { name: 'Black trays deposit', qty: 1, price: 100 }
        ],
        sub: 350,
        total: 350,
        paid: 350,
        balance: 0
      },
      {
        id: 'o2',
        no: 'RCP-0002',
        date: d,
        custId: 'c1',
        empId: 'e1',
        pay: 'Cash',
        items: [{ name: 'Tomatoes — Zara F1', qty: 10, price: 4 }],
        sub: 40,
        total: 40,
        paid: 40,
        balance: 0
      }
    ];
    DB.income = [
      { id: 'n1', date: d, src: 'Sales — Joseph Kimani', amount: 350, method: 'Cash' },
      { id: 'n2', date: d, src: 'Sales — Joseph Kimani', amount: 40, method: 'Cash' },
      { id: 'n3', date: d, src: 'Other income', amount: 999, method: 'Cash' }
    ];
    DB.pricehist = [{ id: 'p1', date: d, item: 'CABBAGE — GLORIA STAR', price: 2.5, custId: 'c1' }];
    DB.meta.prodTidyV1 = null;
    saveDB();
    const n = productsTidy();
    const again = productsTidy();
    return {
      n,
      again,
      cat: DB.cat.map((c) => catLabel(c)).sort(),
      inv: DB.inv.map((i) => invLabel(i) + '=' + i.qty).sort(),
      items: DB.orders[0].items.map((x) => x.name),
      ph: DB.pricehist[0].item,
      picker: ppOptions('').map((o) => o.l)
    };
  });
  console.log('tidy', JSON.stringify(r, null, 1));
  assert.deepStrictEqual(r.cat, [
    'Cabbages — Gloria star',
    'Tomatoes — Nova F1',
    'Tomatoes — Zara F1',
    'Trays (Empty) — Seedling Tray — 128-cell'
  ]);
  assert.strictEqual(r.again, 0, 'second tidy changes nothing');
  assert(r.inv.includes('Black tray deposit=15'), 'tray deposit lines merged with quantities added');
  assert.strictEqual(r.inv.filter((x) => /gloria star/i.test(x)).length, 1, 'one Gloria star stock line');
  assert(
    r.inv.includes('Tomatoes — Zara F1=0') && r.inv.includes('Trays (Empty) — Seedling Tray — 128-cell=0'),
    'catalogue products added to stock'
  );
  assert.strictEqual(r.inv.length, 5);
  assert.deepStrictEqual(r.items, ['Cabbages — Gloria star', 'Black tray deposit']);
  assert.strictEqual(r.ph, 'Cabbages — Gloria star');
  assert.strictEqual(
    new Set(r.picker.map((x) => x.toLowerCase())).size,
    r.picker.length,
    'no duplicate in sales picker'
  );
  assert.strictEqual(r.picker.length, 5);

  // ---- catalogue: New product with varieties
  await p.evaluate(() => go('cat'));
  await p.click('text=New product');
  await p.fill('#cp_group', 'Onions');
  const names = await p.$$('.cp_name'),
    prices = await p.$$('.cp_price');
  await names[0].fill('Red Coach');
  await prices[0].fill('1');
  await names[1].fill('Giant Leeks');
  await prices[1].fill('1.5');
  await p.click('#modalBox button:has-text("+ Variety")');
  await (await p.$$('.cp_name'))[2].fill('red coach'); // duplicate of the first, skipped
  await (await p.$$('.cp_price'))[2].fill('1');
  await p.click('#modalBox button:has-text("Save")');
  const cp = await p.evaluate(() => ({
    cat: DB.cat.filter((c) => c.group === 'Onions').map((c) => c.name + '@' + c.price),
    inv: DB.inv.filter((i) => i.name === 'Onions').map((i) => i.variety)
  }));
  console.log('new product', cp);
  assert.deepStrictEqual(cp.cat, ['Red Coach@1', 'Giant Leeks@1.5']);
  assert.deepStrictEqual(cp.inv.sort(), ['Giant Leeks', 'Red Coach']);
  // + Variety on a crop card opens the form for that crop
  await p.click('button[data-g="Onions"]');
  assert.strictEqual(await p.inputValue('#cg_group'), 'Onions');
  await p.fill('#cg_name', 'Giant leeks');
  await p.fill('#cg_price', '2');
  await p.click('#modalBox button:has-text("Save")'); // duplicate → alert, nothing added
  assert.strictEqual(await p.evaluate(() => DB.cat.filter((c) => c.group === 'Onions').length), 2);
  await p.evaluate(() => closeModal());

  // ---- receipts: edit seller + payment method, then delete
  await p.evaluate(() => {
    TAB.sales = 1;
    go('sales');
  });
  await p.waitForTimeout(200);
  await p.evaluate(() => orderEdit('o2'));
  await p.selectOption('#oe_emp', 'e2');
  await p.selectOption('#oe_pay', 'M-Pesa');
  await p.fill('#oe_mref', 'SJK4ABC123');
  await p.click('#modalBox button:has-text("Save")');
  const ed = await p.evaluate(() => ({
    o: DB.orders.find((o) => o.id === 'o2'),
    inc: DB.income.find((i) => i.id === 'n2'),
    other: DB.income.find((i) => i.id === 'n1')
  }));
  console.log('edited', ed.o.empId, ed.o.pay, ed.o.mpesa, ed.inc.method, ed.inc.orderId);
  assert.strictEqual(ed.o.empId, 'e2');
  assert.strictEqual(ed.o.pay, 'M-Pesa');
  assert.strictEqual(ed.inc.method, 'M-Pesa');
  assert.strictEqual(ed.inc.mpesa, 'SJK4ABC123');
  assert.strictEqual(ed.other.method, 'Cash', 'other receipt income untouched');
  await p.evaluate(() => delOrder('o2'));
  await p.click('#modalBox button:has-text("Yes")');
  const del = await p.evaluate(() => ({
    orders: DB.orders.map((o) => o.id),
    inc: DB.income.map((i) => i.id)
  }));
  console.log('after delete', del);
  assert.deepStrictEqual(del.orders, ['o1']);
  assert.deepStrictEqual(del.inc.sort(), ['n1', 'n3']);
  // edit/delete buttons only for Loise
  const salesBtns = await p.evaluate(() => {
    session.role = 'sales';
    renderOBTable();
    const n = document.querySelectorAll(
      '#ob_tbl [onclick^="delOrder"], #ob_tbl [onclick^="orderEdit"]'
    ).length;
    session.role = 'loise';
    return n;
  });
  assert.strictEqual(salesBtns, 0, 'sales cannot edit or delete receipts');

  // ---- welcome card
  await p.evaluate(() => go('dash'));
  const wel = await p.textContent('.welcomeCard');
  console.log('welcome:', wel.replace(/\s+/g, ' ').slice(0, 120));
  assert(/Loise/.test(wel) && /Today's sales/.test(wel));

  // ---- SeedPro: kept out of Mkulima totals
  const before = await p.evaluate(() => ({ orders: DB.orders.length, income: DB.income.length }));
  await p.evaluate(() => go('seedpro'));
  await p.fill('#sp_cust', 'Joseph Kimani');
  await p.fill('#sp_prod', 'SeedPro Tomato F1');
  await p.fill('#sp_qty', '200');
  await p.fill('#sp_price', '5');
  await p.click('button[onclick="spSaveSale()"]');
  await p.fill('#spr_amt', '600');
  await p.click('button[onclick="spSaveRemit()"]');
  const sp = await p.evaluate(() => ({
    recs: DB.seedpro.map((r) => r.type + ':' + (r.total || r.amount)),
    orders: DB.orders.length,
    income: DB.income.length,
    stats: [...document.querySelectorAll('.stat b')].map((e) => e.textContent)
  }));
  console.log('seedpro', sp);
  assert.deepStrictEqual(sp.recs, ['sale:1000', 'remit:600']);
  assert.strictEqual(sp.orders, before.orders, 'no Mkulima order created');
  assert.strictEqual(sp.income, before.income, 'no Mkulima income created');
  assert(sp.stats[3].includes('400'), 'balance still to send');
  assert(await p.evaluate(() => SYNC_COLLS.indexOf('seedpro') >= 0), 'SeedPro records sync');

  console.log('page errors:', errs);
  assert.deepStrictEqual(errs, []);
  console.log('ALL OK');
  await b.close();
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
