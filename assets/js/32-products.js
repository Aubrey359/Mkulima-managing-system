/* ================= PRODUCTS: one name per product across catalogue, stock and sales =================
 The same product turned up under several names ("Black tray deposit" / "Black trays deposit",
 "Cabbage — Gloria star" / "CABBAGE — GLORIA STAR") and every new device seeded its own copy of the
 catalogue. prodKey() gives every spelling of a product the same key, and the tidy-up functions use
 it to keep one record per product. Every choice they make depends only on the data, so two devices
 tidying at the same time end up with the same result. */
function prodKey(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map(function (w) {
      // plural and singular count as the same word: trays/tray, cabbages/cabbage, kales/kale
      return w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w;
    })
    .filter(Boolean)
    .join(' ');
}
// Looser match for comparing names: also ignores spaces ("REDCOACH" = "red coach")
function prodMatch(s) {
  return prodKey(s).replace(/ /g, '');
}
// Seeded catalogue ids (cat-...) lose to ids already shared between devices
function prodIdRank(id) {
  return (String(id).indexOf('cat-') === 0 ? '1' : '0') + String(id);
}
// Catalogue: keep one row per product (the one in the biggest crop group, then the oldest id)
function catTidy() {
  if (!DB || !DB.cat) return 0;
  // Names Loise agreed on win on every device, also over an older device's starter catalogue
  var renamed = 0;
  DB.cat.forEach(function (c) {
    var a = typeof PROD_ALIAS !== 'undefined' && PROD_ALIAS[prodMatch(catLabel(c))];
    if (a && (a[0] !== c.group || a[1] !== c.name)) {
      c.group = a[0];
      c.name = a[1];
      renamed++;
    }
  });
  var size = {};
  DB.cat.forEach(function (c) {
    size[c.group] = (size[c.group] || 0) + 1;
  });
  var best = {};
  DB.cat.forEach(function (c) {
    var k = prodMatch(catLabel(c)),
      b = best[k];
    if (
      !b ||
      size[c.group] > size[b.group] ||
      (size[c.group] === size[b.group] && prodIdRank(c.id) < prodIdRank(b.id))
    )
      best[k] = c;
  });
  var before = DB.cat.length;
  DB.cat = DB.cat.filter(function (c) {
    return best[prodMatch(catLabel(c))] === c;
  });
  return before - DB.cat.length + renamed;
}
function invCatFor(group) {
  return /tray/i.test(group) ? 'Trays' : /manure/i.test(group) ? 'Other' : 'Seedlings';
}
function invFor(label) {
  var k = prodMatch(label);
  return (
    (DB.inv || []).find(function (i) {
      return prodMatch(invLabel(i)) === k;
    }) || null
  );
}
// Stock: same product under two names becomes one line (oldest id kept, quantities added up)
function invTidy() {
  var keep = {},
    gone = {},
    n = 0;
  DB.inv
    .slice()
    .sort(function (a, b) {
      return String(a.id) < String(b.id) ? -1 : 1;
    })
    .forEach(function (i) {
      var k = prodMatch(invLabel(i));
      if (!keep[k]) {
        keep[k] = i;
        return;
      }
      keep[k].qty = num(keep[k].qty) + num(i.qty);
      if (!num(keep[k].price) && num(i.price)) keep[k].price = num(i.price);
      gone[i.id] = keep[k].id;
      n++;
    });
  if (n) {
    DB.inv = DB.inv.filter(function (i) {
      return !gone[i.id];
    });
    // Sales and bookings that took stock from a merged line now point at the line that stays
    [DB.orders, DB.bookings].forEach(function (list) {
      (list || []).forEach(function (o) {
        (o.items || []).forEach(function (x) {
          if (x.itemId && gone[x.itemId]) x.itemId = gone[x.itemId];
        });
      });
    });
  }
  return n;
}
// Every catalogue product gets a stock line. The id comes from the product name, so two devices
// adding the same product create the same record instead of two.
function catToInv() {
  var have = {},
    n = 0;
  DB.inv.forEach(function (i) {
    have[prodMatch(invLabel(i))] = 1;
  });
  DB.cat.forEach(function (c) {
    var k = prodKey(catLabel(c));
    if (!k || have[prodMatch(catLabel(c))]) return;
    have[prodMatch(catLabel(c))] = 1;
    var same = c.name.toLowerCase() === c.group.toLowerCase();
    DB.inv.push({
      id: 'inv-' + k.replace(/ /g, '-'),
      name: same ? c.name : c.group,
      variety: same ? '' : c.name,
      cat: invCatFor(c.group),
      qty: 0,
      unit: /manure/i.test(c.group) ? 'bags' : 'pcs',
      price: num(c.price)
    });
    n++;
  });
  return n;
}
// The name a product should carry on receipts: the catalogue's, else the stock line's
function prodCanon() {
  var m = {};
  DB.inv.forEach(function (i) {
    m[prodMatch(invLabel(i))] = invLabel(i);
  });
  DB.cat.forEach(function (c) {
    m[prodMatch(catLabel(c))] = catLabel(c);
  });
  return m;
}
// Sales, bookings and price history: the same product sold under different spellings gets one name
function salesTidy() {
  var m = prodCanon(),
    n = 0;
  function fix(x, field) {
    var c = m[prodMatch(x[field])];
    if (c && c !== x[field]) {
      x[field] = c;
      n++;
    }
  }
  DB.orders.forEach(function (o) {
    (o.items || []).forEach(function (x) {
      fix(x, 'name');
    });
  });
  DB.bookings.forEach(function (b) {
    (b.items || []).forEach(function (x) {
      fix(x, 'name');
    });
  });
  DB.pricehist.forEach(function (p) {
    fix(p, 'item');
  });
  return n;
}
/* ---------- Stock clean-up 2: every stock line is one catalogue product with a variety ----------
 Merges stock lines that are the same product under another spelling ("ONIONS — REDCOACH" and
 "Onions — red coach", "Oregano" and "Herbs and spices — Oregano"), gives every remaining stock line
 a catalogue entry under a crop and variety, and renames the product on past sales, bookings, price
 history and sowing records so nothing sold is lost. Quantities of merged lines are added together. */
// Products Loise confirmed are the same (9 Dec 2026), and the empty-tray size written two ways
var PROD_ALIAS = {
  spinachfordhook: ['Spinach', 'Fordhook Giant'],
  spinachgiant: ['Spinach', 'Fordhook Giant'],
  spinachfordhookgiant: ['Spinach', 'Fordhook Giant'],
  onionleek: ['Onions', 'Giant leeks'],
  oniongiantleek: ['Onions', 'Giant leeks'],
  trayemptyseedlingtray200: ['Trays (Empty)', 'Seedling Tray — 200-cell'],
  blacktraydeposit: ['Tray deposits', 'Black tray'],
  blacktraysdeposit: ['Tray deposits', 'Black tray'],
  whitetraydeposit: ['Tray deposits', 'White tray'],
  whitetraysdeposit: ['Tray deposits', 'White tray']
};
// "GIANT LEEKS" → "Giant Leeks"; names already in mixed case are kept as typed
function prodTitle(s) {
  s = String(s || '').trim();
  if (s !== s.toUpperCase() && s !== s.toLowerCase()) return s;
  return s.toLowerCase().replace(/(^|[\s(\-\/])([a-z])/g, function (m, a, b) {
    return a + b.toUpperCase();
  });
}
// The catalogue product a stock line belongs to: {group, name}, found or proposed
function prodPlace(i) {
  var label = invLabel(i),
    k = prodMatch(label),
    nameK = prodMatch(i.name),
    v = i.variety && prodMatch(i.variety) !== nameK ? String(i.variety).trim() : '';
  if (PROD_ALIAS[k]) return { group: PROD_ALIAS[k][0], name: PROD_ALIAS[k][1] };
  var c = DB.cat.find(function (x) {
    return prodMatch(catLabel(x)) === k;
  });
  if (c) return { group: c.group, name: c.name };
  var groups = [];
  DB.cat.forEach(function (x) {
    if (groups.indexOf(x.group) < 0) groups.push(x.group);
  });
  if (!v) {
    // "Oregano" on its own is the catalogue's "Herbs and spices — Oregano" when only one variety has that name
    var byVar = DB.cat.filter(function (x) {
      return prodMatch(x.name) === nameK && prodMatch(x.group) !== nameK;
    });
    if (byVar.length === 1) return { group: byVar[0].group, name: byVar[0].name };
    // "Mint chocolate" → crop "Mint", variety "Chocolate"
    var words = String(i.name).trim().split(/\s+/);
    for (var n = words.length - 1; n >= 1; n--) {
      var head = prodMatch(words.slice(0, n).join(' '));
      var g = groups.find(function (x) {
        return prodMatch(x) === head;
      });
      if (g) return { group: g, name: prodTitle(words.slice(n).join(' ')) };
    }
    return { group: prodTitle(i.name), name: prodTitle(i.name) };
  }
  // Crop written another way: "CABBAGE" = "Cabbages", "SUKUMA WIKI" = "Sukuma Wiki (Kales)"
  var grp = groups.find(function (x) {
    return prodMatch(x) === nameK;
  });
  if (!grp)
    grp = groups.find(function (x) {
      return nameK.length >= 4 && prodMatch(x).indexOf(nameK) === 0;
    });
  return { group: grp || prodTitle(i.name), name: prodTitle(v) };
}
function stockTidy() {
  var renames = {},
    added = [],
    moved = 0;
  // 1. Products Loise agreed are the same take their agreed name everywhere, sales included
  Object.keys(PROD_ALIAS).forEach(function (k) {
    renames[k] = PROD_ALIAS[k][0] + ' — ' + PROD_ALIAS[k][1];
  });
  catTidy();
  // 2. Each stock line takes the name of its catalogue product; missing products are added
  DB.inv.forEach(function (i) {
    var before = invLabel(i),
      pl = prodPlace(i),
      one = prodMatch(pl.group) === prodMatch(pl.name);
    var exists = DB.cat.some(function (c) {
      return prodMatch(catLabel(c)) === prodMatch(catLabel(pl));
    });
    if (!exists) {
      var c = {
        id: 'cat-' + prodKey(pl.group + ' ' + pl.name).replace(/ /g, '-'),
        group: pl.group,
        name: pl.name,
        price: num(i.price)
      };
      DB.cat.push(c);
      added.push(catLabel(c));
    }
    var nn = one ? pl.name : pl.group,
      nv = one ? '' : pl.name;
    if (i.name !== nn || (i.variety || '') !== nv) {
      i.name = nn;
      i.variety = nv;
      moved++;
    }
    var after = invLabel(i);
    if (prodMatch(before) !== prodMatch(after)) renames[prodMatch(before)] = after;
  });
  // 3. Same product, two lines: one line, quantities added
  var merged = invTidy();
  // 4. Past sales, bookings, price history and sowing records carry the new names
  var sold = 0;
  function fix(x, f) {
    var to = renames[prodMatch(x[f])];
    if (to && x[f] !== to) {
      x[f] = to;
      sold++;
    }
  }
  (DB.orders || []).forEach(function (o) {
    (o.items || []).forEach(function (x) {
      fix(x, 'name');
    });
  });
  (DB.bookings || []).forEach(function (b) {
    (b.items || []).forEach(function (x) {
      fix(x, 'name');
    });
    fix(b, 'variety');
  });
  (DB.pricehist || []).forEach(function (p) {
    fix(p, 'item');
  });
  (DB.sowing || []).forEach(function (s) {
    fix(s, 'variety');
  });
  sold += salesTidy();
  catToInv();
  return { merged: merged, added: added, moved: moved, sold: sold };
}
// Runs after each sync. The catalogue check is cheap and always safe; the one-off merge of stock
// and sales names runs once, on Loise's device, after she has the full data.
function productsTidy() {
  if (!DB || role() === 'sowing' || role() === 'inventory') return 0;
  var n = catTidy();
  if (isLoise() && !DB.meta.prodTidyV1) {
    var a = invTidy(),
      b = catToInv(),
      c = salesTidy();
    DB.meta.prodTidyV1 = today();
    logAudit(
      'Tidied products: ' +
        n +
        ' duplicate catalogue entries removed, ' +
        a +
        ' stock lines merged, ' +
        b +
        ' catalogue products added to stock, ' +
        c +
        ' sold product names unified'
    );
    n += a + b + c + 1;
  }
  if (isLoise() && !DB.meta.prodTidyV2) {
    var r = stockTidy();
    DB.meta.prodTidyV2 = today();
    logAudit(
      'Tidied stock: ' +
        r.merged +
        ' duplicate stock lines merged (quantities added), ' +
        r.moved +
        ' stock lines renamed to their catalogue product, ' +
        r.added.length +
        ' products added to the catalogue' +
        (r.added.length ? ' (' + r.added.join(', ') + ')' : '') +
        ', ' +
        r.sold +
        ' names on past sales, bookings and sowing records updated'
    );
    n += 1;
  } else if (isLoise()) {
    // Keep it tidy: a stock line added under another spelling later joins its product
    n += invTidy() + catToInv();
  }
  if (n) saveDB();
  return n;
}
