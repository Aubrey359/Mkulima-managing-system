/* ================= INVENTORY ================= */
function rInv() {
  var cats = ['Seedlings', 'Seeds', 'Trays', 'Cocopeat', 'Other'];
  var names = [],
    vars = [];
  DB.inv.forEach(function (i) {
    if (names.indexOf(i.name) < 0) names.push(i.name);
    if (i.variety && vars.indexOf(i.variety) < 0) vars.push(i.variety);
  });
  var h =
    hint('inv') +
    '<div class="card"><h3>' +
    t('add') +
    ' — Stock</h3>' +
    '<p style="font-size:12px;color:var(--muted);margin-bottom:6px">One crop can hold many varieties — e.g. Item <b>Cabbage</b> with varieties <b>Gloria F1</b>, <b>Copenhagen</b>. Each variety is its own stock line, so prices and quantities stay separate.</p>' +
    '<div class="frow">' +
    '<div><label>Item / Crop</label><input id="i_name" list="i_name_dl" placeholder="e.g. Cabbage"><datalist id="i_name_dl">' +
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
  var dup = DB.inv.find(function (i) {
    return i.name.toLowerCase() === n.toLowerCase() && String(i.variety || '').toLowerCase() === v.toLowerCase();
  });
  if (dup && !confirm('"' + invLabel(dup) + '" is already in stock. Add another stock line for it?')) return;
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
        '<button class="btn sm" onclick="invAdj(\'' +
          i.id +
          '\',1)">+ In</button> <button class="btn amber sm" onclick="invAdj(\'' +
          i.id +
          '\',-1)">− Out</button> <button class="btn red sm" onclick="DB.inv=DB.inv.filter(function(x){return x.id!==\'' +
          i.id +
          '\'});saveDB();rInvList()">x</button>'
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
          return [esc(i.name), esc(i.variety || ''), i.cat, i.qty, i.unit, fmt(i.price), fmt(i.qty * i.price)];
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
