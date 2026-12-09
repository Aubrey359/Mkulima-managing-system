/* ================= SESSION TIMEOUT ================= */
// Minutes of inactivity before the app logs out. Loise chooses it in Settings (shared by every device).
function idleMinutes() {
  var m = DB && DB.meta ? num(DB.meta.idleMin) : 0;
  return m > 0 ? m : IDLE_MIN;
}
function resetIdle() {
  clearTimeout(idleTimer);
  if (!session) return;
  var mins = idleMinutes();
  idleTimer = setTimeout(function () {
    alert(
      LANG === 'sw' ? 'Umekaa bila shughuli. Ondoka kwa usalama.' : 'You were logged out due to inactivity.'
    );
    doLogout(true);
  }, mins * 60000);
  var el = document.getElementById('sessTimer');
  if (el) el.textContent = mins + 'min';
}
['click', 'keydown', 'mousemove', 'touchstart'].forEach(function (ev) {
  document.addEventListener(
    ev,
    function () {
      if (session) resetIdle();
    },
    { passive: true }
  );
});
var IDLE_CHOICES = [5, 10, 15, 20, 30, 45, 60, 90, 120, 240];
function idleCard() {
  var cur = idleMinutes();
  var opts =
    IDLE_CHOICES.indexOf(cur) < 0
      ? IDLE_CHOICES.concat([cur]).sort(function (a, b) {
          return a - b;
        })
      : IDLE_CHOICES;
  return (
    '<div class="card"><h3><svg class="ic"><use href="#i-clock"/></svg> Auto log out</h3>' +
    '<p style="font-size:12.5px;color:var(--muted);margin-bottom:8px">If nobody touches the app for this long, it logs out. Applies to every device and every role.</p>' +
    '<div class="rowflex"><select id="idle_sel">' +
    opts
      .map(function (m) {
        return (
          '<option value="' +
          m +
          '"' +
          (m === cur ? ' selected' : '') +
          '>' +
          (m < 60 ? m + ' minutes' : m / 60 + (m === 60 ? ' hour' : ' hours')) +
          (m === cur ? ' (current)' : '') +
          '</option>'
        );
      })
      .join('') +
    '</select><button class="btn sm" onclick="idleSave()"><svg class="ic"><use href="#i-save"/></svg> ' +
    t('save') +
    '</button></div></div>'
  );
}
function idleSave() {
  if (!isLoise()) return;
  var m = num(document.getElementById('idle_sel').value);
  if (!(m > 0)) return;
  DB.meta.idleMin = m;
  logAudit('Auto log out set to ' + m + ' minutes');
  saveDB();
  resetIdle();
  rSet();
  alert('Saved: the app logs out after ' + m + ' minutes without use.');
}
