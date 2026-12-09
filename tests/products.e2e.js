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
    DB.meta.prodTidyV2 = '2026-01-01'; // clean-up 2 is checked on its own below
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

  // ---- clean-up 2: duplicate stock lines merged without losing their sales; every line in the catalogue
  const r2 = await p.evaluate(() => {
    const d = today();
    const keep = JSON.stringify({
      cat: DB.cat,
      inv: DB.inv,
      orders: DB.orders,
      sowing: DB.sowing,
      pricehist: DB.pricehist
    });
    DB.cat = [
      ['Onions', 'Red coach'],
      ['Onions', 'leeks'],
      ['Herbs and spices', 'Oregano'],
      ['Herbs and spices', 'Rosemary'],
      ['Pakchoi', 'Pakchoi'],
      ['Trays (Empty)', 'Seedling Tray — 200-cell'],
      ['Sukuma Wiki (Kales)', 'Sweet Georgia'],
      ['Cabbages', 'Gloria star'],
      ['Cabbages', 'Gloria F1'],
      ['Spinach', 'Fordhook Giant'],
      ['Mint', 'Morrocan mint/tropical'],
      ['Beetroot', 'Beetroot']
    ].map((x, i) => ({ id: 'k' + i, group: x[0], name: x[1], price: 2 }));
    const inv = (id, name, variety, qty) => ({
      id,
      name,
      variety,
      qty,
      unit: 'pcs',
      price: 3,
      cat: 'Seedlings'
    });
    DB.inv = [
      inv('v01', 'ONIONS', 'REDCOACH', 100),
      inv('v02', 'Onions', 'red coach', 50),
      inv('v03', 'ONIONS', 'GIANT LEEKS', 10),
      inv('v04', 'Onions', 'giant leeks', 5),
      inv('v05', 'Oregano', '', 7),
      inv('v06', 'Herbs and spices', 'Oregano', 3),
      inv('v07', 'rosemary', '', 4),
      inv('v08', 'Pakchoi', '', 20),
      inv('v09', 'Pakchoi', 'Pakchoi', 30),
      inv('v10', 'Trays (Empty)', 'Seedling Tray — 200', 6),
      inv('v11', 'SUKUMA WIKI', 'SWEET GEORGIA', 400),
      inv('v12', 'CABBAGE', 'GLORIA STAR', 200),
      inv('v13', 'Cabbages', 'Gloria F1', 90),
      inv('v14', 'Spinach', 'Fordhook', 11),
      inv('v15', 'Spinach', 'Giant', 12),
      inv('v16', 'Mint chocolate', '', 8),
      inv('v17', 'mint tropical', '', 9),
      inv('v18', 'Gravelia', '', 15),
      inv('v19', 'lemon grass', '', 16),
      inv('v20', 'Black tray deposit', '', 0),
      inv('v21', 'white tray deposit', '', 0),
      inv('v22', 'Beetroot', '', 40)
    ];
    DB.orders = [
      {
        id: 'q1',
        no: 'RCP-0101',
        date: d,
        custId: 'c1',
        empId: 'e1',
        pay: 'Cash',
        items: [
          { itemId: 'v02', name: 'Onions — red coach', qty: 5, price: 3 },
          { itemId: 'v05', name: 'Oregano', qty: 1, price: 3 },
          { itemId: 'v15', name: 'Spinach — Giant', qty: 2, price: 3 },
          { itemId: 'v04', name: 'Onions — giant leeks', qty: 1, price: 3 }
        ],
        sub: 27,
        total: 27,
        paid: 27,
        balance: 0
      }
    ];
    DB.sowing = [
      { id: 's1', date: d, crop: 'Spinach', variety: 'Spinach — Fordhook', qty: 100, unit: 'seeds' }
    ];
    DB.pricehist = [{ id: 'ph', date: d, item: 'ONIONS — REDCOACH', price: 3, custId: 'c1' }];
    DB.meta.prodTidyV2 = null;
    saveDB();
    productsTidy();
    const again = productsTidy();
    const res = {
      again,
      inv: DB.inv.map((i) => invLabel(i) + '=' + i.qty).sort(),
      notInCat: DB.inv
        .filter((i) => !DB.cat.some((c) => prodMatch(catLabel(c)) === prodMatch(invLabel(i))))
        .map(invLabel),
      noVariety: DB.inv
        .filter((i) => !i.variety && !DB.cat.some((c) => c.group === i.name && c.name === i.name))
        .map(invLabel),
      items: DB.orders[0].items.map((x) => x.itemId + ':' + x.name),
      sow: DB.sowing[0].variety,
      ph: DB.pricehist[0].item,
      audit: (DB.audit || [])
        .map((a) => a.action || a.what || JSON.stringify(a))
        .filter((x) => /Tidied stock/.test(x))
    };
    // the tests below go on with the data from before
    Object.assign(DB, JSON.parse(keep));
    saveDB();
    return res;
  });
  console.log('tidy 2', JSON.stringify(r2, null, 1));
  const has = (l) => assert(r2.inv.includes(l), 'stock line ' + l);
  has('Onions — Red coach=150');
  has('Onions — Giant leeks=15');
  has('Herbs and spices — Oregano=10');
  has('Herbs and spices — Rosemary=4');
  has('Pakchoi=50');
  has('Trays (Empty) — Seedling Tray — 200-cell=6');
  has('Sukuma Wiki (Kales) — Sweet Georgia=400');
  has('Cabbages — Gloria star=200');
  has('Cabbages — Gloria F1=90');
  has('Spinach — Fordhook Giant=23');
  has('Mint — Chocolate=8');
  has('Mint — Tropical=9');
  has('Mint — Morrocan mint/tropical=0');
  has('Gravelia=15');
  has('Lemon Grass=16');
  has('Tray deposits — Black tray=0');
  has('Tray deposits — White tray=0');
  has('Beetroot=40');
  assert.strictEqual(r2.inv.length, 18);
  assert.deepStrictEqual(r2.notInCat, [], 'every stock line is in the catalogue');
  assert.deepStrictEqual(r2.noVariety, [], 'every stock line has a crop and variety');
  assert.deepStrictEqual(r2.items, [
    'v01:Onions — Red coach',
    'v05:Herbs and spices — Oregano',
    'v14:Spinach — Fordhook Giant',
    'v03:Onions — Giant leeks'
  ]);
  assert.strictEqual(r2.sow, 'Spinach — Fordhook Giant');
  assert.strictEqual(r2.ph, 'Onions — Red coach');
  assert.strictEqual(r2.again, 0, 'second run changes nothing');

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
  await p.fill('#oe_emp', 'Wanjiru');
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
  await p.fill('#sp_items .spItem:nth-child(1) .spi_prod', 'Foliar feed 1 L');
  await p.fill('#sp_items .spItem:nth-child(1) .spi_qty', '200');
  await p.fill('#sp_items .spItem:nth-child(1) .spi_price', '5');
  await p.click('button[onclick="spAddItem()"]');
  await p.fill('#sp_items .spItem:nth-child(2) .spi_prod', 'NPK fertilizer 50 kg');
  await p.fill('#sp_items .spItem:nth-child(2) .spi_qty', '2');
  await p.fill('#sp_items .spItem:nth-child(2) .spi_price', '1500');
  assert(/4,000/.test(await p.textContent('#sp_total')), 'sale total adds the items');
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
  assert.deepStrictEqual(sp.recs, ['sale:1000', 'sale:3000', 'remit:600']);
  assert.strictEqual(sp.orders, before.orders, 'no Mkulima order created');
  assert.strictEqual(sp.income, before.income, 'no Mkulima income created');
  assert(sp.stats[3].includes('3,400'), 'balance still to send');
  // a product bought twice shows as a quick button; tapping it fills the product and its last price
  await p.evaluate(() => {
    spQuick('Foliar feed 1 L');
  });
  assert.strictEqual(
    await p.inputValue('#sp_items .spItem:nth-child(1) .spi_price'),
    '5',
    'last price filled in'
  );
  await p.click('button[onclick="spSaveSale()"]');
  await p.evaluate(() => go('seedpro'));
  const chips = await p.evaluate(() => [...document.querySelectorAll('.spChip')].map((b) => b.dataset.p));
  assert.deepStrictEqual(chips, ['Foliar feed 1 L'], 'often-bought products: ' + chips);
  assert(await p.evaluate(() => SYNC_COLLS.indexOf('seedpro') >= 0), 'SeedPro records sync');

  console.log('page errors:', errs);
  assert.deepStrictEqual(errs, []);
  console.log('ALL OK');
  await b.close();
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
