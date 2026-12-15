/* Inquiry assistant: a short, industry-specific questionnaire in a chat window.
   No server: the finished requirement is sent to the Plasto-Fab team on WhatsApp
   (or by email), and "Call our team" dials the office number. */
(function () {
  'use strict';
  if (window.__pfChat) return;
  window.__pfChat = true;

  var PHONE = '+919824110409';          // official number, as on every page
  var PHONE_LABEL = '+91 98241 10409';
  var WA = '919824110409';
  var MAIL = 'info@plasto-fab.com';

  // ── the questionnaire ────────────────────────────────────────────────
  var STEPS = [
    { key: 'industry', q: 'Which industry is this for?', type: 'one',
      opts: ['Chemicals & agrochemicals', 'Pharma & API', 'Dyes & pigments', 'Steel, pickling & galvanising', 'Electroplating & metal finishing', 'Fertilisers', 'Textiles', 'Water, sewage & effluent (STP / ETP)', 'Food & beverage', 'Paper & pulp', 'Electronics & semiconductors', 'Other'] },
    { key: 'product', q: 'What would you like us to build?', type: 'one',
      opts: ['Storage tank', 'Pickling / process tank', 'Scrubber / fume extraction system', 'Reaction vessel', 'Vacuum receiver', 'Centrifugal blower', 'Ducting & piping', 'FRP lining / repair', 'Sewage treatment plant', 'Enclosure, glove box or PP furniture', 'Complete turnkey system', 'Not sure yet'] },
    { key: 'media', q: 'What will it handle? Pick all that apply.', type: 'many',
      opts: ['Acids (HCl, H₂SO₄, HNO₃…)', 'Alkalis / caustic', 'Chlorine, bleach or oxidisers', 'Hydrofluoric acid / fluorides', 'Solvents', 'Acid fumes / gases', 'Wastewater / effluent', 'Water / DM water', 'Other / mixed'],
      note: 'Add the concentration and temperature if you know them (e.g. 32% HCl at 50 °C).', notePh: 'Concentration, temperature, pressure… (optional)' },
    { key: 'material', q: 'Do you have a preferred material?', type: 'one', suggest: true,
      opts: ['PP', 'HDPE', 'PVC', 'PVDF', 'FRP / GRP', 'Dual laminate (PP or PVDF + FRP)', 'Please suggest for me'] },
    { key: 'size', q: 'Roughly what size or capacity?', type: 'one',
      opts: ['Up to 5 KL', '5–20 KL', '20–50 KL', 'Above 50 KL', 'Airflow-based (scrubber / blower)', 'Not sure / not applicable'],
      note: 'Dimensions, airflow (CMH) or quantity, if known.', notePh: 'e.g. 2 tanks, Ø2.5 m × 4 m  (optional)' },
    { key: 'standards', q: 'Do you need to follow any particular standards?', type: 'many',
      opts: ['DVS 2207 / 2208 (welding)', 'BS EN 13121 (GRP tanks)', 'ASME RTP-1', 'ASTM / ISO', 'IS (BIS) standards', 'Client or consultant specification', 'Third-party inspection needed', 'No particular standard', 'Not sure'],
      note: 'Spec numbers or the inspection agency, if any.', notePh: 'e.g. TPI by consultant, spec no.  (optional)' },
    { key: 'timeline', q: 'When do you need it?', type: 'one',
      opts: ['Urgent: within a month', '1–3 months', '3–6 months', 'Just budgeting for now'] },
    { key: 'contact', q: 'Last step: where should our team reach you?', type: 'form' }
  ];

  // what we would suggest, from what it will handle
  function suggestion(media) {
    var m = (media || []).join(' ');
    if (/Hydrofluoric|Chlorine/.test(m)) return 'For chlorine, oxidisers or HF we usually suggest <b>PVDF</b>, or PVDF + FRP dual laminate for larger vessels.';
    if (/Solvents/.test(m)) return 'Solvents need a careful check: our engineers will confirm the right material against your exact chemical and temperature.';
    if (/fumes/.test(m)) return 'For fume scrubbing, <b>PP</b> or <b>FRP</b> are the usual choice; PVDF where fumes are hot or strongly oxidising.';
    if (/Acids|Alkalis/.test(m)) return 'For most acids and alkalis, <b>PP</b> or <b>HDPE</b> works well; above ~20 KL or at higher temperature, <b>PP + FRP</b> dual laminate adds strength.';
    if (/Wastewater|Water/.test(m)) return 'For water and effluent, <b>HDPE</b>, <b>PP</b> or <b>FRP</b> are all good, depending on size.';
    return 'Not sure? Pick “Please suggest for me” and our engineers will recommend the material.';
  }

  // ── markup ───────────────────────────────────────────────────────────
  var root = document.createElement('div');
  root.className = 'pfc';
  root.innerHTML =
    '<button type="button" class="pfc__fab" aria-expanded="false" aria-controls="pfc-panel">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      '<span class="pfc__l">Send an inquiry</span><span class="pfc__s">Inquiry</span></button>' +
    '<section class="pfc__panel" id="pfc-panel" role="dialog" aria-modal="false" aria-labelledby="pfc-title" hidden>' +
      '<header class="pfc__head"><img src="assets/brand/mark-256.webp" alt="" width="34" height="34"><div><b id="pfc-title">Plasto-Fab inquiry</b><small>Answer a few quick questions. Our team will reach out.</small></div>' +
      '<button type="button" class="pfc__x" aria-label="Close">×</button></header>' +
      '<div class="pfc__prog" aria-hidden="true"><i></i></div>' +
      '<div class="pfc__log" aria-live="polite"></div>' +
      '<div class="pfc__act"></div>' +
      '<footer class="pfc__foot"><span>Have a doubt? Reach our team.</span><a class="pfc__call" href="tel:' + PHONE + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4-2 1.4a11 11 0 0 0 7 7l1.4-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A16 16 0 0 1 5 5.5a2 2 0 0 1 1.6-2z" fill="currentColor"/></svg>Call our team</a></footer>' +
    '</section>';
  document.body.appendChild(root);

  var fab = root.querySelector('.pfc__fab'), panel = root.querySelector('.pfc__panel');
  var log = root.querySelector('.pfc__log'), act = root.querySelector('.pfc__act');
  var prog = root.querySelector('.pfc__prog i');
  var ans = {}, notes = {}, marks = [], step = -1, started = false;

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bubble(html, who) {
    var d = document.createElement('div');
    d.className = 'pfc__msg pfc__msg--' + (who || 'bot');
    d.innerHTML = html;
    log.appendChild(d);
    toEnd();
    return d;
  }
  function toEnd() { requestAnimationFrame(function () { log.scrollTop = log.scrollHeight; setTimeout(function () { log.scrollTop = log.scrollHeight; }, 320); }); }
  function setProg() { prog.style.width = Math.max(4, Math.round((Math.max(step, 0) / STEPS.length) * 100)) + '%'; }

  function open() {
    panel.hidden = false;
    root.classList.add('is-open');
    fab.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; start(); }
    setTimeout(function () { var f = act.querySelector('button, input'); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    root.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.pfc__x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  // other buttons on the site can open it: <a data-open-chat>
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-chat]');
    if (t) { e.preventDefault(); open(); }
  });

  function start() {
    log.innerHTML = '';
    ans = {}; notes = {}; marks = []; thanked = false;
    bubble('Hi! 👋 I’m the Plasto-Fab assistant. Tell us what you need in a few clicks, and our engineers will get back to you with a solution and quote.');
    go(0);
  }

  function go(i) {
    step = i; setProg();
    var s = STEPS[i];
    marks[i] = log.children.length;
    act.innerHTML = '';
    if (s.suggest) bubble('<span class="pfc__tip">Plasto-Fab suggests</span>' + suggestion(ans.media));
    bubble(esc(s.q));
    if (s.type === 'form') return contactForm();

    var wrap = document.createElement('div');
    wrap.className = 'pfc__chips';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', s.q);
    var picked = [];
    s.opts.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pfc__chip'; b.textContent = o;
      if (s.type === 'many') b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (s.type === 'one') return answer(s, [o]);
        var k = picked.indexOf(o);
        if (k < 0) picked.push(o); else picked.splice(k, 1);
        b.setAttribute('aria-pressed', String(k < 0));
        next.disabled = !picked.length;
      });
      wrap.appendChild(b);
    });
    act.appendChild(wrap);

    var note;
    if (s.note) {
      note = document.createElement('input');
      note.type = 'text'; note.className = 'pfc__note'; note.placeholder = s.notePh; note.setAttribute('aria-label', s.note);
      act.appendChild(note);
    }
    var row = document.createElement('div');
    row.className = 'pfc__row';
    if (i > 0) {
      var back = document.createElement('button');
      back.type = 'button'; back.className = 'pfc__ghost'; back.textContent = '← Back';
      back.addEventListener('click', function () { undo(i - 1); });
      row.appendChild(back);
    }
    var next = document.createElement('button');
    next.type = 'button'; next.className = 'pfc__go';
    if (s.type === 'many') {
      next.textContent = 'Continue'; next.disabled = true;
      next.addEventListener('click', function () { answer(s, picked.slice(), note && note.value.trim()); });
      row.appendChild(next);
    }
    act.appendChild(row);
    if (note && s.type === 'one') {
      // remember the note when a chip is chosen
      wrap.addEventListener('click', function () { notes[s.key] = note.value.trim(); }, true);
    }
  }

  // step back: drop the previous answer bubble and question, ask it again
  function undo(i) {
    var s = STEPS[i];
    delete ans[s.key]; delete notes[s.key];
    while (log.children.length > marks[i]) log.removeChild(log.lastChild);
    go(i);
  }

  function answer(s, vals, note) {
    ans[s.key] = vals;
    if (note) notes[s.key] = note;
    var shown = vals.join(', ') + (notes[s.key] ? ' · ' + notes[s.key] : '');
    bubble(esc(shown), 'me');
    go(STEPS.indexOf(s) + 1);
  }

  function contactForm() {
    var f = document.createElement('form');
    f.className = 'pfc__form'; f.noValidate = true;
    f.innerHTML =
      '<label><span>Name *</span><input name="name" autocomplete="name" required></label>' +
      '<label><span>Phone / WhatsApp *</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>' +
      '<label><span>Company</span><input name="company" autocomplete="organization"></label>' +
      '<label><span>City / site location</span><input name="city" autocomplete="address-level2"></label>' +
      '<label class="pfc__wide"><span>Email</span><input name="email" type="email" autocomplete="email"></label>' +
      '<p class="pfc__err" role="alert"></p>' +
      '<div class="pfc__row"><button type="button" class="pfc__ghost" data-back>← Back</button><button type="submit" class="pfc__go">Review &amp; send</button></div>';
    act.appendChild(f);
    f.querySelector('[data-back]').addEventListener('click', function () { undo(STEPS.length - 2); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.name.value.trim(), phone = f.phone.value.trim();
      if (!name || phone.replace(/\D/g, '').length < 8) {
        f.querySelector('.pfc__err').textContent = 'Please add your name and a phone number so our team can reach you.';
        (name ? f.phone : f.name).focus();
        return;
      }
      ans.contact = { name: name, phone: phone, company: f.company.value.trim(), city: f.city.value.trim(), email: f.email.value.trim() };
      bubble(esc(name + (ans.contact.company ? ', ' + ans.contact.company : '') + ' · ' + phone), 'me');
      review();
    });
  }

  function summary() {
    var c = ans.contact || {};
    var L = function (label, k) { return label + ': ' + ((ans[k] || ['-']).join(', ')) + (notes[k] ? ' (' + notes[k] + ')' : ''); };
    return [
      'New inquiry from the Plasto-Fab website',
      '',
      L('Industry', 'industry'),
      L('Requirement', 'product'),
      L('Handles', 'media'),
      L('Material preference', 'material'),
      L('Size / capacity', 'size'),
      L('Standards', 'standards'),
      L('Timeline', 'timeline'),
      '',
      'Name: ' + c.name,
      'Company: ' + (c.company || '-'),
      'Phone: ' + c.phone,
      'Email: ' + (c.email || '-'),
      'Location: ' + (c.city || '-'),
      '',
      'Page: ' + location.href.split('#')[0]
    ].join('\n');
  }

  function review() {
    step = STEPS.length; setProg();
    act.innerHTML = '';
    var text = summary();
    bubble('Here’s your requirement:<pre class="pfc__sum">' + esc(text.split('\n').slice(2, 10).join('\n')) + '</pre>Send it to our team with one tap:');
    var row = document.createElement('div');
    row.className = 'pfc__send';
    var wa = document.createElement('a');
    wa.className = 'pfc__go pfc__wa'; wa.target = '_blank'; wa.rel = 'noopener';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.8 8.3c.3-.6.6-.6 1-.6l.6 1.5-.6.8c.6 1.2 1.6 2.2 2.8 2.8l.8-.6 1.5.6c0 .4 0 .7-.6 1-1.9.9-6.5-3.6-5.5-5.5z" fill="currentColor"/></svg>Send on WhatsApp';
    var em = document.createElement('a');
    em.className = 'pfc__ghost pfc__mail';
    em.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Website inquiry' + (ans.contact.company ? ' – ' + ans.contact.company : '')) + '&body=' + encodeURIComponent(text);
    em.textContent = 'Send by email';
    [wa, em].forEach(function (a) { a.addEventListener('click', done); });
    row.appendChild(wa); row.appendChild(em);
    act.appendChild(row);
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'pfc__link'; again.textContent = 'Start over';
    again.addEventListener('click', start);
    act.appendChild(again);
  }

  var thanked = false;
  function done() {
    if (thanked) return; thanked = true;
    setTimeout(function () {
      bubble('Thank you! Our team will reach out to you shortly. For anything urgent, call us on <a href="tel:' + PHONE + '">' + PHONE_LABEL + '</a>.');
    }, 400);
  }
})();
