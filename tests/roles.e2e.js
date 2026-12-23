// End-to-end test: what each sign-in sees and can change, and that Restore and Reset are safe.
// The fake server applies the same rules as the database (checked for real by tests/roles.sql).
const { chromium } = require('playwright');
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const READ = {
  loise: () => true,
  management: (c) => c !== 'exp',
  sales: (c) => c !== 'exp',
  inventory: (c) => ['inv', 'cat', 'sowing', 'bookings', '_meta'].includes(c)
};
const WRITE = {
  loise: () => true,
  management: (c) => c !== 'exp',
  sales: () => true,
  inventory: (c) => ['inv', 'sowing', 'audit'].includes(c)
};

(async () => {
  const web = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end();
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)];
    r.writeHead(200, { 'Content-Type': type || 'application/octet-stream' });
    r.end(fs.readFileSync(f));
  });
  await new Promise((r) => web.listen(0, '127.0.0.1', r));
  const URL_ = 'http://127.0.0.1:' + web.address().port + '/index.html';
  const b = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  const rows = new Map();
  let clock = Date.UTC(2026, 11, 1),
    refused = [];
  const put = (coll, id, data) =>
    rows.set(coll + '|' + id, {
      coll,
      id,
      data,
      deleted: data === null,
      updated_at: new Date((clock += 1000)).toISOString()
    });
  const live = (c) =>
    [...rows.values()]
      .filter((r) => r.coll === c && !r.deleted)
      .map((r) => r.id)
      .sort()
      .join();
  const seed = () => {
    rows.clear();
    put('inv', 'i1', { id: 'i1', name: 'Zara', cat: 'Seedlings', qty: 100, unit: 'pcs', price: 10 });
    put('cust', 'c1', { id: 'c1', name: 'Wanjiku', phone: '0712345678' });
    put('emp', 'e1', { id: 'e1', name: 'Otieno', rank: 'Sales', salary: 9999, status: 'Active' });
    for (const n of [1, 2])
      put('orders', 'o' + n, {
        id: 'o' + n,
        no: 'RCP-000' + n,
        date: '2026-12-0' + n,
        custId: 'c1',
        empId: 'e1',
        items: [{ itemId: 'i1', name: 'Zara', qty: 5, price: 10 }],
        total: 50,
        paid: 50,
        balance: 0,
        pay: 'Cash',
        comm: 'Call'
      });
    put('bookings', 'b1', {
      id: 'b1',
      cname: 'Kamau',
      date: '2026-12-01',
      ready: '2026-12-30',
      items: [{ itemId: 'i1', name: 'Zara', qty: 20, price: 10 }],
      variety: 'Zara',
      qty: 20,
      total: 200,
      deposit: 77,
      type: 'Pick-up',
      status: 'Pending'
    });
    put('exp', 'x1', { id: 'x1', date: '2026-12-01', cat: 'Seed', desc: '', amount: 4321 });
    put('sowing', 's1', {
      id: 's1',
      date: '2026-12-01',
      variety: 'Zara',
      qty: 10,
      unit: 'seeds',
      status: 'Growing'
    });
  };
  async function open(role) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    await ctx.route(/^https:/, (r) => r.abort());
    await ctx.exposeFunction('srvRead', (since) =>
      [...rows.values()]
        .filter((r) => READ[role](r.coll) && (!since || r.updated_at > since))
        .sort((x, y) => (x.updated_at < y.updated_at ? -1 : 1))
    );
    await ctx.exposeFunction('srvWrite', (list) => {
      const bad = list.filter((r) => !WRITE[role](r.coll));
      if (bad.length) return (refused.push(role + ' ' + bad[0].coll), false);
      list.forEach((r) => put(r.coll, r.id, r.deleted ? null : r.data));
      return true;
    });
    await ctx.addInitScript((role) => {
      window.Chart = function () {
        return { destroy() {} };
      };
      localStorage.setItem('mk_tut_done_v3', '1');
      const user = { app_metadata: { role }, user_metadata: {} };
      const query = () => {
        let s = null,
          f = 0,
          t = 0;
        const q = {
          select: () => q,
          order: () => q,
          gt: (c, v) => ((s = v), q),
          range: (x, y) => ((f = x), (t = y), q),
          then: (ok, no) => srvRead(s).then((r) => ok({ data: r.slice(f, t + 1), error: null }), no),
          upsert: async (l) => ({ error: (await srvWrite(l)) ? null : { message: 'refused' } })
        };
        return q;
      };
      let n = 100;
      window.supabase = {
        createClient: () => ({
          auth: { getSession: async () => ({ data: { session: { user } } }), signOut: async () => ({}) },
          from: query,
          rpc: async (x) => ({ data: x === 'next_counter' ? ++n : null, error: null })
        })
      };
    }, role);
    const p = await ctx.newPage();
    p.errs = [];
    p.said = [];
    p.on('pageerror', (e) => p.errs.push(e.message));
    p.on('dialog', (d) => (p.said.push(d.message()), d.accept()));
    await p.goto(URL_);
    await p.waitForFunction(() => SYNC.at && !SYNC.busy);
    await p.waitForTimeout(400);
    p.nav = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('#navList .navItem')].map((x) => x.id.slice(4)).join(' ')
      );
    p.sync = async () => {
      await p.evaluate(() => syncNow());
      await p.waitForFunction(() => !SYNC.busy && !syncPendingKeys().length, null, { timeout: 8000 });
    };
    p.done = async () => (assert.deepEqual(p.errs, []), ctx.close());
    return p;
  }

  /* Sales: only its own pages */
  seed();
  let p = await open('sales');
  assert.equal(await p.nav(), 'sales book crm cat man');
  await p.evaluate(() => go('inv'));
  assert.equal(await p.evaluate(() => CUR), 'sales', 'a page it does not have opens Sales instead');
  await p.evaluate(() => ((TAB.sales = 1), (OBF.mode = 'all'), go('sales')));
  assert.equal(await p.locator('#ob_tbl button[onclick^="delOrder"]').count(), 0, 'no deleting receipts');
  assert(
    /2 orders/.test(await p.innerText('#ob_tbl')) &&
      !/Total:|paid KES|owed/.test(await p.innerText('#ob_tbl'))
  );
  await p.evaluate(() => ((OBF.month = '2026-12'), obMode('month')));
  assert(
    /1 sale/.test(await p.innerText('#ob_days')) && !/50/.test(await p.innerText('#ob_days')),
    'days show counts, not money'
  );
  assert(await p.evaluate(() => getReminders().every((r) => hasPage(r.go))));
  await p.done();
  console.log('sales OK');

  /* Inventory: stock and sowing; bookings without money; catalogue to look at */
  p = await open('inventory');
  assert.equal(await p.nav(), 'inv book sow cat');
  assert.deepEqual(
    await p.evaluate(() => [
      DB.orders.length,
      DB.cust.length,
      DB.income.length,
      DB.emp.length,
      DB.exp.length
    ]),
    [0, 0, 0, 0, 0]
  );
  await p.evaluate(() => go('book'));
  const bk = await p.innerText('#content');
  assert(/Kamau/.test(bk) && /Zara/.test(bk) && /20/.test(bk) && !/77|200|KES/.test(bk), bk);
  assert.equal(await p.locator('#content button').count(), 0, 'nothing to press in bookings');
  await p.evaluate(() => go('cat'));
  assert.equal(await p.locator('button[onclick^="catForm"],button[onclick^="catDel"]').count(), 0);
  await p.evaluate(() => {
    go('inv');
    document.getElementById('i_name').value = 'Trays';
    document.getElementById('i_qty').value = 7;
    saveInv();
  });
  await p.sync();
  assert.equal(live('inv').split(',').length, 2, 'new stock reaches everyone');
  await p.evaluate(() => invDel('i1'));
  assert(live('inv').includes('i1'), 'delete asks first');
  await p.evaluate(() => (go('sow'), dayInfo('2026-12-01')));
  assert(!/Sales this day/.test(await p.innerText('#modalBox')));
  await p.done();
  console.log('inventory OK');

  /* Management: receipts like Loise, dashboard and settings, no expenses or passwords */
  seed();
  p = await open('management');
  assert.equal(await p.nav(), 'dash sales book inv cat sow prop man crm att seedpro rep set');
  assert.equal(await p.evaluate(() => DB.exp.length), 0);
  assert(/Restricted/.test(await p.innerText('#content')) && !/4,321/.test(await p.innerText('#content')));
  await p.evaluate(() => ((TAB.sales = 1), (OBF.mode = 'all'), go('sales')));
  await p.click('#ob_tbl button[onclick="orderEdit(\'o1\')"]');
  assert(await p.isVisible('#modalBox'));
  await p.evaluate(() => (closeModal(), delOrderDo('o1')));
  await p.sync();
  assert.equal(live('orders'), 'o2', 'a deleted receipt goes for everyone');
  await p.evaluate(() => go('set'));
  const st = await p.innerText('#content');
  assert(
    /Backup \/ Restore/.test(st) && /Auto log out/.test(st) && /Audit Trail/.test(st) && /Equity/.test(st)
  );
  assert.equal(await p.$('#cp_p'), null, 'no passwords');
  await p.evaluate(() => go('rep'));
  assert.equal(await p.locator('button[onclick*="profit"],button[onclick*="\'exp\'"]').count(), 0);

  /* Restore by Management: replaces the shared data but never the expenses */
  const [dl] = await Promise.all([
    p.waitForEvent('download', (d) => /json$/.test(d.suggestedFilename())),
    p.evaluate(() => {
      window.XLSX = {
        utils: { book_new: () => ({}), json_to_sheet: () => ({}), book_append_sheet() {} },
        writeFile() {}
      };
      backup();
    })
  ]);
  const file = path.join(os.tmpdir(), 'mgmt-backup.json');
  await dl.saveAs(file);
  assert.equal(JSON.parse(fs.readFileSync(file))._backup.by, 'management');
  await p.evaluate(() => (DB.cust.push({ id: 'later', name: 'Added later' }), saveDB()));
  await p.sync();
  const restore = async (page, f) => {
    await page.evaluate(() => go('set'));
    const again = page.waitForEvent('load', { timeout: 15000 });
    await page.setInputFiles('input[type=file][onchange*="restore"]', f);
    await again;
    await page.waitForFunction(() => typeof SYNC !== 'undefined' && SYNC.at && !SYNC.busy, null, {
      timeout: 15000
    });
    await page.sync();
  };
  await restore(p, file);
  assert(
    p.said.some(
      (m) =>
        /EVERY device/.test(m) &&
        /Now: 1 sales, 2 customers/.test(m) &&
        /Backup: 1 sales, 1 customers/.test(m)
    )
  );
  assert.equal(live('cust'), 'c1');
  assert.equal(live('exp'), 'x1', 'expenses untouched');
  // a backup made by Loise has expenses in it: Management restoring it must not get stuck on them
  fs.writeFileSync(
    file,
    JSON.stringify({
      ...JSON.parse(fs.readFileSync(file)),
      exp: [{ id: 'old', date: '2026-01-01', cat: 'Seed', amount: 1 }],
      _backup: { by: 'loise' }
    })
  );
  await restore(p, file);
  assert.equal(live('exp'), 'x1');
  await p.done();
  // Loise restoring a Management backup keeps her expenses too
  fs.writeFileSync(
    file,
    JSON.stringify({ ...JSON.parse(fs.readFileSync(file)), exp: [], _backup: { by: 'management' } })
  );
  p = await open('loise');
  await restore(p, file);
  assert.equal(live('exp'), 'x1', 'Loise keeps her expenses');
  assert.deepEqual(
    await p.evaluate(() => (go('set'), [...document.querySelectorAll('#cp_r option')].map((o) => o.value))),
    ['loise', 'management', 'sales', 'inventory', 'sowing']
  );
  await p.done();
  console.log('management OK, restore OK');

  /* Reset clears this device only */
  seed();
  p = await open('loise');
  await p.sync(); // opening tidies the stock list first
  const before = ['orders', 'cust', 'inv', 'exp', 'bookings', 'sowing', 'emp'].map(live).join('|');
  await p.evaluate(() => {
    go('set');
    window.stay = 1;
    deviceReset();
  });
  await p.waitForFunction(() => !window.stay && typeof SYNC !== 'undefined' && SYNC.at && !SYNC.busy, null, {
    timeout: 15000
  });
  await p.waitForTimeout(2500);
  assert.equal(
    ['orders', 'cust', 'inv', 'exp', 'bookings', 'sowing', 'emp'].map(live).join('|'),
    before,
    'Reset deletes nothing for anyone'
  );
  assert.equal(await p.evaluate(() => DB.orders.length), 2, 'and this device has the data again');
  await p.done();
  console.log('reset OK');
  assert.deepEqual(refused, [], 'nobody tried to save what they may not');
  await b.close();
  web.closeAllConnections();
  web.close();
  console.log('ALL ROLES OK');
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
