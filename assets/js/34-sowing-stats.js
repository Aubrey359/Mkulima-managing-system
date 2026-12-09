/* ================= SOWING ANALYTICS =================
 How many seeds were planted per day and per week, who planted them and which crops.
 Seeds = the quantity for entries in seeds; trays × cells for entries in trays with a tray size.
 Entries that cannot be counted as seeds (grams, trays without a size) are listed, not guessed. */
var SOWA_MODE = 'day';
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
    '<div class="card"><h3><svg class="ic"><use href="#i-chart"/></svg> Seeds planted</h3>' +
    '<div class="saTools"><button class="btn gray sm" onclick="shiftMonth(\'sa_m\',-1,rSowStats)">‹</button><input type="month" id="sa_m" value="' +
    today().slice(0, 7) +
    '" onchange="rSowStats()"><button class="btn gray sm" onclick="shiftMonth(\'sa_m\',1,rSowStats)">›</button>' +
    '<span class="saSeg"><button id="sa_day" onclick="SOWA_MODE=\'day\';rSowStats()">By day</button><button id="sa_week" onclick="SOWA_MODE=\'week\';rSowStats()">By week</button></span></div>' +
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
    var c = (s.variety || '—').trim();
    crops[c] = (crops[c] || 0) + n;
  });
  return { days: days, who: who, crops: crops, odd: odd, total: total };
}
function rSowStats() {
  var el = document.getElementById('sa_body');
  if (!el) return;
  var m = document.getElementById('sa_m').value || today().slice(0, 7);
  var d = sowMonthData(m);
  document.getElementById('sa_day').className = SOWA_MODE === 'day' ? 'on' : '';
  document.getElementById('sa_week').className = SOWA_MODE === 'week' ? 'on' : '';
  var dayKeys = Object.keys(d.days).filter(function (k) {
    return d.days[k] > 0;
  });
  var best = dayKeys.reduce(function (b, k) {
    return !b || d.days[k] > d.days[b] ? k : b;
  }, '');
  var wk = sowWeeks(m, d.days);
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
  h += SOWA_MODE === 'day' ? sowDayCal(m, d.days, wk) : sowWeekBars(wk);
  h +=
    '<div class="grid c2 mt"><div><h4 class="saH">Who planted</h4>' +
    sowBars(d.who, 0) +
    '</div><div><h4 class="saH">Crops planted</h4>' +
    sowBars(d.crops, 8) +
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
// Weeks (Monday to Sunday) that touch the month, with the month's seeds in each
function sowWeeks(m, days) {
  var first = m + '-01',
    y = +m.slice(0, 4),
    mo = +m.slice(5, 7);
  var last = m + '-' + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0');
  var out = [];
  for (var w = sowWeekStart(first); w <= last; w = addDays(w, 7)) {
    var tot = 0,
      list = [];
    for (var i = 0; i < 7; i++) {
      var ds = addDays(w, i);
      list.push(ds);
      if (monthOf(ds) === m) tot += days[ds] || 0;
    }
    out.push({ start: w, end: addDays(w, 6), days: list, total: tot });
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
function sowWeekBars(wk) {
  var o = {},
    order = [];
  wk.forEach(function (w) {
    var k =
      +w.start.slice(8) + '/' + +w.start.slice(5, 7) + ' – ' + +w.end.slice(8) + '/' + +w.end.slice(5, 7);
    o[k] = w.total;
    order.push(k);
  });
  return '<div class="mt">' + sowBars(o, 0, order) + '</div>';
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
  var list = DB.sowing.filter(function (s) {
    return s.date === ds;
  });
  var tot = list.reduce(function (a, s) {
    return a + (sowSeeds(s) || 0);
  }, 0);
  openModal(
    '<h3><svg class="ic"><use href="#i-sprout"/></svg> Planted on ' +
      ds +
      '</h3><p style="margin:4px 0 10px"><b>' +
      tot.toLocaleString() +
      '</b> seeds</p>' +
      (list.length
        ? '<div class="saBars">' +
          list
            .map(function (s) {
              var n = sowSeeds(s);
              return (
                '<div class="saItem"><div><b>' +
                esc(s.variety) +
                '</b><br><small class="muted">' +
                num(s.qty).toLocaleString() +
                ' ' +
                s.unit +
                (s.unit === 'trays' && num(s.cells) ? ' × ' + s.cells + '-cell' : '') +
                (s.by ? ' · by ' + esc(s.by) : '') +
                '</small></div><b>' +
                (n === null ? '?' : n.toLocaleString()) +
                '</b></div>'
              );
            })
            .join('') +
          '</div>'
        : '<p class="muted">Nothing planted this day.</p>') +
      '<div class="mt"><button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
