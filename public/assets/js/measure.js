/* ============================================================
   SUI & SUTO ATELIER — measurement schema (window.Measure)
   Field lookups, inch/cm conversion without drift, validation
   (empty, non-numeric, out of range, absurd combinations),
   size hint, profile normalising, text export, the SVG body
   diagram and the shared profile editor used on /measure and
   /order. Values are always stored in inches; the chosen unit
   only changes what is shown.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.DATA || {};
  var CM = 2.54;
  function esc(v) { return window.Store ? window.Store.esc(v) : String(v == null ? '' : v); }

  function fields() { return Array.isArray(DATA.measFields) ? DATA.measFields : []; }
  function field(id) { var l = fields(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function groups() { return DATA.measGroups || []; }
  function required(categoryId) {
    var map = DATA.measFor || {};
    return Array.isArray(map[categoryId]) ? map[categoryId].slice() : [];
  }

  /* ---------- units: inches are canonical, display rounds to 1 decimal ---------- */
  function round1(n) { return Math.round(n * 10) / 10; }
  function toUnit(inches, unit) {
    if (typeof inches !== 'number' || !isFinite(inches)) return null;
    return round1(unit === 'cm' ? inches * CM : inches);
  }
  function fromUnit(value, unit) {
    var n = unit === 'cm' ? value / CM : value;
    return Math.round(n * 10000) / 10000;
  }
  function fmt(inches, unit) {
    var v = toUnit(inches, unit);
    if (v === null) return '';
    return String(v);
  }
  /** Parses a typed value: accepts "40", "40.5", "40,5", "40½". Returns NaN when not a number. */
  function parse(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(',', '.').replace('½', '.5').replace('¼', '.25').replace('¾', '.75');
    if (s === '') return null;
    if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return NaN;
    return parseFloat(s);
  }

  /** Validates one typed value. Returns { value: inches|null, error: string|null }. */
  function check(f, raw, unit, isRequired) {
    var n = parse(raw);
    if (n === null) return { value: null, error: isRequired ? 'Enter your ' + f.label.toLowerCase() + '.' : null };
    if (isNaN(n)) return { value: null, error: f.label + ' must be a number, for example ' + (unit === 'cm' ? '101.5' : '40') + '.' };
    var inches = fromUnit(n, unit);
    if (inches < f.min || inches > f.max) {
      return { value: null, error: f.label + ' should be between ' + fmt(f.min, unit) + ' and ' + fmt(f.max, unit) + ' ' + (unit === 'cm' ? 'cm' : 'in') + '.' };
    }
    return { value: inches, error: null };
  }

  /** Cross-field sanity checks on stored inch values. Returns { fieldId: message }. */
  function sanity(values) {
    var v = values || {};
    var out = {};
    if (v.shoulder && v.chest && v.shoulder > v.chest * 0.55) out.shoulder = 'Shoulder looks too wide for the chest. Measure across the back, bone to bone.';
    if (v.neck && v.chest && v.neck > v.chest * 0.6) out.neck = 'Neck looks too large for the chest. Measure around the neck base only.';
    if (v.waist && v.chest && v.waist > v.chest * 1.45) out.waist = 'Waist is much larger than the chest. Please check both values.';
    if (v.hip && v.waist && v.hip < v.waist * 0.7) out.hip = 'Hip looks too small for the waist. Measure around the fullest part.';
    if (v.inseam && v.trouserLength && v.inseam >= v.trouserLength) out.inseam = 'Inseam must be shorter than the trouser length.';
    if (v.frontNeck && v.length && v.frontNeck >= v.length / 2) out.frontNeck = 'Front neck depth looks too deep for the top length.';
    if (v.bicep && v.armhole && v.bicep > v.armhole) out.bicep = 'Bicep should be smaller than the armhole.';
    if (v.wrist && v.bicep && v.wrist > v.bicep) out.wrist = 'Wrist should be smaller than the bicep.';
    if (v.knee && v.thigh && v.knee > v.thigh) out.knee = 'Knee should be smaller than the thigh.';
    return out;
  }

  /** Validates a whole profile against required ids. Returns { ok, errors: {id: msg}, missing: [] } */
  function validate(p, requiredIds) {
    var errors = {};
    var missing = [];
    var values = (p && p.values) || {};
    (requiredIds || []).forEach(function (id) {
      if (typeof values[id] !== 'number') { missing.push(id); var f = field(id); errors[id] = 'Enter your ' + (f ? f.label.toLowerCase() : id) + '.'; }
    });
    var s = sanity(values);
    Object.keys(s).forEach(function (id) { if (!errors[id]) errors[id] = s[id]; });
    return { ok: !Object.keys(errors).length, errors: errors, missing: missing };
  }

  /** Size hint from chest (or waist/hip when there is no chest). Ready sizes are only a starting point. */
  function sizeHint(values) {
    var v = values || {};
    var basis = typeof v.chest === 'number' ? 'chest' : (typeof v.trouserWaist === 'number' ? 'trouserWaist' : (typeof v.waist === 'number' ? 'waist' : null));
    if (!basis) return null;
    var f = field(basis);
    var x = v[basis];
    var best = null, dist = Infinity;
    ['S', 'M', 'L'].forEach(function (size) {
      var parts = String((f.ref || {})[size] || '').split('–').map(parseFloat);
      if (!parts.length || isNaN(parts[0])) return;
      var lo = parts[0], hi = isNaN(parts[1]) ? parts[0] : parts[1];
      var d = x < lo ? lo - x : (x > hi ? x - hi : 0);
      if (d < dist) { dist = d; best = size; }
    });
    if (!best) return null;
    if (dist > 3) best = x > 40 ? 'XL+' : 'XS';
    return { size: best, basis: f.label };
  }

  function normalise(p) {
    if (!p || typeof p !== 'object') return null;
    var out = {
      id: typeof p.id === 'string' ? p.id.slice(0, 40) : null,
      label: typeof p.label === 'string' && p.label.trim() ? p.label.trim().slice(0, 40) : 'My measurements',
      unit: p.unit === 'cm' ? 'cm' : 'in',
      values: {},
      fit: ['slim', 'regular', 'relaxed'].indexOf(p.fit) >= 0 ? p.fit : 'regular',
      notes: typeof p.notes === 'string' ? p.notes.slice(0, 300) : '',
      heightFt: null, heightIn: null, weight: null,
      updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : null
    };
    var vals = p.values && typeof p.values === 'object' ? p.values : {};
    fields().forEach(function (f) {
      var n = Number(vals[f.id]);
      if (vals[f.id] !== null && vals[f.id] !== '' && isFinite(n) && n >= f.min && n <= f.max) out.values[f.id] = n;
    });
    var ft = Number(p.heightFt), inch = Number(p.heightIn), kg = Number(p.weight);
    if (p.heightFt !== null && p.heightFt !== '' && isFinite(ft) && ft >= 3 && ft <= 7) out.heightFt = Math.round(ft);
    if (p.heightIn !== null && p.heightIn !== '' && isFinite(inch) && inch >= 0 && inch < 12) out.heightIn = Math.round(inch);
    if (p.weight !== null && p.weight !== '' && isFinite(kg) && kg >= 20 && kg <= 250) out.weight = Math.round(kg);
    return out;
  }

  function fitLabel(id) {
    var l = DATA.fits || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i].label;
    return 'Regular';
  }
  function heightText(p) {
    if (!p || !p.heightFt) return '';
    return p.heightFt + '\'' + (p.heightIn ? p.heightIn : 0) + '"';
  }

  /** "Chest 40 · Shoulder 17.5 · …" in the profile's unit, ordered by the schema. ids limits the list. */
  function line(p, ids) {
    if (!p) return '';
    var unit = p.unit || 'in';
    return fields().filter(function (f) {
      return typeof p.values[f.id] === 'number' && (!ids || !ids.length || ids.indexOf(f.id) >= 0);
    }).map(function (f) { return (f.short || f.label) + ' ' + fmt(p.values[f.id], unit); }).join(' · ');
  }
  /** Plain-text sheet for "Copy as text". */
  function sheet(p, brand) {
    if (!p) return '';
    var unit = p.unit || 'in';
    var rows = [(brand ? brand + ' — ' : '') + 'Measurements: ' + (p.label || 'My measurements') + ' (' + (unit === 'cm' ? 'cm' : 'inches') + ')'];
    groups().forEach(function (g) {
      var list = fields().filter(function (f) { return f.group === g.id && typeof p.values[f.id] === 'number'; });
      if (!list.length) return;
      rows.push('');
      rows.push(g.label + ':');
      list.forEach(function (f) { rows.push('• ' + f.label + ': ' + fmt(p.values[f.id], unit)); });
    });
    rows.push('');
    rows.push('Fit preference: ' + fitLabel(p.fit));
    if (p.heightFt) rows.push('Height: ' + heightText(p));
    if (p.weight) rows.push('Weight: ' + p.weight + ' kg');
    if (p.notes) rows.push('Notes: ' + p.notes);
    return rows.join('\n');
  }

  /* ---------- SVG body diagram ---------- */
  var POINTS = {
    neck: '<ellipse cx="120" cy="67" rx="13" ry="4.5" class="bd-ring"/><circle cx="133" cy="67" r="3" class="bd-dot"/>',
    shoulder: '<line x1="74" y1="84" x2="166" y2="84" class="bd-line"/><circle cx="74" cy="84" r="3" class="bd-dot"/><circle cx="166" cy="84" r="3" class="bd-dot"/>',
    chest: '<line x1="80" y1="122" x2="160" y2="122" class="bd-line"/><circle cx="160" cy="122" r="3" class="bd-dot"/>',
    armhole: '<ellipse cx="80" cy="102" rx="8" ry="17" class="bd-ring"/><circle cx="80" cy="85" r="3" class="bd-dot"/>',
    sleeve: '<line x1="70" y1="88" x2="50" y2="246" class="bd-line"/><circle cx="50" cy="246" r="3" class="bd-dot"/>',
    bicep: '<line x1="56" y1="132" x2="76" y2="134" class="bd-line"/><circle cx="56" cy="132" r="3" class="bd-dot"/>',
    wrist: '<line x1="42" y1="240" x2="58" y2="242" class="bd-line"/><circle cx="42" cy="240" r="3" class="bd-dot"/>',
    frontNeck: '<line x1="120" y1="72" x2="120" y2="100" class="bd-line"/><circle cx="120" cy="100" r="3" class="bd-dot"/>',
    backNeck: '<path d="M108 70 Q120 92 132 70" class="bd-line"/><circle cx="120" cy="81" r="3" class="bd-dot"/>',
    waist: '<line x1="88" y1="186" x2="152" y2="186" class="bd-line"/><circle cx="152" cy="186" r="3" class="bd-dot"/>',
    hip: '<line x1="82" y1="236" x2="158" y2="236" class="bd-line"/><circle cx="158" cy="236" r="3" class="bd-dot"/>',
    length: '<line x1="180" y1="84" x2="180" y2="300" class="bd-line"/><circle cx="180" cy="84" r="3" class="bd-dot"/><circle cx="180" cy="300" r="3" class="bd-dot"/>',
    trouserWaist: '<line x1="86" y1="204" x2="154" y2="204" class="bd-line"/><circle cx="86" cy="204" r="3" class="bd-dot"/>',
    thigh: '<line x1="84" y1="272" x2="118" y2="272" class="bd-line"/><circle cx="84" cy="272" r="3" class="bd-dot"/>',
    knee: '<line x1="88" y1="324" x2="116" y2="324" class="bd-line"/><circle cx="88" cy="324" r="3" class="bd-dot"/>',
    bottom: '<line x1="92" y1="402" x2="114" y2="402" class="bd-line"/><circle cx="92" cy="402" r="3" class="bd-dot"/>',
    inseam: '<line x1="117" y1="252" x2="113" y2="400" class="bd-line"/><circle cx="117" cy="252" r="3" class="bd-dot"/>',
    trouserLength: '<line x1="168" y1="204" x2="162" y2="404" class="bd-line"/><circle cx="168" cy="204" r="3" class="bd-dot"/><circle cx="162" cy="404" r="3" class="bd-dot"/>'
  };
  var LABEL_AT = {
    neck: [138, 62], shoulder: [128, 79], chest: [128, 117], armhole: [12, 98], sleeve: [6, 172], bicep: [6, 128], wrist: [6, 262],
    frontNeck: [126, 98], backNeck: [140, 88], waist: [128, 181], hip: [128, 231], length: [186, 196], trouserWaist: [128, 214],
    thigh: [6, 276], knee: [6, 328], bottom: [6, 410], inseam: [122, 330], trouserLength: [170, 300]
  };
  function diagram(opts) {
    opts = opts || {};
    var only = opts.points || null;
    var label = opts.title || 'Body measurement diagram';
    var pts = fields().filter(function (f) { return !only || only.indexOf(f.id) >= 0; }).map(function (f) {
      var at = LABEL_AT[f.id] || [0, 0];
      return '<g class="bd-point" data-point="' + f.id + '">' + (POINTS[f.id] || '') +
        '<text x="' + at[0] + '" y="' + at[1] + '" class="bd-label">' + esc(f.short || f.label) + '</text></g>';
    }).join('');
    return '<svg class="body-diagram" viewBox="0 0 240 430" role="img" aria-label="' + esc(label) + '" focusable="false">' +
      '<title>' + esc(label) + '</title>' +
      '<g class="bd-figure">' +
        '<circle cx="120" cy="38" r="22"/>' +
        '<path d="M110 58 h20 v12 h-20z"/>' +
        '<path d="M74 84 Q120 70 166 84 L162 150 Q156 180 152 196 L158 236 Q160 246 156 252 L84 252 Q80 246 82 236 L88 196 Q84 180 78 150 Z"/>' +
        '<path d="M74 84 Q64 88 62 104 L46 244 Q46 252 52 252 L58 250 L76 140 Z"/>' +
        '<path d="M166 84 Q176 88 178 104 L194 244 Q194 252 188 252 L182 250 L164 140 Z"/>' +
        '<path d="M84 250 L156 250 L158 270 L148 404 L126 404 L120 268 L114 404 L92 404 L82 270 Z"/>' +
      '</g>' +
      '<path class="bd-seam" d="M120 72 V248 M88 196 Q120 204 152 196"/>' +
      pts +
    '</svg>';
  }
  function highlight(root, id) {
    (root || document).querySelectorAll('.bd-point').forEach(function (g) {
      g.classList.toggle('is-active', g.getAttribute('data-point') === id);
    });
  }

  /* ---------- profile editor (shared by /measure and /order) ---------- */
  /**
   * mountEditor(host, opts)
   *   opts.profile: profile object (normalised) — the editor keeps a working copy
   *   opts.required: ids that must be filled (shown with a "needed" mark)
   *   opts.only: optional list of ids to show (others hidden behind "Show all fields")
   *   opts.diagram: element(s) holding a diagram to highlight on focus
   *   opts.onChange(profile): called after every valid change
   *   opts.idPrefix: prefix for input ids (unique per page)
   * Returns { get(), set(profile), validate() -> {ok, errors, firstId}, setUnit(unit), showErrors(errors) }
   */
  function mountEditor(host, opts) {
    opts = opts || {};
    var prefix = opts.idPrefix || 'm';
    var state = normalise(opts.profile || {}) || normalise({});
    var req = opts.required || [];
    var showAll = !opts.only || !opts.only.length;
    var touched = {};

    function inputId(id) { return prefix + '-' + id; }
    function visible(f) { return showAll || opts.only.indexOf(f.id) >= 0 || typeof state.values[f.id] === 'number'; }

    function render() {
      var unit = state.unit;
      var html = '';
      html += '<div class="meas-toolbar">' +
        '<div class="seg" role="radiogroup" aria-label="Units">' +
          '<button type="button" role="radio" class="seg-btn' + (unit === 'in' ? ' is-on' : '') + '" aria-checked="' + (unit === 'in') + '" data-unit="in">Inches</button>' +
          '<button type="button" role="radio" class="seg-btn' + (unit === 'cm' ? ' is-on' : '') + '" aria-checked="' + (unit === 'cm') + '" data-unit="cm">Centimetres</button>' +
        '</div>' +
        '<p class="meas-hint" data-size-hint data-cms-skip></p>' +
      '</div>';
      groups().forEach(function (g) {
        var list = fields().filter(function (f) { return f.group === g.id && visible(f); });
        if (!list.length) return;
        html += '<fieldset class="meas-group"><legend class="meas-legend"><span>' + esc(g.label) + '</span></legend><div class="meas-grid">';
        list.forEach(function (f) {
          var need = req.indexOf(f.id) >= 0;
          var val = fmt(state.values[f.id], unit);
          html += '<div class="field meas-field" data-field-wrap="' + f.id + '">' +
            '<label for="' + inputId(f.id) + '" class="field-label">' + esc(f.label) + (need ? ' <span class="need">needed</span>' : '') + '</label>' +
            '<div class="input-unit"><input id="' + inputId(f.id) + '" class="input" type="text" inputmode="decimal" autocomplete="off" data-field="' + f.id + '" value="' + esc(val) + '" aria-describedby="' + inputId(f.id) + '-help ' + inputId(f.id) + '-err"' + (need ? ' aria-required="true"' : '') + '>' +
            '<span class="unit-tag" aria-hidden="true">' + (unit === 'cm' ? 'cm' : 'in') + '</span></div>' +
            '<p class="field-help" id="' + inputId(f.id) + '-help">' + esc(f.help) + '</p>' +
            '<p class="field-error" id="' + inputId(f.id) + '-err" data-err="' + f.id + '" hidden></p>' +
          '</div>';
        });
        html += '</div></fieldset>';
      });
      if (!showAll) html += '<button type="button" class="link-stitch mt-2" data-show-all>Show all ' + fields().length + ' fields<i data-lucide="plus" class="h-4 w-4" aria-hidden="true"></i></button>';
      html += '<fieldset class="meas-group"><legend class="meas-legend"><span>Fit &amp; notes</span></legend><div class="meas-grid">' +
        '<div class="field"><label for="' + prefix + '-fit" class="field-label">Fit preference</label><select id="' + prefix + '-fit" class="input" data-meta="fit">' +
          (DATA.fits || []).map(function (x) { return '<option value="' + x.id + '"' + (state.fit === x.id ? ' selected' : '') + '>' + esc(x.label + ' — ' + x.note) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><span class="field-label" id="' + prefix + '-h-label">Height <span class="opt">optional, a helper only</span></span><div class="flex gap-2">' +
          '<div class="input-unit flex-1"><input class="input" type="text" inputmode="numeric" aria-label="Height, feet" data-meta="heightFt" value="' + esc(state.heightFt || '') + '"><span class="unit-tag" aria-hidden="true">ft</span></div>' +
          '<div class="input-unit flex-1"><input class="input" type="text" inputmode="numeric" aria-label="Height, inches" data-meta="heightIn" value="' + esc(state.heightIn === null ? '' : state.heightIn) + '"><span class="unit-tag" aria-hidden="true">in</span></div>' +
        '</div></div>' +
        '<div class="field"><label for="' + prefix + '-kg" class="field-label">Weight <span class="opt">optional</span></label><div class="input-unit"><input id="' + prefix + '-kg" class="input" type="text" inputmode="numeric" data-meta="weight" value="' + esc(state.weight || '') + '"><span class="unit-tag" aria-hidden="true">kg</span></div></div>' +
        '<div class="field sm:col-span-2"><label for="' + prefix + '-notes" class="field-label">Notes for the cutter <span class="opt">optional</span></label><textarea id="' + prefix + '-notes" class="input" rows="2" maxlength="300" data-meta="notes" placeholder="For example: prefer a looser fit at the waist, left shoulder slightly lower">' + esc(state.notes) + '</textarea></div>' +
      '</div></fieldset>';
      host.innerHTML = html;
      updateHint();
      Object.keys(touched).forEach(function (id) { showFieldError(id); });
      if (window.Store) window.Store.icons();
    }

    function updateHint() {
      var el = host.querySelector('[data-size-hint]');
      if (!el) return;
      var h = sizeHint(state.values);
      el.innerHTML = h ? '<i data-lucide="sparkles" class="h-4 w-4" aria-hidden="true"></i><span>Closest ready size: <b>' + esc(h.size) + '</b> by ' + esc(h.basis.toLowerCase()) + '. Only a starting point — we cut to your numbers.</span>' :
        '<i data-lucide="info" class="h-4 w-4" aria-hidden="true"></i><span>Values are kept in this browser only.</span>';
      if (window.Store) window.Store.icons();
    }

    var lastErrors = {};
    function showFieldError(id, msg) {
      var p = host.querySelector('[data-err="' + id + '"]');
      var input = host.querySelector('[data-field="' + id + '"]');
      if (msg === undefined) msg = lastErrors[id] || null;
      if (!p || !input) return;
      p.hidden = !msg;
      p.textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      var wrap = input.closest('.field');
      if (wrap) wrap.classList.toggle('has-error', !!msg);
    }

    function onInput(e) {
      var t = e.target;
      if (t.hasAttribute('data-field')) {
        var id = t.getAttribute('data-field');
        var f = field(id);
        var r = check(f, t.value, state.unit, req.indexOf(id) >= 0);
        if (r.value === null) delete state.values[id];
        else state.values[id] = r.value;
        if (e.type === 'change' || touched[id]) {
          touched[id] = true;
          var sane = r.error ? null : sanity(state.values)[id];
          lastErrors[id] = r.error || sane || null;
          showFieldError(id);
        }
        updateHint();
        if (opts.onChange) opts.onChange(get());
      } else if (t.hasAttribute('data-meta')) {
        var k = t.getAttribute('data-meta');
        state[k] = t.value;
        state = normalise(state);
        if (opts.onChange) opts.onChange(get());
      }
    }
    host.addEventListener('input', onInput);
    host.addEventListener('change', onInput);
    host.addEventListener('focusin', function (e) {
      var id = e.target && e.target.getAttribute && e.target.getAttribute('data-field');
      [].concat(opts.diagram || []).forEach(function (d) { if (d) highlight(d, id); });
      if (opts.onFocusField) opts.onFocusField(id);
    });
    host.addEventListener('click', function (e) {
      var u = e.target.closest && e.target.closest('[data-unit]');
      if (u) { setUnit(u.getAttribute('data-unit')); return; }
      if (e.target.closest && e.target.closest('[data-show-all]')) { showAll = true; render(); var first = host.querySelector('[data-field]'); if (first) first.focus(); }
    });

    function setUnit(unit) {
      if (unit !== 'cm' && unit !== 'in') return;
      if (unit === state.unit) return;
      state.unit = unit;
      var active = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-unit') : null;
      render();
      if (active) { var b = host.querySelector('[data-unit="' + unit + '"]'); if (b) b.focus(); }
      if (opts.onChange) opts.onChange(get());
    }
    function get() { return JSON.parse(JSON.stringify(state)); }
    function set(p) { state = normalise(p || {}) || normalise({}); touched = {}; lastErrors = {}; render(); }
    function validateAll() {
      var res = validate(state, req);
      // typed but invalid values (left in inputs) count as errors too
      host.querySelectorAll('[data-field]').forEach(function (inp) {
        var id = inp.getAttribute('data-field');
        var r = check(field(id), inp.value, state.unit, req.indexOf(id) >= 0);
        if (r.error) res.errors[id] = r.error;
      });
      res.ok = !Object.keys(res.errors).length;
      lastErrors = res.errors;
      host.querySelectorAll('[data-field]').forEach(function (inp) { var id = inp.getAttribute('data-field'); touched[id] = true; showFieldError(id); });
      var order = fields().map(function (f) { return f.id; });
      var hidden = Object.keys(res.errors).filter(function (id) { return !host.querySelector('[data-field="' + id + '"]'); });
      if (hidden.length && !showAll) { showAll = true; render(); }
      res.firstId = order.filter(function (id) { return res.errors[id]; })[0] || null;
      res.focus = function () { var el = res.firstId && host.querySelector('[data-field="' + res.firstId + '"]'); if (el) el.focus(); };
      return res;
    }
    function setRequired(ids, only) { req = ids || []; if (only) { opts.only = only; showAll = !only.length; } render(); }

    render();
    return { get: get, set: set, validate: validateAll, setUnit: setUnit, setRequired: setRequired, render: render };
  }

  window.Measure = {
    fields: fields, field: field, groups: groups, required: required,
    toUnit: toUnit, fromUnit: fromUnit, fmt: fmt, parse: parse, check: check, sanity: sanity, validate: validate,
    sizeHint: sizeHint, normalise: normalise, fitLabel: fitLabel, heightText: heightText, line: line, sheet: sheet,
    diagram: diagram, highlight: highlight, mountEditor: mountEditor
  };
})();
