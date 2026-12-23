/* ================= INVENTORY ================= */
function rInv() {
  var cats = ['Seedlings', 'Seeds', 'Trays', 'Cocopeat', 'Other'];
  var names = [],
    vars = [];
  DB.inv.forEach(function (i) {
    if (names.indexOf(i.name) < 0) names.push(i.name);
    if (i.variety && vars.indexOf(i.variety) < 0) vars.push(i.variety);
  });
  // Run through the catalogue too: every sold variety can receive stock
  DB.cat.forEach(function (c) {
    var lbl = catLabel(c);
    if (names.indexOf(c.group) < 0) names.push(c.group);
    if (names.indexOf(lbl) < 0) names.push(lbl);
    if (vars.indexOf(c.name) < 0) vars.push(c.name);
  });
  var h =
    hint('inv') +
    '<div class="card"><h3>' +
    t('add') +
    ' — Stock</h3>' +
    '<p style="font-size:12px;color:var(--muted);margin-bottom:6px">One crop can hold many varieties — e.g. Item <b>Cabbage</b> with varieties <b>Gloria F1</b>, <b>Copenhagen</b>. Each variety is its own stock line, so prices and quantities stay separate.</p>' +
    '<div class="frow">' +
    '<div><label>Item / Crop</label><input id="i_name" list="i_name_dl" placeholder="e.g. Cabbage" oninput="invNameAuto()"><datalist id="i_name_dl">' +
    names
      .map(function (n) {
        return '<option value="' + esc(n) + '">';
      })
      .join('') +
    '</datalist></div>' +
    '<div><label>Variety</label><input id="i_var" list="i_var_dl" placeholder="e.g. Gloria F1"><datalist id="i_var_dl">' +
    vars
      .map(function (v) {
        return '<option value="' + esc(v) + '">';
      })
      .join('') +
    '</datalist></div>' +
    '<div><label>Category</label><select id="i_cat">' +
    cats
      .map(function (c) {
        return '<option>' + c + '</option>';
      })
      .join('') +
    '</select></div>' +
    '<div><label>' +
    t('qty') +
    '</label><input type="number" id="i_qty" value="0"></div><div><label>Unit</label><select id="i_unit"><option>pcs</option><option>trays</option><option>kg</option><option>bags</option><option>litres</option></select></div>' +
    '<div><label>' +
    t('price') +
    '</label><input type="number" id="i_price" value="0"></div></div>' +
    '<button class="btn" onclick="saveInv()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div>' +
    '<div class="card"><div class="toolbar"><select id="i_fcat" onchange="rInvList()"><option value="">' +
    t('all') +
    '</option>' +
    cats
      .map(function (c) {
        return '<option>' + c + '</option>';
      })
      .join('') +
    '</select><input id="i_fq" placeholder="' +
    t('search') +
    ' — item or variety" oninput="rInvList()">' +
    '<button class="btn blue sm" onclick="exportRows(\'Inventory\',DB.inv.map(function(i){return{Item:i.name,Variety:i.variety||\'\',Category:i.cat,Name:invLabel(i),Qty:i.qty,Unit:i.unit,Price:i.price,Value:i.qty*i.price}}))">' +
    t('export') +
    '</button>' +
    '<button class="btn sm" onclick="printInv()"><svg class="ic"><use href="#i-printer"/></svg> ' +
    t('print') +
    '</button>' +
    '<button class="btn amber sm" onclick="printPriceList()"><svg class="ic"><use href="#i-tag"/></svg> Price List</button></div><div id="inv_tbl"></div></div>';
  document.getElementById('content').innerHTML = h;
  rInvList();
}
function saveInv() {
  var n = document.getElementById('i_name').value.trim();
  if (!n) {
    alert('Item name?');
    return;
  }
  var v = document.getElementById('i_var').value.trim();
  // Same product (any spelling, e.g. "Black trays deposit" / "Black tray deposit"): add to its line
  var dup = invFor(v ? n + ' — ' + v : n);
  if (dup) {
    var addQ = num(document.getElementById('i_qty').value);
    if (
      !confirm(
        '"' +
          invLabel(dup) +
          '" is already in stock (' +
          dup.qty +
          ' ' +
          dup.unit +
          '). Add ' +
          addQ +
          ' to that line?'
      )
    )
      return;
    dup.qty = num(dup.qty) + addQ;
    if (num(document.getElementById('i_price').value))
      dup.price = num(document.getElementById('i_price').value);
    logAudit('Stock IN ' + invLabel(dup) + ' x' + addQ);
    saveDB();
    rInv();
    return;
  }
  DB.inv.push({
    id: uid(),
    name: n,
    variety: v,
    cat: document.getElementById('i_cat').value,
    qty: num(document.getElementById('i_qty').value),
    unit: document.getElementById('i_unit').value,
    price: num(document.getElementById('i_price').value)
  });
  logAudit('Added stock ' + (v ? n + ' — ' + v : n));
  saveDB();
  rInv();
}
function invDel(id) {
  var i = DB.inv.find(function (x) {
    return x.id === id;
  });
  if (i)
    uiConfirm(
      'Delete the stock line <b>' + esc(invLabel(i)) + '</b> (' + i.qty + ' ' + esc(i.unit) + ')?',
      "invDelDo('" + id + "')"
    );
}
function invDelDo(id) {
  var i = DB.inv.find(function (x) {
    return x.id === id;
  });
  if (!i) return;
  DB.inv = DB.inv.filter(function (x) {
    return x.id !== id;
  });
  logAudit('Deleted stock ' + invLabel(i) + ' (' + i.qty + ' ' + i.unit + ')');
  saveDB();
  rInvList();
}
function rInvList() {
  var q = (document.getElementById('i_fq').value || '').toLowerCase(),
    c = document.getElementById('i_fcat').value;
  var rows = DB.inv
    .filter(function (i) {
      return (!c || i.cat === c) && invLabel(i).toLowerCase().indexOf(q) >= 0;
    })
    .map(function (i) {
      return [
        esc(i.name),
        esc(i.variety || ''),
        i.cat,
        i.qty + ' ' + i.unit,
        fmt(i.price),
        fmt(i.qty * i.price),
        '<button class="btn gray sm" onclick="invEdit(\'' +
          i.id +
          '\')">' +
          t('edit') +
          '</button> <button class="btn sm" onclick="invAdj(\'' +
          i.id +
          '\',1)">+ In</button> <button class="btn amber sm" onclick="invAdj(\'' +
          i.id +
          '\',-1)">− Out</button> <button class="btn red sm" onclick="invDel(\'' +
          i.id +
          '\')">x</button>'
      ];
    });
  document.getElementById('inv_tbl').innerHTML = tbl(
    ['Item', 'Variety', 'Category', 'Qty', t('price'), 'Value', '/'],
    rows
  );
}
function invAdj(id, dir) {
  var it = DB.inv.find(function (x) {
    return x.id === id;
  });
  var q = num(prompt((dir > 0 ? 'Stock IN — qty for ' : 'Stock OUT — qty for ') + invLabel(it) + ':', '0'));
  if (!q) return;
  it.qty += dir * q;
  logAudit('Stock ' + (dir > 0 ? 'IN' : 'OUT') + ' ' + invLabel(it) + ' x' + q);
  saveDB();
  rInvList();
}
function printInv() {
  var val = DB.inv.reduce(function (a, i) {
    return a + num(i.qty) * num(i.price);
  }, 0);
  printHTML(
    '<h2>' +
      t('inv') +
      ' — ' +
      today() +
      '</h2>' +
      tbl(
        ['Item', 'Variety', 'Category', 'Qty', 'Unit', t('price'), 'Value'],
        DB.inv.map(function (i) {
          return [
            esc(i.name),
            esc(i.variety || ''),
            i.cat,
            i.qty,
            i.unit,
            fmt(i.price),
            fmt(i.qty * i.price)
          ];
        })
      ) +
      '<h3 class="right">' +
      t('total') +
      ' ' +
      t('inv') +
      ': ' +
      fmt(val) +
      '</h3>'
  );
}

function invNameAuto() {
  var el = document.getElementById('i_name');
  if (!el) return;
  var v = el.value.trim().toLowerCase();
  if (!v) return;
  var c = (DB.cat || []).find(function (x) {
    return (
      catLabel(x).toLowerCase() === v ||
      String(x.group).toLowerCase() === v ||
      String(x.name).toLowerCase() === v
    );
  });
  if (!c) return;
  var vn = document.getElementById('i_var');
  var cc = document.getElementById('i_cat');
  var pp = document.getElementById('i_price');
  if (vn && !vn.value.trim()) vn.value = c.name;
  if (cc) cc.value = 'Seedlings';
  if (pp && (Number(pp.value) || 0) === 0) pp.value = c.price;
}

function invEdit(id) {
  var it = DB.inv.find(function (x) {
    return x.id === id;
  });
  if (!it) return;
  var cats = ['Seedlings', 'Seeds', 'Trays', 'Cocopeat', 'Other'];
  openModal(
    '<h3>' +
      t('edit') +
      ' — ' +
      t('inv') +
      '</h3>' +
      '<div class="frow">' +
      '<div><label>Item / Crop</label><input id="ie_name" value="' +
      esc(it.name) +
      '"></div>' +
      '<div><label>Variety</label><input id="ie_var" value="' +
      esc(it.variety || '') +
      '"></div>' +
      '<div><label>Category</label><select id="ie_cat">' +
      cats
        .map(function (c) {
          return '<option' + (c === it.cat ? ' selected' : '') + '>' + c + '</option>';
        })
        .join('') +
      '</select></div>' +
      '<div><label>' +
      t('qty') +
      '</label><input type="number" id="ie_qty" value="' +
      it.qty +
      '"></div>' +
      '<div><label>Unit</label><select id="ie_unit">' +
      ['pcs', 'trays', 'kg', 'bags', 'litres']
        .map(function (u) {
          return '<option' + (u === it.unit ? ' selected' : '') + '>' + u + '</option>';
        })
        .join('') +
      '</select></div>' +
      '<div><label>' +
      t('price') +
      '</label><input type="number" id="ie_price" value="' +
      it.price +
      '"></div>' +
      '</div>' +
      '<div class="mt"><button class="btn" onclick="saveInvEdit(\'' +
      id +
      '\')"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> ' +
      '<button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}

function saveInvEdit(id) {
  var it = DB.inv.find(function (x) {
    return x.id === id;
  });
  if (!it) return;
  var n = document.getElementById('ie_name').value.trim();
  if (!n) {
    alert('Item name?');
    return;
  }
  it.name = n;
  it.variety = document.getElementById('ie_var').value.trim();
  it.cat = document.getElementById('ie_cat').value;
  it.qty = num(document.getElementById('ie_qty').value);
  it.unit = document.getElementById('ie_unit').value;
  it.price = num(document.getElementById('ie_price').value);
  logAudit('Edited stock ' + invLabel(it));
  saveDB();
  closeModal();
  rInvList();
}
