/* ============================================================
   SUI & SUTO ATELIER — measurement guide + profile editor
   Diagram with named points, per-field instructions with
   inch/cm reference ranges, tips, saved profiles (several per
   device), save / use in order / print sheet / copy as text /
   clear with confirmation. Everything stays in localStorage.
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  var M = window.Measure;
  if (!S || !M) return;
  var D = S.data;
  var C = S.cfg;
  var esc = S.esc;
  function $(sel) { return document.querySelector(sel); }

  /* ---------- guide ---------- */
  var guideDiagram = $('[data-guide-diagram]');
  var guideList = $('[data-guide-list]');
  var caption = $('[data-guide-caption]');
  var guideUnit = 'in';
  var activePoint = 'chest';
  if (guideDiagram) guideDiagram.innerHTML = M.diagram({ title: 'Body diagram with every measurement point' });

  function rangeText(f, unit) {
    var r = f.ref || {};
    var conv = function (txt) {
      return String(txt).split('–').map(function (x) { var n = parseFloat(x); return isNaN(n) ? x : M.fmt(n, unit); }).join('–');
    };
    return 'S ' + conv(r.S) + ' · M ' + conv(r.M) + ' · L ' + conv(r.L) + ' ' + (unit === 'cm' ? 'cm' : 'in');
  }
  function renderGuide() {
    if (!guideList) return;
    guideList.innerHTML = M.groups().map(function (g) {
      var list = M.fields().filter(function (f) { return f.group === g.id; });
      return '<p class="opt-group-label mt-4">' + esc(g.label) + '</p>' + list.map(function (f, i) {
        return '<button type="button" class="guide-item' + (f.id === activePoint ? ' is-on' : '') + '" data-guide="' + f.id + '" aria-pressed="' + (f.id === activePoint) + '">' +
          '<span class="guide-ico" aria-hidden="true">' + S.pad(M.fields().indexOf(f) + 1) + '</span>' +
          '<span><b>' + esc(f.label) + ' <span lang="bn" class="bn text-muted font-normal">' + esc(f.labelBn) + '</span></b><span>' + esc(f.help) + '</span>' +
          (f.ref ? '<span class="block mt-1 mono text-muted">Typical: ' + esc(rangeText(f, guideUnit)) + '</span>' : '') + '</span></button>';
      }).join('');
    }).join('');
    var units = $('[data-guide-units]');
    if (units) units.innerHTML = ['in', 'cm'].map(function (u) {
      return '<button type="button" role="radio" class="seg-btn' + (guideUnit === u ? ' is-on' : '') + '" aria-checked="' + (guideUnit === u) + '" data-guide-unit="' + u + '">' + (u === 'in' ? 'Inches' : 'Centimetres') + '</button>';
    }).join('');
  }
  function point(id) {
    activePoint = id;
    if (guideDiagram) M.highlight(guideDiagram, id);
    var f = M.field(id);
    if (caption && f) caption.textContent = f.label + ': ' + f.help;
    if (guideList) guideList.querySelectorAll('[data-guide]').forEach(function (b) {
      var on = b.getAttribute('data-guide') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  renderGuide();
  point(activePoint);

  var tips = $('[data-tips]');
  if (tips) tips.innerHTML = (D.measureTips || []).map(function (t) {
    return '<div class="tip"><i data-lucide="' + esc(t.icon) + '" class="h-5 w-5" aria-hidden="true"></i><b>' + esc(t.title) + '</b><p>' + esc(t.text) + '</p></div>';
  }).join('');

  /* ---------- profile editor ---------- */
  var editorHost = $('[data-editor]');
  var labelInput = $('[data-profile-label]');
  var errBox = $('[data-meas-errors]');
  var working = S.profile() || M.normalise({ label: 'Me' });
  var dirty = false;
  var draftStyle = S.style(S.draft().styleId);
  var needed = draftStyle ? M.required(draftStyle.category) : [];

  var editor = M.mountEditor(editorHost, {
    profile: working,
    required: needed,
    idPrefix: 'pf',
    diagram: [guideDiagram],
    onFocusField: function (id) { if (id) point(id); },
    onChange: function (p) { working = Object.assign(working, p); dirty = true; savedLine(); }
  });

  function savedLine() {
    var el = $('[data-saved-line]');
    if (!el) return;
    var stored = working.id ? S.profile(working.id) : null;
    var parts = [];
    if (stored && stored.updatedAt) {
      var d = new Date(stored.updatedAt);
      parts.push('<i data-lucide="hard-drive" class="h-4 w-4" aria-hidden="true"></i><span>Saved on this device · last updated ' + esc(S.formatDate(d, true)) + ' ' + esc(S.pad(d.getHours()) + ':' + S.pad(d.getMinutes())) + '</span>');
    } else {
      parts.push('<i data-lucide="circle-dashed" class="h-4 w-4" aria-hidden="true"></i><span>Not saved yet</span>');
    }
    if (dirty) parts.push('<span class="chip chip-primary">Unsaved changes</span>');
    if (draftStyle && needed.length) parts.push('<span class="text-muted">· fields marked “needed” are for your ' + esc(draftStyle.name) + '</span>');
    el.innerHTML = parts.join(' ');
    S.icons();
  }
  function pills() {
    var host = $('[data-profile-pills]');
    if (!host) return;
    var list = S.profiles();
    if (!list.length && !working.id) { host.innerHTML = '<span class="chip chip-soft">New profile</span>'; return; }
    host.innerHTML = list.map(function (p) {
      return '<button type="button" class="profile-pill" data-profile-pick="' + esc(p.id) + '" aria-pressed="' + (p.id === working.id) + '"><i data-lucide="user-round" class="h-4 w-4" aria-hidden="true"></i>' + esc(p.label) + '</button>';
    }).join('') + (!working.id ? '<span class="profile-pill" aria-current="true">' + esc(working.label || 'New profile') + ' <span class="text-xs">(unsaved)</span></span>' : '');
    S.icons();
  }
  function load(p) {
    working = M.normalise(p) || M.normalise({ label: 'Me' });
    if (labelInput) labelInput.value = working.label;
    editor.set(working);
    dirty = false;
    if (errBox) errBox.hidden = true;
    pills(); savedLine();
  }
  if (labelInput) {
    labelInput.value = working.label;
    labelInput.addEventListener('input', function () { working.label = labelInput.value.slice(0, 40) || 'My measurements'; dirty = true; savedLine(); });
  }

  function showErrors(res) {
    if (!errBox) return;
    var ids = Object.keys(res.errors);
    errBox.innerHTML = '<b><i data-lucide="alert-triangle" class="h-4 w-4" aria-hidden="true"></i>Please check ' + ids.length + ' measurement' + (ids.length > 1 ? 's' : '') + '</b><ul>' +
      ids.map(function (id) { return '<li><a href="#pf-' + id + '" data-jump="' + id + '">' + esc(res.errors[id]) + '</a></li>'; }).join('') + '</ul>';
    errBox.hidden = false;
    S.icons();
    try { errBox.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ }
    errBox.focus({ preventScroll: true });
  }

  function save(silent) {
    var res = editor.validate();
    var p = editor.get();
    var count = Object.keys(p.values).length;
    if (!res.ok) { showErrors(res); return null; }
    if (count < 3) {
      showErrors({ errors: { chest: 'Add at least three measurements before saving (chest, shoulder and length are a good start).' } });
      return null;
    }
    if (errBox) errBox.hidden = true;
    p.id = working.id;
    p.label = (labelInput && labelInput.value.trim()) || working.label || 'My measurements';
    var stored = S.saveProfile(p, true);
    if (!stored) { S.toast('Could not save — storage is full or blocked in this browser', 'error'); return null; }
    working = stored;
    dirty = false;
    pills(); savedLine();
    if (!silent) S.toast('“' + stored.label + '” saved on this device');
    return stored;
  }

  function fillPrintSheet() {
    var host = $('[data-print-sheet]');
    if (!host) return;
    var p = editor.get();
    p.label = (labelInput && labelInput.value.trim()) || p.label;
    var unit = p.unit;
    var rows = M.fields().filter(function (f) { return typeof p.values[f.id] === 'number'; }).map(function (f) {
      return '<tr><td>' + esc(f.label) + '</td><td>' + esc(M.fmt(p.values[f.id], unit)) + ' ' + (unit === 'cm' ? 'cm' : 'in') + '</td></tr>';
    }).join('');
    host.innerHTML = '<h1>' + esc(C.brandName) + ' — measurement sheet</h1>' +
      '<p>' + esc(p.label) + ' · ' + esc(S.formatDate(new Date(), true)) + ' · fit: ' + esc(M.fitLabel(p.fit)) + (p.heightFt ? ' · height ' + esc(M.heightText(p)) : '') + (p.weight ? ' · ' + esc(p.weight) + ' kg' : '') + '</p>' +
      '<div class="print-cols"><table><thead><tr><th>Measurement</th><th>Value</th></tr></thead><tbody>' + (rows || '<tr><td colspan="2">No measurements yet</td></tr>') + '</tbody></table>' +
      '<div>' + M.diagram({ title: 'Measurement points' }).replace('class="body-diagram"', 'class="body-diagram show-labels"') + '</div></div>' +
      (p.notes ? '<p><b>Notes:</b> ' + esc(p.notes) + '</p>' : '') +
      '<p>' + esc(C.studio.address) + ' · ' + esc(C.studio.phone) + ' · WhatsApp +' + esc(C.whatsappNumber) + '</p>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var g = t.closest('[data-guide]');
    if (g) { point(g.getAttribute('data-guide')); return; }
    var gu = t.closest('[data-guide-unit]');
    if (gu) { guideUnit = gu.getAttribute('data-guide-unit'); renderGuide(); point(activePoint); var b = $('[data-guide-unit="' + guideUnit + '"]'); if (b) b.focus(); return; }
    var pick = t.closest('[data-profile-pick]');
    if (pick) {
      if (dirty && !window.confirm('Switch profile? Unsaved changes to this one will be lost.')) return;
      var p = S.profile(pick.getAttribute('data-profile-pick'));
      if (p) { S.setActiveProfile(p.id); load(p); }
      return;
    }
    if (t.closest('[data-new-profile]')) {
      if (dirty && !window.confirm('Start a new profile? Unsaved changes to this one will be lost.')) return;
      load({ label: 'New profile' });
      if (labelInput) { labelInput.focus(); labelInput.select(); }
      return;
    }
    if (t.closest('[data-save-profile]')) { save(false); return; }
    if (t.closest('[data-use-profile]')) {
      var stored = save(true);
      if (!stored) return;
      S.saveDraft({ meas: { source: 'profile', profileId: stored.id } });
      window.location.href = '/order#measurements';
      return;
    }
    if (t.closest('[data-copy-profile]')) {
      var cp = editor.get();
      cp.label = (labelInput && labelInput.value.trim()) || cp.label;
      if (!Object.keys(cp.values).length) { S.toast('Add a few measurements first', 'error'); return; }
      S.copyText(M.sheet(cp, C.brandName));
      return;
    }
    if (t.closest('[data-print-profile]')) {
      fillPrintSheet();
      document.body.classList.add('print-measure');
      try { window.print(); } catch (err) { /* jsdom */ }
      window.setTimeout(function () { document.body.classList.remove('print-measure'); }, 500);
      return;
    }
    if (t.closest('[data-clear-profile]')) {
      var desc = $('[data-clear-desc]');
      if (desc) desc.textContent = working.id ? 'This removes “' + working.label + '” from this browser. It cannot be undone.' : 'This clears the values you typed. Nothing has been saved yet.';
      S.openOverlay('clear-modal', t.closest('[data-clear-profile]'));
      return;
    }
    if (t.closest('[data-confirm-clear]')) {
      var label = working.label;
      if (working.id) {
        S.deleteProfile(working.id);
        var d = S.draft();
        if (d.meas.profileId === working.id) S.saveDraft({ meas: { source: 'profile', profileId: null } });
      }
      S.closeOverlay('clear-modal');
      load(S.profile() || { label: 'Me' });
      S.toast('“' + label + '” cleared from this device', 'info');
      return;
    }
    var jump = t.closest('[data-jump]');
    if (jump) { e.preventDefault(); var inp = document.getElementById('pf-' + jump.getAttribute('data-jump')); if (inp) inp.focus(); }
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-measure'); });

  pills();
  savedLine();
  S.renderMiniRail($('[data-mini-rail]'));
  S.onChange(function (what) { if (what === 'draft' || what === 'profile') S.renderMiniRail($('[data-mini-rail]')); });
})();
