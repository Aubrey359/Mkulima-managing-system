/* ================= SOWING ANALYTICS =================
 How many seeds were planted per day and per week, who planted them and which crops.
 Seeds = the quantity for entries in seeds; trays × cells for entries in trays with a tray size.
 Entries that cannot be counted as seeds (grams, trays without a size) are listed, not guessed. */
// Where the person is looking: one day, one week, and what they are searching for
var SOW = { day: '', week: '', q: '' };
function sowL(en, sw) {
  return LANG === 'sw' ? sw : en;
}
// "Tue 15 Dec 2026": the weekday and month in words, so day and month can't be mixed up
function sowDayName(ds, long) {
  if (!sowDateOk(ds)) return ds || '—';
  return utcDay(ds)
    .toLocaleDateString(LANG === 'sw' ? 'sw-KE' : 'en-GB', {
      timeZone: 'UTC',
      weekday: long ? 'long' : 'short',
      day: 'numeric',
      month: long ? 'long' : 'short',
      year: 'numeric'
    })
    .replace(',', '');
}
// A real date in a sensible year (typing can leave years such as 0026)
function sowDateOk(ds) {
  if (!/^\d{4}-\d\d-\d\d$/.test(ds || '')) return false;
  return +ds.slice(0, 4) >= 2015 && +ds.slice(0, 4) <= 2060 && addDays(ds, 0) === ds;
}
function sowAgo(ds) {
  var n = Math.round((utcDay(today()) - utcDay(ds)) / 86400000);
  if (!n) return sowL('today', 'leo');
  if (n === 1) return sowL('yesterday', 'jana');
  if (n === -1) return sowL('tomorrow', 'kesho');
  return n > 0
    ? sowL(n + ' days ago', 'siku ' + n + ' zilizopita')
    : sowL('in ' + -n + ' days', 'baada ya siku ' + -n);
}
function sowNewest(a, b) {
  return String(b.date || '').localeCompare(String(a.date || ''));
}
function sowOn(ds) {
  return DB.sowing.filter(function (s) {
    return s.date === ds;
  });
}
function sowSum(list) {
  return list.reduce(function (a, s) {
    return a + (sowSeeds(s) || 0);
  }, 0);
}

// The name to count a crop under: "KILIMO" and "Kilimo" are one line, under the first spelling met
function sowCrop(map, name) {
  var n = String(name || '—').trim(),
    k = n.toLowerCase();
  return (
    Object.keys(map).find(function (x) {
      return x.toLowerCase() === k;
    }) || n
  );
}

/* ---------- Search and autofill: everything sown before, in stock or in the catalogue ---------- */
function sowNames() {
  var seen = {},
    out = [];
  var add = function (name, o) {
    var k = String(name || '')
      .trim()
      .toLowerCase();
    if (!k) return;
    if (seen[k]) {
      for (var f in o) if (seen[k][f] === undefined) seen[k][f] = o[f];
      return;
    }
    seen[k] = o;
    o.name = String(name).trim();
    out.push(o);
  };
  // Newest first; on one day the record added last comes first
  DB.sowing
    .slice()
    .reverse()
    .sort(sowNewest)
    .forEach(function (s) {
      add(s.variety, { last: s });
    });
  DB.inv.forEach(function (i) {
    if (i.cat === 'Seeds' || i.cat === 'Seedlings') add(invLabel(i), { inv: i });
  });
  DB.cat.forEach(function (c) {
    if (!isManure(c.name)) add(catLabel(c), { cat: c });
  });
  return out;
}
var SOWP = { tr: null, list: [] };
function sFind(btn) {
  SOWP.tr = btn.closest('tr');
  openModal(
    '<h3><svg class="ic"><use href="#i-search"/></svg> ' +
      sowL('Find a crop to sow', 'Tafuta zao la kupanda') +
      '</h3><input id="sp_q" type="search" autocomplete="off" placeholder="' +
      sowL('Type a crop or variety…', 'Andika zao au aina…') +
      '" oninput="sowPickList()"><div id="sp_res" style="max-height:52vh;overflow:auto;margin-top:8px"></div>'
  );
  sowPickList();
  document.getElementById('sp_q').focus();
}
function sowPickList() {
  var q = document.getElementById('sp_q').value.trim();
  SOWP.list = sowNames().filter(function (o) {
    return o.name.toLowerCase().indexOf(q.toLowerCase()) >= 0;
  });
  document.getElementById('sp_res').innerHTML =
    SOWP.list
      .map(function (o, n) {
        return (
          '<div class="ppRow" onclick="sowPick(' +
          n +
          ')"><b>' +
          esc(o.name) +
          '</b><br><small>' +
          (o.last
            ? sowL('Last sown ', 'Ilipandwa mwisho ') +
              sowDayName(o.last.date) +
              ' · ' +
              num(o.last.qty).toLocaleString() +
              ' ' +
              esc(o.last.unit)
            : o.inv
              ? sowL('In stock', 'Ipo stoo')
              : sowL('In the catalogue', 'Ipo kwenye katalogi')) +
          '</small></div>'
        );
      })
      .join('') +
    (q &&
    !SOWP.list.some(function (o) {
      return o.name.toLowerCase() === q.toLowerCase();
    })
      ? '<div class="ppRow" onclick="sowPick(-1)"><b>+ “' +
        esc(q) +
        '”</b><br><small>' +
        sowL('Use this new name', 'Tumia jina hili jipya') +
        '</small></div>'
      : '');
}
function sowPick(n) {
  var name = n < 0 ? document.getElementById('sp_q').value.trim() : SOWP.list[n].name;
  closeModal();
  if (!SOWP.tr || !SOWP.tr.isConnected) return;
  SOWP.tr.querySelector('.si_custom').value = name;
  sowFill(SOWP.tr);
  SOWP.tr.querySelector('.si_qty').focus();
}
// Fill the row from what is already listed under that name. The quantity is always typed.
function sowFill(tr) {
  var k = tr.querySelector('.si_custom').value.trim().toLowerCase(),
    o = sowNames().find(function (x) {
      return x.name.toLowerCase() === k;
    });
  tr.querySelector('.si_var').value = o && o.inv ? o.inv.id : '';
  // A ready date filled in for another crop does not stay behind
  var auto = tr.querySelector('.si_ready');
  if (auto.dataset.auto && auto.value === auto.dataset.auto) auto.value = '';
  auto.dataset.auto = '';
  auto.dataset.days = '';
  if (!o) return;
  var last = o.last,
    unit = tr.querySelector('.si_unit'),
    ready = tr.querySelector('.si_ready'),
    planted = document.getElementById('s_date').value;
  if (last) {
    unit.value = last.unit;
    tr.querySelector('.si_cells').value = num(last.cells) || '';
    sUnitToggle(unit);
    var co = document.getElementById('s_company');
    if (co && !co.value && last.seedCompany) co.value = last.seedCompany;
  }
  // Days to be ready, when Loise has entered them in the catalogue
  if (!ready.value && o.cat && num(o.cat.days) > 0 && sowDateOk(planted)) {
    ready.value = ready.dataset.auto = addDays(planted, num(o.cat.days));
    ready.dataset.days = num(o.cat.days);
  }
}

/* ---------- The date on the sowing form ---------- */
function sowSetDate(ds) {
  document.getElementById('s_date').value = ds;
  sowDateShow();
}
function sowStepDate(n) {
  var v = document.getElementById('s_date').value;
  sowSetDate(sowDateOk(v) ? addDays(v, n) : today());
}
// Under the date: the day in words, how long ago it was, and what is already recorded for it
function sowDateShow() {
  var el = document.getElementById('s_dinfo');
  if (!el) return;
  var ds = document.getElementById('s_date').value;
  document.getElementById('s_next').disabled = ds >= today();
  // Ready dates that were worked out from the planting date move with it
  if (sowDateOk(ds))
    document.querySelectorAll('#s_items .si_ready').forEach(function (r) {
      if (r.dataset.days && r.value === r.dataset.auto)
        r.value = r.dataset.auto = addDays(ds, num(r.dataset.days));
    });
  if (!sowDateOk(ds)) {
    el.innerHTML = '<span class="badge r">' + sowL('Pick a real date', 'Chagua tarehe sahihi') + '</span>';
    return;
  }
  var list = sowOn(ds);
  el.innerHTML =
    '<b>' +
    sowDayName(ds, true) +
    '</b> <span class="badge ' +
    (ds === today() ? 'g' : 'a') +
    '">' +
    (ds < today() ? sowL('Old record', 'Rekodi ya zamani') + ' · ' : '') +
    sowAgo(ds) +
    '</span><br><small>' +
    (list.length
      ? sowL('Already recorded for this day: ', 'Tayari imerekodiwa siku hii: ') +
        list
          .map(function (s) {
            return esc(s.variety) + ' (' + num(s.qty).toLocaleString() + ' ' + esc(s.unit) + ')';
          })
          .join(', ')
      : sowL('Nothing recorded for this day yet.', 'Hakuna rekodi ya siku hii bado.')) +
    '</small>';
}
// Fill in a forgotten record: put the form on that day and bring it into view
function sowAddOn(ds) {
  if (!document.getElementById('s_date')) return;
  sowSetDate(ds);
  var el = document.getElementById('s_date');
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.getElementById('s_var').focus({ preventScroll: true });
}

/* ---------- Find what was planted: one day at a time, or search every date ---------- */
function sowDayCard() {
  return (
    '<div class="card"><h3><svg class="ic"><use href="#i-search"/></svg> ' +
    sowL('Find what was planted', 'Tafuta kilichopandwa') +
    '</h3><input type="search" id="sw_q" oninput="SOW.q=this.value;rSowDay()" value="' +
    esc(SOW.q) +
    '" placeholder="' +
    sowL('Search all dates: crop, person or seed company…', 'Tafuta tarehe zote: zao, mtu au kampuni…') +
    '"><div id="sw_day"></div></div>'
  );
}
function sowGoDay(ds) {
  if (!sowDateOk(ds)) return;
  SOW.day = ds;
  SOW.q = '';
  var q = document.getElementById('sw_q');
  if (q) q.value = '';
  rSowDay();
}
function sowItem(s) {
  var n = sowSeeds(s);
  return (
    '<div class="saItem"><div><b>' +
    esc(s.variety) +
    '</b><br><small class="muted">' +
    num(s.qty).toLocaleString() +
    ' ' +
    esc(s.unit) +
    (s.unit === 'trays' && num(s.cells) ? ' × ' + s.cells + '-cell' : '') +
    (s.by ? ' · ' + sowL('by ', 'na ') + esc(s.by) : '') +
    (s.seedCompany ? ' · ' + esc(s.seedCompany) : '') +
    ' · ' +
    esc(s.status || '') +
    (s.ready ? ' · ' + sowL('ready ', 'tayari ') + sowDayName(s.ready) : '') +
    '</small></div><div class="saAct"><b>' +
    (n === null ? '?' : n.toLocaleString()) +
    '</b><button class="btn gray sm" onclick="editSow(\'' +
    s.id +
    '\')">' +
    sowL('Edit', 'Hariri') +
    '</button><button class="btn red sm" aria-label="Delete" onclick="sowDel(\'' +
    s.id +
    '\')">x</button></div></div>'
  );
}
function rSowDay() {
  var el = document.getElementById('sw_day');
  if (!el) return;
  var q = SOW.q.trim().toLowerCase();
  if (q) {
    var hits = DB.sowing
      .filter(function (s) {
        return (
          (s.variety + ' ' + (s.by || '') + ' ' + (s.seedCompany || '') + ' ' + (s.notes || ''))
            .toLowerCase()
            .indexOf(q) >= 0
        );
      })
      .sort(sowNewest);
    var h =
      '<p class="mt"><b>' +
      hits.length +
      '</b> ' +
      sowL(hits.length === 1 ? 'record' : 'records', 'rekodi') +
      ' · <b>' +
      sowSum(hits).toLocaleString() +
      '</b> ' +
      sowL('seeds in total', 'mbegu jumla') +
      '</p>';
    var last = null;
    hits.slice(0, 100).forEach(function (s) {
      if (s.date !== last)
        h +=
          '<button class="saDate" onclick="sowGoDay(\'' +
          s.date +
          '\')">' +
          sowDayName(s.date) +
          ' <small>' +
          (sowDateOk(s.date) ? sowAgo(s.date) : '') +
          '</small></button>';
      last = s.date;
      h += sowItem(s);
    });
    if (hits.length > 100)
      h += '<p class="muted">' + sowL('Showing the newest 100.', 'Zinaonyeshwa 100 mpya.') + '</p>';
    el.innerHTML = h;
    return;
  }
  var ds = SOW.day,
    list = sowOn(ds),
    before = '',
    after = '';
  DB.sowing.forEach(function (s) {
    if (!sowDateOk(s.date)) return;
    if (s.date < ds && s.date > before) before = s.date;
    if (s.date > ds && (!after || s.date < after)) after = s.date;
  });
  var jump = function (d, label) {
    return d
      ? '<button class="btn gray sm" onclick="sowGoDay(\'' +
          d +
          '\')">' +
          label +
          ' ' +
          sowDayName(d) +
          '</button> '
      : '';
  };
  el.innerHTML =
    '<div class="dayNav mt"><button class="btn gray" id="sw_prev" title="Day before" aria-label="Day before" onclick="sowGoDay(addDays(SOW.day,-1))">‹</button><input type="date" value="' +
    ds +
    '" onchange="sowGoDay(this.value)"><button class="btn gray" id="sw_next" title="Day after" aria-label="Day after" onclick="sowGoDay(addDays(SOW.day,1))">›</button><button class="btn amber" onclick="sowGoDay(today())">' +
    sowL('Today', 'Leo') +
    '</button></div><div class="dayInfo"><b>' +
    sowDayName(ds, true) +
    '</b> <span class="badge ' +
    (ds === today() ? 'g' : 'a') +
    '">' +
    sowAgo(ds) +
    '</span></div>' +
    (list.length
      ? '<p><b>' +
        sowSum(list).toLocaleString() +
        '</b> ' +
        sowL('seeds planted', 'mbegu zilizopandwa') +
        '</p>' +
        list.map(sowItem).join('')
      : '<p class="muted">' +
        sowL('Nothing recorded for this day.', 'Hakuna rekodi ya siku hii.') +
        '</p><div class="rowflex">' +
        jump(before, '‹') +
        jump(after, '›') +
        '</div>') +
    (ds <= today()
      ? '<div class="mt"><button class="btn sm" onclick="sowAddOn(\'' +
        ds +
        '\')"><svg class="ic"><use href="#i-sprout"/></svg> ' +
        (ds < today()
          ? sowL('Add a forgotten record for this day', 'Ongeza rekodi iliyosahaulika')
          : sowL('Record a sowing', 'Rekodi upandaji')) +
        '</button></div>'
      : '');
}
// Day arrows for the two day pop-ups
function sowModalNav(fn, ds) {
  return (
    '<div class="dayNav"><button class="btn gray" aria-label="Day before" onclick="' +
    fn +
    "('" +
    addDays(ds, -1) +
    '\')">‹</button><button class="btn gray" aria-label="Day after" onclick="' +
    fn +
    "('" +
    addDays(ds, 1) +
    '\')">›</button></div>'
  );
}

/* ---------- Seeds planted per week: its own card, one week at a time, Monday to Sunday ---------- */
function sowWeekCard() {
  return (
    '<div class="card"><h3><svg class="ic"><use href="#i-chart"/></svg> ' +
    sowL('Seeds planted per week', 'Mbegu zilizopandwa kwa wiki') +
    '</h3><div id="sw_week"></div></div>'
  );
}
function sowGoWeek(ds) {
  SOW.week = sowWeekStart(ds);
  rSowWeek();
}
function sowWeekSum(start) {
  var end = addDays(start, 6);
  return sowSum(
    DB.sowing.filter(function (s) {
      return s.date >= start && s.date <= end;
    })
  );
}
function sowSpan(start) {
  var f = function (d) {
    return sowDayName(d)
      .replace(/^\S+ /, '')
      .replace(/ \d{4}$/, '');
  };
  return f(start) + ' – ' + f(addDays(start, 6)) + ' ' + addDays(start, 6).slice(0, 4);
}
function rSowWeek() {
  var el = document.getElementById('sw_week');
  if (!el) return;
  var start = SOW.week,
    now = sowWeekStart(today()),
    tot = sowWeekSum(start),
    prev = sowWeekSum(addDays(start, -7)),
    crops = {},
    max = 1,
    days = [];
  for (var i = 0; i < 7; i++) {
    var ds = addDays(start, i),
      list = sowOn(ds),
      n = sowSum(list);
    list.forEach(function (s) {
      var c = sowCrop(crops, s.variety);
      if (sowSeeds(s) !== null) crops[c] = (crops[c] || 0) + sowSeeds(s);
    });
    max = Math.max(max, n);
    days.push({ ds: ds, n: n });
  }
  var recent = '';
  for (var w = 0; w < 6; w++) {
    var ws = addDays(now, -7 * w);
    recent +=
      '<button class="saDate' +
      (ws === start ? ' on' : '') +
      '" onclick="sowGoWeek(\'' +
      ws +
      '\')">' +
      sowSpan(ws) +
      ' <b>' +
      sowWeekSum(ws).toLocaleString() +
      '</b></button>';
  }
  el.innerHTML =
    '<div class="dayNav"><button class="btn gray" title="Week before" aria-label="Week before" onclick="sowGoWeek(addDays(SOW.week,-7))">‹</button><b class="dayNavT">' +
    sowSpan(start) +
    '</b><button class="btn gray" title="Week after" aria-label="Week after" onclick="sowGoWeek(addDays(SOW.week,7))"' +
    (start >= now ? ' disabled' : '') +
    '>›</button><button class="btn amber" onclick="sowGoWeek(today())">' +
    sowL('This week', 'Wiki hii') +
    '</button></div><p class="mt"><b class="saBig">' +
    tot.toLocaleString() +
    '</b> ' +
    sowL('seeds this week', 'mbegu wiki hii') +
    ' <small class="muted">· ' +
    sowL('week before: ', 'wiki iliyopita: ') +
    prev.toLocaleString() +
    '</small></p><div class="saBars">' +
    days
      .map(function (d) {
        return (
          '<button class="saBar" title="' +
          sowDayName(d.ds) +
          ': ' +
          d.n.toLocaleString() +
          ' seeds" onclick="sowDayDetail(\'' +
          d.ds +
          '\')"><span class="saLbl">' +
          sowDayName(d.ds).replace(/ \d{4}$/, '') +
          '</span><span class="saTrack"><i style="width:' +
          Math.max(d.n ? 2 : 0, (d.n / max) * 100).toFixed(1) +
          '%"></i></span><b>' +
          d.n.toLocaleString() +
          '</b></button>'
        );
      })
      .join('') +
    '</div><div class="grid c2 mt"><div><h4 class="saH">' +
    sowL('Crops this week', 'Mazao wiki hii') +
    '</h4>' +
    sowBars(crops, 0) +
    '</div><div><h4 class="saH">' +
    sowL('Last 6 weeks', 'Wiki 6 zilizopita') +
    '</h4>' +
    recent +
    '</div></div>';
}
function sowSeeds(s) {
  var q = num(s.qty);
  if (s.unit === 'seeds') return q;
  if (s.unit === 'trays' && num(s.cells) > 0) return q * num(s.cells);
  return null;
}
// Short number for small calendar cells: 950, 8.9k, 27k (the full number is in the tooltip)
function sowShort(n) {
  if (n < 1000) return String(Math.round(n));
  if (n < 10000) return (Math.round(n / 100) / 10).toString().replace(/\.0$/, '') + 'k';
  return Math.round(n / 1000) + 'k';
}
function sowStatsCard() {
  return (
    '<div class="card"><h3><svg class="ic"><use href="#i-chart"/></svg> ' +
    sowL('Seeds planted per month', 'Mbegu zilizopandwa kwa mwezi') +
    '</h3>' +
    '<div class="saTools"><button class="btn gray sm" onclick="shiftMonth(\'sa_m\',-1,rSowStats)">‹</button><input type="month" id="sa_m" value="' +
    today().slice(0, 7) +
    '" onchange="rSowStats()"><button class="btn gray sm" onclick="shiftMonth(\'sa_m\',1,rSowStats)">›</button></div>' +
    '<div id="sa_body"></div></div>'
  );
}
// Monday of the week a date falls in
function sowWeekStart(ds) {
  var d = new Date(ds + 'T00:00:00Z');
  var back = (d.getUTCDay() + 6) % 7;
  return addDays(ds, -back);
}
function sowMonthData(m) {
  var days = {},
    who = {},
    crops = {},
    odd = [],
    total = 0;
  DB.sowing.forEach(function (s) {
    if (monthOf(s.date) !== m) return;
    var n = sowSeeds(s);
    if (n === null) {
      odd.push(s);
      return;
    }
    total += n;
    days[s.date] = (days[s.date] || 0) + n;
    var w = (s.by || '').trim() || 'Not recorded';
    who[w] = (who[w] || 0) + n;
    var c = sowCrop(crops, s.variety);
    crops[c] = (crops[c] || 0) + n;
  });
  return { days: days, who: who, crops: crops, odd: odd, total: total };
}
function rSowStats() {
  var el = document.getElementById('sa_body');
  if (!el) return;
  var m = document.getElementById('sa_m').value || today().slice(0, 7);
  var d = sowMonthData(m);
  var dayKeys = Object.keys(d.days).filter(function (k) {
    return d.days[k] > 0;
  });
  var best = dayKeys.reduce(function (b, k) {
    return !b || d.days[k] > d.days[b] ? k : b;
  }, '');
  var wk = sowWeeks(m);
  var thisWeek = wk.find(function (w) {
    return w.start === sowWeekStart(today());
  });
  var h =
    '<div class="grid c4 saStats"><div class="stat"><span>Seeds this month</span><b>' +
    d.total.toLocaleString() +
    '</b></div><div class="stat"><span>' +
    (thisWeek ? 'This week' : 'Days planted') +
    '</span><b>' +
    (thisWeek ? thisWeek.total.toLocaleString() : dayKeys.length) +
    '</b></div><div class="stat"><span>Average per planting day</span><b>' +
    (dayKeys.length ? Math.round(d.total / dayKeys.length).toLocaleString() : '0') +
    '</b></div><div class="stat"><span>Best day</span><b>' +
    (best
      ? d.days[best].toLocaleString() +
        '</b><small> on ' +
        best.slice(8) +
        '/' +
        best.slice(5, 7) +
        '</small>'
      : '—</b>') +
    '</div></div>';
  h += sowDayCal(m, d.days, wk);
  h +=
    '<div class="grid c2 mt"><div><h4 class="saH">Who planted</h4>' +
    sowBars(d.who, 0) +
    '</div><div><h4 class="saH">Crops planted (' +
    Object.keys(d.crops).length +
    ')</h4>' +
    sowBars(d.crops, 0) +
    '</div></div>';
  if (d.odd.length)
    h +=
      '<p class="saNote"><svg class="ic"><use href="#i-alert"/></svg> ' +
      d.odd.length +
      (d.odd.length === 1 ? ' entry is' : ' entries are') +
      ' not counted because the number of seeds is not known (' +
      d.odd
        .map(function (s) {
          return (
            esc(s.variety) +
            ': ' +
            num(s.qty).toLocaleString() +
            ' ' +
            s.unit +
            (s.unit === 'trays' ? ' with no tray size' : '')
          );
        })
        .join('; ') +
      '). Edit them in the list below to add the tray size, or change the unit to seeds.</p>';
  el.innerHTML = h;
}
// Weeks (Monday to Sunday) that touch the month, each with its whole total even when it starts
// or ends in another month
function sowWeeks(m) {
  var first = m + '-01',
    y = +m.slice(0, 4),
    mo = +m.slice(5, 7);
  var last = m + '-' + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0');
  var out = [];
  for (var w = sowWeekStart(first); w <= last; w = addDays(w, 7)) {
    var list = [];
    for (var i = 0; i < 7; i++) {
      list.push(addDays(w, i));
    }
    out.push({ start: w, end: addDays(w, 6), days: list, total: sowWeekSum(w) });
  }
  return out;
}
function sowLevel(n, max) {
  if (!n) return 0;
  var r = n / max;
  return r > 0.8 ? 5 : r > 0.6 ? 4 : r > 0.4 ? 3 : r > 0.2 ? 2 : 1;
}
function sowDayCal(m, days, wk) {
  var max = Math.max.apply(
    null,
    [1].concat(
      Object.keys(days).map(function (k) {
        return days[k];
      })
    )
  );
  var h =
    '<div class="saCal"><div class="saHd">Mon</div><div class="saHd">Tue</div><div class="saHd">Wed</div><div class="saHd">Thu</div><div class="saHd">Fri</div><div class="saHd">Sat</div><div class="saHd">Sun</div><div class="saHd">Week</div>';
  wk.forEach(function (w) {
    w.days.forEach(function (ds) {
      if (monthOf(ds) !== m) {
        h += '<div class="saDay out"></div>';
        return;
      }
      var n = days[ds] || 0;
      h +=
        '<button class="saDay l' +
        sowLevel(n, max) +
        (ds === today() ? ' today' : '') +
        '" title="' +
        ds +
        ': ' +
        n.toLocaleString() +
        ' seeds" onclick="sowDayDetail(\'' +
        ds +
        '\')"><span>' +
        +ds.slice(8) +
        '</span><b>' +
        (n ? sowShort(n) : '') +
        '</b></button>';
    });
    h +=
      '<div class="saWk" title="Week of ' +
      w.start +
      ': ' +
      w.total.toLocaleString() +
      ' seeds"><b>' +
      (w.total ? sowShort(w.total) : '—') +
      '</b></div>';
  });
  return (
    h +
    '</div><div class="saKey">Fewer <i class="saDay l1"></i><i class="saDay l2"></i><i class="saDay l3"></i><i class="saDay l4"></i><i class="saDay l5"></i> More &nbsp;·&nbsp; tap a day to see what was planted</div>'
  );
}
// Horizontal bars, one series: label, bar, value. limit > 0 keeps the biggest N.
function sowBars(map, limit, order) {
  var keys =
    order ||
    Object.keys(map).sort(function (a, b) {
      return map[b] - map[a];
    });
  if (limit && keys.length > limit) keys = keys.slice(0, limit);
  if (!keys.length) return '<p class="muted">' + t('nothing') + '</p>';
  var max = Math.max.apply(
    null,
    [1].concat(
      keys.map(function (k) {
        return map[k];
      })
    )
  );
  return (
    '<div class="saBars">' +
    keys
      .map(function (k) {
        return (
          '<div class="saBar" title="' +
          esc(k) +
          ': ' +
          map[k].toLocaleString() +
          ' seeds"><span class="saLbl">' +
          esc(k) +
          '</span><span class="saTrack"><i style="width:' +
          Math.max(map[k] ? 2 : 0, (map[k] / max) * 100).toFixed(1) +
          '%"></i></span><b>' +
          map[k].toLocaleString() +
          '</b></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function sowDayDetail(ds) {
  var list = sowOn(ds);
  openModal(
    sowModalNav('sowDayDetail', ds) +
      '<h3><svg class="ic"><use href="#i-sprout"/></svg> ' +
      sowDayName(ds, true) +
      '</h3><p style="margin:4px 0 10px"><b>' +
      sowSum(list).toLocaleString() +
      '</b> ' +
      sowL('seeds', 'mbegu') +
      '</p>' +
      (list.length
        ? list.map(sowItem).join('')
        : '<p class="muted">' +
          sowL('Nothing planted this day.', 'Hakuna kilichopandwa siku hii.') +
          '</p>') +
      '<div class="mt rowflex">' +
      (ds <= today()
        ? '<button class="btn sm" onclick="closeModal();sowAddOn(\'' +
          ds +
          '\')">' +
          sowL('Add a record for this day', 'Ongeza rekodi ya siku hii') +
          '</button>'
        : '') +
      '<button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
