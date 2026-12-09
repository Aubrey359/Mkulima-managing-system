/* ================= NAV ================= */
function buildNav() {
  var h = '';
  ROLES[session.role].nav.forEach(function (id) {
    h +=
      '<div class="navItem" id="nav_' +
      id +
      '" title="' +
      TIPS[id] +
      '" onclick="go(\'' +
      id +
      '\')">' +
      NAV[id][0] +
      ' <span data-i18n="' +
      id +
      '">' +
      NAV[id][1] +
      '</span></div>';
  });
  document.getElementById('navList').innerHTML = h;
}
function go(id) {
  // A page the role doesn't have (e.g. Sales and the Dashboard) opens the role's first page instead
  if (session && ROLES[session.role] && ROLES[session.role].nav.indexOf(id) < 0)
    id = ROLES[session.role].nav[0];
  CUR = id;
  TAB[id] = TAB[id] || 0;
  document.body.classList.remove('mobileNavOpen');
  document.querySelectorAll('.navItem').forEach(function (e) {
    e.classList.remove('active');
  });
  var nv = document.getElementById('nav_' + id);
  if (nv) nv.classList.add('active');
  document.getElementById('pageTitle').textContent = t(id);
  ({
    dash: rDash,
    sales: rSales,
    book: rBook,
    inv: rInv,
    sow: rSow,
    crm: rCRM,
    cat: rCat,
    prop: rProp,
    man: rMan,
    acc: rAcc,
    emp: rEmp,
    att: rAtt,
    purch: rPurch,
    seedpro: rSeedpro,
    rep: rRep,
    set: rSet
  })[id]();
  // Remember how the entry forms looked when drawn, so a sync never wipes a half-filled one
  if (typeof formSnapTake === 'function') formSnapTake();
}
