// End-to-end test: finding what was planted and filling in forgotten sowing records.
// Day and week arrows, search over every date, saving into an old month, no double saving,
// date checks, and a sync that must not move the page to another date.
const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

(async () => {
  const b = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  for (const [who, width] of [
    ['sowing', 390],
    ['loise', 1280]
  ]) {
    const ctx = await b.newContext({ viewport: { width, height: 900 }, timezoneId: 'America/New_York' });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript((r) => {
      window.Chart = function () {
        return { destroy() {} };
      };
      // Wed 23 December 2026, 01:30 in Nairobi (still the 22nd in New York)
      const now = Date.parse('2026-12-22T22:30:00Z'),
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
      localStorage.setItem('mk_session_v3', JSON.stringify({ role: r, u: r }));
    }, who);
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
    await p.evaluate(() => {
      DB.sowing = [
        { id: 'a', date: '2026-11-29', variety: 'Terminator', qty: 100, unit: 'seeds', status: 'Growing' },
        { id: 'b', date: '2026-12-01', variety: 'Queen F1', qty: 40, unit: 'seeds', status: 'Growing' },
        {
          id: 'c',
          date: '2026-11-30',
          variety: 'Terminator',
          qty: 60,
          unit: 'seeds',
          by: 'Benta',
          status: 'Growing'
        },
        { id: 'd', date: '2026-12-14', variety: 'Kilimo', qty: 400, unit: 'seeds', status: 'Growing' }
      ];
      saveDB();
      go('sow');
    });
    const val = (s) => p.inputValue(s);
    const text = (s) => p.innerText(s);
    const fill = async (rows) => {
      for (let i = 0; i < rows.length; i++) {
        if (i) await p.click('text=+ Product');
        const tr = p.locator('#s_items tr').nth(i);
        await tr.locator('.si_custom').fill(rows[i][0]);
        await tr.locator('.si_qty').fill(String(rows[i][1]));
      }
    };
    const count = () => p.evaluate(() => DB.sowing.length);

    // 1. Arrows on the form's date
    assert.equal(await val('#s_date'), '2026-12-23', 'starts at today in Nairobi');
    assert(await p.isDisabled('#s_next'), 'no planting in the future');
    for (let i = 0; i < 8; i++) await p.click('#s_prev');
    assert.equal(await val('#s_date'), '2026-12-15');
    assert(
      /Tuesday,? 15 December 2026/.test(await text('#s_dinfo')) && /8 days ago/.test(await text('#s_dinfo'))
    );

    // 2. A forgotten record: saved on the day picked, and shown straight away
    await fill([
      ['Pretoria', 9000],
      ['Faida', 3000]
    ]);
    await p.click('button[onclick="saveSow()"]');
    assert.equal(await count(), 6);
    assert(/2 products planted on Tue 15 Dec 2026/.test(said.pop()));
    assert.equal(await p.evaluate(() => DB.sowing.filter((s) => s.date === '2026-12-15').length), 2);
    assert(
      /Pretoria/.test(await text('#sw_day')) && /12,000/.test(await text('#sw_day')),
      'the day is shown'
    );
    assert(/Pretoria \(9,000 seeds\)/.test(await text('#s_dinfo')), 'the form says what is already recorded');

    // 3. Tapping Save again records nothing; typing the same thing again asks first
    await p.click('button[onclick="saveSow()"]');
    assert.equal(await count(), 6, 'second tap saves nothing');
    await fill([['PRETORIA', 9000]]);
    answer = false;
    await p.click('button[onclick="saveSow()"]');
    answer = true;
    assert(/Already recorded for Tue 15 Dec 2026/.test(said.pop()));
    assert.equal(await count(), 6);

    // 4. One bad row stops the whole save, so nothing is half saved
    await p.evaluate(() => go('sow'));
    await fill([
      ['Good', 10],
      ['No quantity', 0]
    ]);
    await p.click('button[onclick="saveSow()"]');
    assert(/No quantity/.test(said.pop()));
    assert.equal(await count(), 6);
    await p.evaluate(() => (document.querySelectorAll('#s_items tr')[1].remove(), sowSetDate('0026-12-05')));
    await p.click('button[onclick="saveSow()"]');
    assert(/real date/.test(said.pop()));
    await p.evaluate(() => {
      sowSetDate('2026-11-27');
      document.querySelector('.si_ready').value = '2026-11-02';
    });
    await p.click('button[onclick="saveSow()"]');
    assert(/cannot be ready/.test(said.pop()));
    assert.equal(await count(), 6);

    // 5. An old month: every list follows the saved record there
    await p.evaluate(() => (document.querySelector('.si_ready').value = ''));
    await p.click('button[onclick="saveSow()"]');
    assert.equal(await count(), 7);
    assert.equal(await val('#s_m'), '2026-11');
    assert(/Good/.test(await text('#sow_tbl')), 'the record is in the list on screen');
    const dates = await p.evaluate(() =>
      [...document.querySelectorAll('#sow_tbl td:first-child')].map((x) => x.innerText)
    );
    assert.deepEqual(dates, ['Mon 30 Nov 2026', 'Sun 29 Nov 2026', 'Fri 27 Nov 2026'], 'newest first');

    // 6. A sync redraw keeps the dates; leaving the page and coming back starts at today
    await p.evaluate(() => (document.activeElement.blur(), syncRefreshView()));
    assert.deepEqual(
      [await val('#s_date'), await val('#s_m')],
      ['2026-11-27', '2026-11'],
      'sync keeps the dates'
    );
    assert.equal(await p.evaluate(() => SOW.day), '2026-11-27');
    await p.evaluate(() => (go('prop'), go('sow')));
    assert.equal(await val('#s_date'), '2026-12-23');

    // 7. Day arrows, the jump over empty days, and search over every date
    await p.click('#sw_prev');
    assert.equal(await p.evaluate(() => SOW.day), '2026-12-22');
    assert(/Nothing recorded/.test(await text('#sw_day')));
    await p.click('#sw_day button:has-text("Tue 15 Dec 2026")');
    assert(/Faida/.test(await text('#sw_day')));
    await p.click('#sw_next');
    assert.equal(await p.evaluate(() => SOW.day), '2026-12-16');
    await p.fill('#sw_q', 'termin');
    assert(/2 records · 160 seeds/.test(await text('#sw_day')), await text('#sw_day'));
    await p.fill('#sw_q', 'benta');
    assert(/1 record /.test(await text('#sw_day')));
    await p.click('#sw_day .saDate');
    assert.equal(await p.evaluate(() => SOW.day), '2026-11-30', 'a result opens its day');
    await p.click('#sw_day button:has-text("Add a forgotten record")');
    assert.equal(await val('#s_date'), '2026-11-30');

    // 8. Weeks: separate card, whole weeks Monday to Sunday across months
    assert(/21 Dec – 27 Dec 2026/.test(await text('#sw_week')));
    for (let i = 0; i < 3; i++) await p.click('#sw_week button[title="Week before"]');
    const wk = await text('#sw_week');
    assert(
      /30 Nov – 6 Dec 2026/.test(wk) && /100 seeds this week/.test(wk) && /week before: 110/.test(wk),
      wk
    );
    assert.equal(
      await p.evaluate(() => document.querySelectorAll('#sw_week .saBars button.saBar').length),
      7
    );

    // 8b. Every crop is listed (not only the biggest), and spellings that differ in capitals are one
    await p.evaluate(() => {
      window.keepSow = DB.sowing.slice();
      for (let i = 0; i < 20; i++)
        DB.sowing.push({
          id: 'z' + i,
          date: '2026-12-10',
          variety: 'Crop ' + i,
          qty: 5,
          unit: 'seeds',
          status: 'Growing'
        });
      DB.sowing.push({
        id: 'zz',
        date: '2026-12-10',
        variety: 'CROP 3',
        qty: 5,
        unit: 'trays',
        cells: 200,
        seedCompany: 'Simlaw',
        status: 'Growing'
      });
      DB.cat.push({ id: 'cc', group: 'Melon', name: 'Rare One', price: 1, days: 21 });
      document.getElementById('sa_m').value = '2026-12';
      sowRefresh();
    });
    const month = await text('#sa_body');
    for (let i = 0; i < 20; i++)
      assert(new RegExp('Crop ' + i + '\\b', 'i').test(month), 'Crop ' + i + ' is listed');
    assert.equal((month.match(/crop 3\b/gi) || []).length, 1);
    // 8c. Search fills the row from what is already listed
    await p.evaluate(() => sowSetDate('2026-12-10'));
    await p.click('#s_items button:has-text("Search")');
    await p.fill('#sp_q', 'crop 3');
    await p.click('#sp_res .ppRow');
    const row = () =>
      p.evaluate(() =>
        ['.si_custom', '.si_unit', '.si_cells', '.si_ready'].map(
          (q) => document.querySelector('#s_items ' + q).value
        )
      );
    assert.deepEqual(await row(), ['CROP 3', 'trays', '200', '']);
    assert.equal(await val('#s_company'), 'Simlaw');
    await p.click('#s_items button:has-text("Search")');
    await p.fill('#sp_q', 'rare');
    await p.click('#sp_res .ppRow');
    assert.equal((await row())[3], '2026-12-31', 'a catalogue crop fills its ready date');
    assert(/Rare One/.test((await row())[0]));
    await p.evaluate(() => sowSetDate('2026-12-09'));
    assert.equal((await row())[3], '2026-12-30', 'and it moves with the planting date');
    await p.click('#s_items button:has-text("Search")');
    await p.fill('#sp_q', 'Brand new');
    await p.click('#sp_res .ppRow:has-text("Brand new")');
    assert.equal((await row())[0], 'Brand new');
    assert.equal((await row())[3], '', 'the ready date of the other crop does not stay');
    await p.evaluate(() => {
      DB.sowing = window.keepSow;
      DB.cat = DB.cat.filter((c) => c.id !== 'cc');
      saveDB();
      go('sow');
    });

    // 9. Pop-up arrows, and deleting asks first
    await p.evaluate(() => sowDayDetail('2026-12-15'));
    await p.click('#modalBox button[aria-label="Day before"]');
    assert(/Kilimo/.test(await text('#modalBox')));
    await p.evaluate(() => (closeModal(), sowDel('d')));
    assert(/Kilimo/.test(await text('#modalBox')));
    assert.equal(await count(), 7, 'not deleted before confirming');
    await p.click('#modalBox .btn.red');
    assert.equal(await count(), 6);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(wide <= 0, 'nothing runs off the side: ' + wide);
    if (process.env.SHOTS) {
      await p.evaluate(
        () => (
          go('sow'),
          sowGoDay('2026-12-15'),
          sowSetDate('2026-12-15'),
          sowGoWeek('2026-12-15'),
          window.scrollTo(0, 0)
        )
      );
      await p.waitForTimeout(500);
      await p.screenshot({ path: process.env.SHOTS + '/sow_' + who + '.png', fullPage: true });
    }
    assert.deepEqual(errs, []);
    await ctx.close();
    console.log('sowing days', who, 'OK');
  }
  await b.close();
})().catch((e) => {
  console.error('FAIL', e);
  process.exit(1);
});
