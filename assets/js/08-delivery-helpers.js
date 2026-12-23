/* ================= DELIVERY helpers ================= */
function bTypeToggle() {
  var del = document.getElementById('b_type').value === 'Delivery';
  document.getElementById('b_addr_wrap').style.display = del ? '' : 'none';
  if (del && typeof bCustAuto === 'function') bCustAuto();
}
function oHandToggle() {
  var hv = document.getElementById('o_hand').value,
    l = hv !== 'now';
  var dl = document.getElementById('o_dlabel');
  if (dl) dl.textContent = hv === 'done' ? 'Date delivered' : 'Delivery date';
  document.getElementById('o_dwrap').style.display = l ? '' : 'none';
  document.getElementById('o_awrap').style.display = l ? '' : 'none';
  document.getElementById('o_fwrap').style.display = l ? '' : 'none';
  if (l) {
    var a = document.getElementById('o_daddr');
    // Straight away: a delayed jump could take over while the price is being typed
    if (a) a.focus();
  } else {
    var f = document.getElementById('o_deliv');
    if (f) f.value = '0';
    var a2 = document.getElementById('o_daddr');
    if (a2) a2.value = '';
  }
  oCalc();
}
function delivTag(o) {
  if (!o.deliver) return '';
  var fee = num(o.delivFee || (o.deliver && o.deliver.fee));
  var feeTxt = fee ? ' · fee ' + fmt(fee) : '';
  return (
    '<br>' +
    (o.deliver.done
      ? '<span class="badge g"><svg class="ic"><use href="#i-truck"/></svg> Delivered ' +
        (o.deliver.doneOn || '') +
        (o.deliver.addr ? ' · ' + esc(o.deliver.addr) : '') +
        feeTxt +
        '</span>'
      : '<span class="badge b"><svg class="ic"><use href="#i-truck"/></svg> Deliver ' +
        esc(o.deliver.date || '') +
        (o.deliver.addr ? ' · ' + esc(o.deliver.addr) : '') +
        feeTxt +
        '</span> <button class="btn sm" onclick="delivDone(\'' +
        o.id +
        '\')"><svg class="ic"><use href="#i-check"/></svg> Delivered</button> <button class="btn amber sm" onclick="reschedModal(\'order\',\'' +
        o.id +
        '\')"><svg class="ic"><use href="#i-calendar"/></svg></button>')
  );
}
function delivDone(id) {
  var o = DB.orders.find(function (x) {
    return x.id === id;
  });
  if (!o || !o.deliver) return;
  o.deliver.done = true;
  o.deliver.doneOn = today();
  logAudit('Delivered ' + o.no + ' — ' + custName(o.custId));
  saveDB();
  applyOrderFilters();
}
