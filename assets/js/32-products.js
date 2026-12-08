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
// Seeded catalogue ids (cat-...) lose to ids already shared between devices
function prodIdRank(id) {
  return (String(id).indexOf('cat-') === 0 ? '1' : '0') + String(id);
}
// Catalogue: keep one row per product (the one in the biggest crop group, then the oldest id)
function catTidy() {
  if (!DB || !DB.cat) return 0;
  var size = {};
  DB.cat.forEach(function (c) {
    size[c.group] = (size[c.group] || 0) + 1;
  });
  var best = {};
  DB.cat.forEach(function (c) {
    var k = prodKey(catLabel(c)),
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
    return best[prodKey(catLabel(c))] === c;
  });
  return before - DB.cat.length;
}
function invCatFor(group) {
  return /tray/i.test(group) ? 'Trays' : /manure/i.test(group) ? 'Other' : 'Seedlings';
}
function invFor(label) {
  var k = prodKey(label);
  return (
    (DB.inv || []).find(function (i) {
      return prodKey(invLabel(i)) === k;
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
      var k = prodKey(invLabel(i));
      if (!keep[k]) {
        keep[k] = i;
        return;
      }
      keep[k].qty = num(keep[k].qty) + num(i.qty);
      if (!num(keep[k].price) && num(i.price)) keep[k].price = num(i.price);
      gone[i.id] = 1;
      n++;
    });
  if (n)
    DB.inv = DB.inv.filter(function (i) {
      return !gone[i.id];
    });
  return n;
}
// Every catalogue product gets a stock line. The id comes from the product name, so two devices
// adding the same product create the same record instead of two.
function catToInv() {
  var have = {},
    n = 0;
  DB.inv.forEach(function (i) {
    have[prodKey(invLabel(i))] = 1;
  });
  DB.cat.forEach(function (c) {
    var k = prodKey(catLabel(c));
    if (!k || have[k]) return;
    have[k] = 1;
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
    m[prodKey(invLabel(i))] = invLabel(i);
  });
  DB.cat.forEach(function (c) {
    m[prodKey(catLabel(c))] = catLabel(c);
  });
  return m;
}
// Sales, bookings and price history: the same product sold under different spellings gets one name
function salesTidy() {
  var m = prodCanon(),
    n = 0;
  function fix(x, field) {
    var c = m[prodKey(x[field])];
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
// Runs after each sync. The catalogue check is cheap and always safe; the one-off merge of stock
// and sales names runs once, on Loise's device, after she has the full data.
function productsTidy() {
  if (!DB || role() === 'sowing') return 0;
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
  if (n) saveDB();
  return n;
}
