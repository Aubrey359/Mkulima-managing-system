/* ================= CORE ================= */
var DB_KEY = 'mkulimaDB_v3',
  SES_KEY = 'mk_session_v3';
var CAT_SEED = [
  ['Tomatoes', 'Zara F1', 4],
  ['Tomatoes', 'Nova F1', 5],
  ['Tomatoes', 'Ansal F1', 6],
  ['Tomatoes', 'Terminator F1', 4],
  ['Cabbages', 'Gloria F1', 2.5],
  ['Cabbages', 'Pructor F1', 2],
  ['Cabbages', 'Kilimo F1', 2],
  ['Cabbages', 'Queen F1', 2],
  ['Cabbages', 'Victoria F1', 2],
  ['Cabbages', 'Faida', 2],
  ['Cabbages', 'Powerslam', 2],
  ['Cabbages', 'Red Cabbage', 4],
  ['Spinach', 'Fordhook Giant', 2],
  ['Sukuma Wiki (Kales)', 'Ahadi F1', 2],
  ['Sukuma Wiki (Kales)', 'Spinner', 2],
  ['Sukuma Wiki (Kales)', 'Tausi', 2],
  ['Sukuma Wiki (Kales)', 'Top Bunch', 2],
  ['Sukuma Wiki (Kales)', 'Thousand Headed', 2],
  ['Sukuma Wiki (Kales)', 'Curly Kales — Malkia F1', 3],
  ['Capsicum', 'Calypso', 4],
  ['Capsicum', 'Superbell', 4],
  ['Capsicum', 'Superwonder', 4],
  ['Capsicum', 'Victory Red', 15],
  ['Capsicum', 'Victory Yellow', 15],
  ['Capsicum', 'Nyuki Yellow', 15],
  ['Capsicum', 'Nyuki Red', 15],
  ['Peppers', 'Birdseye', 5],
  ['Peppers', 'Red Thunder', 5],
  ['Cauliflower', 'Bella', 3],
  ['Broccoli', 'Titanic', 3],
  ['Broccoli', 'Harriet', 3],
  ['Watermelon', 'Sukari', 6],
  ['Terere', 'Amaranthus', 2],
  ['Managu', 'Giant Nightshade', 2],
  ['Lettuce', 'Lettuce', 3],
  ['Beetroot', 'Beetroot', 4],
  ['Cucumber', 'Ashley', 6],
  ['Courgette', 'Zucchini', 6],
  ['Oranges', 'Pixie', 200],
  ['Oranges', 'Tangerine', 200],
  ['Oranges', 'Washington', 200],
  ['Avocado', 'Hass Avocado', 150],
  ['Strawberry', 'Strawberry', 50],
  ['Mangoes', 'Tommy', 150],
  ['Mangoes', 'Apple Mango', 150],
  ['Apples', 'Green Apple', 500],
  ['Apples', 'Red Apple', 500],
  ['Dragon Fruit', 'Dragon Fruit', 450],
  ['Passion Fruit', 'Purple Passion', 50],
  ['Passion Fruit', 'Yellow Passion', 50],
  ['Passion Fruit', 'Sweet Granadilla', 50],
  ['Tree Tomatoes', 'Tree Tomato', 50],
  ['Pawpaw', 'Sharp F1', 100],
  ['Pawpaw', 'Red Royale', 150],
  ['Pawpaw', 'Vega F1', 200],
  ['Pawpaw', 'Glory F1', 100],
  ['Manure (Fertilizer)', 'Goat Manure (per sack)', 500],
  ['Trays (Empty)', 'Seedling Tray — 128-cell', 60],
  ['Trays (Empty)', 'Seedling Tray — 200-cell', 50]
];
// English wording for t('key'); keys missing here would show as the raw key
var EN = {
  absent: 'Absent',
  add: 'Add',
  all: 'All',
  amount: 'Amount',
  autofill: 'Fills in automatically',
  back: 'Back',
  balance: 'Balance',
  bank: 'Bank',
  by: 'By',
  calendar: 'Calendar',
  call: 'Call',
  cash: 'Cash',
  chart: 'Chart',
  close: 'Close',
  communicated: 'Via',
  contact: 'Contact',
  credit: 'Credit',
  crop: 'Crop',
  customer: 'Customer',
  date: 'Date',
  delete: 'Delete',
  discount: 'Discount',
  docs: 'Documents',
  edit: 'Edit',
  email: 'Email',
  employee: 'Employee',
  expenses: 'Expenses',
  export: 'Export (PDF)',
  follow: 'Follow up',
  grand: 'Grand total',
  import: 'Import (Excel/Word)',
  lastbought: 'Last bought',
  least: 'Least sold',
  leave: 'Leave',
  logout: 'Log out',
  method: 'Method',
  name: 'Name',
  needfu: 'Needs follow-up',
  needpay: 'customers who owe',
  newcust: 'New customer',
  next: 'Next',
  notes: 'Notes',
  nothing: 'Nothing recorded yet',
  orderbook: 'Order Book',
  owed: 'Owed',
  paid: 'Paid',
  password: 'Password',
  pending: 'Pending',
  picked: 'Picked up',
  prepared: 'Prepared by',
  present: 'Present',
  price: 'Price',
  pricehist: 'Price history',
  print: 'Print',
  printed: 'Printed',
  qty: 'Qty',
  ready: 'Ready',
  receipt: 'Receipt',
  receive: 'Receive payment',
  recent: 'Recent',
  save: 'Save',
  saved: 'Saved',
  search: 'Search',
  settle: 'Paid in full',
  skip: 'Skip tutorial',
  sms: 'SMS',
  statement: 'Statement',
  status: 'Status',
  subtotal: 'Subtotal',
  supplier: 'Supplier',
  tel: 'Phone',
  tended: 'Served by',
  terms: 'Terms',
  theme: 'Theme',
  top: 'Best sellers',
  total: 'Total',
  unpaid: 'Unpaid',
  valid: 'Valid until',
  variety: 'Variety',
  vat: 'VAT (16%)',
  visit: 'Visit',
  whatsapp: 'WhatsApp',
  wrongpass: 'Wrong password — please try again',
  zreport: 'Daily summary (Z report)'
};
var DEPARTMENTS = [
  'SOWING',
  'IRRIGATION & PACKING',
  'TRAYS & GERMINATION CHECK',
  'SALES & PRODUCTION',
  'ORCHAD',
  'MARKETING',
  'SECURITY'
];
var RANKS = DEPARTMENTS.slice();
var LOGO_ICON = 'assets/logo-160.png';
/* Printouts use the logo as an embedded picture (a data URL) so it always comes out:
 offline, on a phone, or when the browser has not loaded the file yet. The copy is kept
 on the device so it is there straight away the next time the app opens. */
var LOGO_SRC = (function () {
  try {
    return localStorage.getItem('mk_logo_data') || LOGO_ICON;
  } catch (e) {
    return LOGO_ICON;
  }
})();
(function () {
  var img = new Image();
  img.onload = function () {
    try {
      var c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      var d = c.toDataURL('image/png');
      if (d.length > 100) {
        LOGO_SRC = d;
        try {
          lsSave('mk_logo_data', d);
        } catch (e) {}
      }
    } catch (e) {}
  };
  img.src = LOGO_ICON;
})();
var COMPANY = {
  name: 'MKULIMA SEEDLINGS LIMITED',
  email: 'mkulimaseedlings@gmail.com',
  tel: '0711844850 / 0746424437',
  addr: 'P.O Box 880-20100, Nakuru',
  motto: 'Do It Right From The Start'
};
var ROLES = {
  loise: {
    label: 'Loise',
    desc: 'Full access to everything',
    nav: [
      'dash',
      'sales',
      'book',
      'inv',
      'cat',
      'sow',
      'prop',
      'man',
      'crm',
      'acc',
      'emp',
      'att',
      'purch',
      'seedpro',
      'rep',
      'set'
    ]
  },
  management: {
    label: 'Management',
    desc: 'Everything except expenses, employees, purchasing and passwords',
    nav: ['dash', 'sales', 'book', 'inv', 'cat', 'sow', 'prop', 'man', 'crm', 'att', 'seedpro', 'rep', 'set']
  },
  sales: {
    label: 'Sales',
    desc: 'Sales, bookings, customers, catalogue and manure',
    nav: ['sales', 'book', 'crm', 'cat', 'man']
  },
  inventory: {
    label: 'Inventory',
    desc: 'Stock, Sowing Book, and what is booked (view only)',
    nav: ['inv', 'book', 'sow', 'cat']
  },
  sowing: {
    label: 'Sowing Team',
    desc: 'Sowing Book and Propagation (clients, jobs and payments)',
    nav: ['sow', 'prop']
  }
};
var NAV = {
  dash: ['<svg class="ic"><use href="#i-chart"/></svg>', 'Dashboard'],
  sales: ['<svg class="ic"><use href="#i-receipt"/></svg>', 'Sales'],
  book: ['<svg class="ic"><use href="#i-calendar"/></svg>', 'Bookings'],
  inv: ['<svg class="ic"><use href="#i-box"/></svg>', 'Inventory'],
  sow: ['<svg class="ic"><use href="#i-sprout"/></svg>', 'Sowing Book'],
  crm: ['<svg class="ic"><use href="#i-users"/></svg>', 'Customers'],
  cat: ['<svg class="ic"><use href="#i-book"/></svg>', 'Catalogue'],
  prop: ['<svg class="ic"><use href="#i-leaf"/></svg>', 'Propagation'],
  man: ['<svg class="ic"><use href="#i-sack"/></svg>', 'Manure'],
  acc: ['<svg class="ic"><use href="#i-money"/></svg>', 'Accounting'],
  emp: ['<svg class="ic"><use href="#i-helmet"/></svg>', 'Employees'],
  att: ['<svg class="ic"><use href="#i-clock"/></svg>', 'Attendance'],
  purch: ['<svg class="ic"><use href="#i-cart"/></svg>', 'Purchasing'],
  seedpro: ['<svg class="ic"><use href="#i-building"/></svg>', 'SeedPro'],
  rep: ['<svg class="ic"><use href="#i-trend-up"/></svg>', 'Reports'],
  set: ['<svg class="ic"><use href="#i-gear"/></svg>', 'Settings']
};
var TIPS = {
  dash: 'Business overview: money in/out, team performance, credit owed, pending bookings',
  sales: 'Record direct sales, print receipts, settle credit, browse the order book',
  book: 'Reservations — customers who pay/order now and pick up later',
  inv: 'Stock levels — add items and adjust quantities in/out',
  sow: 'Planting records with a readiness calendar',
  crm: 'Customer directory, price history, follow-ups and statements',
  cat: 'Every seedling variety and its standard price (custom prices allowed at sale)',
  prop: 'Customers who bring their own seeds for propagation: jobs, fees and collection',
  man: 'Goat manure sales analytics, by day or month',
  acc: 'Income, expenses and monthly sales per employee',
  emp: 'Staff records, salaries, loans & advances (Loise only)',
  att: 'Daily attendance: present, absent or on leave',
  purch: 'Suppliers and purchases — restocks add to inventory',
  seedpro:
    'SeedPro foliars and fertilizers we sell for them, and the money sent over — kept out of Mkulima sales',
  rep: 'One-click printable reports including the daily Z-summary',
  set: 'Passwords, appearance themes, backups and data tools'
};
var DB = null,
  session = null,
  CUR = 'dash',
  TAB = {},
  LANG = localStorage.getItem('mk_lang') || 'en';
var CHARTS = [],
  IDLE_MIN = 20,
  idleTimer = null;
var GS = { crm: '', obq: '', bq: '' };

function loadDB() {
  try {
    DB = JSON.parse(localStorage.getItem(DB_KEY));
  } catch (e) {}
  if (!DB || !DB.meta) {
    DB = {
      meta: { company: COMPANY },
      orders: [],
      docs: [],
      bookings: [],
      inv: [],
      sowing: [],
      cust: [],
      exp: [],
      income: [],
      emp: [],
      att: [],
      loans: [],
      loanpay: [],
      payroll: [],
      sup: [],
      purch: [],
      follow: [],
      pricehist: [],
      audit: [],
      prop: [],
      cat: [],
      autofill: {},
      mpesa: 1001
    };
  }
  [
    'orders',
    'docs',
    'bookings',
    'inv',
    'sowing',
    'cust',
    'exp',
    'income',
    'emp',
    'att',
    'loans',
    'sup',
    'purch',
    'follow',
    'pricehist',
    'audit',
    'prop',
    'cat',
    'loanpay',
    'payroll',
    'seedpro'
  ].forEach(function (k) {
    if (!DB[k]) DB[k] = [];
  });
  if (!DB.meta.loansV2) {
    var old = DB.loans || [];
    DB.loans = [];
    DB.loanpay = DB.loanpay || [];
    old.forEach(function (l) {
      if (l.principal !== undefined) {
        DB.loans.push(l);
        return;
      }
      if (l.dir === 'out')
        DB.loans.push({
          id: l.id || uid(),
          empId: l.empId,
          principal: num(l.amount),
          perMonth: 0,
          kind: 'Loan',
          date: l.date,
          note: l.note || '',
          status: 'Open'
        });
      else
        DB.loanpay.push({
          id: l.id || uid(),
          loanId: null,
          empId: l.empId,
          amount: num(l.amount),
          date: l.date,
          method: 'Cash',
          note: l.note || '',
          payrollId: null
        });
    });
    DB.loanpay
      .filter(function (r) {
        return !r.loanId;
      })
      .forEach(function (r) {
        var t = DB.loans
          .filter(function (l) {
            return l.empId === r.empId;
          })
          .sort(function (a, b) {
            return a.date < b.date ? -1 : 1;
          })[0];
        if (t) r.loanId = t.id;
      });
    DB.loanpay = DB.loanpay.filter(function (r) {
      return r.loanId;
    });
    DB.meta.loansV2 = true;
  }
  if (!DB.meta.catSeeded) {
    if (!DB.cat.length)
      DB.cat = CAT_SEED.map(function (r) {
        // Same id on every device, so two devices seeding the catalogue never make two copies
        return {
          id: 'cat-' + prodKey(r[0] + ' ' + r[1]).replace(/ /g, '-'),
          group: r[0],
          name: r[1],
          price: r[2]
        };
      });
    DB.meta.catSeeded = true;
  }
  if (!DB.meta.manureSeeded) {
    if (
      !DB.cat.some(function (c) {
        return /manure/i.test(c.name);
      })
    )
      DB.cat.push({
        id: uid() + 'mn',
        group: 'Manure (Fertilizer)',
        name: 'Goat Manure (per sack)',
        price: 500
      });
    DB.meta.manureSeeded = true;
  }
  if (!DB.meta.traysSeeded) {
    if (
      !DB.cat.some(function (c) {
        return /^trays/i.test(c.group);
      })
    ) {
      DB.cat.push({ id: uid() + 't1', group: 'Trays (Empty)', name: 'Seedling Tray — 128-cell', price: 60 });
      DB.cat.push({ id: uid() + 't2', group: 'Trays (Empty)', name: 'Seedling Tray — 200-cell', price: 50 });
    }
    DB.meta.traysSeeded = true;
  }
  if (!DB.autofill) DB.autofill = {};
  if (!DB.meta.targets) DB.meta.targets = {};
  // Passwords are checked by the server now; drop copies kept by older versions
  delete DB.meta.passwords;
  delete DB.meta.pwMigrated;
  // Every record needs an id so it can be synced
  [
    'orders',
    'docs',
    'bookings',
    'inv',
    'sowing',
    'cust',
    'exp',
    'income',
    'emp',
    'att',
    'loans',
    'sup',
    'purch',
    'follow',
    'pricehist',
    'audit',
    'prop',
    'cat',
    'loanpay',
    'payroll'
  ].forEach(function (k) {
    DB[k].forEach(function (r) {
      if (r && typeof r === 'object' && r.id == null) r.id = uid();
    });
  });
  if (!DB.mpesa) DB.mpesa = 1001;
}
function logAudit(action) {
  if (!DB.audit) DB.audit = [];
  DB.audit.push({
    id: uid(),
    date: new Date().toISOString(),
    user: session ? session.u : '—',
    role: session ? session.role : '',
    action: action
  });
  if (DB.audit.length > 800) DB.audit = DB.audit.slice(-600);
}
function afTrack(field, val) {
  val = (val || '').trim();
  if (!val) return;
  if (!DB.autofill) DB.autofill = {};
  if (!DB.autofill[field]) DB.autofill[field] = {};
  DB.autofill[field][val] = (DB.autofill[field][val] || 0) + 1;
}
function afList(field) {
  var m = (DB.autofill || {})[field] || {};
  return Object.keys(m).sort(function (a, b) {
    return m[b] - m[a];
  });
}
function afDatalist(field, id) {
  return (
    '<datalist id="' +
    id +
    '">' +
    afList(field)
      .map(function (v) {
        return '<option value="' + esc(v) + '">';
      })
      .join('') +
    '</datalist>'
  );
}
/* ---------- Saving on this device ----------
 A browser gives the site about 5 MB. When that is full a save must never stop the app:
 room is made by dropping spare copies, and if it still does not fit the app carries on
 from memory (and the server) and says so. */
var DISK_FULL = false; // true while the newest data could not be saved in this browser
function dropDailyCopies() {
  var n = 0;
  Object.keys(localStorage).forEach(function (k) {
    if (k.indexOf(DB_KEY + '_cloud_') !== 0) return;
    localStorage.removeItem(k);
    n++;
  });
  return n;
}
// Save one value; returns false (never throws) when the browser has no room for it
function lsSave(key, val) {
  var tryIt = function () {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch (e) {
      return false;
    }
  };
  if (tryIt()) return true;
  try {
    if (dropDailyCopies() && tryIt()) return true;
    localStorage.removeItem(DB_KEY + '_bak');
  } catch (e) {}
  return tryIt();
}
// Write the data to this browser. The spare copy is kept only while there is room for it.
function storeDB() {
  var data = JSON.stringify(DB);
  DISK_FULL = !lsSave(DB_KEY, data);
  if (!DISK_FULL)
    try {
      localStorage.setItem(DB_KEY + '_bak', data);
    } catch (e) {}
  return !DISK_FULL;
}
function saveDB() {
  var ok = storeDB();
  try {
    updateBell();
  } catch (e) {}
  if (typeof SYNC !== 'undefined' && SYNC.started) syncSoon();
  return ok;
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}
function fmt(n) {
  return (
    'KES ' + Number(n || 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}
function num(n) {
  return Number(n) || 0;
}
function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
}
// Add n days to a YYYY-MM-DD date string, independent of the device timezone.
function addDays(s, n) {
  var d = utcDay(s || today());
  d.setUTCDate(d.getUTCDate() + (n || 0));
  return d.toISOString().slice(0, 10);
}
// Parse a YYYY-MM-DD string as a UTC midnight Date (device-timezone independent).
function utcDay(s) {
  var p = String(s || today()).split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
}
function monthOf(d) {
  return String(d || '').slice(0, 7);
}
// Next document number, e.g. RCP-0012 (see numTake in 29-cloud-sync.js)
function nextNo(prefix) {
  return numTake(prefix);
}
function role() {
  return session ? session.role : null;
}
function isLoise() {
  return role() === 'loise';
}
// Loise and Management: edit and delete receipts, Settings, the full dashboard (without expenses)
function isBoss() {
  return isLoise() || role() === 'management';
}
function hasPage(id) {
  return !!session && ROLES[session.role].nav.indexOf(id) >= 0;
}
function empName(id) {
  if (id === 'loise') return 'Loise';
  var e = DB.emp.find(function (x) {
    return x.id === id;
  });
  return e ? e.name : '—';
}
// Who served an order: a name typed on the sale (someone helping out) or the employee picked
function servedName(o) {
  return (o && o.servedBy) || empName(o && o.empId);
}
// The time an order was recorded (Nairobi time), or '' for older orders that didn't keep it
function orderTime(o) {
  if (!o || !o.at) return '';
  return new Date(o.at).toLocaleTimeString('en-KE', {
    timeZone: 'Africa/Nairobi',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}
// Served-by box: type any name, or pick Loise / an active employee from the suggestions
function servedInput(id, o) {
  var names = ['Loise'].concat(
    DB.emp
      .filter(function (e) {
        return e.status === 'Active';
      })
      .map(function (e) {
        return e.name;
      })
  );
  var cur = o ? o.servedBy || (o.empId ? empName(o.empId) : '') : '';
  return (
    '<input id="' +
    id +
    '" list="' +
    id +
    '_dl" autocomplete="off" placeholder="Type or pick a name" value="' +
    esc(cur === '—' ? '' : cur) +
    '"><datalist id="' +
    id +
    '_dl">' +
    names
      .map(function (n) {
        return '<option value="' + esc(n) + '">';
      })
      .join('') +
    '</datalist>'
  );
}
// Turn a typed served-by name into {empId, servedBy}: a known employee keeps their id
function servedFrom(name) {
  name = String(name || '').trim();
  if (!name) return { empId: '', servedBy: '' };
  if (name.toLowerCase() === 'loise') return { empId: 'loise', servedBy: '' };
  var e = DB.emp.find(function (x) {
    return (
      String(x.name || '')
        .trim()
        .toLowerCase() === name.toLowerCase()
    );
  });
  return e ? { empId: e.id, servedBy: '' } : { empId: '', servedBy: name };
}
function empFirstName(id) {
  var n = empName(id);
  if (!n || n === '—') return n;
  return String(n).trim().split(/\s+/)[0];
}
function custName(id) {
  var c = DB.cust.find(function (x) {
    return x.id === id;
  });
  return c ? c.name : '—';
}
function openModal(html) {
  document.getElementById('modalBox').innerHTML = html;
  document.getElementById('modalWrap').style.display = 'flex';
}
function closeModal() {
  document.getElementById('modalWrap').style.display = 'none';
}
// The logo in a white circle at a fixed size. Fixed width and no max-width so no browser
// (iPhone Safari included) can shrink it to nothing inside a narrow print header.
function logoImg(px, extra) {
  return (
    '<img src="' +
    LOGO_SRC +
    '" alt="" width="' +
    px +
    '" height="' +
    px +
    '" style="width:' +
    px +
    'px;height:' +
    px +
    'px;min-width:' +
    px +
    'px;max-width:none;box-sizing:border-box;padding:5px;background:#fff;border-radius:50%;display:inline-block;box-shadow:0 1px 4px rgba(0,0,0,.35);' +
    (extra || '') +
    '">'
  );
}
function coHeader() {
  return (
    '<div style="background:#14532d;color:#fff;text-align:center;padding:12px 14px;border-radius:8px;margin-bottom:12px">' +
    logoImg(50, 'vertical-align:middle;margin-right:8px') +
    '<h1 style="font-size:18px;color:#fff;display:inline-block;vertical-align:middle;letter-spacing:.3px">' +
    esc(COMPANY.name) +
    '</h1><div style="font-size:11px;color:#bbf7d0;font-style:italic;margin:2px 0 4px">"' +
    esc(COMPANY.motto || '') +
    '"</div><div style="font-size:12px;color:#dcfce7">' +
    (COMPANY.addr ? esc(COMPANY.addr) + ' &nbsp;·&nbsp; ' : '') +
    t('tel') +
    ': ' +
    esc(COMPANY.tel) +
    ' &nbsp;·&nbsp; ' +
    esc(COMPANY.email) +
    '</div></div>'
  );
}
function pwMark() {
  return '<div id="pwMark"><img src="' + LOGO_SRC + '" alt=""></div>' + wmTiles();
}
// Repeated company-name watermark spread over the whole printed page
function wmTiles() {
  var pos = [
    'top:6%;left:2%',
    'top:20%;left:47%',
    'top:37%;left:1%',
    'top:56%;left:46%',
    'top:74%;left:2%',
    'top:89%;left:47%'
  ];
  return (
    '<div class="wmTiles">' +
    pos
      .map(function (s) {
        return '<span style="' + s + '">' + esc(COMPANY.name) + '</span>';
      })
      .join('') +
    '</div>'
  );
}
function printHTML(html, cls) {
  var p = document.getElementById('printArea');
  p.className = cls || '';
  p.innerHTML =
    pwMark() +
    (cls === 'rc' ? '' : coHeader()) +
    html +
    '<p style="margin-top:10px;font-size:10px;color:#666">' +
    t('printed') +
    ': ' +
    new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }) +
    ' · ' +
    t('by') +
    ': ' +
    (session ? session.u : '') +
    '</p>';
  // Wait (briefly) until the logo pictures are ready, otherwise they can print blank
  whenImagesReady(p, function () {
    window.print();
  });
}
function whenImagesReady(el, cb) {
  var done = false;
  function finish() {
    if (!done) {
      done = true;
      cb();
    }
  }
  var imgs = [].slice.call(el.querySelectorAll('img'));
  if (!imgs.length) return finish();
  var waits = imgs.map(function (i) {
    if (i.complete && i.naturalWidth && !i.decode) return Promise.resolve();
    if (i.decode) return i.decode().catch(function () {});
    return new Promise(function (ok) {
      i.addEventListener('load', ok);
      i.addEventListener('error', ok);
    });
  });
  Promise.all(waits).then(finish);
  setTimeout(finish, 2000);
}
/* Export a list as a PDF file (company header, table, page numbers) — jsPDF + AutoTable,
 served with the app from assets/vendor so it also works offline. */
var PDF_TITLES = { OrderBook: 'Order Book' };
// The built-in PDF fonts only cover Western European letters: swap the few other characters we use
function pdfText(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number')
    return isFinite(v) ? v.toLocaleString('en-KE', { maximumFractionDigits: 2 }) : '';
  return String(v)
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/[✓✔]/g, 'Yes')
    .replace(/[^\x00-\xff]/g, '');
}
// The logo as a data URL for the PDF (null when the browser will not allow it, e.g. a file:// page)
function pdfLogo() {
  if (/^data:image\/png/.test(LOGO_SRC)) return Promise.resolve(LOGO_SRC);
  return new Promise(function (ok) {
    var img = new Image();
    img.onload = function () {
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        ok(c.toDataURL('image/png'));
      } catch (e) {
        ok(null);
      }
    };
    img.onerror = function () {
      ok(null);
    };
    img.src = LOGO_ICON;
  });
}
function exportRows(name, rows) {
  if (!rows || !rows.length) {
    alert(t('nothing'));
    return;
  }
  if (!window.jspdf || !window.jspdf.jsPDF)
    return alert('The PDF maker did not load. Reload the app and try again.');
  var title = PDF_TITLES[name] || name;
  var cols = [];
  rows.forEach(function (r) {
    Object.keys(r).forEach(function (k) {
      if (cols.indexOf(k) < 0) cols.push(k);
    });
  });
  // Right-align columns that hold only numbers
  var numCol = {};
  cols.forEach(function (k, i) {
    var any = false,
      allNum = rows.every(function (r) {
        var v = r[k];
        if (v === null || v === undefined || v === '') return true;
        any = true;
        return typeof v === 'number';
      });
    if (any && allNum) numCol[i] = { halign: 'right' };
    // Short values (phones, dates, numbers, codes) stay on one line; long text columns wrap
    var longest = rows.reduce(function (m, r) {
      return Math.max(m, pdfText(r[k]).length);
    }, pdfText(k).length);
    if (longest <= 14) (numCol[i] = numCol[i] || {}).cellWidth = 'wrap';
  });
  return pdfLogo().then(function (logo) {
    var doc = new window.jspdf.jsPDF({
      orientation: cols.length > 5 ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    var W = doc.internal.pageSize.getWidth(),
      x = 14;
    doc.setFillColor(20, 83, 45);
    doc.rect(0, 0, W, 26, 'F');
    if (logo) {
      doc.setFillColor(255, 255, 255);
      doc.circle(x + 8, 13, 9, 'F');
      doc.addImage(logo, 'PNG', x + 1.5, 6.5, 13, 13);
      x += 21;
    }
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(pdfText(COMPANY.name), x, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      pdfText([COMPANY.addr, 'Tel ' + COMPANY.tel, COMPANY.email].filter(Boolean).join('  ·  ')),
      x,
      17
    );
    doc.text(pdfText('"' + (COMPANY.motto || '') + '"'), x, 21.5);
    doc.setTextColor(20, 83, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(pdfText(title), 14, 36);
    doc.setTextColor(90, 90, 90);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    var who = session && ROLES[session.role] ? ROLES[session.role].label : '';
    doc.text(
      pdfText(
        rows.length +
          (rows.length === 1 ? ' record' : ' records') +
          '  ·  ' +
          new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }) +
          (who ? '  ·  ' + who : '')
      ),
      14,
      41.5
    );
    var tableOpts = {
      startY: 46,
      head: [cols.map(pdfText)],
      body: rows.map(function (r) {
        return cols.map(function (k) {
          return pdfText(r[k]);
        });
      }),
      columnStyles: numCol,
      styles: { fontSize: cols.length > 8 ? 7.5 : 8.5, cellPadding: 1.8, overflow: 'linebreak' },
      headStyles: { fillColor: [20, 83, 45], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 247, 242] },
      margin: { left: 14, right: 14, bottom: 14 }
    };
    if (typeof doc.autoTable === 'function') doc.autoTable(tableOpts);
    else window.autoTable(doc, tableOpts);
    var n = doc.internal.getNumberOfPages();
    for (var p = 1; p <= n; p++) {
      doc.setPage(p);
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      var H = doc.internal.pageSize.getHeight();
      doc.text(pdfText(COMPANY.name + ' - ' + title), 14, H - 7);
      doc.text('Page ' + p + ' of ' + n, W - 14, H - 7, { align: 'right' });
    }
    var file = 'Mkulima_' + title.replace(/[^A-Za-z0-9]+/g, '_') + '_' + today() + '.pdf';
    doc.save(file);
    if (typeof logAudit === 'function') logAudit('PDF exported: ' + title);
    return file;
  });
}
// Reference codes for the demo data only (real payments carry Safaricom's M-Pesa receipt code)
function demoMpesaCode() {
  var code = 'DEMO' + String(DB.mpesa++).padStart(6, '0');
  return code;
}
function logPrice(custId, item, price) {
  DB.pricehist.push({ id: uid(), date: today(), custId: custId, item: item, price: price });
  if (DB.pricehist.length > 2000) DB.pricehist = DB.pricehist.slice(-1500);
}
function lastPrice(custId, itemName) {
  var h = DB.pricehist.filter(function (p) {
    return p.custId === custId && p.item.toLowerCase().indexOf(itemName.toLowerCase()) >= 0;
  });
  return h.length ? h[h.length - 1].price : null;
}

/* ---------- Inventory items: a crop can hold many varieties (e.g. Cabbage — Gloria F1) ---------- */
function invLabel(i) {
  if (!i) return '';
  // A variety that only repeats the product name ("Pakchoi — Pakchoi") is just the product
  if (!i.variety || String(i.variety).trim().toLowerCase() === String(i.name).trim().toLowerCase())
    return i.name;
  return i.name + ' — ' + i.variety;
}
function invByName(n) {
  n = String(n || '')
    .trim()
    .toLowerCase();
  if (!n) return null;
  return (
    DB.inv.find(function (i) {
      return invLabel(i).toLowerCase() === n;
    }) ||
    DB.inv.find(function (i) {
      return i.name.toLowerCase() === n;
    }) ||
    null
  );
}
/* ---------- Product search picker (used by sales and bookings) ---------- */
var PP = { cb: null, list: [] };
function ppOptions(q) {
  q = (q || '').trim().toLowerCase();
  var out = [],
    shown = {};
  // One entry per product: a catalogue product shows its stock line's quantity instead of a second entry
  DB.cat.forEach(function (c) {
    var l = catLabel(c),
      k = prodMatch(l);
    if (shown[k]) return;
    shown[k] = 1;
    if (q && l.toLowerCase().indexOf(q) < 0) return;
    var iv = invFor(l);
    out.push({
      v: 'c:' + c.id,
      l: l,
      p: c.price,
      s: iv && num(iv.qty) > 0 ? num(iv.qty) + ' ' + iv.unit + ' in stock' : 'catalogue'
    });
  });
  DB.inv.forEach(function (i) {
    var l = invLabel(i),
      k = prodMatch(l);
    if (shown[k]) return;
    shown[k] = 1;
    if (q && l.toLowerCase().indexOf(q) < 0) return;
    out.push({ v: i.id, l: l, p: i.price, s: num(i.qty) + ' ' + i.unit + ' in stock' });
  });
  return out;
}
function pickProduct(cb) {
  PP.cb = cb;
  PP.list = [];
  openModal(
    '<h3><svg class="ic"><use href="#i-search"/></svg> Find product / item</h3>' +
      '<input id="pp_q" placeholder="Type a crop, variety or item name…" oninput="ppList()" autocomplete="off">' +
      '<div id="pp_res" style="max-height:52vh;overflow:auto;margin-top:8px"></div>'
  );
  ppList();
  var el = document.getElementById('pp_q');
  if (el) el.focus();
}
function ppList() {
  var box = document.getElementById('pp_res');
  if (!box) return;
  var q = (document.getElementById('pp_q') || {}).value || '';
  PP.list = ppOptions(q);
  box.innerHTML = PP.list.length
    ? PP.list
        .map(function (o, n) {
          return (
            '<div class="ppRow" onclick="ppChoose(' +
            n +
            ')"><b>' +
            esc(o.l) +
            '</b><br><small>' +
            fmtP(o.p) +
            ' · ' +
            esc(o.s) +
            '</small></div>'
          );
        })
        .join('')
    : '<div class="empty">' + t('nothing') + '</div>';
}
function ppChoose(n) {
  var o = (PP.list || [])[n];
  if (!o) return;
  var cb = PP.cb;
  closeModal();
  if (cb) cb(o.v);
}
