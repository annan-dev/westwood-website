// Walk-in booking TEST page.
// Everything here runs in the browser: no request is made to the booking system,
// nothing typed into the form is sent or stored, and the final button is disabled.
// The times are a sample day's schedule, repeated for whichever weekday is chosen.
(function () {
  'use strict';
  var AVA = 'https://www.avaemr.ca/central_booking/booking_endpoints/0805201d-8955-4e9c-b789-022bdd81a73e';
  var TYPE = { id: 69058, group: 'Walk-In Appointment (In-Person)', name: 'Walk-In (In-person)',
    note: 'This is an added, walk-in appointment and does not guarantee a family physician.' };
  var PROVIDERS = [
    { id: 8225, name: 'Dr. Drkulec', mins: 10, times: '0930 0950 1000 1010 1020 1030 1050 1100 1110 1120 1130 1150 1210 1220 1330 1340 1350 1400 1420 1430 1440 1450 1500 1520 1530 1540' },
    { id: 8226, name: 'Dr. Bhatty', mins: 10, times: '1100 1120 1130 1140 1150 1200 1210 1220 1330 1340 1350 1400 1410 1500 1510 1520 1530 1540 1550' },
    { id: 8259, name: 'Dr. Pan', mins: 15, times: '0930 1000 1030 1330 1400 1430 1500 1530' },
    { id: 9909, name: 'Dr. Meng', mins: 15, times: '1000 1015 1030 1045 1115 1130 1145 1200 1345 1400 1415 1430 1500 1515 1530 1545' },
    { id: 9910, name: 'Dr. Teo-Fortin', mins: 15, times: '0915 0930 0945 1015 1030 1045 1100 1130 1145 1215 1330 1345 1400 1415 1445 1500 1515 1545' }
  ];
  var CLOSED = ['2026-12-24', '2026-12-25'];
  var HOLD_SECONDS = 600, MAX_DAYS = 7;
  var STEPS = ['Appointment Type', 'Providers', 'Select Appointment', 'Details', 'Confirm'];
  var PROV = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT', 'Non-CA'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var COUNTRIES = [["CAN","Canada"],["USA","United States of America (the)"],["AFG","Afghanistan"],["ALA","Åland Islands"],["ALB","Albania"],["DZA","Algeria"],["ASM","American Samoa"],["AND","Andorra"],["AGO","Angola"],["AIA","Anguilla"],["ATA","Antarctica"],["ATG","Antigua and Barbuda"],["ARG","Argentina"],["ARM","Armenia"],["ABW","Aruba"],["AUS","Australia"],["AUT","Austria"],["AZE","Azerbaijan"],["BHS","Bahamas (the)"],["BHR","Bahrain"],["BGD","Bangladesh"],["BRB","Barbados"],["BLR","Belarus"],["BEL","Belgium"],["BLZ","Belize"],["BEN","Benin"],["BMU","Bermuda"],["BTN","Bhutan"],["BOL","Bolivia (Plurinational State of)"],["BES","Bonaire, Sint Eustatius and Saba"],["BIH","Bosnia and Herzegovina"],["BWA","Botswana"],["BVT","Bouvet Island"],["BRA","Brazil"],["IOT","British Indian Ocean Territory (the)"],["BRN","Brunei Darussalam"],["BGR","Bulgaria"],["BFA","Burkina Faso"],["BDI","Burundi"],["CPV","Cabo Verde"],["KHM","Cambodia"],["CMR","Cameroon"],["CAN","Canada"],["CYM","Cayman Islands (the)"],["CAF","Central African Republic (the)"],["TCD","Chad"],["CHL","Chile"],["CHN","China"],["CXR","Christmas Island"],["CCK","Cocos (Keeling) Islands (the)"],["COL","Colombia"],["COM","Comoros (the)"],["COD","Congo (the Democratic Republic of the)"],["COG","Congo (the)"],["COK","Cook Islands (the)"],["CRI","Costa Rica"],["CIV","Côte d'Ivoire"],["HRV","Croatia"],["CUB","Cuba"],["CUW","Curaçao"],["CYP","Cyprus"],["CZE","Czechia"],["DNK","Denmark"],["DJI","Djibouti"],["DMA","Dominica"],["DOM","Dominican Republic (the)"],["ECU","Ecuador"],["EGY","Egypt"],["SLV","El Salvador"],["GNQ","Equatorial Guinea"],["ERI","Eritrea"],["EST","Estonia"],["SWZ","Eswatini"],["ETH","Ethiopia"],["FLK","Falkland Islands (the) [Malvinas]"],["FRO","Faroe Islands (the)"],["FJI","Fiji"],["FIN","Finland"],["FRA","France"],["GUF","French Guiana"],["PYF","French Polynesia"],["ATF","French Southern Territories (the)"],["GAB","Gabon"],["GMB","Gambia (the)"],["GEO","Georgia"],["DEU","Germany"],["GHA","Ghana"],["GIB","Gibraltar"],["GRC","Greece"],["GRL","Greenland"],["GRD","Grenada"],["GLP","Guadeloupe"],["GUM","Guam"],["GTM","Guatemala"],["GGY","Guernsey"],["GIN","Guinea"],["GNB","Guinea-Bissau"],["GUY","Guyana"],["HTI","Haiti"],["HMD","Heard Island and McDonald Islands"],["VAT","Holy See (the)"],["HND","Honduras"],["HKG","Hong Kong"],["HUN","Hungary"],["ISL","Iceland"],["IND","India"],["IDN","Indonesia"],["IRN","Iran (Islamic Republic of)"],["IRQ","Iraq"],["IRL","Ireland"],["IMN","Isle of Man"],["ISR","Israel"],["ITA","Italy"],["JAM","Jamaica"],["JPN","Japan"],["JEY","Jersey"],["JOR","Jordan"],["KAZ","Kazakhstan"],["KEN","Kenya"],["KIR","Kiribati"],["PRK","Korea (the Democratic People's Republic of)"],["KOR","Korea (the Republic of)"],["KWT","Kuwait"],["KGZ","Kyrgyzstan"],["LAO","Lao People's Democratic Republic (the)"],["LVA","Latvia"],["LBN","Lebanon"],["LSO","Lesotho"],["LBR","Liberia"],["LBY","Libya"],["LIE","Liechtenstein"],["LTU","Lithuania"],["LUX","Luxembourg"],["MAC","Macao"],["MDG","Madagascar"],["MWI","Malawi"],["MYS","Malaysia"],["MDV","Maldives"],["MLI","Mali"],["MLT","Malta"],["MHL","Marshall Islands (the)"],["MTQ","Martinique"],["MRT","Mauritania"],["MUS","Mauritius"],["MYT","Mayotte"],["MEX","Mexico"],["FSM","Micronesia (Federated States of)"],["MDA","Moldova (the Republic of)"],["MCO","Monaco"],["MNG","Mongolia"],["MNE","Montenegro"],["MSR","Montserrat"],["MAR","Morocco"],["MOZ","Mozambique"],["MMR","Myanmar"],["NAM","Namibia"],["NRU","Nauru"],["NPL","Nepal"],["NLD","Netherlands (the)"],["NCL","New Caledonia"],["NZL","New Zealand"],["NIC","Nicaragua"],["NER","Niger (the)"],["NGA","Nigeria"],["NIU","Niue"],["NFK","Norfolk Island"],["MKD","North Macedonia"],["MNP","Northern Mariana Islands (the)"],["NOR","Norway"],["OMN","Oman"],["PAK","Pakistan"],["PLW","Palau"],["PSE","Palestine, State of"],["PAN","Panama"],["PNG","Papua New Guinea"],["PRY","Paraguay"],["PER","Peru"],["PHL","Philippines (the)"],["PCN","Pitcairn"],["POL","Poland"],["PRT","Portugal"],["PRI","Puerto Rico"],["QAT","Qatar"],["REU","Réunion"],["ROU","Romania"],["RUS","Russian Federation (the)"],["RWA","Rwanda"],["BLM","Saint Barthélemy"],["SHN","Saint Helena, Ascension and Tristan da Cunha"],["KNA","Saint Kitts and Nevis"],["LCA","Saint Lucia"],["MAF","Saint Martin (French part)"],["SPM","Saint Pierre and Miquelon"],["VCT","Saint Vincent and the Grenadines"],["WSM","Samoa"],["SMR","San Marino"],["STP","Sao Tome and Principe"],["SAU","Saudi Arabia"],["SEN","Senegal"],["SRB","Serbia"],["SYC","Seychelles"],["SLE","Sierra Leone"],["SGP","Singapore"],["SXM","Sint Maarten (Dutch part)"],["SVK","Slovakia"],["SVN","Slovenia"],["SLB","Solomon Islands"],["SOM","Somalia"],["ZAF","South Africa"],["SGS","South Georgia and the South Sandwich Islands"],["SSD","South Sudan"],["ESP","Spain"],["LKA","Sri Lanka"],["SDN","Sudan (the)"],["SUR","Suriname"],["SJM","Svalbard and Jan Mayen"],["SWE","Sweden"],["CHE","Switzerland"],["SYR","Syrian Arab Republic"],["TWN","Taiwan (Province of China)"],["TJK","Tajikistan"],["TZA","Tanzania, United Republic of"],["THA","Thailand"],["TLS","Timor-Leste"],["TGO","Togo"],["TKL","Tokelau"],["TON","Tonga"],["TTO","Trinidad and Tobago"],["TUN","Tunisia"],["TUR","Türkiye"],["TKM","Turkmenistan"],["TCA","Turks and Caicos Islands (the)"],["TUV","Tuvalu"],["UGA","Uganda"],["UKR","Ukraine"],["ARE","United Arab Emirates (the)"],["GBR","United Kingdom of Great Britain and Northern Ireland (the)"],["UMI","United States Minor Outlying Islands (the)"],["USA","United States of America (the)"],["URY","Uruguay"],["UZB","Uzbekistan"],["VUT","Vanuatu"],["VEN","Venezuela (Bolivarian Republic of)"],["VNM","Viet Nam"],["VGB","Virgin Islands (British)"],["VIR","Virgin Islands (U.S.)"],["WLF","Wallis and Futuna"],["ESH","Western Sahara"],["YEM","Yemen"],["ZMB","Zambia"],["ZWE","Zimbabwe"]];

  var stepsEl = document.getElementById('bk-steps'), panel = document.getElementById('bk-panel');
  if (!stepsEl || !panel) return;
  var state = { step: 1, reached: 1, provider: null, start: '', end: '', slot: null, notes: '', form: {} };
  var timer = null, holdEnds = 0;

  // ---- helpers ----
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function avaDate(s) { var p = s.split('-'); return p[0] + '-' + MON[+p[1] - 1] + '-' + p[2]; }   // 2026-Dec-09, as the booking system writes it
  function longDate(s) { return parse(s).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  function clock(t) { var h = +t.slice(0, 2), m = t.slice(2); return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); }
  function open(d) { var w = parse(d).getDay(); return w > 0 && w < 6 && CLOSED.indexOf(d) < 0; }
  function provider(id) { for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i].id === id) return PROVIDERS[i]; }
  function nextOpen() { var d = new Date(); do { d.setDate(d.getDate() + 1); } while (!open(iso(d))); return iso(d); }
  function days() {
    var out = [], d = parse(state.start), e = parse(state.end);
    for (var i = 0; d <= e && i < MAX_DAYS; i++, d.setDate(d.getDate() + 1)) out.push(iso(d));
    return out;
  }
  function slotsFor(day) {
    if (!open(day)) return [];
    var out = [];
    PROVIDERS.forEach(function (p) {
      if (state.provider && state.provider !== p.id) return;
      p.times.split(' ').forEach(function (t) { out.push({ date: day, time: t, pid: p.id }); });
    });
    return out.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : a.pid - b.pid; });
  }
  function liveUrl() {
    var q = state.provider ? 'booking_endpoint_option_id=' + state.provider : 'appointment_type_id=' + TYPE.id;
    return AVA + '/available_appointments?' + q + '&start_date=' + avaDate(state.start) + '&end_date=' + avaDate(state.end);
  }
  function summary(label) {
    var s = state.slot, p = provider(s.pid);
    return '<div class="bk-sum"><span class="ww-label">' + label + '</span><strong>' + esc(longDate(s.date)) + ' at ' + clock(s.time) +
      '</strong><span>' + TYPE.name + ' · ' + esc(p.name) + ' (Physician) · ' + p.mins + ' minutes</span></div>';
  }
  function stopHold() { if (timer) { clearInterval(timer); timer = null; } }

  // ---- navigation ----
  function go(n, msg) {
    if (n !== 4) stopHold();
    state.step = n; state.reached = Math.max(state.reached, n);
    if (n < 4) state.reached = n;            // going back clears the later steps, as the real flow does
    render(msg);
    var h = panel.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    var top = document.getElementById('booking').getBoundingClientRect().top;
    if (top < 0) window.scrollBy({ top: top - 100, behavior: 'smooth' });
  }
  function renderSteps() {
    stepsEl.innerHTML = STEPS.map(function (name, i) {
      var n = i + 1, cur = n === state.step, done = n < state.step && state.step < 5;
      return '<li class="' + (done ? 'done' : '') + '"><button type="button" data-step="' + n + '"' + (cur ? ' aria-current="step"' : '') + (done ? '' : ' disabled') +
        '><span class="num">' + n + '</span><span class="lbl">' + name + '</span></button></li>';
    }).join('');
  }
  var views = {};
  function render(msg) {
    renderSteps();
    panel.innerHTML = (msg ? '<p class="bk-msg" role="status">' + esc(msg) + '</p>' : '') + views[state.step]();
    if (state.step === 4) startHold();
  }

  // ---- step 1: appointment type ----
  views[1] = function () {
    return '<h2>Select appointment type</h2><p class="bk-sub">' + TYPE.group + '</p>' +
      '<div class="bk-opts"><button type="button" class="bk-opt" data-act="type"><strong>' + TYPE.name + '</strong><small>' + TYPE.note +
      '</small><span class="go">Choose →</span></button></div>';
  };

  // ---- step 2: providers ----
  function filter() {
    return '<form class="bk-filter" data-act="filter"><label>Start date<input type="date" name="start" required value="' + state.start + '" min="' + iso(new Date()) + '"></label>' +
      '<label>End date<input type="date" name="end" required value="' + state.end + '" min="' + iso(new Date()) + '"></label>' +
      '<button class="ww-btn sm" type="submit">Filter</button></form>';
  }
  views[2] = function () {
    return '<button type="button" class="bk-back" data-step="1">← Appointment type</button>' +
      '<h2>Select a provider</h2><p class="bk-sub">' + TYPE.group + '. Choose the dates you can come in, then a physician.</p>' + filter() +
      '<div class="bk-opts"><button type="button" class="bk-opt any" data-act="provider" data-id=""><strong>Next available appointment with any provider</strong>' +
      '<small>See every open time in your dates.</small><span class="go">See times →</span></button>' +
      PROVIDERS.map(function (p) {
        return '<button type="button" class="bk-opt" data-act="provider" data-id="' + p.id + '"><strong>' + esc(p.name) + '</strong><small>Physician · ' + TYPE.name +
          ' · ' + p.mins + ' minutes</small><span class="go">See times →</span></button>';
      }).join('') + '</div><p class="bk-sub" style="margin-top:18px">' + TYPE.note + '</p>';
  };

  // ---- step 3: times ----
  views[3] = function () {
    var p = state.provider && provider(state.provider), total = 0;
    var body = days().map(function (day) {
      var s = slotsFor(day); total += s.length;
      return '<h3>' + esc(longDate(day)) + '</h3>' + (s.length ? '<div class="bk-slots">' + s.map(function (x) {
        var pr = provider(x.pid);
        return '<button type="button" class="bk-slot" data-act="slot" data-date="' + x.date + '" data-time="' + x.time + '" data-id="' + x.pid + '"><b>' + clock(x.time) +
          '</b><span>' + esc(pr.name) + '<br>' + pr.mins + ' minutes</span></button>';
      }).join('') + '</div>' : '<p class="bk-sub">The clinic is closed this day.</p>');
    }).join('');
    return '<button type="button" class="bk-back" data-step="2">← Providers</button>' +
      '<h2>Available appointments</h2><p class="bk-sub">' + (p ? esc(p.name) + ' (Physician)' : 'Any provider') + ' · ' + TYPE.name + '</p>' + filter() +
      '<p class="bk-msg info">These are sample times for testing. <a href="' + esc(liveUrl()) + '" target="_blank" rel="noopener">See live times for these dates</a>.</p>' +
      body + (total ? '' : '<p class="bk-msg">No times in these dates. Try another date.</p>');
  };

  // ---- step 4: details ----
  function field(cls, label, name, attrs) {
    return '<div class="bk-f ' + cls + '"><label>' + '<span>' + label + ' <i aria-hidden="true">*</i></span><input name="' + name + '" required value="' + esc(state.form[name] || '') + '" ' + attrs + '></label></div>';
  }
  function select(cls, label, name, opts, def) {
    var v = state.form[name] || def;
    return '<div class="bk-f ' + cls + '"><label><span>' + label + ' <i aria-hidden="true">*</i></span><select name="' + name + '" required>' + opts.map(function (o) {
      var val = o.pop ? o[0] : o, txt = o.pop ? o[1] : o;
      return '<option value="' + esc(val) + '"' + (val === v ? ' selected' : '') + '>' + esc(txt) + '</option>';
    }).join('') + '</select></label></div>';
  }
  views[4] = function () {
    return '<button type="button" class="bk-back" data-step="3">← Choose another time</button>' +
      '<h2>Your details</h2><p class="bk-sub">Your appointment is not yet booked. Enter your details to complete the booking.</p>' + summary('Holding this time') +
      '<p class="bk-hold">Time remaining to complete your booking: <b id="bk-clock">10:00</b>. Your appointment is not booked until you submit.</p>' +
      '<form class="bk-form" data-act="details" autocomplete="on">' +
      field('', 'First name', 'first_name', 'autocomplete="given-name" placeholder="Jane"') +
      field('', 'Last name', 'last_name', 'autocomplete="family-name" placeholder="Smith"') +
      field('w2', 'Date of birth', 'date_of_birth', 'type="date" autocomplete="bday" max="' + iso(new Date()) + '"') +
      field('w2', 'Healthcare number', 'identifier', 'inputmode="numeric" autocomplete="off" placeholder="123412345"') +
      select('w2', 'Healthcare province', 'identifier_category', PROV, 'BC') +
      field('', 'Phone', 'phone', 'type="tel" autocomplete="tel" placeholder="###-###-####"') +
      field('', 'E-mail', 'email', 'type="email" autocomplete="email" placeholder="jane.smith@email.com"') +
      field('w4', 'Address', 'address_1', 'autocomplete="address-line1" placeholder="221B Baker Street"') +
      field('w2', 'City', 'city', 'autocomplete="address-level2" placeholder="Richmond"') +
      select('w2', 'Province', 'province', PROV, 'BC') +
      field('w2', 'Postal code', 'postal_code', 'autocomplete="postal-code" placeholder="A1A 1A1"') +
      select('w2', 'Country', 'country', COUNTRIES, 'CAN') +
      field('', 'Gender', 'gender', 'autocomplete="sex"') +
      field('', 'Spoken languages', 'languages', 'autocomplete="off"') +
      '<div class="bk-f w6"><label><span>Appointment reason / notes <i aria-hidden="true">*</i></span><textarea name="notes" required placeholder="Medication refill...">' + esc(state.form.notes || '') + '</textarea></label></div>' +
      '<div class="bk-actions"><button class="ww-btn" type="submit" disabled aria-describedby="bk-off">Book appointment</button>' +
      '<button class="ww-btn alt" type="button" data-act="preview">Preview the confirmation step</button>' +
      '<p class="bk-off" id="bk-off">Booking is switched off on this test page. The preview checks the form and shows the last step without sending anything.</p></div></form>';
  };
  function startHold() {
    stopHold();
    if (!holdEnds) holdEnds = Date.now() + HOLD_SECONDS * 1000;
    function tick() {
      var left = Math.max(0, Math.round((holdEnds - Date.now()) / 1000)), el = document.getElementById('bk-clock');
      if (el) el.textContent = Math.floor(left / 60) + ':' + pad(left % 60);
      if (!left) { holdEnds = 0; state.slot = null; go(3, 'The hold on that time ran out. Please choose a time again.'); }
    }
    tick(); timer = setInterval(tick, 1000);
  }
  function keep(form) { Array.prototype.forEach.call(form.elements, function (el) { if (el.name) state.form[el.name] = el.value; }); }

  // ---- step 5: confirmation ----
  function stamp(s, addMins) {
    var d = parse(s.date); d.setHours(+s.time.slice(0, 2), +s.time.slice(2) + (addMins || 0));
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }
  var WHERE = 'Westwood Medical Clinic, Unit 135 - 8120 Cook Road, Richmond, BC V6Y 1T9';
  function gcal() {
    var s = state.slot, p = provider(s.pid);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(TYPE.name + ' with ' + p.name) +
      '&dates=' + stamp(s) + '/' + stamp(s, p.mins) + '&ctz=America/Vancouver&location=' + encodeURIComponent(WHERE) +
      '&details=' + encodeURIComponent('Please arrive and check in 10 minutes before your appointment.');
  }
  function ics() {
    var s = state.slot, p = provider(s.pid);
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Westwood Medical Clinic//Booking test//EN', 'BEGIN:VEVENT',
      'UID:test-' + stamp(s) + '-' + s.pid + '@westwoodmedicalgroup.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      'DTSTART;TZID=America/Vancouver:' + stamp(s), 'DTEND;TZID=America/Vancouver:' + stamp(s, p.mins),
      'SUMMARY:' + TYPE.name + ' with ' + p.name, 'LOCATION:' + WHERE.replace(/,/g, '\\,'),
      'DESCRIPTION:Please arrive and check in 10 minutes before your appointment.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'westwood-appointment.ics';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  views[5] = function () {
    return '<h2>Your appointment is pending</h2><p class="bk-msg">Test preview only: no appointment was requested and nothing was sent to the clinic.</p>' +
      summary('Pending') +
      '<p style="margin-top:14px"><strong>Reason for appointment / notes:</strong> ' + esc(state.form.notes || '') + '</p>' +
      '<div class="bk-warn"><p>You will be notified once your appointment is confirmed by the clinic.</p>' +
      '<p>Please arrive and check in 10 minutes prior to your scheduled appointment. Non-MSP patients are subject to a $200 non-refundable private consultation fee.</p></div>' +
      '<div class="bk-links"><button type="button" class="ww-btn sm" data-act="ics">Add to iCal</button>' +
      '<a class="ww-btn sm alt" href="' + esc(gcal()) + '" target="_blank" rel="noopener">Add to Google Calendar</a>' +
      '<button type="button" class="ww-btn sm alt" data-act="restart">Start again</button></div>' +
      '<details><summary>Cancel appointment</summary><p><button type="button" class="ww-btn sm" disabled>Click to cancel appointment</button></p>' +
      '<p class="bk-off">Cancelling is switched off on this test page: there is no appointment to cancel.</p></details>';
  };

  // ---- events ----
  document.getElementById('booking').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.step) return go(+b.dataset.step);
    switch (b.dataset.act) {
      case 'type': return go(2);
      case 'provider': state.provider = +b.dataset.id || null; return go(3);
      case 'slot': state.slot = { date: b.dataset.date, time: b.dataset.time, pid: +b.dataset.id }; holdEnds = 0; return go(4);
      case 'preview':
        if (!b.form.reportValidity()) return;
        keep(b.form); holdEnds = 0; return go(5);
      case 'ics': return ics();
      case 'restart': state.slot = null; state.form = {}; state.provider = null; return go(1);
    }
  });
  document.getElementById('booking').addEventListener('submit', function (e) {
    e.preventDefault();                                   // nothing on this page is ever submitted
    var f = e.target;
    if (f.dataset.act !== 'filter') return;
    var s = f.elements.start.value, en = f.elements.end.value;
    if (!s || !en) return;
    if (en < s) en = s;
    state.start = s; state.end = en;
    var long = (parse(en) - parse(s)) / 864e5 >= MAX_DAYS;
    render(long ? 'Showing the first ' + MAX_DAYS + ' days of that range.' : '');
  });
  document.getElementById('booking').addEventListener('input', function (e) {
    var f = e.target.form; if (f && f.dataset.act === 'details') keep(f);
  });

  state.start = state.end = nextOpen();
  render();
})();
