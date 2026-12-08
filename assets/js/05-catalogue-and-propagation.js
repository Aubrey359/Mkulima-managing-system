/* ================= CATALOGUE & PROPAGATION ================= */
function fmtP(n) {
  n = Number(n) || 0;
  return 'KES ' + (n % 1 ? n.toFixed(2) : n.toLocaleString('en-KE'));
}
function catLabel(c) {
  return c.name.toLowerCase() === c.group.toLowerCase() ? c.name : c.group + ' — ' + c.name;
}
function uiConfirm(msg, yesJs) {
  openModal(
    '<h3>' +
      (LANG === 'sw' ? 'Una uhakika?' : 'Are you sure?') +
      '</h3><p style="margin:10px 0">' +
      msg +
      '</p><div class="rowflex mt"><button class="btn red" onclick="closeModal();' +
      yesJs +
      '">' +
      (LANG === 'sw' ? 'Ndio' : 'Yes') +
      '</button><button class="btn gray" onclick="closeModal()">' +
      (LANG === 'sw' ? 'Hapana' : 'Cancel') +
      '</button></div>'
  );
}
function catGroups(q) {
  var groups = {},
    order = [];
  DB.cat.forEach(function (c) {
    if (q && (c.group + ' ' + c.name).toLowerCase().indexOf(q) < 0) return;
    if (!groups[c.group]) {
      groups[c.group] = [];
      order.push(c.group);
    }
    groups[c.group].push(c);
  });
  return { groups: groups, order: order };
}
function catOptions() {
  var g = catGroups('');
  return g.order
    .map(function (n) {
      return (
        '<optgroup label="' +
        esc(n) +
        '">' +
        g.groups[n]
          .map(function (c) {
            return '<option value="c:' + c.id + '">' + esc(c.name) + ' — KES ' + c.price + '</option>';
          })
          .join('') +
        '</optgroup>'
      );
    })
    .join('');
}
function rCat() {
  var h =
    hint('cat') +
    '<div class="card"><div class="toolbar">' +
    '<input id="cat_q" placeholder="Search crop or variety" oninput="rCatList()" style="min-width:220px">' +
    (isLoise()
      ? '<button class="btn sm" onclick="catProductForm()"><svg class="ic"><use href="#i-plus"/></svg> New product</button>' +
        '<button class="btn gray sm" onclick="catForm()">+ Add variety</button>'
      : '') +
    '<button class="btn amber sm" onclick="printPriceList()"><svg class="ic"><use href="#i-printer"/></svg> Print Price List</button></div>' +
    '<p style="font-size:12px;color:var(--muted);margin-bottom:6px">Standard price per seedling in KES. When selling you can still type a different (custom) price on any sale line.</p><div id="cat_list"></div></div>';
  document.getElementById('content').innerHTML = h;
  rCatList();
}
function rCatList() {
  var q = (document.getElementById('cat_q').value || '').toLowerCase();
  var g = catGroups(q);
  if (!g.order.length) {
    document.getElementById('cat_list').innerHTML = '<div class="empty">' + t('nothing') + '</div>';
    return;
  }
  document.getElementById('cat_list').innerHTML = g.order
    .map(function (name) {
      // One line per variety: name and description on the left, price and buttons on the right
      // (stacks on a phone, so nothing scrolls sideways)
      var rows = g.groups[name].map(function (c) {
        return (
          '<div class="catRow"><div class="catMain"><b>' +
          esc(c.name) +
          '</b>' +
          (c.desc ? '<div class="catDesc">' + esc(c.desc) + '</div>' : '') +
          '<div class="catFacts">In stock ' +
          catStock(c) +
          (num(c.days) > 0 ? ' &nbsp;·&nbsp; Ready in <b>' + num(c.days) + ' days</b>' : '') +
          '</div></div><div class="catSide"><b class="catPrice">' +
          fmtP(c.price) +
          (isManure(c.name) ? ' / sack' : '') +
          '</b>' +
          (isLoise()
            ? '<span class="catBtns"><button class="btn gray sm" onclick="catForm(\'' +
              c.id +
              '\')">' +
              t('edit') +
              '</button> <button class="btn red sm" onclick="catDel(\'' +
              c.id +
              '\')">x</button></span>'
            : '') +
          '</div></div>'
        );
      });
      var prices = g.groups[name].map(function (c) {
          return num(c.price);
        }),
        lo = Math.min.apply(null, prices),
        hi = Math.max.apply(null, prices),
        stock = g.groups[name].reduce(function (a, c) {
          var iv = invFor(catLabel(c));
          return a + (iv ? num(iv.qty) : 0);
        }, 0);
      return (
        '<div class="card" style="margin:10px 0"><h3 class="rowflex" style="justify-content:space-between;align-items:center"><span><svg class="ic"><use href="#i-sprout"/></svg> ' +
        esc(name) +
        ' <span class="badge gr">' +
        g.groups[name].length +
        (g.groups[name].length === 1 ? ' variety' : ' varieties') +
        '</span></span>' +
        (isLoise()
          ? '<button class="btn gray sm" data-g="' +
            esc(name) +
            '" onclick="catForm(\'\',this.dataset.g)">+ Variety</button>'
          : '') +
        '</h3>' +
        '<p class="catSum">Price ' +
        (lo === hi ? fmtP(lo) : fmtP(lo) + ' – ' + fmtP(hi)) +
        ' &nbsp;·&nbsp; ' +
        stock.toLocaleString('en-KE') +
        ' in stock</p>' +
        '<div class="catRows">' +
        rows.join('') +
        '</div>' +
        '</div>'
      );
    })
    .join('');
}
// Stock on hand for a catalogue variety (from its Inventory line)
function catStock(c) {
  var iv = invFor(catLabel(c));
  if (!iv) return '<span class="muted">—</span>';
  var q = num(iv.qty);
  return (
    '<span class="badge ' +
    (q <= 0 ? 'r' : 'g') +
    '">' +
    q.toLocaleString('en-KE') +
    (iv.unit ? ' ' + esc(iv.unit) : '') +
    '</span>'
  );
}
function catForm(id, group) {
  var c = id
    ? DB.cat.find(function (x) {
        return x.id === id;
      })
    : { group: group || '', name: '', price: '' };
  var groups = [];
  DB.cat.forEach(function (x) {
    if (groups.indexOf(x.group) < 0) groups.push(x.group);
  });
  openModal(
    '<h3>' +
      (id ? t('edit') : t('add')) +
      ' Seedling</h3><div class="frow"><div><label>Crop / Group</label><input id="cg_group" list="cg_dl" value="' +
      esc(c.group) +
      '"><datalist id="cg_dl">' +
      groups
        .map(function (g) {
          return '<option value="' + esc(g) + '">';
        })
        .join('') +
      '</datalist></div>' +
      '<div><label>Variety</label><input id="cg_name" value="' +
      esc(c.name) +
      '"></div><div><label>Price (KES)</label><input type="number" step="0.5" id="cg_price" value="' +
      c.price +
      '"></div><div><label>Days to be ready</label><input type="number" min="0" id="cg_days" placeholder="e.g. 30" value="' +
      (num(c.days) > 0 ? num(c.days) : '') +
      '"></div></div>' +
      '<div><label>Description (what it is good for, notes for customers)</label><textarea id="cg_desc" rows="2" placeholder="e.g. Heat tolerant, firm fruits, good for open field">' +
      esc(c.desc || '') +
      '</textarea></div>' +
      '<div class="mt"><button class="btn" onclick="catSave(\'' +
      (id || '') +
      '\')"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> <button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
}
function catSave(id) {
  var g = document.getElementById('cg_group').value.trim(),
    n = document.getElementById('cg_name').value.trim(),
    p = Number(document.getElementById('cg_price').value),
    days = Math.max(0, Math.round(num(document.getElementById('cg_days').value))),
    desc = document.getElementById('cg_desc').value.trim();
  if (!g || !n || !(p >= 0)) {
    alert('Crop, variety and price are all needed');
    return;
  }
  var same = DB.cat.find(function (x) {
    return x.id !== id && prodKey(catLabel(x)) === prodKey(catLabel({ group: g, name: n }));
  });
  if (same) {
    alert('"' + catLabel(same) + '" is already in the catalogue.');
    return;
  }
  if (id) {
    var c = DB.cat.find(function (x) {
      return x.id === id;
    });
    // Keep its stock line under the same name
    var iv = invFor(catLabel(c));
    if (iv) {
      var one = n.toLowerCase() === g.toLowerCase();
      iv.name = one ? n : g;
      iv.variety = one ? '' : n;
      iv.price = p;
    }
    c.group = g;
    c.name = n;
    c.price = p;
    c.days = days || '';
    c.desc = desc;
    logAudit('Edited catalogue: ' + catLabel(c) + ' → KES ' + p);
  } else {
    DB.cat.push({ id: uid(), group: g, name: n, price: p, days: days || '', desc: desc });
    logAudit('Added to catalogue: ' + g + ' — ' + n + ' KES ' + p);
  }
  catToInv();
  saveDB();
  closeModal();
  rCat();
}
function catDel(id) {
  var c = DB.cat.find(function (x) {
    return x.id === id;
  });
  uiConfirm('Remove <b>' + esc(catLabel(c)) + '</b> from the catalogue?', "catDoDel('" + id + "')");
}
function catDoDel(id) {
  var c = DB.cat.find(function (x) {
    return x.id === id;
  });
  DB.cat = DB.cat.filter(function (x) {
    return x.id !== id;
  });
  logAudit('Removed from catalogue: ' + (c ? catLabel(c) : id));
  saveDB();
  rCat();
}
function printPriceList() {
  var g = catGroups('');
  var rows = [];
  g.order.forEach(function (name) {
    g.groups[name].forEach(function (c, i) {
      rows.push([
        i === 0 ? '<b>' + esc(name) + '</b>' : '',
        esc(c.name) + (c.desc ? '<div style="font-size:10px;color:#555">' + esc(c.desc) + '</div>' : ''),
        num(c.days) > 0 ? num(c.days) + ' days' : '',
        fmtP(c.price)
      ]);
    });
  });
  printHTML(
    '<h2>Seedling Price List — ' +
      today() +
      '</h2>' +
      tbl(['Crop', 'Variety', 'Ready in', 'Price per seedling'], rows) +
      '<p style="font-size:11px;margin-top:8px;color:#555">All prices in Kenya Shillings (KES).</p>'
  );
}

/* ---------- New product with its varieties (Loise) ---------- */
function catProductForm() {
  openModal(
    '<h3>New product</h3>' +
      '<p style="font-size:12.5px;color:var(--muted);margin-bottom:8px">Give the product a name (e.g. <b>Onions</b>), then add each variety it comes in with its price per seedling. Every variety also gets a stock line in Inventory.</p>' +
      '<div><label>Product name</label><input id="cp_group" placeholder="e.g. Onions"></div>' +
      '<label class="mt">Varieties</label><div class="tw"><table><tr><th>Variety</th><th>Price (KES)</th><th></th></tr><tbody id="cp_rows"></tbody></table></div>' +
      '<button class="btn gray sm mt" onclick="catProductRow()">+ Variety</button>' +
      '<div class="mt"><button class="btn" onclick="catProductSave()"><svg class="ic"><use href="#i-save"/></svg> ' +
      t('save') +
      '</button> <button class="btn gray" onclick="closeModal()">' +
      t('close') +
      '</button></div>'
  );
  catProductRow();
  catProductRow();
}
function catProductRow() {
  var tr = document.createElement('tr');
  tr.innerHTML =
    '<td><input class="cp_name" placeholder="e.g. Red Coach"></td>' +
    '<td><input class="cp_price" type="number" step="0.5" min="0" style="max-width:110px"></td>' +
    '<td><button class="btn red sm" onclick="this.closest(\'tr\').remove()">x</button></td>';
  document.getElementById('cp_rows').appendChild(tr);
}
function catProductSave() {
  var g = document.getElementById('cp_group').value.trim();
  if (!g) {
    alert('Product name?');
    return;
  }
  var add = [],
    skipped = [],
    bad = false,
    seen = {};
  document.querySelectorAll('#cp_rows tr').forEach(function (tr) {
    var n = tr.querySelector('.cp_name').value.trim(),
      pv = tr.querySelector('.cp_price').value;
    if (!n && pv === '') return;
    var p = Number(pv);
    if (!n || pv === '' || !(p >= 0)) {
      bad = true;
      return;
    }
    var k = prodKey(catLabel({ group: g, name: n }));
    if (
      seen[k] ||
      DB.cat.some(function (x) {
        return prodKey(catLabel(x)) === k;
      })
    ) {
      skipped.push(n);
      return;
    }
    seen[k] = 1;
    add.push({ id: uid() + Math.random().toString(36).slice(2, 5), group: g, name: n, price: p });
  });
  if (bad) {
    alert('Each variety needs a name and a price');
    return;
  }
  if (!add.length) {
    alert(skipped.length ? 'Already in the catalogue: ' + skipped.join(', ') : 'Add at least one variety');
    return;
  }
  add.forEach(function (c) {
    DB.cat.push(c);
  });
  catToInv();
  logAudit(
    'Added product ' +
      g +
      ' with ' +
      add.length +
      ' variet' +
      (add.length > 1 ? 'ies' : 'y') +
      ': ' +
      add
        .map(function (c) {
          return c.name + ' KES ' + c.price;
        })
        .join(', ')
  );
  saveDB();
  closeModal();
  if (skipped.length) alert('Saved. Already in the catalogue, so skipped: ' + skipped.join(', '));
  rCat();
}
