// Propagation totals, receipts without stamp/signature, "Via" column, "Already delivered" handover.
// Usage: node tests/sales-fixes.e2e.js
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
    window.__printed = [];
    window.open = () => ({
      document: { write: (h) => window.__printed.push(h), close() {} },
      focus() {},
      print() {},
      close() {}
    });
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.goto(PAGE);
  await p.waitForTimeout(600);

  // ---- propagation: totals update as varieties are added, edited and removed
  await p.evaluate(() => go('prop'));
  await p.fill('#pj_client', 'Test Client');
  await p.fill('#pj_var', 'Tomato — Anna F1');
  await p.fill('#pj_qty', '1000');
  await p.fill('#pj_rate', '1.5');
  const t1 = await p.inputValue('#pj_total');
  assert.strictEqual(t1, '1500');
  await p.click('button:has-text("+ Variety")');
  assert.strictEqual(await p.inputValue('#pj_total'), '1500', 'a new empty row adds nothing');
  await p.fill('.pj-extra-row .pj_var', 'Cabbage — Gloria F1');
  await p.fill('.pj-extra-row .pj_qty', '500');
  await p.fill('.pj-extra-row .pj_rate', '2');
  assert.strictEqual(await p.inputValue('.pj-extra-row .pj_line'), '1000');
  assert.strictEqual(await p.inputValue('#pj_line1'), '1500');
  assert.strictEqual(await p.inputValue('#pj_total'), '2500', 'total includes the added variety');
  await p.click('button:has-text("+ Variety")');
  await p.locator('.pj-extra-row').nth(1).locator('.pj_qty').fill('200');
  assert.strictEqual(await p.inputValue('#pj_total'), '2700', 'default rate of KES 1 on the third row');
  await p.fill('#pj_paid', '1800');
  assert.strictEqual(await p.inputValue('#pj_bal'), '900');
  await p.locator('.pj-extra-row').nth(1).locator('button.red').click();
  assert.strictEqual(await p.inputValue('#pj_total'), '2500', 'removing a row lowers the total');
  assert.strictEqual(await p.inputValue('#pj_bal'), '700');
  await p.click('button:has-text("Save Job")');
  const jobs = await p.evaluate(() => ({
    prop: DB.prop.map((j) => [j.variety, j.total, j.paid]),
    income: DB.income.map((i) => i.amount)
  }));
  console.log('jobs', JSON.stringify(jobs));
  // 1,800 paid: the first job takes its 1,500 and the rest goes to the second (not lost)
  assert.deepStrictEqual(jobs.prop, [
    ['Tomato — Anna F1', 1500, 1500],
    ['Cabbage — Gloria F1', 1000, 300]
  ]);
  assert.deepStrictEqual(jobs.income, [1800]);

  // one receipt lists every variety the client brought, with the totals
  const slip = await p.evaluate(() => {
    let out = '';
    const keep = printHTML;
    printHTML = (h) => (out = h);
    propSlip(DB.prop[1].id);
    printHTML = keep;
    return out;
  });
  assert.ok(/Anna F1/.test(slip) && /Gloria F1/.test(slip), 'both varieties on one receipt');
  assert.ok(
    /Varieties \(2\)/.test(slip) && /2,500/.test(slip) && /1,800/.test(slip) && /700/.test(slip),
    slip
  );

  // propagation money is in the daily summary and the monthly sales report
  const reps = await p.evaluate(() => {
    let out = [];
    const keep = printHTML;
    printHTML = (h) => out.push(h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
    go('rep');
    document.getElementById('r_d').value = DB.prop[0].date;
    document.getElementById('r_m').value = DB.prop[0].date.slice(0, 7);
    genRep('z');
    genRep('sales');
    printHTML = keep;
    return out;
  });
  console.log(
    'reports',
    reps.map((r) => r.slice(0, 400))
  );
  assert.ok(/Propagation \(1\) KES 1,800/.test(reps[0]), 'propagation in the daily summary');
  assert.ok(/Total cash received KES 1,800/.test(reps[0]), 'counted in the total received');
  assert.ok(/Total cash received KES 1,800/.test(reps[1]), 'counted in the monthly total');

  // ---- sale form: Already delivered
  await p.evaluate(() => {
    DB.cust.push({ id: 'c1', name: 'Joseph Kimani', phone: '0713000000' });
    DB.inv.push({
      id: 'i1',
      name: 'Tomatoes',
      variety: 'Zara F1',
      cat: 'Seedlings',
      qty: 5000,
      unit: 'pcs',
      price: 4
    });
    saveDB();
    TAB.sales = 0;
    go('sales');
  });
  const opts = await p.$$eval('#o_hand option', (o) => o.map((x) => x.textContent));
  console.log('handover options', opts);
  assert.deepStrictEqual(opts, ['Taken now (pick-up)', 'Deliver later', 'Already delivered']);
  await p.selectOption('#o_hand', 'done');
  assert((await p.isVisible('#o_awrap')) && (await p.isVisible('#o_fwrap')), 'destination and price shown');
  assert.strictEqual(await p.textContent('#o_dlabel'), 'Date delivered');
  await p.evaluate(() => {
    document.getElementById('o_cust').value = 'c1';
    const sel = document.querySelector('#o_items .oi_item');
    sel.innerHTML = '<option value="i1">x</option>';
    sel.value = 'i1';
    document.querySelector('#o_items .oi_price').value = 4;
    document.querySelector('#o_items .oi_qty').value = 100;
  });
  await p.fill('#o_daddr', 'Nakuru');
  await p.fill('#o_deliv', '300');
  await p.fill('#o_ddate', '2026-12-06');
  await p.evaluate(() => oCalc());
  assert.strictEqual(await p.inputValue('#o_total'), '700', 'delivery price added to the total');
  await p.fill('#o_paid', '700');
  await p.evaluate(() => {
    document.getElementById('o_autoprint').checked = false;
    saveOrder();
  });
  const o = await p.evaluate(() => DB.orders[DB.orders.length - 1]);
  console.log('order', JSON.stringify({ total: o.total, deliver: o.deliver, fee: o.delivFee }));
  assert.strictEqual(o.total, 700);
  assert.strictEqual(o.deliver.done, true);
  assert.strictEqual(o.deliver.doneOn, '2026-12-06');
  assert.strictEqual(o.deliver.addr, 'Nakuru');
  assert.strictEqual(o.delivFee, 300);
  const dueReminders = await p.evaluate(() =>
    JSON.stringify(typeof remindersList === 'function' ? remindersList() : [])
  );
  assert(!/Nakuru/.test(dueReminders), 'a delivered order is not a pending delivery reminder');
  // the order book shows it as delivered, and the column is called Via
  await p.evaluate(() => {
    TAB.sales = 1;
    go('sales');
  });
  const book = await p.textContent('#ob_tbl');
  assert(/Delivered 2026-12-06/.test(book), 'order book shows Delivered');
  const heads = await p.$$eval('#ob_tbl th', (h) => h.map((x) => x.textContent));
  console.log('order book columns', heads);
  assert(heads.includes('Via') && !heads.some((h) => /Contacted/.test(h)));

  // ---- receipt: no stamp watermark, no signature line, still shows who served
  await p.evaluate(() => {
    DB.orders[DB.orders.length - 1].empId = 'loise';
  });
  const rc = await p.evaluate(() => receiptHTML(DB.orders[DB.orders.length - 1]));
  assert(!/class="wm"/.test(rc), 'no PAID/CREDIT stamp on the receipt');
  assert(!/signature|Sahihi/i.test(rc), 'no signature line on the receipt');
  assert(/Served by/.test(rc) && /Loise/.test(rc), 'served by still shown');
  // a saved "Receipt" document has no stamp or signature either; an invoice keeps its own
  const printDoc = (type) =>
    p.evaluate((type) => {
      docPrint({
        date: today(),
        no: 'R1',
        type,
        forName: 'X',
        items: [{ name: 'A', qty: 1, price: 5, amt: 5 }],
        total: 5,
        paid: 5,
        balance: 0,
        method: 'Cash'
      });
      return document.getElementById('printArea').innerHTML;
    }, type);
  const recDoc = await printDoc('Receipt'),
    invDoc = await printDoc('Invoice');
  assert(!/Stamp:|class="wm"|____/.test(recDoc), 'receipt document: no stamp or signature line');
  assert(/Stamp:/.test(invDoc) && /class="wm"/.test(invDoc), 'invoice keeps its stamp line and watermark');

  console.log('page errors:', errs);
  assert.deepStrictEqual(errs, []);
  console.log('ALL OK');
  await b.close();
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
