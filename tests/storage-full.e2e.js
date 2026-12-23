// End-to-end test: a browser whose storage for the site is full. The menu must still open, sales must
// still be saved and uploaded once, and out-of-date local data must never delete or undo shared records.
const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const T = (n) => new Date(Date.UTC(2026, 11, 1) + n * 60000).toISOString();

(async () => {
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  // The shared server lives here, so it survives page reloads
  const server = new Map(),
    log = [];
  let clock = 0,
    counter = 612;
  const put = (coll, id, data) =>
    server.set(coll + '|' + id, { coll, id, data, deleted: data === null, updated_at: T(++clock) });

  async function open(seed) {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.exposeFunction('srvRead', (since) =>
      [...server.values()]
        .filter((r) => !since || r.updated_at > since)
        .sort((a, b) => (a.updated_at < b.updated_at ? -1 : 1))
    );
    await ctx.exposeFunction('srvWrite', (rows) =>
      rows.forEach((r) => {
        log.push(r);
        put(r.coll, r.id, r.deleted ? null : r.data);
      })
    );
    await ctx.exposeFunction('srvNumber', () => ++counter);
    await ctx.addInitScript(() => {
      window.Chart = function () {
        return { destroy() {} };
      };
      const user = { app_metadata: { role: 'sales' }, user_metadata: {} };
      const query = () => {
        let since = null,
          from = 0,
          to = 0;
        const q = {
          select: () => q,
          order: () => q,
          gt: (c, v) => ((since = v), q),
          range: (a, b) => ((from = a), (to = b), q),
          then: (ok, bad) =>
            srvRead(since).then((rows) => ok({ data: rows.slice(from, to + 1), error: null }), bad),
          upsert: async (rows) => (await srvWrite(rows), { error: null })
        };
        return q;
      };
      window.supabase = {
        createClient: () => ({
          auth: {
            getSession: async () => ({ data: { session: { user } } }),
            signOut: async () => ({})
          },
          from: query,
          rpc: async (n) => ({ data: n === 'next_counter' ? await srvNumber() : null, error: null })
        })
      };
    });
    const page = await ctx.newPage();
    page.errors = [];
    page.on('pageerror', (e) => page.errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    // Prepare the browser's storage before the app first runs
    await page.route(/index\.html$/, (r) => r.fulfill({ contentType: 'text/html', body: '<p>seed</p>' }));
    await page.goto(PAGE);
    await page.evaluate(seed.fn, seed.arg);
    await page.unroute(/index\.html$/);
    await page.goto(PAGE);
    await page.waitForFunction(() => SYNC.at && !SYNC.busy, null, { timeout: 15000 });
    await page.waitForTimeout(300);
    return { ctx, page };
  }
  const menu = (page) => page.evaluate(() => document.querySelectorAll('#navList .navItem').length);
  const sell = async (page, name) => {
    await page.evaluate((name) => {
      go('sales');
      document.getElementById('o_custq').value = name;
      const s = document.querySelector('#o_items .oi_item');
      s.value = 'i1';
      s.dispatchEvent(new Event('change', { bubbles: true }));
      const q = document.querySelector('#o_items .oi_qty');
      q.value = 10;
      q.dispatchEvent(new Event('input', { bubbles: true }));
      document.getElementById('o_autoprint').checked = false;
      const e = document.getElementById('o_emp');
      if (e && e.tagName === 'SELECT') e.value = [...e.options].map((o) => o.value).find((v) => v) || '';
      else if (e) e.value = 'Otieno';
      document.getElementById('o_paid').value = num(document.getElementById('o_total').value);
      saveOrder();
    }, name);
    await page.evaluate(() => syncNow());
    await page.waitForTimeout(2500);
  };

  // What the server holds now
  put('inv', 'i1', { id: 'i1', name: 'Zara', cat: 'Seedlings', qty: 700, unit: 'pcs', price: 4 }); // was 900
  put('emp', 'e1', { id: 'e1', name: 'Otieno', rank: 'Sales', salary: 1, status: 'Active' });
  put('cust', 'c1', { id: 'c1', name: 'Wanjiku', phone: '0712345678' });
  put('orders', 'o1', {
    id: 'o1',
    no: 'RCP-0600',
    date: '2026-12-16',
    custId: 'c1',
    items: [],
    total: 5,
    paid: 5
  });
  put('orders', 'o2', {
    id: 'o2',
    no: 'RCP-0612',
    date: '2026-12-17',
    custId: 'c1',
    items: [],
    total: 9,
    paid: 9
  });
  put('bookings', 'b1', null); // deleted on another computer
  const last = [...server.values()].pop().updated_at;

  /* 1. The stuck computer: full, its data older than its record of the server, one sale never uploaded */
  const shadow = {};
  server.forEach((r, k) => r.deleted || (shadow[k] = JSON.stringify(r.data)));
  const stale = {
    meta: { company: {} },
    inv: [{ id: 'i1', name: 'Zara', cat: 'Seedlings', qty: 900, unit: 'pcs', price: 4 }],
    emp: [server.get('emp|e1').data],
    cust: [server.get('cust|c1').data],
    orders: [
      server.get('orders|o1').data, // o2 was downloaded but never saved
      { id: 'mine', no: 'RCP-0613', date: '2026-12-18', custId: 'c1', items: [], total: 7, paid: 7 }
    ],
    bookings: [{ id: 'b1', cname: 'Martin', date: '2026-12-18', items: [], total: 600, deposit: 0 }]
  };
  const seed = {
    fn: ({ stale, shadow, last, fill }) => {
      localStorage.setItem('mk_tut_done_v3', '1');
      localStorage.setItem('mk_session_v3', JSON.stringify({ role: 'sales', u: 'Sales Team' }));
      localStorage.setItem('mk_sync_role', 'sales');
      localStorage.setItem('mkulimaDB_v3', JSON.stringify(stale));
      localStorage.setItem('mkulimaDB_v3_bak', JSON.stringify(stale));
      localStorage.setItem('mk_sync_shadow', JSON.stringify(shadow));
      localStorage.setItem('mk_sync_last', last);
      for (let size = 1000000, n = 0; size > 20; )
        try {
          localStorage.setItem(fill + n, 'x'.repeat(size));
          n++;
        } catch (e) {
          size = size >> 1;
        }
    },
    arg: { stale, shadow, last, fill: 'mkulimaDB_v3_cloud_2026-12-' }
  };
  let { ctx, page } = await open(seed);
  assert.strictEqual(await menu(page), 11, 'the whole Sales menu shows');
  assert.deepStrictEqual(page.errors, []);
  assert.strictEqual(
    server.get('orders|o2').deleted,
    false,
    'a record missing here is not deleted for everyone'
  );
  assert.strictEqual(server.get('inv|i1').data.qty, 700, 'old stock does not overwrite newer stock');
  assert.strictEqual(
    server.get('bookings|b1').deleted,
    true,
    'a booking deleted elsewhere does not come back'
  );
  assert.strictEqual(server.get('orders|mine').data.no, 'RCP-0613', 'the sale never uploaded is uploaded');
  let here = await page.evaluate(() => ({
    orders: DB.orders.map((o) => o.id).sort(),
    qty: DB.inv.find((i) => i.id === 'i1').qty,
    bookings: DB.bookings.length,
    copies: Object.keys(localStorage).filter((k) => k.includes('_cloud_')).length,
    full: DISK_FULL
  }));
  assert.deepStrictEqual(here, {
    orders: ['mine', 'o1', 'o2'],
    qty: 700,
    bookings: 0,
    copies: 0,
    full: false
  });
  assert(!log.some((r) => r.deleted && r.coll !== 'cat'), 'nothing was deleted on the server');
  await sell(page, 'New Buyer');
  let mine = [...server.values()].filter((r) => r.coll === 'orders' && r.data && r.data.total === 40);
  assert.strictEqual(mine.length, 1, 'a sale is saved and uploaded once');
  await page.evaluate(() => saveDB());
  assert.strictEqual(
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('_cloud_')).length),
    0,
    'daily copies are no longer made'
  );
  await ctx.close();
  console.log('stuck computer repaired ✓');

  /* 2. Storage that cannot be freed: the app still works from the server, and says so */
  seed.arg = { ...seed.arg, stale: { ...stale, orders: [], bookings: [] }, shadow: {}, fill: 'other_' };
  seed.arg.last = '';
  ({ ctx, page } = await open(seed));
  // a big record makes sure the data no longer fits, even without the spare copy
  await page.evaluate(() => {
    for (let size = 1000000, n = 0; size > 20; )
      try {
        localStorage.setItem('more_' + n, 'x'.repeat(size));
        n++;
      } catch (e) {
        size = size >> 1;
      }
    localStorage.removeItem('mkulimaDB_v3_bak');
    for (let n = 0; n < 60; n++)
      try {
        localStorage.setItem('tiny_' + n, 'x'.repeat(4000));
      } catch (e) {
        break;
      }
    DB.meta.note = 'y'.repeat(300000);
    saveDB();
  });
  assert.strictEqual(await page.evaluate(() => DISK_FULL), true, 'the test really filled the browser');
  const before = await page.evaluate(() => [
    localStorage.getItem('mk_sync_last'),
    localStorage.getItem('mk_sync_shadow')
  ]);
  await sell(page, 'Second Buyer');
  put('orders', 'o9', {
    id: 'o9',
    no: 'RCP-0700',
    date: '2026-12-20',
    custId: 'c1',
    items: [],
    total: 3,
    paid: 3
  });
  await page.evaluate(() => syncNow());
  await page.waitForTimeout(500);
  mine = [...server.values()].filter((r) => r.coll === 'orders' && r.data && r.data.total === 40);
  assert.strictEqual(mine.length, 2, 'a sale still reaches the server, once');
  assert(
    await page.evaluate(() => DB.orders.some((o) => o.id === 'o9')),
    'other devices’ sales still arrive'
  );
  assert.deepStrictEqual(
    await page.evaluate(() => [localStorage.getItem('mk_sync_last'), localStorage.getItem('mk_sync_shadow')]),
    before,
    'the record of the server never gets ahead of the saved data'
  );
  assert(/storage full/.test(await page.evaluate(() => document.getElementById('syncStat').textContent)));
  await page.reload();
  await page.waitForFunction(() => SYNC.at && !SYNC.busy, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  assert.strictEqual(await menu(page), 11, 'the menu shows after a reload too');
  assert.strictEqual(server.get('orders|o9').deleted, false, 'reopening deletes nothing');
  assert(!log.some((r) => r.deleted && r.coll !== 'cat'), 'nothing was deleted on the server');
  assert.deepStrictEqual(page.errors, []);
  await ctx.close();
  console.log('full browser still works ✓');

  /* 3. A healthy computer is left alone: an edit and a delete not uploaded yet both go up */
  put('orders', 'o1', { ...server.get('orders|o1').data });
  const sh = {};
  server.forEach((r, k) => r.deleted || (sh[k] = JSON.stringify(r.data)));
  const db = { meta: { company: {} } };
  server.forEach((r) => {
    if (!r.deleted && r.coll !== '_meta') (db[r.coll] = db[r.coll] || []).push(r.data);
  });
  db.orders = db.orders.filter((o) => o.id !== 'o9');
  db.inv = [{ ...server.get('inv|i1').data, qty: 555 }];
  ({ ctx, page } = await open({
    fn: ({ db, sh, last }) => {
      localStorage.setItem('mk_tut_done_v3', '1');
      localStorage.setItem('mk_session_v3', JSON.stringify({ role: 'sales', u: 'Sales Team' }));
      localStorage.setItem('mk_sync_role', 'sales');
      localStorage.setItem('mkulimaDB_v3', JSON.stringify(db));
      localStorage.setItem('mkulimaDB_v3_cloud_2026-12-22', JSON.stringify(db));
      localStorage.setItem('mk_sync_shadow', JSON.stringify(sh));
      localStorage.setItem('mk_sync_last', last);
    },
    arg: { db, sh, last: T(clock) }
  }));
  assert.strictEqual(server.get('inv|i1').data.qty, 555, 'an edit waiting to upload is uploaded');
  assert.strictEqual(server.get('orders|o9').deleted, true, 'a delete waiting to upload is uploaded');
  assert.strictEqual(await page.evaluate(() => localStorage.getItem('mk_repaired')), null);
  await ctx.close();
  console.log('healthy computer unchanged ✓');
  await browser.close();
  console.log('ALL STORAGE CHECKS PASSED');
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
