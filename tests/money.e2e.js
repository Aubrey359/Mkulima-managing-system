// End-to-end test: booking balances at handover, order book days, attendance times and weekly expenses.
const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

(async () => {
  const b = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  for (const width of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width, height: 900 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript(() => {
      window.Chart = function () {
        return { destroy() {} };
      };
      // Wed 23 December 2026, 11:00 in Nairobi
      const now = Date.parse('2026-12-23T08:00:00Z'),
        t0 = Date.now(),
        D = Date;
      window.Date = class extends D {
        constructor(...a) {
          a.length ? super(...a) : super(now + D.now() - t0);
        }
        static now() {
          return now + D.now() - t0;
        }
      };
      localStorage.setItem('mk_tut_done_v3', '1');
      localStorage.setItem('mk_session_v3', JSON.stringify({ role: 'loise', u: 'Loise' }));
    });
    const p = await ctx.newPage();
    const errs = [],
      said = [];
    let answer = true;
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('dialog', (d) => {
      said.push(d.message());
      answer ? d.accept() : d.dismiss();
    });
    await p.goto(PAGE);
    await p.waitForTimeout(800);
    const ev = (f, a) => p.evaluate(f, a);
    const text = (s) => p.innerText(s);
    const shot = async (n) =>
      process.env.SHOTS &&
      (await p.screenshot({ path: `${process.env.SHOTS}/${n}_${width}.png`, fullPage: true }));
    const fits = async (n) =>
      assert(
        (await ev(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0,
        n + ' fits the screen'
      );
    await ev(() => {
      const bk = (id, cname, deposit, type) => ({
        id,
        cname,
        date: '2026-12-10',
        custId: '',
        items: [{ itemId: 'i1', name: 'Zara', qty: 100, price: 10 }],
        variety: 'Zara',
        qty: 100,
        price: 10,
        total: 1000,
        deposit,
        ready: '2026-12-23',
        type,
        status: 'Ready'
      });
      DB.inv = [{ id: 'i1', name: 'Zara', cat: 'Seedlings', qty: 1000, unit: 'pcs', price: 10 }];
      DB.emp = [{ id: 'e1', name: 'Otieno', rank: 'Sales', salary: 1, status: 'Active' }];
      DB.cust = [{ id: 'c1', name: 'Wanjiku', phone: '0712345678' }];
      DB.bookings = [
        bk('b1', 'Owes', 400, 'Delivery'),
        bk('b2', 'Paid', 1000, 'Pick-up'),
        bk('b3', 'Later', 300, 'Pick-up')
      ];
      DB.income = [
        { id: 'n1', date: '2026-12-10', src: 'Bookings deposit — Owes', amount: 400, method: 'Cash' },
        { id: 'n2', date: '2026-12-10', src: 'Bookings deposit — Paid', amount: 1000, method: 'Cash' },
        { id: 'n3', date: '2026-12-10', src: 'Bookings deposit — Paid', amount: 1000, method: 'Cash' }
      ];
      DB.exp = [{ id: 'x0', date: '2026-12-12', cat: 'Salaries', desc: 'Salary 2026-12 — A', amount: 5000 }];
      DB.orders = [
        ['2026-11-28', 100],
        ['2026-12-01', 200],
        ['2026-12-21', 300],
        ['2026-12-22', 400],
        ['2026-12-22', 500],
        ['2026-12-23', 600]
      ].map(([date, total], i) => ({
        id: 'o' + i,
        no: 'RCP-000' + i,
        date,
        custId: 'c1',
        empId: 'e1',
        items: [],
        total,
        paid: total - 50,
        balance: 50,
        pay: 'Credit',
        comm: 'Call'
      }));
      saveDB();
      go('book');
    });

    /* 1. Delivered with a balance: asks what was paid */
    const stock = () => ev(() => DB.inv[0].qty);
    const B = (id) =>
      ev(
        (i) => ({
          ...DB.bookings.find((x) => x.id === i),
          bal: bookBal(DB.bookings.find((x) => x.id === i))
        }),
        id
      );
    await ev(() => bookSet('b1', 'Picked'));
    assert(/How much did Owes pay\?/.test(await text('#modalBox')) && /600/.test(await text('#modalBox')));
    assert.equal((await B('b1')).status, 'Ready', 'not delivered until answered');
    await shot('booking');
    await p.click('#modalBox button:has-text("Save and mark delivered")');
    assert(/How much was paid now/.test(said.pop()), 'an empty answer is not accepted');
    await p.fill('#bp_amt', '700');
    await p.click('#modalBox button:has-text("Save and mark delivered")');
    assert(/Only KES 600/.test(said.pop()));
    await p.fill('#bp_amt', '250');
    await p.selectOption('#bp_m', 'M-Pesa');
    await p.fill('#bp_mref', 'sjk4abc123');
    await p.click('#modalBox button:has-text("Save and mark delivered")');
    let x = await B('b1');
    assert.deepEqual([x.status, x.bal, x.deposit, await stock()], ['Picked', 350, 400, 900]);
    let inc = await ev(() => DB.income[DB.income.length - 1]);
    assert.deepEqual(
      [inc.amount, inc.method, inc.mpesa, inc.bookingId, inc.date],
      [250, 'M-Pesa', 'SJK4ABC123', 'b1', '2026-12-23']
    );
    // the rest can be received later; a second Delivered takes no more stock
    await ev(() => bookSet('b1', 'Picked'));
    assert.equal(await stock(), 900);
    await p.selectOption('#bk_st', 'owe');
    assert(
      /Owes/.test(await text('#book_tbl')) &&
        (await ev(() => document.querySelectorAll('.bkCard').length)) === 2
    );
    await p.click('.bkCard:has-text("Owes") button:has-text("Receive balance")');
    await p.click('#modalBox button:has-text("Paid in full")');
    await p.click('#modalBox .btn:has-text("Save")');
    assert.equal((await B('b1')).bal, 0);
    // nothing paid is allowed, and stays owed
    await ev(() => bookSet('b3', 'Picked'));
    await p.fill('#bp_amt', '0');
    await p.click('#modalBox button:has-text("Save and mark picked up")');
    x = await B('b3');
    assert.deepEqual([x.status, x.bal, await stock()], ['Picked', 700, 800]);
    // fully paid: no question. Undo puts the stock back
    await p.selectOption('#bk_st', '');
    await ev(() => bookSet('b2', 'Picked'));
    assert.deepEqual([(await B('b2')).status, await stock()], ['Picked', 700]);
    await ev(() => bookSet('b2', 'Ready'));
    assert.deepEqual([(await B('b2')).status, await stock()], ['Ready', 800]);

    /* 2. Deleting a booking asks about its money, and removes only its own */
    const total = () => ev(() => DB.income.reduce((a, i) => a + i.amount, 0));
    const before = await total();
    await ev(() => bookDel('b2'));
    assert(/KES 1,000/.test(await text('#modalBox')));
    await p.click('#modalBox .btn.red');
    assert.equal(await total(), before - 1000);
    assert.equal(await ev(() => DB.income.filter((i) => / — Paid$/.test(i.src)).length), 1);

    /* 3. Save a booking: the form empties, so a second tap saves nothing */
    await ev(() => {
      go('book');
      document.getElementById('b_custq').value = 'Martin';
      const s = document.querySelector('.bi_item');
      s.value = 'i1';
      bItemAuto(s);
      document.querySelector('.bi_qty').value = 15;
      document.getElementById('b_dep').value = 150;
      document.getElementById('b_depm').value = 'Bank';
      saveBook();
    });
    inc = await ev(() => DB.income[DB.income.length - 1]);
    assert.deepEqual([inc.amount, inc.method], [150, 'Bank']);
    const nb = await ev(() => DB.bookings.length);
    await ev(() => saveBook());
    assert.equal(await ev(() => DB.bookings.length), nb, 'second tap saves nothing');
    await fits('bookings');

    /* 4. Order book by day */
    await ev(() => ((TAB.sales = 1), go('sales')));
    const orders = () =>
      ev(() =>
        filteredOrders()
          .map((o) => o.no)
          .join()
      );
    assert.equal(await orders(), 'RCP-0001,RCP-0002,RCP-0003,RCP-0004,RCP-0005', 'starts on this month');
    assert(
      /Tue 22 Dec/.test(await text('#ob_days')) &&
        /2 sales/.test(await text('#ob_days')) &&
        /900/.test(await text('#ob_days'))
    );
    await shot('orders');
    await p.click('#ob_days button:has-text("Tue 22 Dec")');
    assert.equal(await orders(), 'RCP-0003,RCP-0004');
    assert(/owed KES 100/.test(await text('#ob_tbl')));
    await p.click('#ob_prev');
    assert.equal(await orders(), 'RCP-0002');
    await p.click('button:has-text("Today")');
    assert.equal(await orders(), 'RCP-0005');
    await p.click('button:has-text("Yesterday")');
    assert.equal(await orders(), 'RCP-0003,RCP-0004');
    await ev(() => (document.activeElement.blur(), syncRefreshView()));
    assert.equal(await orders(), 'RCP-0003,RCP-0004', 'a sync keeps the day');
    await p.click('button:has-text("This week")');
    assert.equal(await orders(), 'RCP-0002,RCP-0003,RCP-0004,RCP-0005');
    await p.click('button:has-text("This month")');
    await p.click('#ob_prev');
    assert.equal(await orders(), 'RCP-0000');
    await p.click('button:has-text("All dates")');
    assert.equal((await orders()).split(',').length, 6);
    await fits('order book');

    /* 5. Attendance: 8 am to 4 pm unless changed */
    await ev(() => (go('att'), markAtt('e1', 'Present')));
    assert.deepEqual([await p.inputValue('#at_in'), await p.inputValue('#at_out')], ['08:00', '16:00']);
    await p.click('#modalBox button[onclick^="attSave"]');
    const a = await ev(() => DB.att[DB.att.length - 1]);
    assert.deepEqual([a.in, a.out], ['08:00', '16:00']);
    assert(/in 08:00 · out 16:00/.test(await text('#a_today')));

    /* 6. Weekly expenses */
    await ev(() => go('acc'));
    const cats = await ev(() =>
      [...document.querySelectorAll('#exw tr[data-cat]')].map((r) => r.getAttribute('data-cat'))
    );
    assert.equal(cats.length, 16);
    assert(!cats.some((c) => /mari/i.test(c)));
    assert(/21 Dec – 27 Dec 2026/.test(await text('#exw')) && (await p.isDisabled('#exw_next')));
    assert(/Payroll has already recorded KES 5,000/.test(await text('#exw')));
    const row = (c) => p.locator(`#exw tr[data-cat="${c}"]`);
    await row('Seed').locator('.exw_amt').fill('4500');
    await row('Meals').locator('.exw_amt').fill('1200');
    await row('Meals').locator('.exw_note').fill('Lunch');
    assert(/5,700/.test(await text('#exw_total')));
    // another entry on the page does not lose what is typed
    await p.fill('#ex_amt', '99');
    await p.click('button[onclick="expAdd()"]');
    assert.equal(await row('Seed').locator('.exw_amt').inputValue(), '4500');
    await p.click('button:has-text("Save this week")');
    const wk = () =>
      ev(() => DB.exp.filter((e) => e.week).map((e) => [e.week, e.date, e.cat, e.amount, e.desc]));
    assert.deepEqual(await wk(), [
      ['2026-12-21', '2026-12-23', 'Seed', 4500, ''],
      ['2026-12-21', '2026-12-23', 'Meals', 1200, 'Lunch']
    ]);
    // correcting a week changes its records instead of adding new ones
    await row('Seed').locator('.exw_amt').fill('5000');
    await row('Meals').locator('.exw_amt').fill('');
    await row('Meals').locator('.exw_note').fill('');
    await p.click('button:has-text("Save this week")');
    assert.deepEqual(await wk(), [['2026-12-21', '2026-12-23', 'Seed', 5000, '']]);
    // an earlier week counts on its Sunday
    await p.click('#exw_prev');
    assert.equal(await row('Seed').locator('.exw_amt').inputValue(), '');
    await row('Orchard').locator('.exw_amt').fill('700');
    answer = false;
    await p.click('#exw_prev');
    answer = true;
    assert(
      /not saved/.test(said.pop()) && /14 Dec – 20 Dec/.test(await text('#exw')),
      'warns before leaving'
    );
    await p.click('button:has-text("Save this week")');
    assert.deepEqual((await wk())[1], ['2026-12-14', '2026-12-20', 'Orchard', 700, '']);
    assert(/Orchard/.test(await ev(() => JSON.stringify(expByCat('2026-12')))));
    await shot('expenses');
    await fits('accounting');
    assert.deepEqual(errs, []);
    await ctx.close();
    console.log('money', width, 'OK');
  }
  await b.close();
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
