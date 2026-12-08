/* ================= BOOKINGS ================= */
function rBook() {
  var h =
    hint('book') +
    '<div class="card" data-draft="1"><h3>' +
    t('add') +
    ' — ' +
    t('book') +
    '</h3><div class="frow">' +
    '<div><label>' +
    t('date') +
    '</label><input type="date" id="b_date" value="' +
    today() +
    '"></div>' +
    '<div><label>' +
    t('customer') +
    ' (type to search or add new)</label><div class="rowflex"><input id="b_custq" list="b_cust_dl" placeholder="Type customer name…" oninput="bCustTypeAhead()" style="flex:1">' +
    '<datalist id="b_cust_dl">' +
    DB.cust
      .map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.phone || '') + '</option>';
      })
      .join('') +
    '</datalist><input type="hidden" id="b_cust"><button class="btn sm" onclick="bQuickCust()">+ ' +
    t('newcust') +
    '</button></div><div id="b_cust_hint" style="font-size:11px;color:var(--muted);margin-top:4px"></div></div>' +
    '</div>' +
    '<div class="tw mt"><table><tr><th style="width:36%">Product / ' +
    t('variety') +
    '</th><th>' +
    t('price') +
    '</th><th>Stock</th><th>' +
    t('qty') +
    '</th><th>' +
    t('amount') +
    '</th><th></th></tr><tbody id="b_items"></tbody></table></div>' +
    '<div class="mt"><button type="button" class="btn gray sm" onclick="bAddItemRow()">+ Product</button></div>' +
    '<div class="frow mt"><div><label>Deposit</label><input type="number" id="b_dep" value="0" oninput="bCalc()"></div><div><label>Deposit paid by</label><select id="b_depm" onchange="document.getElementById(\'b_depref_w\').style.display=this.value===\'M-Pesa\'?\'\':\'none\'"><option>Cash</option><option>M-Pesa</option><option>Bank</option></select></div><div id="b_depref_w" style="display:none"><label>M-Pesa code</label><input id="b_depref" placeholder="e.g. SJK4ABC123" style="text-transform:uppercase"></div></div><div class="frow"><div><label>' +
    t('amount') +
    '</label><input id="b_total" readonly value="0"></div><div><label>' +
    t('balance') +
    '</label><input id="b_bal" readonly value="0"></div></div>' +
    '<div class="frow"><div><label>Pick-up / delivery date</label><input type="date" id="b_ready"></div><div><label>Handover</label><select id="b_type" onchange="bTypeToggle()"><option>Pick-up</option><option>Delivery</option></select></div><div id="b_addr_wrap" style="display:none"><label>Delivery address</label><input id="b_addr" list="b_addr_dl" placeholder="Where to?">' +
    afDatalist('loc', 'b_addr_dl') +
    '</div><div><label>' +
    t('communicated') +
    '</label><select id="b_comm"><option>' +
    t('call') +
    '</option><option>' +
    t('whatsapp') +
    '</option><option>' +
    t('sms') +
    '</option><option>' +
    t('visit') +
    '</option></select></div><div><label>' +
    t('tended') +
    '</label><select id="b_emp"><option value="">—</option><option value="loise">Loise</option>' +
    DB.emp
      .filter(function (e) {
        return e.status === 'Active';
      })
      .map(function (e) {
        return '<option value="' + e.id + '">' + esc(e.name) + '</option>';
      })
      .join('') +
    '</select></div></div>' +
    '<label>' +
    t('notes') +
    '</label><input id="b_notes"><div class="mt"><button class="btn" onclick="saveBook()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div></div>' +
    '<div class="card"><div class="toolbar"><input id="bk_q" placeholder="' +
    t('search') +
    ' — ' +
    t('customer') +
    ', variety" oninput="applyBookFilters()" style="min-width:220px">' +
    '<select id="bk_st" onchange="applyBookFilters()"><option value="">' +
    t('all') +
    '</option><option>' +
    t('pending') +
    '</option><option>' +
    t('ready') +
    '</option><option>' +
    t('picked') +
    '</option></select>' +
    '<button class="btn sm" onclick="printBook()"><svg class="ic"><use href="#i-printer"/></svg> ' +
    t('print') +
    '</button><button class="btn blue sm" onclick="exportRows(\'Bookings\',bookExportRows())">' +
    t('export') +
    '</button></div><div id="book_tbl"></div></div>';
  document.getElementById('content').innerHTML = h;
  if (GS.bq) {
    document.getElementById('bk_q').value = GS.bq;
    GS.bq = '';
  }
  bAddItemRow();
  formSnapTake();
  BK_PAGE = 1;
  rBookList();
}
function bookExportRows() {
  return DB.bookings.map(function (b) {
    return {
      Date: b.date,
      Customer: b.cname,
      Products: bookItems(b)
        .map(function (x) {
          return x.name + ' x' + x.qty + ' @ ' + x.price;
        })
        .join('; '),
      Qty: b.qty,
      Total: bookTotal(b),
      Deposit: b.deposit,
      Balance: bookTotal(b) - num(b.deposit),
      Status: b.status,
      PickUp: b.ready
    };
  });
}
function saveBook() {
  var items = [],
    ok = true;
  document.querySelectorAll('#b_items tr').forEach(function (tr) {
    var id = tr.querySelector('.bi_item').value;
    if (!id) return;
    var q = num(tr.querySelector('.bi_qty').value),
      price = num(tr.querySelector('.bi_price').value);
    if (id.indexOf('c:') === 0) {
      var ci = DB.cat.find(function (x) {
        return x.id === id.slice(2);
      });
      if (!ci) return;
      items.push({ itemId: null, catId: ci.id, name: catLabel(ci), qty: q, price: price });
      return;
    }
    var it = DB.inv.find(function (x) {
      return x.id === id;
    });
    if (!it) return;
    if (q > num(it.qty)) {
      alert('Not enough stock: ' + invLabel(it) + ' (have ' + it.qty + ' ' + it.unit + ')');
      ok = false;
      return;
    }
    items.push({ itemId: id, name: invLabel(it), qty: q, price: price });
  });
  if (!items.length) {
    alert('Add at least one product');
    return;
  }
  if (!ok) return;
  var total = items.reduce(function (a, x) {
    return a + num(x.qty) * num(x.price);
  }, 0);
  var qty = items.reduce(function (a, x) {
    return a + num(x.qty);
  }, 0);
  var cid = document.getElementById('b_cust').value,
    typed = (document.getElementById('b_custq').value || '').trim(),
    cname = cid ? custName(cid) : typed || prompt(t('customer') + ':', 'Walk-in');
  if (!cname) return;
  var dep = num(document.getElementById('b_dep').value),
    bdate = document.getElementById('b_date').value,
    ready = document.getElementById('b_ready').value;
  if (!dateOk(bdate)) {
    alert('Check the booking date — it does not look like a real date.');
    return;
  }
  if (ready && !dateOk(ready)) {
    alert('Check the pick-up / delivery date — it does not look like a real date.');
    return;
  }
  if (
    ready &&
    ready < bdate &&
    !confirm(
      'The pick-up date ' +
        ready +
        ' is before the booking date ' +
        bdate +
        '. Day and month may be swapped. Save anyway?'
    )
  )
    return;
  if (dep > total && total > 0) {
    alert('The deposit ' + fmt(dep) + ' is more than the booking total ' + fmt(total) + '.');
    return;
  }
  var depm = (document.getElementById('b_depm') || {}).value || 'Cash',
    depref =
      depm === 'M-Pesa' ? ((document.getElementById('b_depref') || {}).value || '').trim().toUpperCase() : '';
  if (depref && !mpesaCodeOk(depref)) {
    alert('That M-Pesa code does not look right (e.g. SJK4ABC123)');
    return;
  }
  var usedB = mpesaCodeUsed(depref);
  if (usedB) {
    alert('M-Pesa code ' + depref + ' has already been recorded for:\n' + usedB);
    return;
  }
  // The same booking saved again a moment later is almost always a second tap on Save
  var twin = DB.bookings.find(function (x) {
    return (
      x.cname === cname &&
      x.date === bdate &&
      num(x.qty) === qty &&
      num(x.deposit) === dep &&
      x.ready === ready
    );
  });
  if (twin && !confirm('An identical booking for ' + cname + ' is already saved. Save another one?')) return;
  if (
    !confirm(
      'Save this booking?\n\nCustomer: ' +
        cname +
        '\nItems: ' +
        qty +
        ' seedlings — ' +
        fmt(total) +
        '\nDeposit: ' +
        fmt(dep) +
        (dep > 0 ? ' (' + depm + ')' : '') +
        '\nPick-up: ' +
        (ready || '—')
    )
  )
    return;
  if (busy('book')) return;
  var b = {
    id: uid(),
    date: document.getElementById('b_date').value,
    custId: cid,
    cname: cname,
    items: items,
    variety: items
      .map(function (x) {
        return x.name;
      })
      .join(', '),
    qty: qty,
    price: qty ? Math.round((total / qty) * 100) / 100 : 0,
    total: total,
    deposit: dep,
    depMethod: dep > 0 ? depm : '',
    mpesa: depref || null,
    ready: ready,
    type: document.getElementById('b_type').value,
    addr: document.getElementById('b_addr').value,
    comm: document.getElementById('b_comm').value,
    empId: document.getElementById('b_emp').value,
    notes: document.getElementById('b_notes').value,
    status: 'Pending'
  };
  if (b.addr) afTrack('loc', b.addr);
  DB.bookings.push(b);
  items.forEach(function (x) {
    logPrice(cid || '', x.name, x.price);
  });
  if (dep > 0) {
    DB.income.push({
      id: uid(),
      date: b.date,
      src: t('book') + ' deposit — ' + cname,
      amount: dep,
      method: depm,
      mpesa: depref || null,
      ref: 'bookings:' + b.id
    });
  }
  logAudit(
    'Booking — ' +
      cname +
      ' — ' +
      qty +
      ' seedlings, ' +
      fmt(total) +
      (dep > 0 ? ', deposit ' + fmt(dep) : '')
  );
  saveDB();
  alert('✓ ' + t('saved') + ' — booking for ' + cname);
  // Redraw the page with an empty form so pressing Save again cannot record the booking twice
  rBook();
}
function bookDel(id) {
  var b = DB.bookings.find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  var inc = linkedIncome('bookings', b);
  uiConfirm(
    'Delete the booking for <b>' +
      esc(b.cname) +
      '</b> (' +
      fmt(bookTotal(b)) +
      ')?' +
      (inc.length
        ? '<br><br>Its deposit of <b>' + fmt(incomeSum(inc)) + '</b> will be removed from Income.'
        : ''),
    "bookDelDo('" + id + "')"
  );
}
function bookDelDo(id) {
  var b = DB.bookings.find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  var inc = linkedIncome('bookings', b);
  dropIncome(inc);
  DB.bookings = DB.bookings.filter(function (x) {
    return x.id !== id;
  });
  logAudit(
    'Deleted booking — ' +
      b.cname +
      ' — ' +
      fmt(bookTotal(b)) +
      (inc.length ? ' (removed ' + fmt(incomeSum(inc)) + ' deposit)' : '')
  );
  saveDB();
  rBookList();
}
/* ---------- Customer picking: type-ahead, auto-fill and quick add ---------- */
function bCustTypeAhead() {
  var q = document.getElementById('b_custq'),
    h = document.getElementById('b_cust');
  if (!q || !h) return;
  var v = (q.value || '').trim().toLowerCase(),
    digits = v.replace(/\D/g, '');
  var m = null;
  if (v) {
    m = DB.cust.find(function (c) {
      return (c.name || '').toLowerCase() === v;
    });
    if (!m && digits.length >= 6) {
      m = DB.cust.find(function (c) {
        return (c.phone || '').replace(/\D/g, '').slice(-9) === digits.slice(-9);
      });
    }
  }
  h.value = m ? m.id : '';
  bCustAuto();
}
function bCustAuto() {
  var el = document.getElementById('b_cust'),
    hint = document.getElementById('b_cust_hint');
  if (!el) return;
  var c = DB.cust.find(function (x) {
    return x.id === el.value;
  });
  if (!c) {
    if (hint) hint.textContent = '';
    return;
  }
  if (hint) hint.textContent = [c.phone, c.loc].filter(Boolean).join(' · ');
  bFillAddr(c.loc);
}
function bFillAddr(loc) {
  var a = document.getElementById('b_addr');
  if (!a || !loc) return;
  var auto = a.getAttribute('data-auto') || '';
  if (!a.value.trim() || a.value === auto) {
    a.value = loc;
    a.setAttribute('data-auto', loc);
  }
}
/* ---------- Products: many per booking, auto-fill prices, search ---------- */
function bAddItemRow() {
  var tb = document.getElementById('b_items');
  if (!tb) return;
  var tr = document.createElement('tr');
  tr.innerHTML =
    '<td><div class="rowflex"><select class="bi_item" onchange="bItemAuto(this)" style="flex:1"><option value="">— product —</option>' +
    catOptions() +
    '<optgroup label="Inventory (stock)">' +
    DB.inv
      .map(function (i) {
        return '<option value="' + i.id + '">' + esc(invLabel(i)) + '</option>';
      })
      .join('') +
    '</optgroup></select><button type="button" class="btn gray sm" title="Search products" onclick="bFind(this)"><svg class="ic"><use href="#i-search"/></svg></button></div></td>' +
    '<td><input type="number" class="bi_price" oninput="bCalc()"></td><td class="bi_stock" style="color:var(--muted)">—</td>' +
    '<td><input type="number" class="bi_qty" value="1" oninput="bCalc()"></td><td class="bi_amt">0</td><td><button type="button" class="btn red sm" onclick="this.closest(\'tr\').remove();bCalc()">x</button></td>';
  tb.appendChild(tr);
  bCalc();
}
function bFind(btn) {
  var tr = btn.closest('tr');
  pickProduct(function (v) {
    var sel = tr.querySelector('.bi_item');
    if (!sel) return;
    sel.value = v;
    bItemAuto(sel);
  });
}
function bItemAuto(sel) {
  var tr = sel.closest('tr'),
    v = sel.value,
    priceEl = tr.querySelector('.bi_price'),
    stockEl = tr.querySelector('.bi_stock'),
    nm = '',
    defPrice = 0;
  if (v.indexOf('c:') === 0) {
    var c = DB.cat.find(function (x) {
      return x.id === v.slice(2);
    });
    if (c) {
      nm = catLabel(c);
      defPrice = num(c.price);
      stockEl.textContent = 'catalogue';
    }
  } else {
    var it = DB.inv.find(function (x) {
      return x.id === v;
    });
    if (it) {
      nm = invLabel(it);
      defPrice = num(it.price);
      stockEl.textContent = it.qty + ' ' + it.unit;
    }
  }
  priceEl.value = defPrice;
  // The same customer's last price for this product wins over the list price
  var cid = (document.getElementById('b_cust') || {}).value;
  if (cid && nm) {
    var lp = lastPrice(cid, nm);
    if (lp != null) priceEl.value = lp;
  }
  bCalc();
}
function bCalc() {
  var total = 0;
  document.querySelectorAll('#b_items tr').forEach(function (tr) {
    var a = num(tr.querySelector('.bi_price').value) * num(tr.querySelector('.bi_qty').value);
    tr.querySelector('.bi_amt').textContent = a.toLocaleString();
    total += a;
  });
  var tEl = document.getElementById('b_total'),
    balEl = document.getElementById('b_bal'),
    depEl = document.getElementById('b_dep');
  if (tEl) tEl.value = total;
  if (balEl) balEl.value = total - num(depEl ? depEl.value : 0);
}
function bookItems(b) {
  return b.items && b.items.length ? b.items : [{ name: b.variety, qty: b.qty, price: b.price }];
}
function bookTotal(b) {
  return bookItems(b).reduce(function (a, x) {
    return a + num(x.qty) * num(x.price);
  }, 0);
}
function bSetCust(id, name) {
  var q = document.getElementById('b_custq'),
    h = document.getElementById('b_cust');
  if (q) q.value = name;
  if (h) h.value = id;
  bCustAuto();
}
function bQuickCust() {
  openModal(
    '<h3>+ ' +
      t('newcust') +
      '</h3><div class="frow"><div><label>' +
      t('name') +
      '</label><input id="bqc_name"></div><div><label>' +
      t('tel') +
      '</label><input id="bqc_phone"></div><div><label>Propagation</label><input id="bqc_prop"></div></div>' +
      '<div class="frow"><div><label><svg class="ic"><use href="#i-pin"/></svg> Location</label><input id="bqc_loc" list="bqc_loc_dl">' +
      afDatalist('loc', 'bqc_loc_dl') +
      '</div><div><label>Customer Type</label><select id="bqc_ctype"><option value="">—</option><option>Propagates own seeds</option><option>Buys ready seedlings</option><option>Other</option></select></div></div>' +
      '<div class="mt"><button class="btn" onclick="bSaveQuickCust()"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> <button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
function bSaveQuickCust() {
  var n = document.getElementById('bqc_name').value.trim();
  if (!n) {
    alert(t('name') + '?');
    return;
  }
  var same = custByPhone(document.getElementById('bqc_phone').value);
  if (
    same &&
    confirm(
      'Phone ' +
        same.phone +
        ' already belongs to ' +
        same.name +
        '.\n\nOK = use ' +
        same.name +
        ' · Cancel = add a new customer anyway'
    )
  ) {
    closeModal();
    bSetCust(same.id, same.name);
    return;
  }
  var loc = document.getElementById('bqc_loc').value;
  afTrack('loc', loc);
  var nc = {
    id: uid(),
    name: n,
    phone: document.getElementById('bqc_phone').value,
    email: '',
    loc: loc,
    prop: document.getElementById('bqc_prop').value,
    crop: '',
    qty: '',
    price: '',
    notes: '',
    custType: document.getElementById('bqc_ctype').value,
    lastBought: '',
    lastDate: '',
    lastMethod: ''
  };
  DB.cust.push(nc);
  logAudit('Added customer ' + n + ' (booking)');
  saveDB();
  closeModal();
  bSetCust(nc.id, nc.name);
}
var BK_PAGE = 1, BK_PAGE_SIZE = 10;
function changeBKPage(d) {
  BK_PAGE += d;
  rBookList();
}
function applyBookFilters() {
  BK_PAGE = 1;
  rBookList();
}
function rBookList() {
  var q = (document.getElementById('bk_q').value || '').toLowerCase(),
    st = document.getElementById('bk_st').value;
  var list = DB.bookings
    .slice()
    .reverse()
    .filter(function (b) {
      if (q && b.cname.toLowerCase().indexOf(q) < 0 && b.variety.toLowerCase().indexOf(q) < 0) return false;
      if (st === t('pending') && b.status !== 'Pending') return false;
      if (st === t('ready') && b.status !== 'Ready') return false;
      if (st === t('picked') && b.status !== 'Picked') return false;
      return true;
    });
  var pages = Math.max(1, Math.ceil(list.length / BK_PAGE_SIZE));
  if (BK_PAGE > pages) BK_PAGE = pages;
  if (BK_PAGE < 1) BK_PAGE = 1;
  var start = (BK_PAGE - 1) * BK_PAGE_SIZE;
  var pageList = list.slice(start, start + BK_PAGE_SIZE);
  var rows = pageList.map(function (b) {
      var total = bookTotal(b),
        bal = total - num(b.deposit);
      return [
        b.date,
        '<b>' + esc(b.cname) + '</b>',
        bookItems(b)
          .map(function (x) {
            return esc(x.name) + ' ×' + x.qty + ' @ ' + fmt(x.price);
          })
          .join('<br>'),
        b.qty,
        fmt(total),
        fmt(b.deposit),
        bal > 0
          ? '<span class="low">' + fmt(bal) + '</span>'
          : '<svg class="ic"><use href="#i-check"/></svg>',
        (b.ready || '—') +
          (b.type === 'Delivery'
            ? '<br><span class="badge b"><svg class="ic"><use href="#i-truck"/></svg> ' +
              esc(b.addr || 'Delivery') +
              '</span>'
            : ''),
        esc(empName(b.empId)),
        esc(b.comm),
        bookBadge(b),
        '<button class="btn sm" onclick="bookSet(\'' +
          b.id +
          "','Ready')\">" +
          t('ready') +
          '</button> <button class="btn gray sm" onclick="bookSet(\'' +
          b.id +
          "','Picked')\">" +
          (b.type === 'Delivery' ? '<svg class="ic"><use href="#i-truck"/></svg> Delivered' : t('picked')) +
          '</button> ' +
          (b.status !== 'Picked'
            ? '<button class="btn amber sm" onclick="reschedModal(\'book\',\'' +
              b.id +
              '\')"><svg class="ic"><use href="#i-calendar"/></svg> Reschedule</button> '
            : '') +
          '<button class="btn red sm" onclick="bookDel(\'' +
          b.id +
          '\')">x</button>'
      ];
    });
  document.getElementById('book_tbl').innerHTML = tbl(
    [
      t('date'),
      t('customer'),
      'Products',
      t('qty'),
      t('amount'),
      'Deposit',
      t('balance'),
      'Pick-up',
      t('tended'),
      t('communicated'),
      t('status'),
      ''
    ],
    rows
  ) +
    '<div class="mt rowflex" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><span>' +
    list.length +
    ' bookings</span><span class="rowflex" style="gap:6px"><button class="btn gray sm" onclick="changeBKPage(-1)" ' + (BK_PAGE <= 1 ? 'disabled' : '') + '>‹ Prev</button><span style="font-size:12px">Page ' + BK_PAGE + ' / ' + pages + '</span><button class="btn gray sm" onclick="changeBKPage(1)" ' + (BK_PAGE >= pages ? 'disabled' : '') + '>Next ›</button></span></div>';
}
function bookSet(id, st) {
  var b = DB.bookings.find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  if (st === 'Picked') {
    var short = null;
    bookItems(b).forEach(function (x) {
      var it = x.itemId
        ? DB.inv.find(function (i) {
            return i.id === x.itemId;
          })
        : invByName(x.name);
      if (it && num(it.qty) < num(x.qty) && !short) short = it;
    });
    if (short) {
      alert('Not enough stock of ' + invLabel(short) + ' (have ' + short.qty + ' ' + short.unit + ')');
      return;
    }
    bookItems(b).forEach(function (x) {
      var it = x.itemId
        ? DB.inv.find(function (i) {
            return i.id === x.itemId;
          })
        : invByName(x.name);
      if (it) it.qty = num(it.qty) - num(x.qty);
    });
    logAudit('Stock out for booking — ' + b.cname);
  }
  b.status = st;
  saveDB();
  rBookList();
}
function printBook() {
  var rows = DB.bookings.map(function (b) {
    return [
      b.date,
      b.cname,
      bookItems(b)
        .map(function (x) {
          return x.name + ' x' + x.qty + ' @ ' + fmt(x.price);
        })
        .join('<br>'),
      b.qty,
      fmt(bookTotal(b)),
      fmt(b.deposit),
      fmt(bookTotal(b) - num(b.deposit)),
      b.ready || '—',
      b.status
    ];
  });
  printHTML(
    '<h2>' +
      t('book') +
      '</h2>' +
      tbl(
        [
          t('date'),
          t('customer'),
          'Products',
          t('qty'),
          t('amount'),
          'Deposit',
          t('balance'),
          'Pick-up',
          t('status')
        ],
        rows
      )
  );
}
