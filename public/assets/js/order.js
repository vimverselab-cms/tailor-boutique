/* ============================================================
   SUI & SUTO ATELIER — order form (/order?style=…)
   Piece chooser, 4 steps (measurements, delivery, payment &
   notes, review), one error box with inline errors, summary
   rail with rush toggle, reference ID, WhatsApp message (blank
   lines skipped, kept under ~1,800 characters), success screen
   and the last 20 orders saved on this device.
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  var M = window.Measure;
  if (!S || !M) return;
  var D = S.data;
  var C = S.cfg;
  var esc = S.esc;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var form = $('[data-order-form]');
  if (!form) return;

  var STEPS = [
    { id: 'measurements', label: 'Measurements' },
    { id: 'delivery', label: 'Delivery' },
    { id: 'payment', label: 'Payment & notes' },
    { id: 'review', label: 'Review' }
  ];
  var MAX_LEN = 1800;

  /* ---------- initial draft (accepts ?style=) ---------- */
  var urlStyle = S.style(S.param('style'));
  var d = S.draft();
  if (urlStyle && d.styleId !== urlStyle.id) {
    d = S.saveDraft({ styleId: urlStyle.id, options: S.defaultOptions(urlStyle), rush: false, fabricId: S.ownOnly(urlStyle) ? 'own' : (d.fabricId && !d.styleId ? d.fabricId : null) });
  }
  if (!d.meas.profileId && d.meas.source === 'profile') {
    var active = S.profile();
    if (active) d = S.saveDraft({ meas: { source: 'profile', profileId: active.id } });
    else d = S.saveDraft({ meas: { source: 'inline' } });
  }
  if (d.meas.source === 'profile' && d.meas.profileId && !S.profile(d.meas.profileId)) {
    d = S.saveDraft({ meas: { source: S.profiles().length ? 'profile' : 'inline', profileId: S.profiles().length ? S.profiles()[0].id : null } });
  }

  var stepIndex = 0;
  var editor = null;
  var lastSent = null;

  function style() { return S.style(S.draft().styleId); }
  function required() { var s = style(); return s ? M.required(s.category) : []; }
  function currentProfile() {
    var dr = S.draft();
    if (dr.meas.source === 'inline') return dr.meas.inline || M.normalise({ label: 'This order' });
    return S.profile(dr.meas.profileId) || null;
  }

  /* ---------- piece chooser ---------- */
  function renderPiece() {
    var host = $('[data-piece-panel]');
    var dr = S.draft();
    var s = style();
    var cats = D.categories || [];
    var styleOpts = cats.map(function (c) {
      var list = S.styles().filter(function (x) { return x.category === c.id; });
      return '<optgroup label="' + esc(c.label) + '">' + list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (s && s.id === x.id ? ' selected' : '') + '>' + esc(x.name + ' · ' + x.code + ' · from ' + S.money(x.stitchingFrom)) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    var fabOpts = '';
    if (s && !S.ownOnly(s)) {
      var rec = S.fabrics().filter(function (f) { return (s.recommendedFabrics || []).indexOf(f.type) >= 0; });
      var other = S.fabrics().filter(function (f) { return rec.indexOf(f) < 0; });
      var o = function (f) { return '<option value="' + esc(f.id) + '"' + (dr.fabricId === f.id ? ' selected' : '') + '>' + esc(f.name + ' · ' + f.color + ' · ' + S.money(f.pricePerMetre) + '/m') + '</option>'; };
      fabOpts = '<option value=""' + (!dr.fabricId ? ' selected' : '') + '>Choose a fabric…</option><option value="own"' + (dr.fabricId === 'own' ? ' selected' : '') + '>Bring my own fabric (৳0)</option>' +
        '<optgroup label="Recommended">' + rec.map(o).join('') + '</optgroup>' + (other.length ? '<optgroup label="Other fabrics">' + other.map(o).join('') + '</optgroup>' : '');
    }
    host.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-3"><p class="eyebrow eyebrow-plain">Your piece</p>' + (s ? '<a class="link-stitch !min-h-[36px] text-sm" href="/style?id=' + encodeURIComponent(s.id) + '#options">Change options on the style page<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' : '') + '</div>' +
      '<div class="form-grid mt-4">' +
        '<div class="field"><label class="field-label" for="o-style">Style</label><select id="o-style" class="input" data-piece="style" aria-describedby="e-style"><option value=""' + (s ? '' : ' selected') + '>Choose a style…</option>' + styleOpts + '</select><p class="field-error" id="e-style" data-e="style" hidden></p></div>' +
        (s ? (S.ownOnly(s) ? '<div class="field"><span class="field-label">Fabric</span><p class="note-box m-0"><i data-lucide="package-open" class="h-4 w-4" aria-hidden="true"></i><span>Your own saree — bring or courier it to the studio.</span></p></div>' :
          '<div class="field"><label class="field-label" for="o-fabric">Fabric · ' + esc(S.metresFor(s)) + ' m needed</label><select id="o-fabric" class="input" data-piece="fabric" aria-describedby="e-fabric">' + fabOpts + '</select><p class="field-error" id="e-fabric" data-e="fabric" hidden></p></div>') : '') +
      '</div>' +
      (!s ? '<p class="text-sm text-muted mt-3">Not sure yet? <a class="text-link" href="/styles">Browse the style book</a> and come back with “Continue to measurements”.</p>' : '') +
      (dr.fabricId === 'own' && s && !S.ownOnly(s) ? '<p class="note-box mt-4"><i data-lucide="info" class="h-4 w-4" aria-hidden="true"></i><span>Bring at least ' + esc(S.metresFor(s)) + ' m of 44" fabric. We check it when it arrives.</span></p>' : '');
    S.icons();
  }

  /* ---------- step 1: measurements ---------- */
  function renderSource() {
    var host = $('[data-meas-source]');
    var dr = S.draft();
    var list = S.profiles();
    var s = style();
    if (s && !required().length) {
      host.innerHTML = '<p class="note-box m-0 col-span-full"><i data-lucide="check" class="h-5 w-5" aria-hidden="true"></i><span>No body measurements are needed for ' + esc(s.name) + '. Add notes about the saree in step 3 if helpful.</span></p>';
      $('[data-order-editor]').innerHTML = '';
      editor = null;
      $('[data-order-diagram-wrap]').hidden = true;
      S.icons();
      return;
    }
    $('[data-order-diagram-wrap]').hidden = false;
    host.innerHTML = list.map(function (p) {
      var on = dr.meas.source === 'profile' && dr.meas.profileId === p.id;
      return '<label class="choice"><input type="radio" name="msrc" value="' + esc(p.id) + '"' + (on ? ' checked' : '') + ' data-msrc><span><b>' + esc(p.label) + '</b><small>Saved profile · ' + Object.keys(p.values).length + ' measurements' + (p.updatedAt ? ' · ' + esc(S.formatDate(new Date(p.updatedAt))) : '') + '</small></span></label>';
    }).join('') +
      '<label class="choice"><input type="radio" name="msrc" value="inline"' + (dr.meas.source === 'inline' ? ' checked' : '') + ' data-msrc><span><b>' + (list.length ? 'Enter new measurements' : 'Enter my measurements') + '</b><small>For this order' + (list.length ? '' : ' · you can save them as a profile') + '</small></span></label>';
    mountEditor();
  }
  function mountEditor() {
    var host = $('[data-order-editor]');
    var dr = S.draft();
    var p = currentProfile();
    if (!p) { p = M.normalise({ label: 'This order' }); }
    var diagram = $('[data-order-diagram]');
    if (diagram && !diagram.firstChild) diagram.innerHTML = M.diagram({ title: 'Measurement points' });
    editor = M.mountEditor(host, {
      profile: p,
      required: required(),
      only: required(),
      idPrefix: 'om',
      diagram: [diagram],
      onChange: function (np) {
        var cur = S.draft();
        if (cur.meas.source === 'inline') S.saveDraft({ meas: { source: 'inline', inline: np } });
        else if (cur.meas.profileId) { np.id = cur.meas.profileId; np.label = (S.profile(cur.meas.profileId) || {}).label || np.label; S.saveProfile(np, true); }
        renderRail();
      }
    });
    var extra = '';
    if (dr.meas.source === 'inline') extra = '<div class="actions-row mt-2"><button type="button" class="btn btn-ghost btn-sm" data-save-inline><i data-lucide="save" class="h-4 w-4" aria-hidden="true"></i>Save as a profile on this device</button></div>';
    else extra = '<p class="field-help mt-2">Changes are saved to “' + esc((S.profile(dr.meas.profileId) || {}).label || '') + '” on this device as you type.</p>';
    host.insertAdjacentHTML('beforeend', extra);
    S.icons();
  }
  function validateMeasurements() {
    var s = style();
    var errors = [];
    if (!s) return errors;
    if (!required().length) return errors;
    if (!editor) return [{ id: 'om-chest', msg: 'Add your measurements.' }];
    var res = editor.validate();
    Object.keys(res.errors).forEach(function (id) { errors.push({ id: 'om-' + id, msg: res.errors[id] }); });
    return errors;
  }

  /* ---------- step 2: delivery ---------- */
  function fillSelects() {
    var dist = $('#d-district');
    dist.innerHTML = '<option value="">Choose district…</option>' + (D.districts || []).map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
    var win = $('#d-window');
    win.innerHTML = '<option value="">Any time</option>' + (D.deliveryWindows || []).map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.label) + '</option>'; }).join('');
    var ch = C.charges || {};
    $('[data-deliv-fees]').textContent = S.money(ch.deliveryInsideDhaka) + ' inside Dhaka · ' + S.money(ch.deliveryOutside) + ' outside Dhaka';
    $('[data-pickup-note]').textContent = 'Free · ' + ((C.studio || {}).area || '') + ' · ' + ((C.studio || {}).hours || '');
    $('[data-pay-num="bkash"]').textContent = 'Send money to ' + ((C.payments || {}).bkash || '');
    var adv = $('[data-advance-line]');
    if (adv) adv.textContent = 'The advance is ' + ((C.payments || {}).advancePercent || 0) + '% of the confirmed total, paid after the studio confirms your order on WhatsApp. The balance is paid on delivery or collection.';
    $('[data-pay-num="nagad"]').textContent = 'Send money to ' + ((C.payments || {}).nagad || '');
  }
  function loadFields() {
    var dr = S.draft();
    var del = dr.delivery || {};
    $$('[data-d]').forEach(function (el) {
      var k = el.getAttribute('data-d');
      if (k === 'pickup') el.checked = (el.value === 'yes') === !!del.pickup;
      else el.value = del[k] || '';
    });
    $$('[data-p]').forEach(function (el) {
      var k = el.getAttribute('data-p');
      if (k === 'method') el.checked = el.value === dr.payment.method;
      else if (k === 'trxId') el.value = dr.payment.trxId || '';
      else if (k === 'notes') el.value = dr.notes || '';
      else if (k === 'ack') el.checked = !!dr.ack;
      else if (k === 'noKeep') el.checked = !dr.keepMeasurements;
    });
    toggleHome();
  }
  function toggleHome() {
    var pickup = !!S.draft().delivery.pickup;
    $$('[data-home-only]').forEach(function (el) { el.hidden = pickup; });
    var trx = $('[data-trx-wrap]');
    if (trx) trx.hidden = S.draft().payment.method === 'studio';
  }
  function cleanPhone(v) { return String(v || '').replace(/[\s\-().]/g, ''); }
  function validPhone(v) { return /^(?:\+?880|0)1[3-9]\d{8}$/.test(cleanPhone(v)); }
  function validateDelivery() {
    var del = S.draft().delivery;
    var e = [];
    var name = (del.name || '').trim();
    if (!name) e.push({ id: 'd-name', key: 'name', msg: 'Enter your full name.' });
    else if (name.length < 2 || !/[\p{L}]/u.test(name)) e.push({ id: 'd-name', key: 'name', msg: 'Enter a real name so the studio knows who to ask for.' });
    if (!(del.phone || '').trim()) e.push({ id: 'd-phone', key: 'phone', msg: 'Enter your mobile number.' });
    else if (!validPhone(del.phone)) e.push({ id: 'd-phone', key: 'phone', msg: 'Enter a Bangladeshi mobile number, 11 digits starting with 01 (e.g. 01712-345678).' });
    if (!del.pickup) {
      if (!del.district) e.push({ id: 'd-district', key: 'district', msg: 'Choose your district.' });
      if (!(del.area || '').trim()) e.push({ id: 'd-area', key: 'area', msg: 'Enter your area or thana.' });
      if ((del.address || '').trim().length < 8) e.push({ id: 'd-address', key: 'address', msg: 'Enter the full address (house, road and area).' });
    }
    return e;
  }
  function validatePayment() {
    var dr = S.draft();
    var e = [];
    var trx = (dr.payment.trxId || '').trim();
    if (dr.payment.method !== 'studio' && trx && !/^[A-Za-z0-9]{8,12}$/.test(trx)) e.push({ id: 'p-trx', key: 'trxId', msg: 'A transaction ID has 8–12 letters and numbers (or leave it empty).' });
    if (!dr.ack) e.push({ id: 'p-ack', key: 'ack', msg: 'Please confirm your measurements are correct to the best of your knowledge.' });
    return e;
  }
  function validatePiece() {
    var dr = S.draft();
    var s = style();
    var e = [];
    if (!s) e.push({ id: 'o-style', key: 'style', msg: 'Choose a style for this order.' });
    else if (!S.ownOnly(s) && !dr.fabricId) e.push({ id: 'o-fabric', key: 'fabric', msg: 'Choose a fabric or “Bring my own fabric”.' });
    return e;
  }
  function validateStep(id) {
    if (id === 'measurements') return validatePiece().concat(validateMeasurements());
    if (id === 'delivery') return validateDelivery();
    if (id === 'payment') return validatePayment();
    return [];
  }
  /** Silent validity for the stepper and send button (does not paint errors). */
  function silentValid(id) {
    if (id === 'measurements') {
      if (validatePiece().length) return false;
      if (!required().length) return true;
      var p = currentProfile();
      return !!p && M.validate(p, required()).ok;
    }
    return !validateStep(id).length;
  }

  function clearInline() {
    $$('[data-e]').forEach(function (p) { p.hidden = true; p.textContent = ''; });
    $$('[aria-invalid="true"]', form).forEach(function (el) { if (!el.hasAttribute('data-field')) el.setAttribute('aria-invalid', 'false'); });
    $$('[aria-invalid="true"]', $('[data-piece-panel]')).forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
  }
  function showErrors(list) {
    var box = $('[data-order-errors]');
    clearInline();
    if (!list.length) { box.hidden = true; return; }
    list.forEach(function (e) {
      if (!e.key) return;
      var p = $('[data-e="' + e.key + '"]');
      if (p) { p.textContent = e.msg; p.hidden = false; }
      var el = document.getElementById(e.id) || $('[data-p="' + e.key + '"]');
      if (el) el.setAttribute('aria-invalid', 'true');
    });
    box.innerHTML = '<b><i data-lucide="alert-triangle" class="h-4 w-4" aria-hidden="true"></i>' + list.length + ' thing' + (list.length > 1 ? 's' : '') + ' to fix before you continue</b><ul>' +
      list.map(function (e) { return '<li><a href="#' + esc(e.id) + '" data-jump="' + esc(e.id) + '">' + esc(e.msg) + '</a></li>'; }).join('') + '</ul>';
    box.hidden = false;
    S.icons();
    try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { /* ignore */ }
    box.focus({ preventScroll: true });
  }

  /* ---------- stepper ---------- */
  function renderStepper() {
    var host = $('[data-stepper]');
    host.innerHTML = STEPS.map(function (st, i) {
      var reachable = i <= stepIndex || STEPS.slice(0, i).every(function (x) { return silentValid(x.id); });
      var done = i < stepIndex && silentValid(st.id);
      return '<li><button type="button" data-goto="' + i + '"' + (i === stepIndex ? ' aria-current="step"' : '') + (reachable ? '' : ' disabled') + ' class="' + (done ? 'is-done' : '') + '"><span class="sn">' + S.pad(i + 1) + (done ? ' ✓' : '') + '</span><span class="sl">' + esc(st.label) + '</span></button></li>';
    }).join('');
  }
  function goTo(i, focus) {
    stepIndex = Math.max(0, Math.min(STEPS.length - 1, i));
    STEPS.forEach(function (st, k) { $('[data-step="' + st.id + '"]').hidden = k !== stepIndex; });
    $('[data-order-errors]').hidden = true;
    if (STEPS[stepIndex].id === 'review') renderReview();
    renderStepper();
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + STEPS[stepIndex].id); } catch (err) { /* ignore */ }
    if (focus) {
      var h = $('[data-step="' + STEPS[stepIndex].id + '"] h2');
      if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (err) { h.focus(); } }
      var top = $('[data-stepper]');
      try { top.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { /* ignore */ }
    }
  }
  function next(toId) {
    var errs = validateStep(STEPS[stepIndex].id);
    if (errs.length) { showErrors(errs); return; }
    if (STEPS[stepIndex].id === 'measurements' && editor) {
      var dr = S.draft();
      if (dr.meas.source === 'profile' && dr.meas.profileId) { var np = editor.get(); np.id = dr.meas.profileId; S.saveProfile(np, true); }
    }
    goTo(STEPS.map(function (s) { return s.id; }).indexOf(toId), true);
  }

  /* ---------- delivery date + message ---------- */
  function deliveryDate(q, del) {
    if (!q.ready) return null;
    var extra = del.pickup ? 0 : (S.isDhaka(del.district) ? 1 : 3);
    return S.readyDate(extra, q.ready);
  }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function payText(dr) {
    if (dr.payment.method === 'studio') return 'pay at studio';
    var name = dr.payment.method === 'nagad' ? 'Nagad' : 'bKash';
    var trx = (dr.payment.trxId || '').trim();
    return name + ' · TrxID ' + (trx || 'to follow');
  }
  function buildMessage(ref) {
    var dr = S.draft();
    var q = S.quote(dr);
    var s = q.style;
    var del = dr.delivery;
    var p = currentProfile();
    var lines = [];
    lines.push('🧵 NEW TAILORING ORDER — Ref: ' + ref);
    lines.push('');
    var who = ['👤 Name: ' + clip(del.name, 60), '📞 ' + cleanPhone(del.phone)];
    if (!del.pickup) who.push('📍 Area: ' + clip([del.area, del.district].filter(Boolean).join(', '), 60));
    lines.push(who.join(' · '));
    if (del.pickup) lines.push('🏬 Pickup from studio');
    else {
      var addr = '🏠 Address: ' + clip(del.address, 160);
      if ((del.landmark || '').trim()) addr += ' · Landmark: ' + clip(del.landmark, 60);
      lines.push(addr);
    }
    lines.push('✂️ Style: ' + S.category(s.category).label + ' · ' + s.code + ' (' + s.name + ')');
    if (S.ownOnly(s)) lines.push('🧶 Fabric: Bringing my own (saree)');
    else if (q.own) lines.push('🧶 Fabric: Bringing my own · ' + q.metres + ' m needed');
    else if (q.fabric) lines.push('🧶 Fabric: ' + q.fabric.name + ' · ' + q.metres + ' m · ' + q.fabric.color);
    if (q.options.length) lines.push('⚙️ Options: ' + q.options.map(function (o) { return o.label; }).join(', '));
    if (q.rush) lines.push('⚡ Rush order requested (subject to availability)');
    if (p && required().length) {
      var ml = M.line(p);
      if (ml) lines.push('📏 Measurements (' + (p.unit === 'cm' ? 'cm' : 'in') + '): ' + ml);
      var fit = ['🧍 Fit preference: ' + M.fitLabel(p.fit)];
      if (p.heightFt) fit.push('Height ' + M.heightText(p));
      if (p.weight) fit.push('Weight ' + p.weight + ' kg');
      lines.push(fit.join(' · '));
      if ((p.notes || '').trim()) lines.push('🪡 Fit notes: ' + clip(p.notes, 200));
    }
    var dd = deliveryDate(q, del);
    var win = S.byId(D.deliveryWindows, del.window);
    var when = ['🗓️ ' + (del.pickup ? 'Ready' : 'Delivery') + ': ' + S.formatDate(dd || q.ready) + ' (est., subject to confirmation)'];
    if (win) when.push(win.label.replace(/ \(.*\)/, ''));
    when.push('Advance ' + S.money(q.advance) + ' (' + payText(dr) + ')');
    lines.push(when.join(' · '));
    var money = ['💰 Stitching ' + S.money(q.stitching)];
    if (!q.own && q.fabric) money.push('Fabric ' + S.money(q.fabricCost));
    if (q.optionsCost) money.push('Options ' + S.money(q.optionsCost));
    if (q.rushCost) money.push('Rush ' + S.money(q.rushCost));
    if (q.delivery) money.push('Delivery ' + S.money(q.delivery));
    lines.push(money.join(' + ') + ' — Total ' + S.money(q.total) + ' · Balance ' + S.money(q.balance) + ' on delivery');
    if ((dr.notes || '').trim()) lines.push('📝 Note: ' + clip(dr.notes, 300));
    var msg = lines.join('\n');
    if (msg.length > MAX_LEN) {
      // shorten free text first, then measurements
      msg = msg.replace(/📝 Note: .*/, function (m) { return clip(m, 120); }).replace(/🪡 Fit notes: .*/, function (m) { return clip(m, 80); });
      if (msg.length > MAX_LEN) msg = msg.slice(0, MAX_LEN - 1) + '…';
    }
    return msg;
  }

  /* ---------- review ---------- */
  function renderReview() {
    var host = $('[data-review]');
    var dr = S.draft();
    var q = S.quote(dr);
    var s = q.style;
    if (!s) { host.innerHTML = ''; return; }
    var p = currentProfile();
    var del = dr.delivery;
    var dd = deliveryDate(q, del);
    var miss = STEPS.slice(0, 3).filter(function (st) { return !silentValid(st.id); });
    var meas = required().length ? (p ? esc(M.line(p) || 'No measurements yet') + '<br><span class="text-muted">' + esc(M.fitLabel(p.fit)) + ' fit' + (p.heightFt ? ' · ' + esc(M.heightText(p)) : '') + (p.weight ? ' · ' + esc(p.weight) + ' kg' : '') + '</span>' : 'No measurements yet') : 'Not needed for this service';
    host.innerHTML =
      (miss.length ? '<div class="error-box"><b><i data-lucide="alert-triangle" class="h-4 w-4" aria-hidden="true"></i>Almost there</b><ul>' + miss.map(function (st) { return '<li><button type="button" class="text-link" data-goto="' + STEPS.indexOf(st) + '">Complete “' + esc(st.label) + '”</button></li>'; }).join('') + '</ul></div>' : '') +
      '<div class="review-block"><h3>Piece <a class="text-link" href="/style?id=' + encodeURIComponent(s.id) + '">Edit</a></h3><p><b>' + esc(s.name) + '</b> · <span class="mono">' + esc(s.code) + '</span><br>' + (q.own ? 'Bringing my own fabric' : (q.fabric ? esc(q.fabric.name + ' · ' + q.fabric.color + ' · ' + q.metres + ' m') : 'Fabric not chosen')) + '<br>' + (q.options.length ? esc(q.options.map(function (o) { return o.label; }).join(', ')) : 'No options') + (q.rush ? '<br>Rush order (subject to availability)' : '') + '</p></div>' +
      '<div class="review-block"><h3>Measurements <button type="button" class="text-link" data-goto="0">Edit</button></h3><p>' + meas + '</p></div>' +
      '<div class="review-block"><h3>Delivery <button type="button" class="text-link" data-goto="1">Edit</button></h3><p>' + esc(del.name || '—') + ' · ' + esc(cleanPhone(del.phone) || '—') + '<br>' + (del.pickup ? 'Pickup from the studio, ' + esc(C.studio.address) : esc([del.address, del.landmark, del.area, del.district].filter(function (x) { return x && String(x).trim(); }).join(', ') || '—')) + '</p></div>' +
      '<div class="review-block"><h3>Payment <button type="button" class="text-link" data-goto="2">Edit</button></h3><p>Advance ' + esc(S.money(q.advance)) + ' (' + esc((C.payments || {}).advancePercent) + '%) · ' + esc(payText(dr)) + '<br>Balance ' + esc(S.money(q.balance)) + ' on delivery' + ((dr.notes || '').trim() ? '<br><span class="text-muted">Note: ' + esc(clip(dr.notes, 160)) + '</span>' : '') + '</p></div>' +
      '<div class="review-block"><h3>Price &amp; dates</h3>' + breakdownHtml(q, true) + '<p class="mt-3 text-sm text-soft">Ready about <b>' + esc(S.formatDate(q.ready, true)) + '</b>' + (dd && !del.pickup ? ', delivered about <b>' + esc(S.formatDate(dd, true)) + '</b>' : '') + ' — subject to confirmation. We never promise an exact fit or a guaranteed date before confirming.</p></div>' +
      '<details class="review-block"><summary class="cursor-pointer text-sm font-semibold">Preview the WhatsApp message</summary><pre class="msg-preview" data-msg-preview></pre></details>';
    var pre = $('[data-msg-preview]', host);
    if (pre) pre.textContent = buildMessage((C.refPrefix || 'TB') + '-YYMMDD-XXXX');
    $('[data-send]').disabled = !!miss.length;
    S.icons();
  }

  /* ---------- rail ---------- */
  function breakdownHtml(q, withDelivery) {
    var rush = (C.charges || {}).rushPercent;
    var rows = '<div><dt>Stitching <small>from price</small></dt><dd>' + esc(S.money(q.stitching)) + '</dd></div>';
    if (q.style && S.ownOnly(q.style)) rows += '';
    else if (q.own) rows += '<div><dt>Fabric <small>bringing my own</small></dt><dd>' + esc(S.money(0)) + '</dd></div>';
    else if (q.fabric) rows += '<div><dt>Fabric <small>' + esc(q.metres) + ' m × ' + esc(S.money(q.fabric.pricePerMetre)) + '</small></dt><dd>' + esc(S.money(q.fabricCost)) + '</dd></div>';
    else rows += '<div class="muted-row"><dt>Fabric <small>not chosen</small></dt><dd>—</dd></div>';
    rows += '<div><dt>Options <small>' + esc(q.options.length ? q.options.map(function (o) { return o.label; }).join(', ') : 'none') + '</small></dt><dd>' + esc(S.money(q.optionsCost)) + '</dd></div>';
    if (q.rush) rows += '<div><dt>Rush <small>' + esc(rush) + '% of stitching + options</small></dt><dd>' + esc(S.money(q.rushCost)) + '</dd></div>';
    if (withDelivery) rows += '<div' + (q.deliveryKnown ? '' : ' class="muted-row"') + '><dt>Delivery <small>' + (q.deliveryKnown ? (S.draft().delivery.pickup ? 'studio pickup' : (S.isDhaka(S.draft().delivery.district) ? 'inside Dhaka' : 'outside Dhaka')) : 'choose in step 2') + '</small></dt><dd>' + (q.deliveryKnown ? esc(S.money(q.delivery)) : '—') + '</dd></div>';
    rows += '<div class="total"><dt>Total estimate</dt><dd data-rail-total>' + esc(S.money(q.total)) + '</dd></div>';
    rows += '<div><dt>Advance due <small>' + esc((C.payments || {}).advancePercent) + '% after confirmation</small></dt><dd data-rail-advance>' + esc(S.money(q.advance)) + '</dd></div>';
    rows += '<div class="muted-row"><dt>Balance on delivery</dt><dd data-rail-balance>' + esc(S.money(q.balance)) + '</dd></div>';
    return '<dl class="breakdown">' + rows + '</dl>';
  }
  function renderRail() {
    var host = $('[data-order-rail]');
    var dr = S.draft();
    var q = S.quote(dr);
    var s = q.style;
    if (!s) {
      host.innerHTML = '<div class="price-rail"><h2 class="rail-title">Your order</h2><p class="text-sm text-muted mt-2">Choose a style to see the estimate. One order is one piece: a style, a fabric and your measurements.</p><a class="btn btn-ghost btn-sm mt-4" href="/styles">Browse styles</a></div>';
      S.icons();
      return;
    }
    var p = currentProfile();
    var req = required();
    var have = p ? req.filter(function (id) { return typeof p.values[id] === 'number'; }).length : 0;
    var dd = deliveryDate(q, dr.delivery);
    host.innerHTML = '<div class="price-rail">' +
      '<div class="rail-piece"><img src="' + esc(S.photo(s.image, 200)) + '" alt="" width="64" height="80" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"><div class="min-w-0"><span class="mono text-muted">' + esc(s.code) + '</span><b>' + esc(s.name) + '</b></div></div>' +
      '<ul class="rail-list">' +
        '<li>' + S.swatch(q.fabric, 'swatch-sm') + '<span>' + (S.ownOnly(s) ? 'Your own saree' : (q.own ? 'Bringing my own fabric' : (q.fabric ? esc(q.fabric.name + ' · ' + q.fabric.color) : 'Fabric not chosen'))) + '</span></li>' +
        '<li><i data-lucide="settings-2" class="h-4 w-4" aria-hidden="true"></i><span>' + (q.options.length ? esc(q.options.map(function (o) { return o.label; }).join(', ')) : 'No options') + '</span></li>' +
        '<li><i data-lucide="ruler" class="h-4 w-4" aria-hidden="true"></i><span>' + (req.length ? (p ? esc(p.label) + ' · ' + have + ' of ' + req.length + ' needed' : 'Measurements not added') : 'No measurements needed') + '</span></li>' +
        '<li><i data-lucide="calendar" class="h-4 w-4" aria-hidden="true"></i><span>Ready ~' + esc(S.formatDate(q.ready)) + (dd && !dr.delivery.pickup && q.deliveryKnown ? ' · delivered ~' + esc(S.formatDate(dd)) : '') + '</span></li>' +
      '</ul>' +
      breakdownHtml(q, true) +
      '<label class="rush-toggle' + (q.rushAvailable ? '' : ' is-disabled') + '"><input type="checkbox" data-rail-rush' + (q.rush ? ' checked' : '') + (q.rushAvailable ? '' : ' disabled') + '><span><b>Rush order (+' + esc((C.charges || {}).rushPercent) + '%)</b><small>' + (q.rushAvailable ? 'About ' + esc((C.timelines || {}).rushDays) + ' days, subject to availability' : (s.category === 'bridal' ? 'Not available for bridal pieces' : 'Not needed for this piece')) + '</small></span></label>' +
      '<p class="field-help mt-3">Stitching starts only after the studio confirms measurements and receives the advance on WhatsApp.</p>' +
    '</div>';
    S.paintSwatches(host);
    S.icons();
  }

  /* ---------- history ---------- */
  function renderHistory() {
    var list = S.orders();
    var wrap = $('[data-history-wrap]');
    wrap.hidden = !list.length;
    $('[data-history]').innerHTML = list.slice(0, 5).map(function (o) {
      return '<li><span class="mono">' + esc(o.ref) + '</span><span>' + esc(o.styleName || '') + '</span><span>' + esc(S.money(o.total)) + '</span><span class="text-muted">' + esc(o.date ? S.formatDate(new Date(o.date)) : '') + '</span></li>';
    }).join('');
  }

  /* ---------- send ---------- */
  function send() {
    for (var i = 0; i < 3; i++) {
      var errs = validateStep(STEPS[i].id);
      if (errs.length) { goTo(i, false); showErrors(errs); return; }
    }
    var dr = S.draft();
    var q = S.quote(dr);
    var ref = S.ref();
    var msg = buildMessage(ref);
    var url = S.waUrl(msg);
    var p = currentProfile();
    var entry = { ref: ref, date: new Date().toISOString(), styleId: q.style.id, styleName: q.style.name, code: q.style.code, fabric: q.own ? 'own' : (q.fabric ? q.fabric.id : null), options: q.options.map(function (o) { return o.id; }), rush: q.rush, total: q.total, advance: q.advance, ready: S.isoDay(q.ready) };
    if (dr.keepMeasurements && p && required().length) entry.measurements = { unit: p.unit, values: p.values, fit: p.fit };
    S.addOrder(entry);
    if (!dr.keepMeasurements && dr.meas.source === 'inline') S.saveDraft({ meas: { source: 'inline', inline: null } });
    lastSent = { ref: ref, msg: msg, url: url, ready: q.ready, total: q.total, advance: q.advance };
    try { window.open(url, '_blank', 'noopener'); } catch (err) { /* popup blocked: the success screen has a button */ }
    showSuccess();
  }
  function showSuccess() {
    var host = $('[data-success]');
    form.hidden = true;
    $('[data-stepper]').hidden = true;
    $('[data-piece-panel]').hidden = true;
    $('[data-order-errors]').hidden = true;
    host.hidden = false;
    host.innerHTML = '<svg class="success-check" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40"/><path d="M27 45 l11 11 l23 -24"/></svg>' +
      '<p class="eyebrow eyebrow-plain justify-center">Order ready in WhatsApp</p>' +
      '<h2 class="h-section mx-auto mt-3 !max-w-none">Press send in WhatsApp <em>to place it</em>.</h2>' +
      '<div class="ref-box"><span data-success-ref>' + esc(lastSent.ref) + '</span><button type="button" class="icon-btn !w-10 !h-10" data-copy="' + esc(lastSent.ref) + '" aria-label="Copy reference ID"><i data-lucide="copy" class="h-4 w-4" aria-hidden="true"></i></button></div>' +
      '<p class="text-soft max-w-[56ch] mx-auto">Estimated ready date <b>' + esc(S.formatDate(lastSent.ready, true)) + '</b>, subject to confirmation. Total estimate ' + esc(S.money(lastSent.total)) + '; advance ' + esc(S.money(lastSent.advance)) + ' after the studio confirms. Nothing has been charged.</p>' +
      '<div class="actions-row justify-center mt-6">' +
        '<a class="btn btn-wa" href="' + esc(lastSent.url) + '" target="_blank" rel="noopener"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Open WhatsApp again</a>' +
        '<button type="button" class="btn btn-ghost" data-print-order><i data-lucide="printer" class="h-4 w-4" aria-hidden="true"></i>Print order sheet</button>' +
        '<button type="button" class="btn btn-ink" data-new-order>Start another order</button>' +
      '</div>' +
      '<details class="mt-6 text-left"><summary class="cursor-pointer text-sm font-semibold">Show the message</summary><pre class="msg-preview" data-success-msg></pre></details>';
    $('[data-success-msg]', host).textContent = lastSent.msg;
    var h = $('h2', host);
    if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
    try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { /* ignore */ }
    renderHistory();
    S.icons();
  }

  /* ---------- events ---------- */
  form.addEventListener('submit', function (e) { e.preventDefault(); send(); });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var piece = t.getAttribute('data-piece');
    if (piece === 'style') {
      var ns = S.style(t.value);
      var cur = S.draft();
      var keepFabric = ns && !S.ownOnly(ns) && cur.fabricId ? cur.fabricId : (ns && S.ownOnly(ns) ? 'own' : null);
      S.saveDraft({ styleId: ns ? ns.id : null, options: ns ? S.defaultOptions(ns) : [], rush: false, fabricId: keepFabric });
      renderPiece(); renderSource(); renderRail(); renderStepper();
      var sel = $('#o-style'); if (sel) sel.focus();
      return;
    }
    if (piece === 'fabric') { S.saveDraft({ fabricId: t.value || null }); renderPiece(); renderRail(); var f = $('#o-fabric'); if (f) f.focus(); return; }
    if (t.hasAttribute('data-msrc')) {
      if (t.value === 'inline') S.saveDraft({ meas: { source: 'inline' } });
      else { S.saveDraft({ meas: { source: 'profile', profileId: t.value } }); S.setActiveProfile(t.value); }
      renderSource(); renderRail(); renderStepper();
      return;
    }
    if (t.hasAttribute('data-rail-rush')) { S.saveDraft({ rush: t.checked }); renderRail(); if (STEPS[stepIndex].id === 'review') renderReview(); var r = $('[data-rail-rush]'); if (r) r.focus(); return; }
    onField(t);
  });
  form.addEventListener('input', function (e) { onField(e.target); });
  function onField(t) {
    var dk = t.getAttribute && t.getAttribute('data-d');
    var pk = t.getAttribute && t.getAttribute('data-p');
    if (dk) {
      var patch = {};
      if (dk === 'pickup') { if (!t.checked) return; patch.pickup = t.value === 'yes'; }
      else patch[dk] = t.value;
      S.saveDraft({ delivery: patch });
      if (dk === 'pickup') toggleHome();
      if (dk === 'district' || dk === 'pickup') renderRail();
      var err = $('[data-e="' + dk + '"]');
      if (err && !err.hidden) { var still = validateDelivery().filter(function (x) { return x.key === dk; })[0]; err.hidden = !still; err.textContent = still ? still.msg : ''; t.setAttribute('aria-invalid', still ? 'true' : 'false'); }
    } else if (pk) {
      if (pk === 'method') { if (!t.checked) return; S.saveDraft({ payment: { method: t.value } }); toggleHome(); }
      else if (pk === 'trxId') S.saveDraft({ payment: { trxId: t.value.trim() } });
      else if (pk === 'notes') S.saveDraft({ notes: t.value });
      else if (pk === 'ack') S.saveDraft({ ack: t.checked });
      else if (pk === 'noKeep') S.saveDraft({ keepMeasurements: !t.checked });
      if (pk === 'ack' && t.checked) { var ea = $('[data-e="ack"]'); if (ea) ea.hidden = true; t.setAttribute('aria-invalid', 'false'); }
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var nx = t.closest('[data-next]');
    if (nx) { e.preventDefault(); next(nx.getAttribute('data-next')); return; }
    var pv = t.closest('[data-prev]');
    if (pv) { e.preventDefault(); goTo(STEPS.map(function (s) { return s.id; }).indexOf(pv.getAttribute('data-prev')), true); return; }
    var g = t.closest('[data-goto]');
    if (g && !g.disabled) { e.preventDefault(); goTo(Number(g.getAttribute('data-goto')), true); return; }
    var jump = t.closest('[data-jump]');
    if (jump) {
      e.preventDefault();
      var el = document.getElementById(jump.getAttribute('data-jump')) || $('[data-p="ack"]');
      if (el) el.focus();
      return;
    }
    if (t.closest('[data-save-inline]')) {
      var p = editor ? editor.get() : null;
      if (!p || Object.keys(p.values).length < 3) { S.toast('Add at least three measurements first', 'error'); return; }
      p.id = null; p.label = 'My measurements';
      var stored = S.saveProfile(p, true);
      if (stored) { S.saveDraft({ meas: { source: 'profile', profileId: stored.id, inline: null } }); renderSource(); renderRail(); S.toast('Saved as “' + stored.label + '” — rename it on the measurement page'); }
      return;
    }
    if (t.closest('[data-new-order]')) {
      S.clearDraft();
      window.location.href = '/styles';
      return;
    }
    if (t.closest('[data-print-order]')) {
      var sheet = $('[data-print-order]');
      sheet.innerHTML = '<div class="print-sheet !block"><h1>' + esc(C.brandName) + ' — order ' + esc(lastSent.ref) + '</h1><pre class="msg-preview !max-h-none">' + esc(lastSent.msg) + '</pre><p>' + esc(C.studio.address) + ' · ' + esc(C.studio.phone) + '</p></div>';
      document.body.classList.add('print-order');
      try { window.print(); } catch (err) { /* jsdom */ }
      window.setTimeout(function () { document.body.classList.remove('print-order'); }, 500);
    }
  });
  S.onChange(function (what) { if (what === 'profile') renderRail(); });

  /* ---------- boot ---------- */
  fillSelects();
  loadFields();
  renderPiece();
  renderSource();
  renderRail();
  renderHistory();
  var hash = (window.location.hash || '').slice(1);
  var start = STEPS.map(function (s) { return s.id; }).indexOf(hash);
  if (start > 0) {
    for (var k = 0; k < start; k++) if (!silentValid(STEPS[k].id)) { start = k; break; }
  }
  goTo(start < 0 ? 0 : start, false);

  window.OrderForm = { buildMessage: buildMessage, validPhone: validPhone };
})();
