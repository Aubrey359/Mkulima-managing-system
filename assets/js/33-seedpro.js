/* ================= SEEDPRO =================
 SeedPro is a separate company whose products we sell for them. Their sales and the money we pass on
 to them live in their own list (DB.seedpro) and never count in Mkulima's sales, income or reports.
 Each record is either a sale ({type:'sale'}) or money sent to SeedPro ({type:'remit'}). */
var SP_FILTER = { m: '' };
function spSales() {
  return (DB.seedpro || []).filter(function (r) {
    return r.type === 'sale';
  });
}
function spRemits() {
  return (DB.seedpro || []).filter(function (r) {
    return r.type === 'remit';
  });
}
function spSum(list) {
  return list.reduce(function (a, r) {
    return a + num(r.total != null ? r.total : r.amount);
  }, 0);
}
// SeedPro products, most often bought first, each with the price it was last sold at
function spProducts() {
  var by = {};
  spSales().forEach(function (r) {
    var k = String(r.product || '')
      .trim()
      .toLowerCase();
    if (!k) return;
    var b = (by[k] = by[k] || { name: String(r.product).trim(), price: r.price, n: 0, last: '' });
    b.n++;
    var when = (r.date || '') + (r.id || '');
    if (when >= b.last) {
      b.last = when;
      b.name = String(r.product).trim();
      b.price = r.price;
    }
  });
  return Object.keys(by)
    .map(function (k) {
      return by[k];
    })
    .sort(function (a, b) {
      return b.n - a.n || (a.name < b.name ? -1 : 1);
    });
}
// Quick buttons for the products bought most often: one tap adds the item with its last price
function spOftenHTML(prods) {
  var top = prods
    .filter(function (p) {
      return p.n >= 2;
    })
    .slice(0, 8);
  if (!top.length) return '';
  return (
    '<div class="spOften"><span>Often bought:</span>' +
    top
      .map(function (p) {
        return (
          '<button type="button" class="spChip" data-p="' +
          esc(p.name) +
          '" onclick="spQuick(this.dataset.p)">' +
          esc(p.name) +
          ' <small>' +
          fmt(p.price) +
          '</small></button>'
        );
      })
      .join('') +
    '</div>'
  );
}
function rSeedpro() {
  if (!DB.seedpro) DB.seedpro = [];
  var m = today().slice(0, 7);
  var sold = spSum(spSales()),
    sent = spSum(spRemits()),
    monthSold = spSum(
      spSales().filter(function (r) {
        return monthOf(r.date) === m;
      })
    );
  var prods = spProducts();
  var h =
    hint('seedpro') +
    '<div class="grid c4">' +
    '<div class="stat"><span>Sold for SeedPro (' +
    m +
    ')</span><b>' +
    fmt(monthSold) +
    '</b></div>' +
    '<div class="stat"><span>Sold for SeedPro (all time)</span><b>' +
    fmt(sold) +
    '</b></div>' +
    '<div class="stat"><span>Sent to SeedPro</span><b>' +
    fmt(sent) +
    '</b></div>' +
    '<div class="stat"><span>Still to send SeedPro</span><b style="color:' +
    (sold - sent > 0 ? 'var(--amber)' : 'var(--green2)') +
    '">' +
    fmt(sold - sent) +
    '</b></div></div>' +
    '<div class="card" data-draft="1"><h3><svg class="ic"><use href="#i-receipt"/></svg> Record a SeedPro sale</h3>' +
    '<p style="font-size:12px;color:var(--muted);margin-bottom:6px">For SeedPro products only. These sales are kept apart: they are not added to Mkulima sales, income, the dashboard or reports.</p>' +
    '<div class="frow">' +
    '<div><label>' +
    t('date') +
    '</label><input type="date" id="sp_date" value="' +
    today() +
    '"></div>' +
    '<div><label>' +
    t('customer') +
    '</label><input id="sp_cust" list="sp_cust_dl" placeholder="Customer name"><datalist id="sp_cust_dl">' +
    DB.cust
      .slice(0, 400)
      .map(function (c) {
        return '<option value="' + esc(c.name) + '">';
      })
      .join('') +
    '</datalist></div>' +
    '</div>' +
    spOftenHTML(prods) +
    '<label>Items</label><div id="sp_items"></div>' +
    '<datalist id="sp_prod_dl">' +
    prods
      .map(function (p) {
        return '<option value="' + esc(p.name) + '">';
      })
      .join('') +
    '</datalist>' +
    '<div class="rowflex mt" style="justify-content:space-between;align-items:center"><button class="btn gray sm" type="button" onclick="spAddItem()"><svg class="ic"><use href="#i-plus"/></svg> Add item</button>' +
    '<span>Total: <b id="sp_total">' +
    fmt(0) +
    '</b></span></div>' +
    '<div class="frow">' +
    '<div><label>Payment method</label><select id="sp_pay"><option>' +
    t('cash') +
    '</option><option>M-Pesa</option><option>' +
    t('bank') +
    '</option></select></div>' +
    '<div><label>' +
    t('tended') +
    '</label><select id="sp_emp"><option value="">—</option><option value="loise">Loise</option>' +
    DB.emp
      .filter(function (e) {
        return e.status === 'Active';
      })
      .map(function (e) {
        return '<option value="' + e.id + '">' + esc(e.name) + '</option>';
      })
      .join('') +
    '</select></div>' +
    '<div><label>Notes</label><input id="sp_notes" placeholder="M-Pesa code, phone…"></div>' +
    '</div><button class="btn" onclick="spSaveSale()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div>' +
    '<div class="card" data-draft="1"><h3><svg class="ic"><use href="#i-wallet"/></svg> Record money sent to SeedPro</h3>' +
    '<div class="frow">' +
    '<div><label>' +
    t('date') +
    '</label><input type="date" id="spr_date" value="' +
    today() +
    '"></div>' +
    '<div><label>' +
    t('amount') +
    ' (KES)</label><input type="number" id="spr_amt" min="0" placeholder="' +
    Math.max(0, sold - sent) +
    '"></div>' +
    '<div><label>Sent by</label><select id="spr_method"><option>M-Pesa</option><option>' +
    t('bank') +
    '</option><option>' +
    t('cash') +
    '</option></select></div>' +
    '<div><label>Reference</label><input id="spr_ref" class="upcase" placeholder="Transaction code"></div>' +
    '<div><label>Notes</label><input id="spr_notes"></div>' +
    '</div><button class="btn blue" onclick="spSaveRemit()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div>' +
    '<div class="card"><div class="toolbar"><label style="margin:0">Month</label><input type="month" id="sp_m" value="' +
    esc(SP_FILTER.m) +
    '" onchange="SP_FILTER.m=this.value;rSeedproList()">' +
    "<button class=\"btn gray sm\" onclick=\"SP_FILTER.m='';document.getElementById('sp_m').value='';rSeedproList()\">" +
    t('all') +
    '</button>' +
    '<button class="btn sm" onclick="spPrint()"><svg class="ic"><use href="#i-printer"/></svg> Statement for SeedPro</button>' +
    '<button class="btn blue sm" onclick="spExport()">' +
    t('export') +
    '</button></div><div id="sp_list"></div></div>';
  document.getElementById('content').innerHTML = h;
  spAddItem();
  rSeedproList();
}
function spAddItem(prod, price) {
  var box = document.getElementById('sp_items');
  if (!box) return;
  var row = document.createElement('div');
  row.className = 'spItem';
  row.innerHTML =
    '<input class="spi_prod" list="sp_prod_dl" placeholder="Product, e.g. Foliar feed 1 L" oninput="spProdAuto(this)">' +
    '<input class="spi_qty" type="number" min="0" placeholder="Qty" oninput="spCalc()">' +
    '<input class="spi_price" type="number" min="0" step="0.5" placeholder="Price" oninput="spCalc()">' +
    '<b class="spi_line">' +
    fmt(0) +
    '</b>' +
    '<button type="button" class="btn red sm" title="Remove" onclick="this.parentNode.remove();spCalc()">x</button>';
  box.appendChild(row);
  if (prod) {
    row.querySelector('.spi_prod').value = prod;
    row.querySelector('.spi_price').value = price != null ? price : '';
    row.querySelector('.spi_qty').value = 1;
    spCalc();
  }
  return row;
}
// Tap an "often bought" product: add 1 more if it is already on the sale, otherwise add it
function spQuick(name) {
  var p = spProducts().find(function (x) {
    return x.name === name;
  });
  var rows = [].slice.call(document.querySelectorAll('#sp_items .spItem'));
  var same = rows.find(function (r) {
    return r.querySelector('.spi_prod').value.trim().toLowerCase() === name.toLowerCase();
  });
  if (same) {
    var q = same.querySelector('.spi_qty');
    q.value = num(q.value) + 1;
    spCalc();
    return;
  }
  var empty = rows.find(function (r) {
    return !r.querySelector('.spi_prod').value.trim();
  });
  if (empty) {
    empty.querySelector('.spi_prod').value = name;
    empty.querySelector('.spi_price').value = p ? p.price : '';
    empty.querySelector('.spi_qty').value = 1;
    spCalc();
  } else spAddItem(name, p ? p.price : '');
}
// Typing a product sold before fills in its last price
function spProdAuto(inp) {
  var v = inp.value.trim().toLowerCase();
  var p = spProducts().find(function (x) {
    return x.name.toLowerCase() === v;
  });
  var pr = inp.parentNode.querySelector('.spi_price');
  if (p && !num(pr.value)) {
    pr.value = p.price;
    var q = inp.parentNode.querySelector('.spi_qty');
    if (!num(q.value)) q.value = 1;
    spCalc();
  }
}
function spCalc() {
  var tot = 0;
  document.querySelectorAll('#sp_items .spItem').forEach(function (r) {
    var line = num(r.querySelector('.spi_qty').value) * num(r.querySelector('.spi_price').value);
    r.querySelector('.spi_line').textContent = fmt(line);
    tot += line;
  });
  var el = document.getElementById('sp_total');
  if (el) el.textContent = fmt(tot);
  return tot;
}
function spFiltered() {
  return (DB.seedpro || [])
    .filter(function (r) {
      return !SP_FILTER.m || monthOf(r.date) === SP_FILTER.m;
    })
    .sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });
}
function rSeedproList() {
  var list = spFiltered();
  var rows = list.map(function (r) {
    var sale = r.type === 'sale';
    return [
      esc(r.date),
      sale ? '<span class="badge gr">Sale</span>' : '<span class="badge">Sent to SeedPro</span>',
      sale ? esc(r.cust || '—') : esc(r.method || '') + (r.ref ? ' · ' + esc(r.ref) : ''),
      sale ? esc(r.product) + ' ×' + r.qty + ' @ ' + fmt(r.price) : esc(r.notes || ''),
      sale ? fmt(r.total) : '−' + fmt(r.amount),
      sale ? esc(r.pay || '') + (r.empId ? '<br><small>' + esc(empName(r.empId)) + '</small>' : '') : '',
      isLoise() ? '<button class="btn red sm" onclick="spDel(\'' + r.id + '\')">x</button>' : ''
    ];
  });
  var sales = list.filter(function (r) {
      return r.type === 'sale';
    }),
    remits = list.filter(function (r) {
      return r.type === 'remit';
    });
  document.getElementById('sp_list').innerHTML =
    tbl([t('date'), 'Type', t('customer') + ' / ref', 'Product', t('amount'), 'Paid by', ''], rows) +
    '<p class="mt"><b>' +
    (SP_FILTER.m || 'All time') +
    ':</b> sold ' +
    fmt(spSum(sales)) +
    ' · sent to SeedPro ' +
    fmt(spSum(remits)) +
    '</p>';
}
function spSaveSale() {
  var items = [],
    bad = false;
  document.querySelectorAll('#sp_items .spItem').forEach(function (r) {
    var prod = r.querySelector('.spi_prod').value.trim(),
      qty = num(r.querySelector('.spi_qty').value),
      price = num(r.querySelector('.spi_price').value);
    if (!prod && !qty) return;
    if (!prod || !(qty > 0)) bad = true;
    else items.push({ prod: prod, qty: qty, price: price });
  });
  if (bad || !items.length) {
    alert('Each item needs a product and a quantity');
    return;
  }
  var saleId = uid(),
    base = {
      type: 'sale',
      saleId: saleId,
      date: document.getElementById('sp_date').value || today(),
      cust: document.getElementById('sp_cust').value.trim(),
      pay: document.getElementById('sp_pay').value,
      empId: document.getElementById('sp_emp').value,
      notes: document.getElementById('sp_notes').value.trim()
    };
  var total = 0;
  items.forEach(function (it, i) {
    var r = Object.assign({}, base, {
      id: saleId + (items.length > 1 ? '-' + i : ''),
      product: it.prod,
      qty: it.qty,
      price: it.price,
      total: it.qty * it.price
    });
    total += r.total;
    DB.seedpro.push(r);
  });
  logAudit(
    'SeedPro sale — ' +
      items
        .map(function (it) {
          return it.prod + ' ×' + it.qty;
        })
        .join(', ') +
      ' — ' +
      fmt(total)
  );
  saveDB();
  rSeedpro();
}
function spSaveRemit() {
  var amt = num(document.getElementById('spr_amt').value);
  if (!(amt > 0)) {
    alert(t('amount') + '?');
    return;
  }
  var r = {
    id: uid(),
    type: 'remit',
    date: document.getElementById('spr_date').value || today(),
    amount: amt,
    method: document.getElementById('spr_method').value,
    ref: (document.getElementById('spr_ref').value || '').trim().toUpperCase(),
    notes: document.getElementById('spr_notes').value.trim()
  };
  DB.seedpro.push(r);
  logAudit('Sent to SeedPro — ' + fmt(amt) + ' (' + r.method + ')');
  saveDB();
  rSeedpro();
}
function spDel(id) {
  if (!isLoise()) return;
  var r = DB.seedpro.find(function (x) {
    return x.id === id;
  });
  if (!r) return;
  uiConfirm(
    'Delete this SeedPro ' +
      (r.type === 'sale'
        ? 'sale (' + esc(r.product) + ', ' + fmt(r.total) + ')'
        : 'payment (' + fmt(r.amount) + ')') +
      '?',
    "spDoDel('" + id + "')"
  );
}
function spDoDel(id) {
  var r = DB.seedpro.find(function (x) {
    return x.id === id;
  });
  DB.seedpro = DB.seedpro.filter(function (x) {
    return x.id !== id;
  });
  logAudit(
    'Deleted SeedPro ' +
      (r && r.type === 'remit'
        ? 'payment ' + fmt(r.amount)
        : 'sale ' + (r ? r.product + ' ' + fmt(r.total) : id))
  );
  saveDB();
  rSeedpro();
}
function spPrint() {
  var list = spFiltered().slice().reverse();
  var sales = list.filter(function (r) {
      return r.type === 'sale';
    }),
    remits = list.filter(function (r) {
      return r.type === 'remit';
    });
  var byProd = {};
  sales.forEach(function (r) {
    var k = r.product;
    byProd[k] = byProd[k] || { qty: 0, total: 0 };
    byProd[k].qty += num(r.qty);
    byProd[k].total += num(r.total);
  });
  var allSold = spSum(spSales()),
    allSent = spSum(spRemits());
  printHTML(
    '<h2>SeedPro sales statement — ' +
      esc(SP_FILTER.m || 'all time') +
      '</h2><p>Sold by Mkulima Mdogo Seedlings on behalf of SeedPro. Printed ' +
      today() +
      '.</p>' +
      '<h3>By product</h3>' +
      tbl(
        ['Product', t('qty'), t('total')],
        Object.keys(byProd).map(function (k) {
          return [esc(k), byProd[k].qty, fmt(byProd[k].total)];
        })
      ) +
      '<h3>Sales</h3>' +
      tbl(
        [t('date'), t('customer'), 'Product', t('qty'), t('price'), t('total'), 'Paid by'],
        sales.map(function (r) {
          return [
            r.date,
            esc(r.cust || ''),
            esc(r.product),
            r.qty,
            fmt(r.price),
            fmt(r.total),
            esc(r.pay || '')
          ];
        })
      ) +
      (remits.length
        ? '<h3>Money sent to SeedPro</h3>' +
          tbl(
            [t('date'), t('amount'), 'Sent by', 'Reference'],
            remits.map(function (r) {
              return [r.date, fmt(r.amount), esc(r.method || ''), esc(r.ref || '')];
            })
          )
        : '') +
      '<h3 class="right">Sold: ' +
      fmt(spSum(sales)) +
      ' · Sent: ' +
      fmt(spSum(remits)) +
      '</h3><p class="right">Balance still to send (all time): <b>' +
      fmt(allSold - allSent) +
      '</b></p>'
  );
}
function spExport() {
  exportRows(
    'SeedPro',
    spFiltered().map(function (r) {
      return r.type === 'sale'
        ? {
            Date: r.date,
            Type: 'Sale',
            Customer: r.cust || '',
            Product: r.product,
            Qty: r.qty,
            Price: r.price,
            Amount: r.total,
            PaidBy: r.pay || '',
            ServedBy: empName(r.empId),
            Notes: r.notes || ''
          }
        : {
            Date: r.date,
            Type: 'Sent to SeedPro',
            Amount: -num(r.amount),
            PaidBy: r.method || '',
            Notes: [r.ref, r.notes].filter(Boolean).join(' · ')
          };
    })
  );
}
