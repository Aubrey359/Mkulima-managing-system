/* ================= SOWING + CALENDAR ================= */
function rSow() {
  var h =
    hint('sow') +
    (role() === 'sowing' ? remCardHTML() : '') +
    '<div class="card"><h3>' +
    t('add') +
    ' — ' +
    t('sow') +
    '</h3><div class="frow">' +
    '<div><label>' +
    t('date') +
    ' planted</label><input type="date" id="s_date" value="' +
    today() +
    '"></div>' +
    '<div style="grid-column:1/-1"><label>Products to sow</label><div class="tw"><table><tr><th style="width:34%">Product / variety</th><th>Qty</th><th>Unit</th><th>Expected ready</th><th></th></tr><tbody id="s_items"></tbody></table></div><div class="mt"><button class="btn gray sm" type="button" onclick="sAddItemRow()">+ Product</button></div></div></div>' +
    '<div class="frow"><div><label><svg class="ic"><use href="#i-building"/></svg> Seed Company</label><input id="s_company" list="s_company_dl" placeholder="e.g. Simlaw, Kenya Seed…">' +
    afDatalist('seedcompany', 's_company_dl') +
    '</div>' +
    '<div><label><svg class="ic"><use href="#i-hourglass"/></svg> Seed Expiry Date</label><input type="date" id="s_expiry"></div></div>' +
    '<label>' +
    t('notes') +
    '</label><input id="s_notes"><div class="mt"><button class="btn" onclick="saveSow()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div></div>' +
    '<div class="card" id="sow_prop"></div>' +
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
    '</button></div><div id="sow_tbl"></div></div>';
  document.getElementById('content').innerHTML = h;
  sAddItemRow();
  rSowProp();
  rSowList();
  renderCal();
}
/* ---------- Propagation in the Sowing Book: customers' own seeds waiting to be sown ---------- */
function propSown(jobId) {
  return DB.sowing.filter(function (s) {
    return s.propId === jobId;
  });
}
function rSowProp() {
  var box = document.getElementById('sow_prop');
  if (!box) return;
  var jobs = (DB.prop || [])
    .filter(function (j) {
      return j.status !== 'Collected';
    })
    .sort(function (a, b) {
      return a.date < b.date ? -1 : 1;
    });
  var waiting = jobs.filter(function (j) {
    return !propSown(j.id).length;
  }).length;
  var rows = jobs.map(function (j) {
    var sown = propSown(j.id),
      who = custName(j.custId);
    return [
      '<b>' + esc(j.no) + '</b>' + (who !== '—' ? ' · ' + esc(who) : '') + '<br><small>Received ' + (j.date || '—') + '</small>',
      esc(j.variety) + '<br><small>' + esc(j.src || 'Own seeds') + (j.seedExpiry ? ' · exp ' + j.seedExpiry : '') + '</small>',
      num(j.qty).toLocaleString(),
      j.ready || '—',
      sown.length
        ? '<span class="badge g">Sown</span><br><small>' +
          sown
            .map(function (s) {
              return s.date + ' · ' + s.qty + ' ' + s.unit;
            })
            .join('<br>') +
          '</small>'
        : '<span class="badge a">Waiting to sow</span>',
      '<button class="btn sm" onclick="sowPropFill(\'' +
        j.id +
        '\')"><svg class="ic"><use href="#i-sprout"/></svg> ' +
        (sown.length ? 'Sow more' : 'Sow') +
        '</button>' +
        (role() !== 'sowing' && j.status === 'Sown' && sown.length
          ? ' <button class="btn gray sm" onclick="sowPropReady(\'' + j.id + '\')"><svg class="ic"><use href="#i-check"/></svg> Ready</button>'
          : '')
    ];
  });
  box.innerHTML =
    '<h3><svg class="ic"><use href="#i-leaf"/></svg> Propagation — customers\' seeds' +
    (waiting ? ' <span class="badge a">' + waiting + ' waiting to sow</span>' : '') +
    '</h3>' +
    (jobs.length
      ? tbl(['Job', 'Crop / seed source', 'Seedlings', 'Ready', 'Sowing', ''], rows)
      : '<p style="color:var(--muted);font-size:13px">No propagation jobs waiting.</p>');
}
// Put a propagation job into the sowing form, linked to the job
function sowPropFill(id) {
  var j = (DB.prop || []).find(function (x) {
    return x.id === id;
  });
  if (!j) return;
  var tr = Array.prototype.slice.call(document.querySelectorAll('#s_items tr')).find(function (r) {
    return !r.querySelector('.si_var').value && !r.querySelector('.si_custom').value.trim();
  });
  if (!tr) {
    sAddItemRow();
    var all = document.querySelectorAll('#s_items tr');
    tr = all[all.length - 1];
  }
  tr.setAttribute('data-prop', j.id);
  tr.querySelector('.si_custom').value = j.no + ' — ' + j.variety;
  tr.querySelector('.si_qty').value = num(j.qty) - propSown(j.id).reduce(function (a, s) {
    return a + (s.unit === 'seeds' ? num(s.qty) : 0);
  }, 0) || num(j.qty);
  tr.querySelector('.si_unit').value = 'seeds';
  if (j.ready) tr.querySelector('.si_ready').value = j.ready;
  var co = document.getElementById('s_company'),
    ex = document.getElementById('s_expiry');
  if (co && !co.value && j.src) co.value = j.src;
  if (ex && !ex.value && j.seedExpiry) ex.value = j.seedExpiry;
  tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function sowPropReady(id) {
  var j = (DB.prop || []).find(function (x) {
    return x.id === id;
  });
  if (!j) return;
  j.status = 'Ready';
  logAudit('Propagation ' + j.no + ' → Ready');
  saveDB();
  rSowProp();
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
    '</select><button type="button" class="btn gray sm" title="Search products" onclick="sFind(this)"><svg class="ic"><use href="#i-search"/></svg></button></div><input class="si_custom" ' +
    (first ? 'id="s_var2" ' : '') +
    'placeholder="custom variety" style="margin-top:4px;width:100%"></td>' +
    '<td><input type="number" class="si_qty" ' +
    (first ? 'id="s_qty" ' : '') +
    'value="0" style="width:70px"></td>' +
    '<td><select class="si_unit" ' +
    (first ? 'id="s_unit" ' : '') +
    '><option>trays</option><option>seeds</option><option>grams</option></select></td>' +
    '<td><input type="date" class="si_ready" ' +
    (first ? 'id="s_ready" ' : '') +
    '></td>' +
    '<td><button type="button" class="btn red sm" onclick="this.parentNode.parentNode.remove()">x</button></td>';
  tb.appendChild(tr);
}
function sFind(btn) {
  var tr = btn.closest('tr');
  pickProduct(function (v) {
    var sel = tr.querySelector('.si_var');
    if (!sel) return;
    sel.value = v;
    sItemAuto(sel);
  });
}
function sItemAuto(sel) {
  var tr = sel.closest('tr');
  var it = DB.inv.find(function (x) {
    return x.id === sel.value;
  });
  if (it && tr) {
    var c = tr.querySelector('.si_custom');
    if (c && !c.value) c.value = invLabel(it);
  }
}
function saveSow() {
  var date = document.getElementById('s_date').value;
  var company = document.getElementById('s_company').value.trim(),
    expiry = document.getElementById('s_expiry').value,
    notes = document.getElementById('s_notes').value;
  afTrack('seedcompany', company);
  var rows = document.querySelectorAll('#s_items tr');
  var saved = 0,
    seen = {};
  rows.forEach(function (tr) {
    var sel = tr.querySelector('.si_var');
    var vid = sel ? sel.value : '';
    var v = DB.inv.find(function (x) {
      return x.id === vid;
    });
    var custom = tr.querySelector('.si_custom');
    var variety = v ? invLabel(v) : (custom ? custom.value.trim() : '');
    if (!variety) return;
    if (seen[variety]) {
      alert('Duplicate product: ' + variety);
      return;
    }
    seen[variety] = 1;
    var qty = num(tr.querySelector('.si_qty').value);
    var unit = tr.querySelector('.si_unit').value;
    var ready = tr.querySelector('.si_ready').value,
      propId = tr.getAttribute('data-prop') || null;
    DB.sowing.push({
      id: uid(),
      date: date,
      variety: variety,
      qty: qty,
      unit: unit,
      ready: ready,
      notes: notes,
      status: 'Growing',
      seedCompany: company,
      expiry: expiry,
      propId: propId
    });
    logAudit('Sowed ' + variety + ' (' + qty + ' ' + unit + ')' + (propId ? ' — propagation' : ''));
    saved++;
  });
  if (!saved) {
    alert(t('variety') + '?');
    return;
  }
  document.getElementById('s_company').value = '';
  document.getElementById('s_expiry').value = '';
  saveDB();
  rSow();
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
      var title = dt.toLocaleDateString(LANG === 'sw' ? 'sw-KE' : 'en-KE', { timeZone: 'UTC', month: 'long', year: 'numeric' });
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
    '<h3><svg class="ic"><use href="#i-calendar"/></svg> ' +
    d.toLocaleDateString('en-KE', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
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
  if (role() !== 'sowing') {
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
    '<div class="mt rowflex"><button class="btn sm" onclick="closeModal();var s=document.getElementById(\'s_date\');if(s){s.value=\'' +
    ds +
    '\';s.scrollIntoView({behavior:\'smooth\',block:\'center\'});s.focus()}"><svg class="ic"><use href="#i-sprout"/></svg> Record a sowing on this day</button><button class="btn gray" onclick="closeModal()">' +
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
    .map(function (s) {
      return [
        s.date,
        esc(s.variety) + (s.propId ? ' <span class="badge b">Propagation</span>' : ''),
        s.qty + ' ' + s.unit,
        s.ready || '—',
        esc(s.seedCompany || '—'),
        expiryBadge(s.expiry),
        s.status,
        '<button class="btn gray sm" onclick="editSow(\'' +
          s.id +
          '\')">Edit</button> ' +
        (role() !== 'sowing' && !s.propId
          ? '<button class="btn sm" onclick="sowReady(\'' + s.id + '\')">Ready → Stock</button> '
          : '') +
          '<button class="btn red sm" onclick="DB.sowing=DB.sowing.filter(function(x){return x.id!==\'' +
          s.id +
          '\'});saveDB();rSowList();rSowProp();renderCal()">x</button>'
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
  s.date = document.getElementById('es_date').value;
  s.variety = document.getElementById('es_variety').value;
  s.qty = num(document.getElementById('es_qty').value);
  s.unit = document.getElementById('es_unit').value;
  s.ready = document.getElementById('es_ready').value;
  s.seedCompany = document.getElementById('es_company').value;
  s.expiry = document.getElementById('es_expiry').value;
  s.notes = document.getElementById('es_notes').value;
  s.status = document.getElementById('es_status').value;
  saveDB();
  closeModal();
  rSowList();
  renderCal();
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
  rSowList();
  renderCal();
}
function printSow() {
  var m = document.getElementById('s_m').value;
  var rows = DB.sowing
    .filter(function (s) {
      return monthOf(s.date) === m;
    })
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
