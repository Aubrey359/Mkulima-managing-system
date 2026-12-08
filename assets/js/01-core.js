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
  ['Spinach', 'Fordhook', 2],
  ['Spinach', 'Giant', 2],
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
  communicated: 'Contacted via',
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
// Load the logo now so it is ready when a receipt is printed
new Image().src = LOGO_ICON;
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
      'rep',
      'set'
    ]
  },
  sales: {
    label: 'Sales — Managers',
    desc: 'Sales, customers, attendance, stock & reports (no employee management)',
    nav: ['dash', 'sales', 'book', 'inv', 'cat', 'sow', 'prop', 'man', 'crm', 'att', 'rep']
  },
  sowing: { label: 'Sowing Team', desc: 'Sowing records & sowing report only — no password', nav: ['sow'] }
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
    'payroll'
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
        return { id: uid() + Math.random().toString(36).slice(2, 5), group: r[0], name: r[1], price: r[2] };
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
function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(DB));
  localStorage.setItem(DB_KEY + '_bak', JSON.stringify(DB));
  cloudBackup();
  try {
    updateBell();
  } catch (e) {}
  if (typeof SYNC !== 'undefined' && SYNC.started) syncSoon();
}
function cloudBackup() {
  try {
    var data = JSON.stringify(DB);
    localStorage.setItem(DB_KEY + '_cloud_' + today(), data);
    var keys = Object.keys(localStorage)
      .filter(function (k) {
        return k.indexOf(DB_KEY + '_cloud_') === 0;
      })
      .sort();
    while (keys.length > 10) {
      localStorage.removeItem(keys.shift());
    }
  } catch (e) {}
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
function empName(id) {
  if (id === 'loise') return 'Loise';
  var e = DB.emp.find(function (x) {
    return x.id === id;
  });
  return e ? e.name : '—';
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
function coHeader() {
  return (
    '<div style="background:#14532d;color:#fff;text-align:center;padding:12px 14px;border-radius:8px;margin-bottom:12px"><span style="background:#fff;border-radius:50%;padding:5px;display:inline-flex;vertical-align:middle;margin-right:8px;box-shadow:0 1px 4px rgba(0,0,0,.35)"><img src="' +
    LOGO_ICON +
    '" style="width:40px;height:40px;display:block"></span><h1 style="font-size:18px;color:#fff;display:inline-block;vertical-align:middle;letter-spacing:.3px">' +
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
  return '<div id="pwMark"><img src="' + LOGO_ICON + '" alt=""></div>' + wmTiles();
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
  window.print();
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
  return i.variety ? i.name + ' — ' + i.variety : i.name;
}
function invByName(n) {
  n = String(n || '').trim().toLowerCase();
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
  var out = [];
  DB.cat.forEach(function (c) {
    var l = catLabel(c);
    if (q && l.toLowerCase().indexOf(q) < 0) return;
    out.push({ v: 'c:' + c.id, l: l, p: c.price, s: 'catalogue' });
  });
  DB.inv.forEach(function (i) {
    var l = invLabel(i);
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
    ? PP.list.map(function (o, n) {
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
      }).join('')
    : '<div class="empty">' + t('nothing') + '</div>';
}
function ppChoose(n) {
  var o = (PP.list || [])[n];
  if (!o) return;
  var cb = PP.cb;
  closeModal();
  if (cb) cb(o.v);
}

/* ---------- Data-integrity helpers ---------- */
// A real YYYY-MM-DD date in a sensible range (catches typos such as 0026-12-05)
function dateOk(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false;
  var y = +String(s).slice(0, 4),
    d = utcDay(s);
  return y >= 2020 && y <= 2099 && d.toISOString().slice(0, 10) === s;
}
// Blocks a second tap on the same Save button while the first is still being handled
var BUSY = {};
function busy(key, ms) {
  var now = Date.now();
  if (BUSY[key] && now - BUSY[key] < (ms || 3000)) return true;
  BUSY[key] = now;
  return false;
}
// Last 9 digits of a Kenyan phone number, so 0712…, +254712… and 712… all match
function phoneKey(p) {
  var d = String(p || '').replace(/\D/g, '');
  return d.length >= 9 ? d.slice(-9) : '';
}
function custByPhone(phone, exceptId) {
  var k = phoneKey(phone);
  if (!k) return null;
  return (
    DB.cust.find(function (c) {
      return c.id !== exceptId && phoneKey(c.phone) === k;
    }) || null
  );
}
// Where an M-Pesa code has already been recorded, or '' if it is new
function mpesaCodeUsed(code) {
  code = String(code || '')
    .trim()
    .toUpperCase();
  if (!code) return '';
  var hit = (DB.income || []).find(function (i) {
    return String(i.mpesa || '').toUpperCase() === code;
  });
  if (hit) return hit.src + ' (' + hit.date + ', ' + fmt(hit.amount) + ')';
  var o = (DB.orders || []).find(function (o) {
    return (
      String(o.mpesa || '').toUpperCase() === code ||
      (o.payments || []).some(function (p) {
        return String(p.mpesa || '').toUpperCase() === code;
      })
    );
  });
  return o ? o.no + ' — ' + custName(o.custId) : '';
}
// Wording that older versions wrote into income descriptions, in English and Kiswahili
function srcWords(k) {
  var w = [t(k), EN[k], NAV[k] && NAV[k][1], typeof SW !== 'undefined' ? SW[k] : null];
  return w.filter(function (x, i) {
    return x && w.indexOf(x) === i;
  });
}
// Income records that belong to an order, booking or propagation job.
// New records carry ref ('orders:<id>' etc.); older ones are matched by their description.
function linkedIncome(coll, rec) {
  var ref = coll + ':' + rec.id,
    out = (DB.income || []).filter(function (i) {
      return i.ref === ref;
    });
  var free = function (i) {
    return !i.ref && out.indexOf(i) < 0;
  };
  if (coll === 'orders') {
    srcWords('receive').forEach(function (w) {
      DB.income.forEach(function (i) {
        if (free(i) && String(i.src).indexOf(w + ' ' + rec.no + ' — ') === 0) out.push(i);
      });
    });
    var later = (rec.payments || []).reduce(function (a, p) {
        return a + num(p.amount);
      }, 0),
      first = num(rec.paid) - later;
    if (
      first > 0 &&
      !out.some(function (i) {
        return i.ref === ref && !/^(Receive|Pokea)/.test(i.src);
      })
    ) {
      var sale = null;
      srcWords('sales').forEach(function (w) {
        if (sale) return;
        sale = DB.income.find(function (i) {
          return (
            free(i) &&
            String(i.src) === w + ' — ' + custName(rec.custId) &&
            i.date === rec.date &&
            num(i.amount) === first
          );
        });
      });
      if (sale) out.push(sale);
    }
  } else if (coll === 'bookings' && num(rec.deposit) > 0 && !out.length) {
    var dep = null;
    srcWords('book').forEach(function (w) {
      if (dep) return;
      dep = DB.income.find(function (i) {
        return (
          free(i) &&
          String(i.src) === w + ' deposit — ' + rec.cname &&
          i.date === rec.date &&
          num(i.amount) === num(rec.deposit)
        );
      });
    });
    if (dep) out.push(dep);
  } else if (coll === 'prop' && rec.no) {
    DB.income.forEach(function (i) {
      if (free(i) && String(i.src).indexOf('Propagation ' + rec.no + ' — ') === 0) out.push(i);
    });
  }
  return out;
}
function dropIncome(list) {
  var ids = list.map(function (i) {
    return i.id;
  });
  DB.income = DB.income.filter(function (i) {
    return ids.indexOf(i.id) < 0;
  });
}
function incomeSum(list) {
  return list.reduce(function (a, i) {
    return a + num(i.amount);
  }, 0);
}
