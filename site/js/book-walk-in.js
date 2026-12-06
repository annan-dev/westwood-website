// Quick walk-in booking: pick a start and end date from a calendar, then go straight
// to the "available appointments" step of the online booking system, with any provider.
// This page only builds a link. It does not read or send anything itself.
(function () {
  'use strict';
  var form = document.getElementById('bk-quick'), go = document.getElementById('bk-quick-go'),
      msg = document.getElementById('bk-quick-msg'), cal = document.getElementById('bk-cal');
  if (!form || !go || !cal) return;
  var AVA = 'https://www.avaemr.ca/central_booking/booking_endpoints/0805201d-8955-4e9c-b789-022bdd81a73e/available_appointments';
  var TYPE = 69058;                                   // Walk-In Appointment (In-Person), any provider
  var CLOSED = ['2026-12-24', '2026-12-25'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var btn = { start: form.querySelector('[data-field=start]'), end: form.querySelector('[data-field=end]') };
  var out = { start: document.getElementById('bk-start-v'), end: document.getElementById('bk-end-v') };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function avaDate(s) { var p = s.split('-'); return p[0] + '-' + MON[+p[1] - 1] + '-' + p[2]; }   // 2026-Dec-09
  function open(s) { var w = parse(s).getDay(); return w > 0 && w < 6 && CLOSED.indexOf(s) < 0; }
  function nice(s) { return parse(s).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function full(s) { return parse(s).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }

  var today = iso(new Date());
  var d0 = new Date(); do { d0.setDate(d0.getDate() + 1); } while (!open(iso(d0)));
  var val = { start: iso(d0), end: iso(d0) };
  var active = null, view = null;                     // which field the calendar is for; first day of the month shown

  function sync() {
    out.start.textContent = nice(val.start); out.end.textContent = nice(val.end);
    go.href = AVA + '?appointment_type_id=' + TYPE + '&start_date=' + avaDate(val.start) + '&end_date=' + avaDate(val.end);
  }
  function usable(s) { return s >= today && open(s) && !(active === 'end' && s < val.start); }

  function draw(focusDay) {
    var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate();
    var prevOff = iso(new Date(y, m, 0)) < today;
    var h = '<div class="bk-cal-h"><button type="button" data-nav="-1" aria-label="Previous month"' + (prevOff ? ' disabled' : '') + '>‹</button><strong aria-live="polite">' +
      first.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }) + '</strong><button type="button" data-nav="1" aria-label="Next month">›</button></div><div class="bk-cal-g">' +
      ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (w) { return '<span aria-hidden="true">' + w + '</span>'; }).join('');
    for (var i = 0; i < first.getDay(); i++) h += '<i></i>';
    for (var d = 1; d <= n; d++) {
      var s = y + '-' + pad(m + 1) + '-' + pad(d), ok = usable(s), c = 'bk-day';
      if (s === today) c += ' today';
      if (s === val.start || s === val.end) c += ' sel'; else if (s > val.start && s < val.end) c += ' in';
      if (val.start !== val.end || s === val.start) { if (s === val.start) c += ' first'; if (s === val.end) c += ' last'; }
      h += '<button type="button" class="' + c + '" data-day="' + s + '" tabindex="-1" aria-label="' + full(s) + (ok ? '' : ', not available') + '"' +
        (ok ? '' : ' aria-disabled="true"') + ((s === val[active]) ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
    }
    cal.innerHTML = h + '</div><p class="bk-cal-f">' + (active === 'start' ? 'Choose your start date.' : 'Choose your end date.') + ' The clinic is open Monday to Friday.</p>';
    var t = cal.querySelector('[data-day="' + (focusDay || val[active]) + '"]') || cal.querySelector('.bk-day:not([aria-disabled])') || cal.querySelector('.bk-day');
    if (t) { t.tabIndex = 0; if (focusDay !== false) t.focus(); }
  }
  function show(field) {
    active = field; view = parse(val[field]); view.setDate(1);
    btn.start.setAttribute('aria-expanded', field === 'start'); btn.end.setAttribute('aria-expanded', field === 'end');
    cal.className = 'bk-cal ' + field; cal.setAttribute('aria-label', field === 'start' ? 'Choose a start date' : 'Choose an end date');
    cal.hidden = false; draw();
  }
  function hide(focus) {
    if (!active) return;
    var was = active; active = null; cal.hidden = true;
    btn.start.setAttribute('aria-expanded', false); btn.end.setAttribute('aria-expanded', false);
    if (focus === true) btn[was].focus(); else if (focus) focus.focus();
  }
  function pick(s) {
    if (!usable(s)) return;
    if (active === 'start') {
      val.start = s; if (val.end < s) val.end = s;
      sync(); show('end');                             // carry straight on to the end date
    } else { val.end = s; sync(); hide(go); }
  }

  form.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.field) return active === b.dataset.field ? hide(true) : show(b.dataset.field);
    if (b.dataset.nav) { view.setMonth(view.getMonth() + +b.dataset.nav); draw(false); return cal.querySelector('[data-nav="' + b.dataset.nav + '"]').focus(); }
    if (b.dataset.day) pick(b.dataset.day);
  });
  cal.addEventListener('keydown', function (e) {
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], cur = e.target.dataset && e.target.dataset.day;
    if (!step || !cur) return;
    e.preventDefault();
    var d = parse(cur); d.setDate(d.getDate() + step);
    if (iso(d) < today) return;
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) view = new Date(d.getFullYear(), d.getMonth(), 1);
    draw(iso(d));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active) hide(true); });
  document.addEventListener('click', function (e) { if (active && !cal.contains(e.target) && !e.target.closest('.bk-date-b') && e.target.isConnected) hide(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  msg.hidden = true;
  sync();
})();
