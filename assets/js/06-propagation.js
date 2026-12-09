/* ================= PROPAGATION (customers who bring their own seeds) ================= */
function propClients() {
  var ids = {};
  DB.prop.forEach(function (j) {
    ids[j.custId] = 1;
  });
  return DB.cust.filter(function (c) {
    return c.custType === 'Propagates own seeds' || ids[c.id];
  });
}
// Fee for one variety row. A blank or zero rate counts as KES 1, the same as when the job is saved.
function propLine(qty, rate) {
  return num(qty) * (num(rate) || 1);
}
// Totals for every variety row (the first row and each added with + Variety)
function propCalc() {
  var total = propLine(document.getElementById('pj_qty').value, document.getElementById('pj_rate').value);
  var line1 = document.getElementById('pj_line1');
  if (line1) line1.value = total;
  document.querySelectorAll('.pj-extra-row').forEach(function (r) {
    var a = propLine(r.querySelector('.pj_qty').value, r.querySelector('.pj_rate').value);
    r.querySelector('.pj_line').value = a;
    total += a;
  });
  document.getElementById('pj_total').value = total;
  var bal = document.getElementById('pj_bal');
  if (bal) bal.value = total - num(document.getElementById('pj_paid').value);
}
function propBadge(s) {
  return '<span class="badge ' + (s === 'Collected' ? 'g' : s === 'Ready' ? 'b' : 'a') + '">' + s + '</span>';
}
function rProp() {
  var active = DB.prop.filter(function (j) {
    return j.status !== 'Collected';
  });
  var bal = DB.prop.reduce(function (a, j) {
    return a + (num(j.total) - num(j.paid));
  }, 0);
  var h =
    hint('prop') +
    '<div class="grid c4"><div class="stat"><span>Propagation clients</span><b>' +
    propClients().length +
    '</b></div><div class="stat"><span>Jobs in progress</span><b>' +
    active.length +
    '</b></div><div class="stat"><span>Seedlings in progress</span><b>' +
    active
      .reduce(function (a, j) {
        return a + num(j.qty);
      }, 0)
      .toLocaleString() +
    '</b></div><div class="stat"><span>Fees balance due</span><b>' +
    fmt(bal) +
    '</b></div></div>' +
    '<div class="card"><h3><svg class="ic"><use href="#i-plus"/></svg> New Propagation Job</h3>' +
    '<div class="frow"><div><label>Client (type to search, or a new name)</label><input id="pj_client" list="pj_client_dl" autocomplete="off" placeholder="Client name…"><datalist id="pj_client_dl">' +
    propClients()
      .map(function (c) {
        return '<option value="' + esc(c.name) + '">';
      })
      .join('') +
    '</datalist></div>' +
    '<div><label>Phone (new client)</label><input id="pj_phone"></div><div><label><svg class="ic"><use href="#i-pin"/></svg> Location (new client)</label><input id="pj_loc" list="pj_loc_dl">' +
    afDatalist('loc', 'pj_loc_dl') +
    '</div></div>' +
    '<div class="frow"><div><label>Crop / Variety</label><input id="pj_var" list="pj_var_dl" placeholder="e.g. Tomato — Anna F1">' +
    afDatalist('propvar', 'pj_var_dl') +
    '</div><div><label>Seed source</label><input id="pj_src" list="pj_src_dl" placeholder="Client\'s own / company">' +
    afDatalist('seedcompany', 'pj_src_dl') +
    '</div><div><label>Seed expiry</label><input type="date" id="pj_exp"></div></div>' +
    '<div class="mt"><button type="button" class="btn gray sm" onclick="propAddItem()">+ Variety</button></div><div id="pj_items"></div>' +
    '<div class="frow"><div><label>Seedlings quantity</label><input type="number" id="pj_qty" value="0" oninput="propCalc()"></div><div><label>Fee per seedling (KES)</label><input type="number" step="0.5" id="pj_rate" value="1" oninput="propCalc()"></div><div><label>Fee for this variety</label><input id="pj_line1" readonly value="0"></div></div>' +
    '<div class="frow"><div><label>Total fee (all varieties)</label><input id="pj_total" readonly value="0"></div><div><label>Paid now</label><input type="number" id="pj_paid" value="0" oninput="propCalc()"></div><div><label>Balance</label><input id="pj_bal" readonly value="0"></div></div>' +
    '<div class="frow"><div><label>Date received</label><input type="date" id="pj_date" value="' +
    today() +
    '"></div><div><label>Expected ready</label><input type="date" id="pj_ready"></div><div><label>Pay method</label><select id="pj_method"><option>' +
    t('cash') +
    '</option><option>M-Pesa</option><option>' +
    t('bank') +
    '</option></select></div></div>' +
    '<label>' +
    t('notes') +
    '</label><input id="pj_notes"><div class="mt"><button class="btn" onclick="propSave()"><svg class="ic"><use href="#i-save"/></svg> Save Job</button></div></div>' +
    '<div class="card"><h3><svg class="ic"><use href="#i-clipboard"/></svg> Propagation Jobs</h3><div class="toolbar"><input id="pj_q" placeholder="Search client / variety / seed company" oninput="rPropList()" style="min-width:240px"><select id="pj_st" onchange="rPropList()"><option value="">All statuses</option><option>Sown</option><option>Ready</option><option>Collected</option></select><button class="btn sm" onclick="printProp()"><svg class="ic"><use href="#i-printer"/></svg> ' +
    t('print') +
    '</button></div><div id="pj_tbl"></div></div>' +
    '<div class="card"><h3><svg class="ic"><use href="#i-users"/></svg> Propagation Clients</h3><div class="toolbar"><button class="btn sm" onclick="custForm(\'\',\'Propagates own seeds\')">+ New Client</button></div><div id="pj_clients"></div></div>';
  document.getElementById('content').innerHTML = h;
  rPropList();
  rPropClients();
}
function propAddItem() {
  var c = document.getElementById('pj_items');
  if (!c) return;
  var row = document.createElement('div');
  row.className = 'frow pj-extra-row';
  row.style.marginTop = '6px';
  row.innerHTML =
    '<div><label>Crop / Variety</label><input class="pj_var" list="pj_var_dl" placeholder="e.g. Tomato — Anna F1">' +
    afDatalist('propvar', 'pj_var_dl') +
    '</div><div><label>Seed source</label><input class="pj_src" list="pj_src_dl" placeholder="Client\'s own / company">' +
    afDatalist('seedcompany', 'pj_src_dl') +
    '</div><div><label>Seed expiry</label><input type="date" class="pj_exp"></div>' +
    '<div><label>Seedlings quantity</label><input type="number" class="pj_qty" value="0" oninput="propCalc()"></div>' +
    '<div><label>Fee per seedling (KES)</label><input type="number" step="0.5" class="pj_rate" value="1" oninput="propCalc()"></div>' +
    '<div><label>Fee for this variety</label><input class="pj_line" readonly value="0"></div>' +
    '<div><button type="button" class="btn red sm" onclick="this.closest(\'.pj-extra-row\').remove();propCalc()">x</button></div>';
  c.appendChild(row);
  propCalc();
}
function propSave() {
  var g = function (id) {
    return document.getElementById(id).value;
  };
  var name = g('pj_client').trim();
  if (!name) {
    alert('Client name?');
    return;
  }
  // Collect all varieties (primary row + any added rows)
  var rows = [];
  var primaryVar = g('pj_var').trim(),
    primaryQty = num(g('pj_qty')),
    primaryRate = num(g('pj_rate'));
  if (primaryVar && primaryQty) {
    rows.push({
      variety: primaryVar,
      src: g('pj_src').trim(),
      exp: g('pj_exp'),
      qty: primaryQty,
      rate: primaryRate || 1
    });
  }
  document.querySelectorAll('.pj-extra-row').forEach(function (r) {
    var v = (r.querySelector('.pj_var').value || '').trim(),
      q = num(r.querySelector('.pj_qty').value),
      rt = num(r.querySelector('.pj_rate').value);
    if (v && q) {
      rows.push({
        variety: v,
        src: (r.querySelector('.pj_src').value || '').trim() || g('pj_src').trim(),
        exp: r.querySelector('.pj_exp').value || g('pj_exp'),
        qty: q,
        rate: rt || 1
      });
    }
  });
  if (!rows.length) {
    alert('Crop / variety?');
    return;
  }
  var c = DB.cust.find(function (x) {
    return x.name.toLowerCase() === name.toLowerCase();
  });
  if (!c) {
    c = {
      id: uid(),
      name: name,
      phone: g('pj_phone'),
      email: '',
      loc: g('pj_loc'),
      prop: '',
      crop: primaryVar,
      qty: '',
      price: '',
      notes: '',
      lastBought: '',
      lastDate: '',
      lastMethod: '',
      custType: 'Propagates own seeds'
    };
    DB.cust.push(c);
    afTrack('loc', c.loc);
    logAudit('Added propagation client ' + name);
  }
  var paidTotal = num(g('pj_paid'));
  var feeTotal = rows.reduce(function (a, r) {
    return a + r.qty * r.rate;
  }, 0);
  if (paidTotal > feeTotal) {
    if (
      !confirm(
        'Paid now (' +
          fmt(paidTotal) +
          ') is more than the total fee (' +
          fmt(feeTotal) +
          '). Record only ' +
          fmt(feeTotal) +
          '?'
      )
    )
      return;
    paidTotal = feeTotal;
  }
  var date = g('pj_date'),
    ready = g('pj_ready'),
    notes = g('pj_notes'),
    method = g('pj_method');
  var paidRemaining = paidTotal;
  rows.forEach(function (row, idx) {
    var total = row.qty * row.rate;
    var paid = Math.min(paidRemaining, total);
    paidRemaining -= paid;
    var j = {
      id: uid(),
      no: nextNo('PRP'),
      custId: c.id,
      variety: row.variety,
      src: row.src,
      seedExpiry: row.exp,
      qty: row.qty,
      rate: row.rate,
      total: total,
      paid: paid,
      date: date,
      ready: ready,
      status: 'Sown',
      notes: notes
    };
    DB.prop.push(j);
    afTrack('propvar', row.variety);
    afTrack('seedcompany', j.src);
    logAudit('Propagation job ' + j.no + ' — ' + c.name + ' — ' + row.variety + ' x' + row.qty);
  });
  if (paidTotal > 0)
    DB.income.push({
      id: uid(),
      date: date,
      src: 'Propagation ' + DB.prop[DB.prop.length - rows.length].no + ' — ' + c.name,
      amount: paidTotal,
      method: method
    });
  saveDB();
  rProp();
}
function rPropList() {
  var q = (document.getElementById('pj_q').value || '').toLowerCase(),
    st = document.getElementById('pj_st').value;
  var rows = DB.prop
    .slice()
    .reverse()
    .filter(function (j) {
      var n = custName(j.custId).toLowerCase();
      return (
        (!st || j.status === st) &&
        (!q ||
          n.indexOf(q) >= 0 ||
          j.variety.toLowerCase().indexOf(q) >= 0 ||
          (j.src || '').toLowerCase().indexOf(q) >= 0 ||
          j.no.toLowerCase().indexOf(q) >= 0)
      );
    })
    .map(function (j) {
      var c =
        DB.cust.find(function (x) {
          return x.id === j.custId;
        }) || {};
      var bal = num(j.total) - num(j.paid);
      return [
        '<b>' + j.no + '</b><br><small>' + j.date + '</small>',
        '<b>' + esc(c.name || '—') + '</b><br><small>' + esc(c.phone || '') + '</small>',
        esc(j.variety) +
          '<br><small>' +
          esc(j.src || 'Own seeds') +
          (j.seedExpiry ? ' · exp ' + j.seedExpiry : '') +
          '</small>',
        num(j.qty).toLocaleString() + ' @ ' + fmtP(j.rate),
        fmt(j.total) + '<br><small>Paid ' + fmt(j.paid) + '</small>',
        bal > 0 ? '<span class="badge r">' + fmt(bal) + '</span>' : '<span class="badge g">Paid</span>',
        (j.ready || '—') + '<br>' + propBadge(j.status),
        (j.status === 'Sown'
          ? '<button class="btn sm" onclick="propStatus(\'' +
            j.id +
            '\',\'Ready\')"><svg class="ic"><use href="#i-check"/></svg> Ready</button> '
          : '') +
          (j.status === 'Ready'
            ? '<button class="btn sm" onclick="propStatus(\'' +
              j.id +
              '\',\'Collected\')"><svg class="ic"><use href="#i-box"/></svg> Collected</button> '
            : '') +
          (j.status !== 'Collected'
            ? '<button class="btn amber sm" onclick="reschedModal(\'prop\',\'' +
              j.id +
              '\')"><svg class="ic"><use href="#i-calendar"/></svg></button> '
            : '') +
          (bal > 0
            ? '<button class="btn amber sm" onclick="propPayForm(\'' +
              j.id +
              '\')"><svg class="ic"><use href="#i-cash"/></svg> Pay</button> '
            : '') +
          '<button class="btn gray sm" onclick="propSlip(\'' +
          j.id +
          '\')"><svg class="ic"><use href="#i-printer"/></svg></button> <button class="btn red sm" onclick="propDel(\'' +
          j.id +
          '\')">x</button>'
      ];
    });
  document.getElementById('pj_tbl').innerHTML = tbl(
    ['Job', 'Client', 'Crop / Seed source', 'Seedlings @ fee', 'Fee', 'Balance', 'Ready / Status', ''],
    rows
  );
}
function rPropClients() {
  var rows = propClients().map(function (c) {
    var js = DB.prop.filter(function (j) {
      return j.custId === c.id;
    });
    var fees = js.reduce(function (a, j) {
        return a + num(j.total);
      }, 0),
      paid = js.reduce(function (a, j) {
        return a + num(j.paid);
      }, 0);
    return [
      '<b>' + esc(c.name) + '</b><br><small>' + esc(c.phone || '') + '</small>',
      esc(c.loc || '—'),
      js.length,
      js
        .reduce(function (a, j) {
          return a + num(j.qty);
        }, 0)
        .toLocaleString(),
      fmt(fees),
      fees - paid > 0 ? '<span class="badge r">' + fmt(fees - paid) + '</span>' : '—',
      '<button class="btn sm" onclick="propNewFor(\'' +
        c.id +
        '\')">+ Job</button> <button class="btn gray sm" onclick="custForm(\'' +
        c.id +
        '\')">' +
        t('edit') +
        '</button>'
    ];
  });
  document.getElementById('pj_clients').innerHTML = tbl(
    ['Client', 'Location', 'Jobs', 'Seedlings', 'Total fees', 'Balance', ''],
    rows
  );
}
function propNewFor(id) {
  var c = DB.cust.find(function (x) {
    return x.id === id;
  });
  if (!c) return;
  var el = document.getElementById('pj_client');
  el.value = c.name;
  document.getElementById('pj_phone').value = c.phone || '';
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.getElementById('pj_var').focus();
}
function propStatus(id, st) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  j.status = st;
  logAudit('Propagation ' + j.no + ' → ' + st);
  saveDB();
  rProp();
}
function propPayForm(id) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  var bal = num(j.total) - num(j.paid);
  openModal(
    '<h3><svg class="ic"><use href="#i-cash"/></svg> ' +
      j.no +
      ' — ' +
      esc(custName(j.custId)) +
      '</h3><p style="margin:6px 0;font-size:13px">Balance due: <b>' +
      fmt(bal) +
      '</b></p><div class="frow"><div><label>Amount (KES)</label><input type="number" id="pp_amt" value="' +
      bal +
      '"></div><div><label>Method</label><select id="pp_m"><option>' +
      t('cash') +
      '</option><option>M-Pesa</option><option>' +
      t('bank') +
      '</option></select></div><div><label>' +
      t('date') +
      '</label><input type="date" id="pp_d" value="' +
      today() +
      '"></div></div>' +
      '<div class="mt"><button class="btn" onclick="propPaySave(\'' +
      id +
      '\')"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> <button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
function propPaySave(id) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  var amt = Math.min(num(document.getElementById('pp_amt').value), num(j.total) - num(j.paid));
  if (!(amt > 0)) {
    alert('Amount?');
    return;
  }
  j.paid = num(j.paid) + amt;
  DB.income.push({
    id: uid(),
    date: document.getElementById('pp_d').value,
    src: 'Propagation ' + j.no + ' — ' + custName(j.custId),
    amount: amt,
    method: document.getElementById('pp_m').value
  });
  logAudit('Propagation payment ' + j.no + ' — ' + fmt(amt));
  saveDB();
  closeModal();
  rProp();
}
function propDel(id) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  uiConfirm(
    'Delete propagation job <b>' + esc(j.no) + '</b> for ' + esc(custName(j.custId)) + '?',
    "propDoDel('" + id + "')"
  );
}
function propDoDel(id) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  DB.prop = DB.prop.filter(function (x) {
    return x.id !== id;
  });
  logAudit('Deleted propagation job ' + (j ? j.no : id));
  saveDB();
  rProp();
}
function propSlip(id) {
  var j = DB.prop.find(function (x) {
    return x.id === id;
  });
  var c =
    DB.cust.find(function (x) {
      return x.id === j.custId;
    }) || {};
  printHTML(
    '<h2>Propagation Job — ' +
      j.no +
      '</h2>' +
      tbl(
        ['Field', 'Details'],
        [
          ['Client', esc(c.name || '—')],
          ['Phone', esc(c.phone || '—')],
          ['Location', esc(c.loc || '—')],
          ['Crop / Variety', esc(j.variety)],
          ['Seed source', esc(j.src || "Client's own seeds")],
          ['Seed expiry', j.seedExpiry || '—'],
          ['Seedlings', num(j.qty).toLocaleString()],
          ['Fee per seedling', fmtP(j.rate)],
          ['Total fee', fmt(j.total)],
          ['Paid', fmt(j.paid)],
          ['Balance', fmt(num(j.total) - num(j.paid))],
          ['Date received', j.date],
          ['Expected ready', j.ready || '—'],
          ['Status', j.status],
          ['Notes', esc(j.notes || '—')]
        ]
      )
  );
}
function printProp() {
  var rows = DB.prop
    .slice()
    .reverse()
    .map(function (j) {
      return [
        j.no,
        j.date,
        esc(custName(j.custId)),
        esc(j.variety),
        esc(j.src || 'Own seeds'),
        num(j.qty).toLocaleString(),
        fmt(j.total),
        fmt(num(j.total) - num(j.paid)),
        j.ready || '—',
        j.status
      ];
    });
  printHTML(
    '<h2>Propagation Jobs — ' +
      today() +
      '</h2>' +
      tbl(
        [
          'No',
          'Received',
          'Client',
          'Variety',
          'Seed source',
          'Seedlings',
          'Fee',
          'Balance',
          'Ready',
          'Status'
        ],
        rows
      )
  );
}

/* Sowing Team: propagation jobs to sow and look after, view only (no fees, payments or phone numbers).
 Customer names are not available to the Sowing Team, so jobs show their job number. */
function rPropSow() {
  var active = DB.prop.filter(function (j) {
    return j.status !== 'Collected';
  });
  var soon = active.filter(function (j) {
    return j.ready && j.ready <= addDays(today(), 7);
  });
  var h =
    '<div class="pageHint"><svg class="ic"><use href="#i-bulb"/></svg> <b>Propagation:</b> seeds clients bring for us to raise. See what to sow, how many, and when each job should be ready.</div>' +
    '<div class="grid c3"><div class="stat"><span>Jobs in progress</span><b>' +
    active.length +
    '</b></div><div class="stat"><span>Seedlings in progress</span><b>' +
    active
      .reduce(function (a, j) {
        return a + num(j.qty);
      }, 0)
      .toLocaleString() +
    '</b></div><div class="stat"><span>Ready within 7 days</span><b>' +
    soon.length +
    '</b></div></div>' +
    '<div class="card"><h3><svg class="ic"><use href="#i-leaf"/></svg> Propagation Jobs</h3><div class="toolbar"><input id="pjs_q" placeholder="Search job / variety / seed source" oninput="rPropSowList()" style="min-width:220px"><select id="pjs_st" onchange="rPropSowList()"><option value="">Not collected yet</option><option>Sown</option><option>Ready</option><option>Collected</option><option value="all">All</option></select></div><div id="pjs_list"></div></div>';
  document.getElementById('content').innerHTML = h;
  rPropSowList();
}
function rPropSowList() {
  var q = (document.getElementById('pjs_q').value || '').toLowerCase(),
    st = document.getElementById('pjs_st').value;
  var list = DB.prop
    .filter(function (j) {
      if (!st && j.status === 'Collected') return false;
      if (st && st !== 'all' && j.status !== st) return false;
      return (
        !q ||
        (j.no || '').toLowerCase().indexOf(q) >= 0 ||
        (j.variety || '').toLowerCase().indexOf(q) >= 0 ||
        (j.src || '').toLowerCase().indexOf(q) >= 0
      );
    })
    .sort(function (a, b) {
      return (a.ready || '9999') < (b.ready || '9999') ? -1 : 1;
    });
  document.getElementById('pjs_list').innerHTML = list.length
    ? '<div class="bkList">' +
      list
        .map(function (j) {
          return (
            '<div class="bkCard"><div class="bkHead"><b class="bkCust">' +
            esc(j.variety || '—') +
            '</b>' +
            propBadge(j.status) +
            '</div><div class="bkMoney"><div><span>Seedlings</span><b>' +
            num(j.qty).toLocaleString() +
            '</b></div><div><span>Received</span><b>' +
            esc(j.date || '—') +
            '</b></div><div><span>Expected ready</span><b>' +
            esc(j.ready || '—') +
            '</b></div></div><div class="bkMeta"><span>Job <b>' +
            esc(j.no || '') +
            '</b></span><span>Seed: ' +
            esc(j.src || 'Own seeds') +
            '</span>' +
            (j.seedExpiry ? '<span>Seed expiry: ' + esc(j.seedExpiry) + '</span>' : '') +
            (j.notes ? '<span>' + esc(j.notes) + '</span>' : '') +
            '</div></div>'
          );
        })
        .join('') +
      '</div>'
    : '<p class="muted">' + t('nothing') + '</p>';
}
