/* ================= ACCOUNTING ================= */
// What Mkulima spends on, in the order of Loise's own list
var EXP_CATS = [
  'Monthly salary',
  'Weekly wages',
  'Sunday token',
  'Chemical & fertilizer',
  'Seed',
  'Electricity & water',
  'Meals',
  'Delivery fee',
  'Internet & airtime',
  'Greenhouse',
  'Office expenses',
  'Orchard',
  'Other expenses',
  'Loan',
  'Insurance',
  'SeedPro'
];
/* ---------- Weekly expenses: one sheet per week, Monday to Sunday ---------- */
var EXW = '';
function expWeekRec(week, cat) {
  return DB.exp.find(function (e) {
    return e.week === week && e.cat === cat;
  });
}
// The date the week's expenses count on: today while the week is running, else its Sunday
function expWeekDate(week) {
  var rec = DB.exp.find(function (e) {
      return e.week === week;
    }),
    end = addDays(week, 6);
  return rec ? rec.date : end < today() ? end : today();
}
function expWeekGo(ds) {
  if (expWeekDirty() && !confirm('This week has amounts that are not saved. Leave without saving them?'))
    return;
  EXW = sowWeekStart(ds);
  if (EXW > sowWeekStart(today())) EXW = sowWeekStart(today());
  rExpWeek();
  if (typeof formSnapTake === 'function') formSnapTake();
}
function expWeekDirty() {
  return [].some.call(document.querySelectorAll('#exw tr[data-cat]'), function (tr) {
    var r = expWeekRec(EXW, tr.getAttribute('data-cat')) || {};
    return (
      num(tr.querySelector('.exw_amt').value) !== num(r.amount) ||
      tr.querySelector('.exw_note').value.trim() !== (r.desc || '')
    );
  });
}
function expWeekTotal() {
  var n = 0;
  document.querySelectorAll('#exw .exw_amt').forEach(function (i) {
    n += num(i.value);
  });
  document.getElementById('exw_total').textContent = fmt(n);
}
function rExpWeek() {
  var el = document.getElementById('exw');
  if (!el) return;
  var now = sowWeekStart(today()),
    recent = '';
  EXW = EXW || now;
  var auto = DB.exp.reduce(function (a, e) {
    return a + (e.cat === 'Salaries' && monthOf(e.date) === monthOf(expWeekDate(EXW)) ? num(e.amount) : 0);
  }, 0);
  for (var i = 0; i < 6; i++) {
    var w = addDays(now, -7 * i),
      tot = DB.exp.reduce(function (a, e) {
        return a + (e.week === w ? num(e.amount) : 0);
      }, 0);
    recent +=
      '<button class="saDate' +
      (w === EXW ? ' on' : '') +
      '" onclick="expWeekGo(\'' +
      w +
      '\')">' +
      sowSpan(w) +
      ' <b>' +
      (tot ? fmt(tot) : 'Not filled in') +
      '</b></button>';
  }
  el.innerHTML =
    '<div class="dayNav"><button class="btn gray" id="exw_prev" title="Week before" aria-label="Week before" onclick="expWeekGo(addDays(EXW,-7))">‹</button><b class="dayNavT">' +
    sowSpan(EXW) +
    '</b><button class="btn gray" id="exw_next" title="Week after" aria-label="Week after" onclick="expWeekGo(addDays(EXW,7))"' +
    (EXW >= now ? ' disabled' : '') +
    '>›</button><button class="btn amber" onclick="expWeekGo(today())">This week</button></div>' +
    '<p class="muted" style="font-size:12.5px;margin:8px 0">Fill in what was spent in this week and leave the rest empty. Come back to any week to add or correct amounts.' +
    (auto
      ? ' <b>Payroll has already recorded ' +
        fmt(auto) +
        ' of salaries in ' +
        monthOf(expWeekDate(EXW)) +
        '</b>, so don’t add those again under Monthly salary.'
      : '') +
    '</p>' +
    '<div class="exwGrid"><div class="tw"><table><tr><th>Expense</th><th>' +
    t('amount') +
    ' (KES)</th><th>' +
    t('notes') +
    '</th></tr>' +
    EXP_CATS.map(function (c) {
      var r = expWeekRec(EXW, c) || {};
      return (
        '<tr data-cat="' +
        esc(c) +
        '"><td><b>' +
        esc(c) +
        '</b></td><td><input type="number" min="0" class="exw_amt" aria-label="' +
        esc(c) +
        '" oninput="expWeekTotal()" value="' +
        (num(r.amount) || '') +
        '"></td><td><input class="exw_note" aria-label="' +
        esc(c) +
        ' notes" value="' +
        esc(r.desc || '') +
        '"></td></tr>'
      );
    }).join('') +
    '<tr><td><b>' +
    t('total') +
    '</b></td><td colspan="2"><b id="exw_total"></b></td></tr></table></div><div><h4 class="saH">Last 6 weeks</h4>' +
    recent +
    '</div></div><div class="frow mt"><div><label>Date these count on</label><input type="date" id="exw_date" min="' +
    EXW +
    '" max="' +
    addDays(EXW, 6) +
    '" value="' +
    expWeekDate(EXW) +
    '"></div></div><button class="btn" onclick="expWeekSave()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    ' this week</button>';
  expWeekTotal();
}
function expWeekSave() {
  var d = document.getElementById('exw_date').value;
  if (!sowDateOk(d) || d < EXW || d > addDays(EXW, 6)) {
    alert('Pick a date inside the week ' + sowSpan(EXW) + '.');
    return;
  }
  var rows = [].map.call(document.querySelectorAll('#exw tr[data-cat]'), function (tr) {
    return {
      cat: tr.getAttribute('data-cat'),
      amount: num(tr.querySelector('.exw_amt').value),
      desc: tr.querySelector('.exw_note').value.trim()
    };
  });
  var bad = rows.find(function (r) {
    return r.amount < 0 || (r.desc && !r.amount);
  });
  if (bad) {
    alert('Check the amount for ' + bad.cat + '.');
    return;
  }
  var had = rows.filter(function (r) {
    return !r.amount && expWeekRec(EXW, r.cat);
  });
  if (
    had.length &&
    !confirm(
      'These were filled in before and are now empty, so they will be removed:\n' +
        had
          .map(function (r) {
            return r.cat + ' — ' + fmt(expWeekRec(EXW, r.cat).amount);
          })
          .join('\n') +
        '\n\nContinue?'
    )
  )
    return;
  var tot = 0;
  rows.forEach(function (r) {
    var old = expWeekRec(EXW, r.cat);
    tot += r.amount;
    if (!r.amount) {
      if (old)
        DB.exp = DB.exp.filter(function (e) {
          return e !== old;
        });
    } else if (old) {
      old.amount = r.amount;
      old.desc = r.desc;
      old.date = d;
    } else DB.exp.push({ id: uid(), date: d, week: EXW, cat: r.cat, desc: r.desc, amount: r.amount });
  });
  logAudit('Weekly expenses ' + sowSpan(EXW) + ' — ' + fmt(tot));
  saveDB();
  rAcc();
  if (typeof formSnapTake === 'function') formSnapTake();
  alert('✓ ' + t('saved') + ' — ' + sowSpan(EXW) + ': ' + fmt(tot));
}
// One month's expenses added up by category, biggest first
function expByCat(m) {
  var per = {};
  DB.exp.forEach(function (e) {
    if (monthOf(e.date) === m) per[e.cat] = (per[e.cat] || 0) + num(e.amount);
  });
  return Object.keys(per)
    .sort(function (a, b) {
      return per[b] - per[a];
    })
    .map(function (k) {
      return [esc(k), fmt(per[k])];
    });
}
function expAdd() {
  var d = document.getElementById('ex_date').value,
    amt = num(document.getElementById('ex_amt').value);
  if (!sowDateOk(d) || amt <= 0) {
    alert(amt <= 0 ? t('amount') + '?' : t('date') + '?');
    return;
  }
  DB.exp.push({
    id: uid(),
    date: d,
    cat: document.getElementById('ex_cat').value,
    desc: document.getElementById('ex_desc').value,
    amount: amt
  });
  saveDB();
  rAcc();
}
function expDel(id) {
  var e = DB.exp.find(function (x) {
    return x.id === id;
  });
  if (e)
    uiConfirm(
      'Delete the expense <b>' + esc(e.cat) + '</b>, ' + fmt(e.amount) + ' (' + e.date + ')?',
      "expDelDo('" + id + "')"
    );
}
function expDelDo(id) {
  var e = DB.exp.find(function (x) {
    return x.id === id;
  });
  if (!e) return;
  DB.exp = DB.exp.filter(function (x) {
    return x.id !== id;
  });
  logAudit('Deleted expense ' + e.cat + ' — ' + fmt(e.amount) + ' (' + e.date + ')');
  saveDB();
  rAcc();
}
function rAcc() {
  if (!isLoise()) {
    document.getElementById('content').innerHTML =
      '<div class="card"><h3>Accounting</h3><p>Restricted to Loise.</p></div>';
    return;
  }
  // Adding something else on this page redraws it: keep weekly amounts typed but not saved yet
  var typed = document.getElementById('exw_date') && expWeekDirty() ? {} : null;
  if (typed)
    document.querySelectorAll('#exw tr[data-cat]').forEach(function (tr) {
      typed[tr.getAttribute('data-cat')] = [
        tr.querySelector('.exw_amt').value,
        tr.querySelector('.exw_note').value
      ];
    });
  var m = today().slice(0, 7);
  var h0 = hint('acc');
  var inc = DB.income
    .filter(function (i) {
      return monthOf(i.date) === m;
    })
    .reduce(function (a, i) {
      return a + num(i.amount);
    }, 0);
  var exp = DB.exp
    .filter(function (e) {
      return monthOf(e.date) === m;
    })
    .reduce(function (a, e) {
      return a + num(e.amount);
    }, 0);
  var h =
    '<div class="grid c3"><div class="stat"><span>Income (' +
    m +
    ')</span><b>' +
    fmt(inc) +
    '</b></div><div class="stat"><span>' +
    t('expenses') +
    '</span><b>' +
    fmt(exp) +
    '</b></div><div class="stat"><span>Net</span><b>' +
    fmt(inc - exp) +
    '</b></div></div>' +
    '<div class="card mt" data-draft="1"><h3><svg class="ic"><use href="#i-calendar"/></svg> Weekly expenses</h3><div id="exw"></div></div>' +
    '<div class="grid c2 mt"><div class="card"><h3>Income</h3><div class="frow"><div><label>' +
    t('date') +
    '</label><input type="date" id="in_date" value="' +
    today() +
    '"></div><div><label>Source</label><input id="in_src"></div><div><label>' +
    t('amount') +
    '</label><input type="number" id="in_amt"></div><div><label>' +
    t('method') +
    '</label><select id="in_m"><option>' +
    t('cash') +
    '</option><option>M-Pesa</option><option>' +
    t('bank') +
    '</option></select></div></div>' +
    '<button class="btn" onclick="var mc=null;if(in_m.value===\'M-Pesa\'){mc=mpesaAskCode(num(in_amt.value));if(mc===false)return}DB.income.push({id:uid(),date:in_date.value,src:in_src.value,amount:num(in_amt.value),method:in_m.value,mpesa:mc});saveDB();rAcc()"><svg class="ic"><use href="#i-save"/></svg></button>' +
    '<div class="mt" style="max-height:240px;overflow:auto">' +
    tbl(
      [t('date'), 'Source', t('method'), t('amount')],
      DB.income
        .slice()
        .reverse()
        .map(function (i) {
          return [
            i.date,
            esc(i.src),
            i.method + (i.mpesa ? '<br><small>' + esc(i.mpesa) + '</small>' : ''),
            fmt(i.amount)
          ];
        })
    ) +
    '</div></div>' +
    '<div class="card"><h3>' +
    t('expenses') +
    ' — one entry</h3><div class="frow"><div><label>' +
    t('date') +
    '</label><input type="date" id="ex_date" value="' +
    today() +
    '"></div><div><label>Category</label><select id="ex_cat">' +
    EXP_CATS.map(function (c) {
      return '<option>' + esc(c) + '</option>';
    }).join('') +
    '</select></div><div><label>' +
    t('notes') +
    '</label><input id="ex_desc"></div><div><label>' +
    t('amount') +
    '</label><input type="number" id="ex_amt"></div></div>' +
    '<button class="btn" onclick="expAdd()"><svg class="ic"><use href="#i-save"/></svg></button>' +
    '<div class="mt" style="max-height:240px;overflow:auto">' +
    tbl(
      [t('date'), 'Category', t('notes'), t('amount'), ''],
      DB.exp
        .slice()
        .reverse()
        .map(function (x) {
          return [
            x.date,
            x.cat,
            esc(x.desc),
            fmt(x.amount),
            '<button class="btn red sm" onclick="expDel(\'' + x.id + '\')">x</button>'
          ];
        })
    ) +
    '</div></div></div>' +
    '<div class="card"><h3>' +
    t('expenses') +
    ' by category — ' +
    m +
    '</h3>' +
    tbl(['Category', t('amount')], expByCat(m)) +
    '</div>' +
    '<div class="card"><h3>' +
    t('sales') +
    ' ' +
    t('by') +
    ' ' +
    t('employee') +
    ' — ' +
    m +
    '</h3><div class="toolbar"><button class="btn gray sm" onclick="shiftMonth(\'ms_m\',-1,monthSales)">‹</button><input type="month" id="ms_m" value="' +
    m +
    '" onchange="monthSales()"><button class="btn gray sm" onclick="shiftMonth(\'ms_m\',1,monthSales)">›</button><button class="btn sm" onclick="printMS()"><svg class="ic"><use href="#i-printer"/></svg> ' +
    t('print') +
    '</button></div><div id="ms_tbl"></div></div>';
  document.getElementById('content').innerHTML = h0 + h;
  monthSales();
  rExpWeek();
  if (typed) {
    document.querySelectorAll('#exw tr[data-cat]').forEach(function (tr) {
      var v = typed[tr.getAttribute('data-cat')];
      tr.querySelector('.exw_amt').value = v[0];
      tr.querySelector('.exw_note').value = v[1];
    });
    expWeekTotal();
  }
}
function monthSales() {
  var m = document.getElementById('ms_m').value;
  var per = {};
  DB.orders
    .filter(function (o) {
      return monthOf(o.date) === m;
    })
    .forEach(function (o) {
      var n = servedName(o);
      per[n] = (per[n] || 0) + num(o.total);
    });
  var rows = Object.keys(per)
    .sort(function (a, b) {
      return per[b] - per[a];
    })
    .map(function (k) {
      return [k, fmt(per[k])];
    });
  var tot = Object.keys(per).reduce(function (a, k) {
    return a + per[k];
  }, 0);
  document.getElementById('ms_tbl').innerHTML =
    tbl([t('employee'), t('total')], rows) +
    (rows.length
      ? '<p class="mt"><svg class="ic"><use href="#i-trophy"/></svg> <b>' +
        t('top') +
        ':</b> ' +
        esc(
          Object.keys(per).sort(function (a, b) {
            return per[b] - per[a];
          })[0]
        ) +
        ' &nbsp;·&nbsp; <svg class="ic"><use href="#i-alert"/></svg> <b>' +
        t('least') +
        ':</b> ' +
        esc(
          Object.keys(per)
            .sort(function (a, b) {
              return per[b] - per[a];
            })
            .slice(-1)[0]
        ) +
        ' &nbsp;·&nbsp; <b>' +
        t('grand') +
        ': ' +
        fmt(tot) +
        '</b></p>'
      : '<div class="empty">—</div>');
}
function printMS() {
  var m = document.getElementById('ms_m').value;
  var per = {};
  DB.orders
    .filter(function (o) {
      return monthOf(o.date) === m;
    })
    .forEach(function (o) {
      var n = servedName(o);
      per[n] = (per[n] || 0) + num(o.total);
    });
  var rows = Object.keys(per).map(function (k) {
    return [k, fmt(per[k])];
  });
  var tot = Object.keys(per).reduce(function (a, k) {
    return a + per[k];
  }, 0);
  printHTML(
    '<h2>' +
      t('sales') +
      ' ' +
      t('by') +
      ' ' +
      t('employee') +
      ' — ' +
      m +
      '</h2>' +
      tbl([t('employee'), t('total')], rows) +
      '<h3 class="right">' +
      t('grand') +
      ': ' +
      fmt(tot) +
      '</h3>'
  );
}
