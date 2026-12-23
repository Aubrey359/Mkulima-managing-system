/* ================= SOWING + CALENDAR ================= */
function rSow() {
  // Redrawn by a sync while the page is open: stay on the same dates. A fresh visit starts at today.
  var had = document.getElementById('s_date'),
    val = function (id, dflt) {
      var el = had && document.getElementById(id);
      return (el && el.value) || dflt;
    },
    keep = {
      date: val('s_date', today()),
      by: val('s_by', ''),
      list: val('s_m', monthOf(today())),
      cal: val('cal_m', monthOf(today())),
      stats: val('sa_m', monthOf(today())),
      y: window.scrollY
    };
  if (!had) SOW = { day: today(), week: sowWeekStart(today()), q: '' };
  var h =
    hint('sow') +
    (!hasPage('dash') ? remCardHTML() : '') +
    '<div class="card" data-draft="1"><h3>' +
    t('add') +
    ' — ' +
    t('sow') +
    '</h3><div class="frow">' +
    '<div style="grid-column:1/-1"><label>' +
    t('date') +
    ' planted</label><div class="dayNav"><button type="button" class="btn gray" id="s_prev" title="Day before" aria-label="Day before" onclick="sowStepDate(-1)">‹</button><input type="date" id="s_date" onchange="sowDateShow()"><button type="button" class="btn gray" id="s_next" title="Day after" aria-label="Day after" onclick="sowStepDate(1)">›</button><button type="button" class="btn amber" id="s_today" onclick="sowSetDate(today())">' +
    sowL('Today', 'Leo') +
    '</button></div><div id="s_dinfo" class="dayInfo"></div></div>' +
    '<div><label><svg class="ic"><use href="#i-users"/></svg> Sown by</label><input id="s_by" list="s_by_dl" placeholder="Name of who planted">' +
    afDatalist('sower', 's_by_dl') +
    '</div>' +
    '<div style="grid-column:1/-1"><label>Products to sow</label><div class="tw"><table><tr><th style="width:34%">Product / variety</th><th>Qty</th><th>Unit</th><th>Tray size</th><th>Expected ready</th><th></th></tr><tbody id="s_items"></tbody></table></div><datalist id="s_names_dl">' +
    sowNames()
      .map(function (o) {
        return '<option value="' + esc(o.name) + '">';
      })
      .join('') +
    '</datalist><div class="mt"><button class="btn gray sm" type="button" onclick="sAddItemRow()">+ Product</button></div></div></div>' +
    '<div class="frow"><div><label><svg class="ic"><use href="#i-building"/></svg> Seed Company</label><input id="s_company" list="s_company_dl" placeholder="e.g. Simlaw, Kenya Seed…">' +
    afDatalist('seedcompany', 's_company_dl') +
    '</div>' +
    '<div><label><svg class="ic"><use href="#i-hourglass"/></svg> Seed Expiry Date</label><input type="date" id="s_expiry"></div></div>' +
    '<label>' +
    t('notes') +
    '</label><input id="s_notes"><div class="mt"><button class="btn" onclick="saveSow()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div></div>' +
    sowDayCard() +
    sowWeekCard() +
    sowStatsCard() +
    '<div class="card"><h3><svg class="ic"><use href="#i-calendar"/></svg> ' +
    t('calendar') +
    ' — Seedling Readiness</h3><div class="toolbar"><button class="btn gray sm" onclick="shiftMonth(\'cal_m\',-1,renderCal)">‹ Prev</button><input type="month" id="cal_m" value="' +
    today().slice(0, 7) +
    '" onchange="renderCal()"><button class="btn gray sm" onclick="shiftMonth(\'cal_m\',1,renderCal)">Next ›</button><button class="btn amber sm" onclick="document.getElementById(\'cal_m\').value=today().slice(0,7);renderCal()">Today</button></div><div id="cal"></div></div>' +
    '<div class="card"><div class="toolbar"><button class="btn gray sm" onclick="shiftMonth(\'s_m\',-1,rSowList)">‹</button><input type="month" id="s_m" value="' +
    today().slice(0, 7) +
    '" onchange="rSowList()"><button class="btn gray sm" onclick="shiftMonth(\'s_m\',1,rSowList)">›</button>' +
    '<button class="btn blue sm" onclick="exportRows(\'Sowing\',DB.sowing.map(function(s){return{Date:s.date,Variety:s.variety,Qty:s.qty,Unit:s.unit,Ready:s.ready,Notes:s.notes,Status:s.status}}))">' +
    t('export') +
    '</button>' +
    '<button class="btn sm" onclick="printSow()"><svg class="ic"><use href="#i-printer"/></svg> ' +
    t('print') +
    '</button><button class="btn amber sm" onclick="printBlankSow()"><svg class="ic"><use href="#i-printer"/></svg> Blank sowing sheet</button></div><div id="sow_tbl"></div></div>';
  document.getElementById('content').innerHTML = h;
  document.getElementById('s_by').value = keep.by;
  document.getElementById('s_m').value = keep.list;
  document.getElementById('cal_m').value = keep.cal;
  document.getElementById('sa_m').value = keep.stats;
  sAddItemRow();
  sowSetDate(keep.date);
  sowRefresh();
  if (had) window.scrollTo(0, keep.y);
}
// Redraw everything that shows sowing records, leaving the form alone
function sowRefresh() {
  if (!document.getElementById('sow_tbl')) return;
  sowDateShow();
  rSowDay();
  rSowWeek();
  rSowStats();
  rSowList();
  renderCal();
}
function sAddItemRow() {
  var tb = document.getElementById('s_items');
  if (!tb) return;
  var first = tb.querySelectorAll('tr').length === 0;
  var tr = document.createElement('tr');
  tr.innerHTML =
    '<td><div class="rowflex"><select class="si_var" ' +
    (first ? 'id="s_var" ' : '') +
    'onchange="sItemAuto(this)" style="flex:1"><option value="">— stock —</option>' +
    DB.inv
      .filter(function (i) {
        return i.cat === 'Seeds' || i.cat === 'Seedlings';
      })
      .map(function (i) {
        return '<option value="' + i.id + '">' + esc(invLabel(i)) + '</option>';
      })
      .join('') +
    '</select><button type="button" class="btn gray sm" title="Search" onclick="sFind(this)"><svg class="ic"><use href="#i-search"/></svg> ' +
    sowL('Search', 'Tafuta') +
    '</button></div><input class="si_custom" ' +
    (first ? 'id="s_var2" ' : '') +
    'placeholder="or type the name" list="s_names_dl" onchange="sowFill(this.closest(\'tr\'))" style="margin-top:4px;width:100%"></td>' +
    '<td><input type="number" class="si_qty" ' +
    (first ? 'id="s_qty" ' : '') +
    'value="0" style="width:70px"></td>' +
    '<td><select class="si_unit" ' +
    (first ? 'id="s_unit" ' : '') +
    ' onchange="sUnitToggle(this)"><option>seeds</option><option>trays</option><option>grams</option></select></td>' +
    '<td><select class="si_cells" style="visibility:hidden">' +
    SOW_CELLS.map(function (c) {
      return '<option value="' + c + '">' + (c ? c + '-cell' : 'cells?') + '</option>';
    }).join('') +
    '</select></td>' +
    '<td><input type="date" class="si_ready" ' +
    (first ? 'id="s_ready" ' : '') +
    '></td>' +
    '<td><button type="button" class="btn red sm" onclick="this.parentNode.parentNode.remove()">x</button></td>';
  tb.appendChild(tr);
}
var SOW_CELLS = ['', 128, 200, 336, 442];
function sUnitToggle(sel) {
  var c = sel.closest('tr').querySelector('.si_cells');
  if (c) c.style.visibility = sel.value === 'trays' ? 'visible' : 'hidden';
}
function sItemAuto(sel) {
  var tr = sel.closest('tr');
  var it = DB.inv.find(function (x) {
    return x.id === sel.value;
  });
  if (it && tr) {
    var c = tr.querySelector('.si_custom');
    if (c) c.value = invLabel(it);
    sowFill(tr);
  }
}
function saveSow() {
  var date = document.getElementById('s_date').value;
  var company = document.getElementById('s_company').value.trim(),
    expiry = document.getElementById('s_expiry').value,
    notes = document.getElementById('s_notes').value,
    by = (document.getElementById('s_by').value || '').trim();
  // Everything is checked first, so a sowing is never saved half way
  if (!sowDateOk(date)) {
    alert('Check the date planted — it does not look like a real date.');
    return;
  }
  if (expiry && !sowDateOk(expiry)) {
    alert('Check the seed expiry date — it does not look like a real date.');
    return;
  }
  var recs = [],
    seen = {},
    err = '';
  document.querySelectorAll('#s_items tr').forEach(function (tr) {
    if (err) return;
    var v = DB.inv.find(function (x) {
      return x.id === tr.querySelector('.si_var').value;
    });
    var variety = v ? invLabel(v) : tr.querySelector('.si_custom').value.trim(),
      qty = num(tr.querySelector('.si_qty').value),
      unit = tr.querySelector('.si_unit').value,
      cells = unit === 'trays' ? num(tr.querySelector('.si_cells').value) : 0,
      ready = tr.querySelector('.si_ready').value;
    if (!variety) {
      if (qty > 0) err = 'Which product? One row has a quantity but no product.';
      return;
    }
    if (seen[variety.toLowerCase()]) err = 'Duplicate product: ' + variety;
    else if (qty <= 0) err = 'How many? Enter the quantity for ' + variety + '.';
    else if (unit === 'trays' && !cells)
      err = 'Tray size? Pick how many cells the trays have (e.g. 336-cell), so the seeds can be counted.';
    else if (ready && !sowDateOk(ready))
      err = 'Check the expected ready date for ' + variety + ' — it does not look like a real date.';
    else if (ready && ready < date)
      err =
        variety +
        ' cannot be ready (' +
        sowDayName(ready) +
        ') before it was planted (' +
        sowDayName(date) +
        ').';
    seen[variety.toLowerCase()] = 1;
    recs.push({
      by: by,
      cells: cells || '',
      id: uid(),
      date: date,
      variety: variety,
      qty: qty,
      unit: unit,
      ready: ready,
      notes: notes,
      status: 'Growing',
      seedCompany: company,
      expiry: expiry
    });
  });
  if (!err && !recs.length) err = t('variety') + '?';
  if (err) {
    alert(err);
    return;
  }
  if (
    date > today() &&
    !confirm(sowDayName(date) + ' has not come yet. Save it as planted on that day anyway?')
  )
    return;
  var twice = recs.filter(function (r) {
    return DB.sowing.some(function (s) {
      return (
        s.date === r.date &&
        String(s.variety).trim().toLowerCase() === r.variety.toLowerCase() &&
        num(s.qty) === r.qty &&
        s.unit === r.unit
      );
    });
  });
  if (
    twice.length &&
    !confirm(
      'Already recorded for ' +
        sowDayName(date) +
        ':\n' +
        twice
          .map(function (r) {
            return r.variety + ' — ' + r.qty.toLocaleString() + ' ' + r.unit;
          })
          .join('\n') +
        '\n\nSave again anyway?'
    )
  )
    return;
  recs.forEach(function (r) {
    DB.sowing.push(r);
    logAudit(
      'Sowed ' + r.variety + ' (' + r.qty + ' ' + r.unit + ')' + (date === today() ? '' : ' on ' + date)
    );
  });
  afTrack('seedcompany', company);
  if (by) afTrack('sower', by);
  saveDB();
  // Empty the form so a second tap on Save cannot record it twice. The date and name stay,
  // ready for the next forgotten record.
  document.getElementById('s_items').innerHTML = '';
  sAddItemRow();
  ['s_company', 's_expiry', 's_notes'].forEach(function (k) {
    document.getElementById(k).value = '';
  });
  // Show what was just saved, even when it belongs to another week or month
  SOW.q = '';
  SOW.day = date;
  SOW.week = sowWeekStart(date);
  document.getElementById('sw_q').value = '';
  document.getElementById('s_m').value = monthOf(date);
  document.getElementById('sa_m').value = monthOf(date);
  sowRefresh();
  if (typeof formSnapTake === 'function') formSnapTake();
  alert(
    '✓ ' +
      t('saved') +
      ' — ' +
      recs.length +
      (recs.length === 1 ? ' product' : ' products') +
      ' planted on ' +
      sowDayName(date)
  );
}
// Delete one sowing record, after asking
function sowDel(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  uiConfirm(
    'Delete <b>' +
      esc(s.variety) +
      '</b>, ' +
      num(s.qty).toLocaleString() +
      ' ' +
      esc(s.unit) +
      ', planted on ' +
      sowDayName(s.date) +
      '?',
    "sowDelDo('" + id + "')"
  );
}
function sowDelDo(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  DB.sowing = DB.sowing.filter(function (x) {
    return x.id !== id;
  });
  logAudit('Deleted sowing ' + s.variety + ' (' + s.qty + ' ' + s.unit + ', ' + s.date + ')');
  saveDB();
  sowRefresh();
}
function shiftMonth(inputId, delta, cb) {
  var el = document.getElementById(inputId);
  var v = el.value || today().slice(0, 7);
  var parts = v.split('-');
  var d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1 + delta, 1));
  el.value = d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
  if (cb) cb();
}
function calEvents(ds) {
  var ev = [];
  DB.sowing
    .filter(function (s) {
      return s.ready === ds;
    })
    .forEach(function (s) {
      ev.push({
        c: 'ready',
        ic: '<svg class="ic"><use href="#i-sprout"/></svg>',
        t: s.variety + ' ' + t('ready')
      });
    });
  DB.sowing
    .filter(function (s) {
      return s.date === ds;
    })
    .forEach(function (s) {
      ev.push({
        c: 'sown',
        ic: '<svg class="ic"><use href="#i-leaf"/></svg>',
        t:
          'Sown: ' +
          s.variety +
          ' ' +
          s.qty +
          ' ' +
          s.unit +
          (s.seedCompany ? ' (' + s.seedCompany + ')' : '')
      });
    });
  DB.sowing
    .filter(function (s) {
      return s.expiry === ds;
    })
    .forEach(function (s) {
      ev.push({
        c: 'pick',
        ic: '<svg class="ic"><use href="#i-hourglass"/></svg>',
        t: 'Seed expires: ' + s.variety
      });
    });
  DB.bookings
    .filter(function (b) {
      return b.ready === ds && b.status !== 'Picked';
    })
    .forEach(function (b) {
      ev.push({
        c: 'pick',
        ic: '<svg class="ic"><use href="#i-box"/></svg>',
        t: 'Pick-up: ' + b.cname + ' — ' + b.variety
      });
    });
  (DB.prop || [])
    .filter(function (j) {
      return j.date === ds;
    })
    .forEach(function (j) {
      ev.push({
        c: 'sown',
        ic: '<svg class="ic"><use href="#i-leaf"/></svg>',
        t: 'Propagation received: ' + custName(j.custId) + ' — ' + j.variety
      });
    });
  (DB.prop || [])
    .filter(function (j) {
      return j.ready === ds && j.status !== 'Collected';
    })
    .forEach(function (j) {
      ev.push({
        c: 'ready',
        ic: '<svg class="ic"><use href="#i-leaf"/></svg>',
        t: 'Propagation ready: ' + custName(j.custId) + ' — ' + j.variety
      });
    });
  return ev;
}
function renderCal() {
  var m = document.getElementById('cal_m').value;
  var dt = new Date(m + '-01T00:00:00Z');
  var y = dt.getUTCFullYear(),
    mo = dt.getUTCMonth();
  var first = new Date(Date.UTC(y, mo, 1)).getUTCDay();
  var days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  var dows =
    LANG === 'sw'
      ? ['Jpi', 'Jtt', 'Jnn', 'Jtn', 'Alh', 'Iju', 'Jmo']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var total = 0;
  for (var q = 1; q <= days; q++) total += calEvents(m + '-' + String(q).padStart(2, '0')).length;
  var title = dt.toLocaleDateString(LANG === 'sw' ? 'sw-KE' : 'en-KE', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric'
  });
  var h =
    '<div class="calHead"><div class="calMonth">' +
    esc(title) +
    '</div><div class="calCount">' +
    (total
      ? total + (LANG === 'sw' ? ' matukio mwezi huu' : ' events this month')
      : LANG === 'sw'
        ? 'Hakuna matukio'
        : 'Nothing scheduled') +
    '</div></div>';
  h +=
    '<div class="cal">' +
    dows
      .map(function (x) {
        return '<div class="dow">' + x + '</div>';
      })
      .join('');
  for (var i = 0; i < first; i++) h += '<div class="day pad"></div>';
  for (var dd = 1; dd <= days; dd++) {
    var ds = m + '-' + String(dd).padStart(2, '0');
    var ev = calEvents(ds);
    var dow = new Date(Date.UTC(y, mo, dd)).getUTCDay(),
      wk = dow === 0 || dow === 6;
    var shown = ev
      .slice(0, 2)
      .map(function (e) {
        return (
          '<div class="ev ' +
          e.c +
          '" title="' +
          esc(e.t) +
          '">' +
          (e.ic || '') +
          '<span>' +
          esc(e.t) +
          '</span></div>'
        );
      })
      .join('');
    if (ev.length > 2)
      shown += '<div class="more">+' + (ev.length - 2) + (LANG === 'sw' ? ' zaidi' : ' more') + '</div>';
    h +=
      '<div class="day' +
      (ds === today() ? ' today' : '') +
      (wk ? ' wknd' : '') +
      (ev.length ? ' has' : '') +
      '" onclick="dayInfo(\'' +
      ds +
      '\')"><span class="dnum">' +
      dd +
      '</span>' +
      shown +
      '</div>';
  }
  h +=
    '</div><div class="calKey"><span><i style="background:#dcfce7"></i>' +
    (LANG === 'sw' ? 'Kupandwa' : 'Sown') +
    '</span><span><i style="background:#dbeafe"></i>' +
    (LANG === 'sw' ? 'Tayari' : 'Ready') +
    '</span><span><i style="background:#fef3c7"></i>' +
    (LANG === 'sw' ? 'Kuchukuliwa' : 'Collection') +
    '</span></div>';
  document.getElementById('cal').innerHTML = h;
}
function dayInfo(ds) {
  var ev = calEvents(ds);
  var d = utcDay(ds);
  var h =
    sowModalNav('dayInfo', ds) +
    '<h3><svg class="ic"><use href="#i-calendar"/></svg> ' +
    d.toLocaleDateString('en-KE', {
      timeZone: 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }) +
    '</h3>';
  h += ev.length
    ? ev
        .map(function (e) {
          return (
            '<div class="ev ' +
            e.c +
            '" style="margin:5px 0;padding:7px 9px;font-size:13px;white-space:normal">' +
            (e.ic || '') +
            ' ' +
            esc(e.t) +
            '</div>'
          );
        })
        .join('')
    : '<div class="empty">Nothing scheduled on this day.</div>';
  if (hasPage('sales')) {
    var os = DB.orders.filter(function (o) {
      return o.date === ds;
    });
    var tot = os.reduce(function (a, o) {
      return a + num(o.total);
    }, 0);
    h +=
      '<p class="mt" style="font-size:13px"><svg class="ic"><use href="#i-receipt"/></svg> Sales this day: <b>' +
      os.length +
      '</b> orders · <b>' +
      fmt(tot) +
      '</b></p>';
  }
  h +=
    '<div class="mt rowflex"><button class="btn sm" onclick="closeModal();sowAddOn(\'' +
    ds +
    '\')"><svg class="ic"><use href="#i-sprout"/></svg> Record a sowing on this day</button><button class="btn gray" onclick="closeModal()">' +
    t('close') +
    '</button></div>';
  openModal(h);
}
function expiryBadge(exp) {
  if (!exp) return '—';
  var d = (utcDay(exp) - utcDay(today())) / 86400000;
  if (d < 0)
    return '<span class="badge r"><svg class="ic"><use href="#i-alert"/></svg> Expired ' + exp + '</span>';
  if (d <= 14)
    return '<span class="badge a"><svg class="ic"><use href="#i-hourglass"/></svg> ' + exp + ' (soon)</span>';
  return exp;
}
function rSowList() {
  var m = document.getElementById('s_m').value;
  var rows = DB.sowing
    .filter(function (s) {
      return monthOf(s.date) === m;
    })
    .sort(sowNewest)
    .map(function (s) {
      return [
        '<span style="white-space:nowrap">' + sowDayName(s.date) + '</span>',
        esc(s.variety) + (s.by ? '<br><small>by ' + esc(s.by) + '</small>' : ''),
        num(s.qty).toLocaleString() +
          ' ' +
          s.unit +
          (s.unit === 'trays' && num(s.cells) ? ' × ' + s.cells + '-cell' : ''),
        s.ready || '—',
        esc(s.seedCompany || '—'),
        expiryBadge(s.expiry),
        s.status,
        '<button class="btn gray sm" onclick="editSow(\'' +
          s.id +
          '\')">Edit</button> ' +
          (role() !== 'sowing'
            ? '<button class="btn sm" onclick="sowReady(\'' + s.id + '\')">Ready → Stock</button> '
            : '') +
          '<button class="btn red sm" onclick="sowDel(\'' +
          s.id +
          '\')">x</button>'
      ];
    });
  document.getElementById('sow_tbl').innerHTML = tbl(
    [t('date') + ' planted', t('variety'), t('qty'), 'Expected', 'Seed Co.', 'Expiry', t('status'), '/'],
    rows
  );
}
function editSow(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  openModal(
    '<h3>Edit sowing</h3><div class="frow">' +
      '<div><label>Date planted</label><input type="date" id="es_date" value="' +
      (s.date || today()) +
      '"></div>' +
      '<div><label>Variety</label><input id="es_variety" value="' +
      esc(s.variety || '') +
      '"></div>' +
      '<div><label>Qty</label><input type="number" id="es_qty" value="' +
      (s.qty || 0) +
      '"></div>' +
      '<div><label>Unit</label><select id="es_unit"><option' +
      (s.unit === 'trays' ? ' selected' : '') +
      '>trays</option><option' +
      (s.unit === 'seeds' ? ' selected' : '') +
      '>seeds</option><option' +
      (s.unit === 'grams' ? ' selected' : '') +
      '>grams</option></select></div>' +
      '<div><label>Tray size (if trays)</label><select id="es_cells">' +
      SOW_CELLS.map(function (c) {
        return (
          '<option value="' +
          c +
          '"' +
          (String(c) === String(s.cells || '') ? ' selected' : '') +
          '>' +
          (c ? c + '-cell' : '—') +
          '</option>'
        );
      }).join('') +
      '</select></div>' +
      '<div><label>Sown by</label><input id="es_by" value="' +
      esc(s.by || '') +
      '"></div>' +
      '<div><label>Expected ready</label><input type="date" id="es_ready" value="' +
      (s.ready || '') +
      '"></div>' +
      '<div><label>Seed company</label><input id="es_company" value="' +
      esc(s.seedCompany || '') +
      '"></div>' +
      '<div><label>Expiry</label><input type="date" id="es_expiry" value="' +
      (s.expiry || '') +
      '"></div>' +
      '<div><label>Status</label><select id="es_status"><option' +
      (s.status === 'Growing' ? ' selected' : '') +
      '>Growing</option><option' +
      (s.status !== 'Growing' ? ' selected' : '') +
      '>' +
      esc(s.status || 'Growing') +
      '</option></select></div></div>' +
      '<label>Notes</label><input id="es_notes" value="' +
      esc(s.notes || '') +
      '"><div class="mt"><button class="btn" onclick="saveEditSow(\'' +
      id +
      '\')">Save</button> <button class="btn gray" onclick="closeModal()">Close</button></div>'
  );
}
function saveEditSow(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  var nd = document.getElementById('es_date').value,
    nr = document.getElementById('es_ready').value,
    nx = document.getElementById('es_expiry').value;
  if (!sowDateOk(nd) || (nr && !sowDateOk(nr)) || (nx && !sowDateOk(nx))) {
    alert('Check the dates — one of them does not look like a real date.');
    return;
  }
  if (nr && nr < nd) {
    alert('It cannot be ready (' + sowDayName(nr) + ') before it was planted (' + sowDayName(nd) + ').');
    return;
  }
  s.date = nd;
  s.variety = document.getElementById('es_variety').value;
  s.qty = num(document.getElementById('es_qty').value);
  s.unit = document.getElementById('es_unit').value;
  s.cells = s.unit === 'trays' ? num(document.getElementById('es_cells').value) || '' : '';
  s.by = document.getElementById('es_by').value.trim();
  s.ready = document.getElementById('es_ready').value;
  s.seedCompany = document.getElementById('es_company').value;
  s.expiry = document.getElementById('es_expiry').value;
  s.notes = document.getElementById('es_notes').value;
  s.status = document.getElementById('es_status').value;
  saveDB();
  closeModal();
  if (SOW.day !== nd && !SOW.q) sowGoDay(nd);
  sowRefresh();
}
function sowReady(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  var std =
    (
      DB.cat.find(function (c) {
        return s.variety.toLowerCase().indexOf(c.name.toLowerCase()) >= 0;
      }) || {}
    ).price || 10;
  openModal(
    '<h3><svg class="ic"><use href="#i-sprout"/></svg> ' +
      esc(s.variety) +
      ' → Stock</h3><p style="font-size:12.5px;color:var(--muted);margin:4px 0 10px">Sown ' +
      s.date +
      ' · ' +
      s.qty +
      ' ' +
      s.unit +
      '</p><div class="frow"><div><label>Seedlings produced (pcs)</label><input type="number" id="sr_qty" placeholder="0"></div><div><label>Price per seedling (KES)</label><input type="number" step="0.5" id="sr_price" value="' +
      std +
      '"></div></div><div class="mt"><button class="btn" onclick="sowReadySave(\'' +
      id +
      '\')"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> <button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
function sowReadySave(id) {
  var s = DB.sowing.find(function (x) {
    return x.id === id;
  });
  var qty = num(document.getElementById('sr_qty').value);
  if (!qty) {
    alert('Seedlings produced?');
    return;
  }
  DB.inv.push({
    id: uid(),
    name: s.variety + ' Seedlings',
    cat: 'Seedlings',
    qty: qty,
    unit: 'pcs',
    price: num(document.getElementById('sr_price').value)
  });
  s.status = 'Ready (' + qty + ' pcs)';
  logAudit('Sowing ready to stock: ' + s.variety + ' x' + qty);
  saveDB();
  closeModal();
  sowRefresh();
}
function printSow() {
  var m = document.getElementById('s_m').value;
  var rows = DB.sowing
    .filter(function (s) {
      return monthOf(s.date) === m;
    })
    .sort(sowNewest)
    .reverse()
    .map(function (s) {
      return [
        s.date,
        esc(s.variety),
        s.qty + ' ' + s.unit,
        s.ready || '—',
        esc(s.seedCompany || '—'),
        s.expiry || '—',
        s.status,
        esc(s.notes || '')
      ];
    });
  printHTML(
    '<h2>' +
      t('sow') +
      ' — ' +
      m +
      '</h2>' +
      tbl(
        ['Planted', t('variety'), t('qty'), 'Expected', 'Seed Co.', 'Expiry', t('status'), t('notes')],
        rows
      )
  );
}

// Empty sowing sheet (Date, Name, Crop, Quantity) with the company header and logo,
// for the sowing team to fill in by hand. One A4 page; print more copies from the print dialog.
function printBlankSow() {
  var rows = '';
  for (var i = 0; i < 26; i++) rows += '<tr style="height:32px"><td></td><td></td><td></td><td></td></tr>';
  var cell = 'border:1px solid #555;padding:6px 8px;text-align:left';
  printHTML(
    '<h2 style="text-align:center;margin:4px 0 8px">SOWING RECORD SHEET</h2>' +
      '<p style="margin:0 0 8px;font-size:12px">Month: ______________________ &nbsp;&nbsp; Sheet no: ________</p>' +
      '<table class="blankSow" style="width:100%;border-collapse:collapse;table-layout:fixed">' +
      '<colgroup><col style="width:15%"><col style="width:22%"><col style="width:38%"><col style="width:25%"></colgroup>' +
      '<thead><tr>' +
      ['DATE', 'NAME', 'CROP', 'QUANTITY']
        .map(function (h) {
          return '<th style="' + cell + ';background:#e8f5e9">' + h + '</th>';
        })
        .join('') +
      '</tr></thead><tbody>' +
      rows.replace(/<td><\/td>/g, '<td style="' + cell + '"></td>') +
      '</tbody></table>'
  );
}
