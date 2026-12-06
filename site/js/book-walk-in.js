// Quick walk-in booking: pick dates (and optionally a physician) and go straight
// to the "available appointments" step of the online booking system.
// This page only builds a link. It does not read or send anything itself.
(function () {
  'use strict';
  var form = document.getElementById('bk-quick'), go = document.getElementById('bk-quick-go'), msg = document.getElementById('bk-quick-msg');
  if (!form || !go) return;
  var AVA = 'https://www.avaemr.ca/central_booking/booking_endpoints/0805201d-8955-4e9c-b789-022bdd81a73e/available_appointments';
  var TYPE = 69058;                                   // Walk-In Appointment (In-Person)
  var CLOSED = ['2026-12-24', '2026-12-25'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var start = form.elements.start, end = form.elements.end, who = form.elements.provider;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function avaDate(s) { var p = s.split('-'); return p[0] + '-' + MON[+p[1] - 1] + '-' + p[2]; }   // 2026-Dec-09
  function open(s) { var w = parse(s).getDay(); return w > 0 && w < 6 && CLOSED.indexOf(s) < 0; }
  function anyOpen(a, b) { for (var d = parse(a), e = parse(b), i = 0; d <= e && i < 370; i++, d.setDate(d.getDate() + 1)) if (open(iso(d))) return true; return false; }
  function say(t) { msg.textContent = t; msg.hidden = !t; }

  function update(e) {
    var today = iso(new Date());
    if (!start.value || start.value < today) start.value = start.value ? today : first;
    if (!end.value || end.value < start.value) end.value = start.value;
    if (e && e.target === start && end.value < start.value) end.value = start.value;
    end.min = start.value;
    var q = who.value ? 'booking_endpoint_option_id=' + who.value : 'appointment_type_id=' + TYPE;
    go.href = AVA + '?' + q + '&start_date=' + avaDate(start.value) + '&end_date=' + avaDate(end.value);
    say(anyOpen(start.value, end.value) ? '' : 'The clinic is closed on ' + (start.value === end.value ? 'that day' : 'those days') + '. We are open Monday to Friday.');
  }

  var d = new Date(); do { d.setDate(d.getDate() + 1); } while (!open(iso(d)));
  var first = iso(d);
  start.min = iso(new Date()); start.value = end.value = first;
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); update(); go.click(); });
  update();
})();
