/* ============================================================
   SUI & SUTO ATELIER — style detail (/style?id=…)
   Gallery with hover magnifier and full-screen viewer, fabric
   picker (recommended swatches, all fabrics, bring your own),
   options, live price rail with rush, size hints, tabs, related
   styles and a designed not-found state. Choices are kept in
   the order draft when this style is the one being ordered.
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  var M = window.Measure;
  if (!S) return;
  var D = S.data;
  var C = S.cfg;
  var esc = S.esc;
  var root = document.querySelector('[data-style-root]');
  if (!root) return;

  var id = S.param('id');
  var s = S.style(id);
  var crumb = document.querySelector('[data-crumb]');

  if (!s) {
    if (crumb) crumb.textContent = 'Style not found';
    document.title = 'Style not found — ' + C.brandName;
    var picks = S.styles().filter(function (x) { return x.featured; }).slice(0, 4);
    root.innerHTML = '<div class="empty-state mt-8" role="status"><div class="empty-ico"><i data-lucide="search-x" class="h-6 w-6" aria-hidden="true"></i></div>' +
      '<h1 class="h-card">We could not find that style</h1>' +
      '<p class="text-muted mt-2 mx-auto max-w-[52ch]">The link may be old or the style code mistyped' + (id ? ' (“' + esc(String(id).slice(0, 40)) + '”)' : '') + '. Browse the catalogue or ask us on WhatsApp for something made to your design.</p>' +
      '<div class="mt-6 flex flex-wrap justify-center gap-2"><a href="/styles" class="btn btn-primary">Browse all styles</a><a href="' + esc(S.waUrl('Assalamu alaikum, I am looking for a style I saw on your website.')) + '" class="btn btn-ghost" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>' +
      '<div class="style-grid mt-12">' + picks.map(S.styleCard).join('') + '</div>';
    S.refresh(root);
    return;
  }

  /* ---------- state ---------- */
  var draft = S.draft();
  var isCurrent = draft.styleId === s.id;
  var own = S.ownOnly(s);
  var state = {
    fabricId: own ? 'own' : null,
    options: S.defaultOptions(s),
    rush: false,
    showAllFabrics: false
  };
  if (isCurrent) {
    state.fabricId = draft.fabricId || state.fabricId;
    state.options = S.cleanOptions(s, draft.options);
    state.rush = draft.rush;
  } else if (!own && draft.fabricId && draft.fabricId !== 'own' && S.fabric(draft.fabricId) && !draft.styleId) {
    state.fabricId = draft.fabricId;
  }
  if (state.fabricId && state.fabricId !== 'own' && S.fabric(state.fabricId) && (s.recommendedFabrics || []).indexOf(S.fabric(state.fabricId).type) < 0) state.showAllFabrics = true;

  var cat = S.category(s.category);
  var metres = S.metresFor(s);
  document.title = s.name + ' (' + s.code + ') — made to measure from ' + S.money(s.stitchingFrom) + ' | ' + C.brandName;
  if (crumb) crumb.textContent = s.name;
  var gallery = (s.gallery && s.gallery.length ? s.gallery : [s.image]).filter(Boolean);
  var current = 0;

  function persist() {
    if (!isCurrent) return;
    S.saveDraft({ styleId: s.id, fabricId: state.fabricId, options: state.options, rush: state.rush });
  }
  function q() { return S.quote({ styleId: s.id, fabricId: state.fabricId, options: state.options, rush: state.rush }); }

  /* ---------- markup ---------- */
  function galleryHtml() {
    return '<div class="gallery">' +
      '<button type="button" class="gallery-main" data-gallery-main aria-label="Open full-screen photo viewer">' +
        '<img class="fade-img" src="' + esc(S.photo(gallery[0], 1100)) + '" alt="' + esc(s.name) + ' — photo 1" width="1100" height="1375" data-main-img onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
        '<span class="gallery-zoom-hint"><i data-lucide="maximize-2" class="h-3.5 w-3.5" aria-hidden="true"></i>Hover to zoom · click to enlarge</span>' +
      '</button>' +
      (gallery.length > 1 ? '<div class="thumbs" role="group" aria-label="Photos">' + gallery.map(function (g, i) {
        return '<button type="button" class="thumb" data-thumb="' + i + '" aria-label="Show photo ' + (i + 1) + '" aria-current="' + (i === 0) + '"><img src="' + esc(S.photo(g, 200)) + '" alt="" width="200" height="250" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"></button>';
      }).join('') + '</div>' : '') +
    '</div>';
  }

  function fabricPick(f) {
    var cost = Math.round(metres * f.pricePerMetre);
    var on = state.fabricId === f.id;
    return '<button type="button" role="radio" class="fabric-pick" data-fabric="' + esc(f.id) + '" aria-checked="' + on + '"' + (on ? ' tabindex="0"' : '') + '>' +
      S.swatch(f) +
      '<span class="fp-text"><b>' + esc(f.name) + ' · ' + esc(f.color) + '</b><small>' + esc(S.fabricType(f.type).label) + ' · ' + esc(f.width) + '" wide' + (f.inStock ? '' : ' · ask for stock') + '</small></span>' +
      '<span class="fp-price">' + esc(S.money(cost)) + '<small>' + esc(metres) + ' m × ' + esc(S.money(f.pricePerMetre)) + '</small></span>' +
    '</button>';
  }

  function fabricBlock() {
    if (own) {
      return '<div class="picker-block" id="fabric"><div class="picker-head"><h2>Your fabric</h2><span class="chip chip-soft">Service on your own saree</span></div>' +
        '<div class="note-box"><i data-lucide="package-open" class="h-5 w-5" aria-hidden="true"></i><p>This is a finishing service, so there is no fabric to buy. Bring or courier your saree to the studio; we match the fall colour to it.</p></div></div>';
    }
    var rec = S.fabrics().filter(function (f) { return (s.recommendedFabrics || []).indexOf(f.type) >= 0; });
    var others = S.fabrics().filter(function (f) { return rec.indexOf(f) < 0; });
    var ownOn = state.fabricId === 'own';
    return '<div class="picker-block" id="fabric">' +
      '<div class="picker-head"><h2>Choose fabric</h2><span class="text-sm text-muted">' + esc(metres) + ' m needed for a ' + esc(cat.label.toLowerCase()) + ' (44" fabric)</span></div>' +
      '<div class="swatch-row mb-4" role="group" aria-label="Recommended fabric swatches">' + rec.map(function (f) {
        return '<button type="button" class="swatch-btn" data-fabric="' + esc(f.id) + '" aria-pressed="' + (state.fabricId === f.id) + '" aria-label="' + esc(f.name + ', ' + f.color) + '" title="' + esc(f.name + ' · ' + f.color) + '">' + S.swatch(f) + '</button>';
      }).join('') + '</div>' +
      '<div class="fabric-picks" role="radiogroup" aria-label="Fabric" data-fabric-group>' +
        rec.map(fabricPick).join('') +
        (state.showAllFabrics ? '<p class="opt-group-label mt-3">Other fabrics</p>' + others.map(fabricPick).join('') : '') +
        '<button type="button" role="radio" class="fabric-pick" data-fabric="own" aria-checked="' + ownOn + '">' + S.swatch(null) +
          '<span class="fp-text"><b>Bring my own fabric</b><small>Fabric cost becomes ৳0 · bring or courier it to the studio</small></span><span class="fp-price">' + esc(S.money(0)) + '</span></button>' +
      '</div>' +
      (state.showAllFabrics ? '' : '<button type="button" class="link-stitch mt-2" data-all-fabrics>Show all ' + S.fabrics().length + ' fabrics<i data-lucide="plus" class="h-4 w-4" aria-hidden="true"></i></button>') +
      '<div class="note-box own-note" data-own-note' + (ownOn ? '' : ' hidden') + '><i data-lucide="info" class="h-5 w-5" aria-hidden="true"></i><p>Bring at least ' + esc(metres) + ' m of 44" fabric (a little more for wide or patterned cloth). We check the length when it arrives and tell you on WhatsApp if anything else is needed, such as lining.</p></div>' +
      '<p class="field-error mt-3" data-fabric-error hidden>Choose a fabric or “Bring my own fabric” to continue.</p>' +
    '</div>';
  }

  function optionsBlock() {
    var groups = S.optionsFor(s);
    if (!groups.length) return '';
    return '<div class="picker-block" id="options"><div class="picker-head"><h2>Options</h2><span class="text-sm text-muted">Prices are added to the stitching charge</span></div>' +
      groups.map(function (g) {
        var single = g.group.single;
        var gid = 'og-' + g.group.id;
        var items = g.items.map(function (o) {
          var on = state.options.indexOf(o.id) >= 0;
          return '<button type="button" class="opt-pill" data-option="' + esc(o.id) + '" data-group="' + esc(g.group.id) + '" ' + (single ? 'role="radio" aria-checked="' + on + '"' : 'aria-pressed="' + on + '"') + ' title="' + esc(o.note || '') + '">' +
            '<span class="tick" aria-hidden="true"></span>' + esc(o.label) + ' <span class="opt-price">' + (o.price ? '+' + esc(S.money(o.price)) : 'free') + '</span></button>';
        }).join('');
        if (single && g.group.optional) {
          var none = !g.items.some(function (o) { return state.options.indexOf(o.id) >= 0; });
          items = '<button type="button" class="opt-pill" data-option="" data-group="' + esc(g.group.id) + '" role="radio" aria-checked="' + none + '"><span class="tick" aria-hidden="true"></span>None <span class="opt-price">free</span></button>' + items;
        }
        return '<div class="opt-group"><p class="opt-group-label" id="' + gid + '">' + esc(g.group.label) + '</p><div class="opt-row" ' + (single ? 'role="radiogroup"' : 'role="group"') + ' aria-labelledby="' + gid + '">' + items + '</div></div>';
      }).join('') + '</div>';
  }

  function sizeHintsBlock() {
    if (!M) return '';
    var ids = M.required(s.category).filter(function (fid) { var f = M.field(fid); return f && f.ref; }).slice(0, 5);
    if (!ids.length) return '<div class="picker-block"><div class="picker-head"><h2>Measurements</h2></div><p class="text-soft m-0">No body measurements are needed for this service. Tell us the saree length if it is unusually long or short.</p></div>';
    return '<div class="picker-block"><div class="picker-head"><h2>Size hints</h2><span class="text-sm text-muted">Reference ranges in inches</span></div>' +
      '<div class="size-hints" role="table" aria-label="Ready-size reference ranges"><span class="h" role="columnheader">Measurement</span><span class="h" role="columnheader">S</span><span class="h" role="columnheader">M</span><span class="h" role="columnheader">L</span>' +
      ids.map(function (fid) { var f = M.field(fid); return '<span role="cell">' + esc(f.label) + '</span><span class="v" role="cell">' + esc(f.ref.S) + '</span><span class="v" role="cell">' + esc(f.ref.M) + '</span><span class="v" role="cell">' + esc(f.ref.L) + '</span>'; }).join('') +
      '</div><p class="field-help mt-3">Ready sizes are only a starting point. We cut to your own measurements — the next step asks for ' + ids.length + '+ of them, with a guide.</p></div>';
  }

  function railHtml() {
    return '<aside class="price-rail mt-2" aria-label="Price estimate" data-rail>' +
      '<div class="flex items-center justify-between gap-3"><h2 class="rail-title">Your estimate</h2><span class="chip chip-soft" data-rail-days></span></div>' +
      '<dl class="breakdown" data-breakdown></dl>' +
      '<label class="rush-toggle" data-rush-wrap><input type="checkbox" data-rush><span><b>Rush order (+' + esc((C.charges || {}).rushPercent) + '%)</b><small data-rush-text></small></span></label>' +
      '<button type="button" class="btn btn-primary btn-lg w-full mt-5" data-continue>Continue to measurements<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></button>' +
      '<p class="field-help mt-3 text-center">Stitching prices are “from” prices. The studio confirms the final price, measurements and date on WhatsApp before anything starts.</p>' +
      (draft.styleId && !isCurrent ? '<p class="note-box mt-4"><i data-lucide="info" class="h-4 w-4" aria-hidden="true"></i><span>Your current order is for <b>' + esc((S.style(draft.styleId) || {}).name || '') + '</b>. Continuing replaces it with this style; your measurements stay saved.</span></p>' : '') +
    '</aside>';
  }

  function tabsHtml() {
    var tabs = [
      ['details', 'What’s included', '<ul class="includes">' + (s.includes || []).map(function (x) { return '<li><i data-lucide="check" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>'],
      ['care', 'Care', '<p class="text-soft m-0">' + esc(s.care || '') + '</p><a href="/policy#care" class="link-stitch mt-2">Full fabric care guide<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>'],
      ['fit', 'Fit & alterations', '<p class="text-soft m-0">We cut with extra seam allowance so the piece can be let out later. ' + ((C.charges || {}).alterationFree ? 'Your first alteration within 14 days is free. ' : '') + 'We never promise an exact fit before the studio has confirmed your measurements.</p><a href="/policy#measurement" class="link-stitch mt-2">Measurement &amp; fit policy<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>']
    ];
    return '<div class="picker-block"><div class="ptabs" role="tablist" aria-label="More about this style">' + tabs.map(function (t, i) {
      return '<button type="button" class="ptab" role="tab" id="tab-' + t[0] + '" aria-controls="panel-' + t[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>' + tabs.map(function (t, i) {
      return '<div class="ptab-panel" role="tabpanel" id="panel-' + t[0] + '" aria-labelledby="tab-' + t[0] + '"' + (i === 0 ? '' : ' hidden') + '>' + t[2] + '</div>';
    }).join('') + '</div>';
  }

  function render() {
    root.innerHTML = '<div class="detail-grid">' + galleryHtml() +
      '<div class="min-w-0">' +
        '<div class="detail-head"><a class="chip" href="/styles?cat=' + encodeURIComponent(s.category) + '">' + esc(cat.label) + '</a><span class="code-pill">' + esc(s.code) + '</span>' + (s.isNew ? '<span class="chip chip-new">New</span>' : '') + '</div>' +
        '<h1 class="detail-title">' + esc(s.name) + '</h1>' +
        '<p class="detail-bn" lang="bn">' + esc(s.nameBn) + '</p>' +
        '<dl class="detail-facts"><div><dt>Stitching</dt><dd>from ' + esc(S.money(s.stitchingFrom)) + '</dd></div><div><dt>Ready in</dt><dd>~' + esc(S.baseDays(s)) + ' days</dd></div><div><dt>Fabric</dt><dd>' + (own ? 'Yours' : esc(metres) + ' m') + '</dd></div></dl>' +
        '<p class="lede">' + esc(s.summary) + '</p>' +
        '<p class="text-sm text-muted mt-3">Stitching range ' + esc(S.money(s.stitchingFrom)) + '–' + esc(S.money(s.stitchingTo)) + ' depending on detail; the estimate uses the “from” price.</p>' +
        fabricBlock() + optionsBlock() + railHtml() + sizeHintsBlock() + tabsHtml() +
      '</div></div>';
    S.paintSwatches(root);
    S.refresh(root);
    updatePrice();
  }

  function updatePrice() {
    var x = q();
    var bd = root.querySelector('[data-breakdown]');
    if (!bd) return;
    var rows = '<div><dt>Stitching <small>' + esc(s.code) + ' · from price</small></dt><dd>' + esc(S.money(x.stitching)) + '</dd></div>';
    if (own) rows += '<div class="muted-row"><dt>Fabric <small>your own</small></dt><dd>' + esc(S.money(0)) + '</dd></div>';
    else if (x.own) rows += '<div><dt>Fabric <small>bringing my own</small></dt><dd>' + esc(S.money(0)) + '</dd></div>';
    else if (x.fabric) rows += '<div><dt>Fabric <small>' + esc(x.metres) + ' m × ' + esc(S.money(x.fabric.pricePerMetre)) + ' · ' + esc(x.fabric.name) + '</small></dt><dd>' + esc(S.money(x.fabricCost)) + '</dd></div>';
    else rows += '<div class="muted-row"><dt>Fabric <small>not chosen yet</small></dt><dd>—</dd></div>';
    rows += '<div><dt>Options <small>' + (x.options.length ? esc(x.options.map(function (o) { return o.label; }).join(', ')) : 'none') + '</small></dt><dd>' + esc(S.money(x.optionsCost)) + '</dd></div>';
    if (x.rush) rows += '<div><dt>Rush <small>' + esc((C.charges || {}).rushPercent) + '% of stitching + options</small></dt><dd>' + esc(S.money(x.rushCost)) + '</dd></div>';
    rows += '<div class="total"><dt>Estimate</dt><dd data-total>' + esc(S.money(x.subtotal)) + '</dd></div>';
    rows += '<div class="muted-row"><dt>Delivery</dt><dd>added at checkout step</dd></div>';
    bd.innerHTML = rows;
    var days = root.querySelector('[data-rail-days]');
    if (days) days.textContent = 'Ready ~' + S.formatDate(x.ready);
    var rush = root.querySelector('[data-rush]');
    var wrap = root.querySelector('[data-rush-wrap]');
    var rushText = root.querySelector('[data-rush-text]');
    if (rush) {
      rush.checked = x.rush;
      rush.disabled = !x.rushAvailable;
      wrap.classList.toggle('is-disabled', !x.rushAvailable);
      rushText.textContent = x.rushAvailable ? 'Aim for about ' + (C.timelines || {}).rushDays + ' days instead of ' + S.baseDays(s) + '. Subject to availability.' : (s.category === 'bridal' ? 'Bridal pieces need two fittings, so rush is not available.' : 'This piece is already quick; rush is not needed.');
    }
    var sticky = document.querySelector('[data-sticky-price]');
    if (sticky) sticky.textContent = S.money(x.subtotal);
    var ownNote = root.querySelector('[data-own-note]');
    if (ownNote) ownNote.hidden = state.fabricId !== 'own';
  }

  function syncPicks() {
    root.querySelectorAll('[data-fabric]').forEach(function (b) {
      var on = b.getAttribute('data-fabric') === state.fabricId;
      b.setAttribute(b.hasAttribute('aria-pressed') ? 'aria-pressed' : 'aria-checked', on ? 'true' : 'false');
    });
    root.querySelectorAll('[data-option]').forEach(function (b) {
      var oid = b.getAttribute('data-option');
      if (!oid) return;
      var on = state.options.indexOf(oid) >= 0;
      b.setAttribute(b.hasAttribute('aria-pressed') ? 'aria-pressed' : 'aria-checked', on ? 'true' : 'false');
    });
    root.querySelectorAll('[data-option=""]').forEach(function (b) {
      var g = b.getAttribute('data-group');
      var any = S.optionsFor(s).some(function (x) { return x.group.id === g && x.items.some(function (o) { return state.options.indexOf(o.id) >= 0; }); });
      b.setAttribute('aria-checked', any ? 'false' : 'true');
    });
    var err = root.querySelector('[data-fabric-error]');
    if (err && state.fabricId) err.hidden = true;
  }

  function chooseOption(btn) {
    var oid = btn.getAttribute('data-option');
    var gid = btn.getAttribute('data-group');
    var group = S.byId(D.optionGroups, gid);
    if (!group) return;
    if (group.single) {
      var inGroup = (D.options || []).filter(function (o) { return o.group === gid; }).map(function (o) { return o.id; });
      state.options = state.options.filter(function (x) { return inGroup.indexOf(x) < 0; });
      if (oid) state.options.push(oid);
    } else {
      var i = state.options.indexOf(oid);
      if (i >= 0) state.options.splice(i, 1); else state.options.push(oid);
    }
    state.options = S.cleanOptions(s, state.options);
    syncPicks(); updatePrice(); persist();
  }

  function setMain(i) {
    current = (i + gallery.length) % gallery.length;
    var img = root.querySelector('[data-main-img]');
    if (img) { img.src = S.photo(gallery[current], 1100); img.alt = s.name + ' — photo ' + (current + 1); }
    root.querySelectorAll('[data-thumb]').forEach(function (t) { t.setAttribute('aria-current', Number(t.getAttribute('data-thumb')) === current ? 'true' : 'false'); });
  }
  function viewer(i) {
    var v = document.getElementById('viewer');
    if (!v) return;
    current = (i + gallery.length) % gallery.length;
    var img = v.querySelector('[data-viewer-img]');
    img.src = S.photo(gallery[current], 1600);
    img.alt = s.name + ' — photo ' + (current + 1) + ' of ' + gallery.length;
    v.querySelector('[data-viewer-count]').textContent = (current + 1) + ' / ' + gallery.length;
    v.querySelectorAll('[data-viewer-step]').forEach(function (b) { b.hidden = gallery.length < 2; });
  }

  function cont(trigger) {
    if (!state.fabricId) {
      var err = root.querySelector('[data-fabric-error]');
      if (err) err.hidden = false;
      var block = document.getElementById('fabric');
      if (block) { try { block.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { block.scrollIntoView(); } }
      var first = root.querySelector('.fabric-pick');
      if (first) first.focus({ preventScroll: true });
      S.toast('Choose a fabric or “Bring my own fabric” first', 'error');
      return;
    }
    S.saveDraft({ styleId: s.id, fabricId: state.fabricId, options: state.options, rush: state.rush });
    window.location.href = '/order?style=' + encodeURIComponent(s.id);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var fb = t.closest('[data-fabric]');
    if (fb && root.contains(fb)) {
      state.fabricId = fb.getAttribute('data-fabric');
      syncPicks(); updatePrice(); persist();
      return;
    }
    var op = t.closest('[data-option]');
    if (op && root.contains(op)) { chooseOption(op); return; }
    if (t.closest('[data-all-fabrics]')) {
      state.showAllFabrics = true;
      var y = window.scrollY;
      render();
      window.scrollTo(0, y);
      var next = root.querySelectorAll('.fabric-pick')[(s.recommendedFabrics || []).length ? S.fabrics().filter(function (f) { return s.recommendedFabrics.indexOf(f.type) >= 0; }).length : 0];
      if (next) next.focus({ preventScroll: true });
      return;
    }
    var th = t.closest('[data-thumb]');
    if (th) { setMain(Number(th.getAttribute('data-thumb'))); return; }
    if (t.closest('[data-gallery-main]')) { viewer(current); S.openOverlay('viewer', t.closest('[data-gallery-main]')); return; }
    var vs = t.closest('[data-viewer-step]');
    if (vs) { viewer(current + Number(vs.getAttribute('data-viewer-step'))); setMain(current); return; }
    if (t.closest('[data-continue]')) { cont(t.closest('[data-continue]')); return; }
    var tab = t.closest('.ptab');
    if (tab) selectTab(tab);
  });
  function selectTab(tab) {
    var list = tab.parentNode.querySelectorAll('.ptab');
    list.forEach(function (b) {
      var on = b === tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('ptab') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var tabs = Array.prototype.slice.call(t.parentNode.querySelectorAll('.ptab'));
      var i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
      var next = tabs[(i + tabs.length) % tabs.length];
      next.focus(); selectTab(next); e.preventDefault();
    }
    if (S.isOpen('viewer') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      viewer(current + (e.key === 'ArrowRight' ? 1 : -1)); setMain(current);
    }
  });
  root.addEventListener('change', function (e) {
    if (e.target.hasAttribute && e.target.hasAttribute('data-rush')) { state.rush = e.target.checked; updatePrice(); persist(); }
  });
  /* hover magnifier (fine pointers only) */
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.addEventListener('mousemove', function (e) {
    if (!fine) return;
    var main = e.target.closest && e.target.closest('[data-gallery-main]');
    if (!main) return;
    var r = main.getBoundingClientRect();
    var img = main.querySelector('img');
    img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    main.classList.add('is-zoom');
  });
  root.addEventListener('mouseout', function (e) {
    var main = e.target.closest && e.target.closest('[data-gallery-main]');
    if (main && !main.contains(e.relatedTarget)) main.classList.remove('is-zoom');
  });

  render();

  /* related styles: same category, then shared occasion */
  (function () {
    var wrap = document.querySelector('[data-related-wrap]');
    var host = document.querySelector('[data-related]');
    if (!wrap || !host) return;
    var same = S.styles().filter(function (x) { return x.id !== s.id && x.category === s.category; });
    var near = S.styles().filter(function (x) { return x.id !== s.id && x.category !== s.category && (x.occasion || []).some(function (o) { return (s.occasion || []).indexOf(o) >= 0; }); });
    var list = same.concat(near).slice(0, 4);
    if (!list.length) return;
    host.innerHTML = list.map(S.styleCard).join('');
    wrap.hidden = false;
    S.refresh(wrap);
  })();

  /* sticky bottom bar */
  var bar = document.querySelector('[data-sticky]');
  if (bar) { bar.hidden = false; document.body.classList.add('has-sticky'); }

  /* honour #fabric / #options after the render */
  if (window.location.hash) {
    var target = document.getElementById(window.location.hash.slice(1));
    if (target) window.setTimeout(function () { try { target.scrollIntoView({ block: 'start' }); } catch (err) { /* ignore */ } }, 60);
  }
})();
