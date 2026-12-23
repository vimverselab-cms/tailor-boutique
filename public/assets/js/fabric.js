/* ============================================================
   SUI & SUTO ATELIER — fabric library (/fabric)
   Type / colour family / price band filters, search with a
   removable chip, sort, live count, empty state, show more,
   detail drawer (swatch, close-up, drape, care, metres for the
   chosen style) and "Use in my order".
   URL: /fabric?type=silk · /fabric?id=katan-navy · /fabric?new=1
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  if (!S) return;
  var D = S.data;
  var esc = S.esc;
  var grid = document.querySelector('[data-fabric-grid]');
  if (!grid) return;
  var toolbar = document.querySelector('[data-fabric-toolbar]');
  var PAGE = 9;
  var state = { q: '', type: '', family: '', band: '', sort: 'featured', newOnly: false, shown: PAGE };

  if (S.byId(D.fabricTypes, S.param('type'))) state.type = S.param('type');
  if (S.byId(D.colorFamilies, S.param('family'))) state.family = S.param('family');
  if (S.param('new') === '1') state.newOnly = true;

  function bandOf(p) {
    var l = D.fabricBands || [];
    for (var i = 0; i < l.length; i++) if (p >= l[i].min && p <= l[i].max) return l[i].id;
    return '';
  }
  function sel(id, label, key, list) {
    return '<div class="field"><label class="field-label" for="' + id + '">' + esc(label) + '</label><select id="' + id + '" class="input" data-ff="' + key + '"><option value="">Any</option>' +
      list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (state[key] === x.id ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select></div>';
  }
  toolbar.innerHTML =
    '<div class="field"><label class="field-label" for="fq">Search</label><div class="search-box"><i data-lucide="search" class="h-4 w-4" aria-hidden="true"></i><input id="fq" class="input" type="search" placeholder="Jamdani, navy, endi…" autocomplete="off" data-ff="q"></div></div>' +
    sel('ftype', 'Type', 'type', D.fabricTypes || []) +
    sel('ffam', 'Colour family', 'family', D.colorFamilies || []) +
    sel('fband', 'Price per metre', 'band', D.fabricBands || []) +
    '<label class="check self-end" for="fstock"><input id="fstock" type="checkbox" data-ff="stock"><span>In stock only <small class="text-muted">(sample)</small></span></label>';
  document.querySelector('[data-fabric-sort]').innerHTML = '<label class="text-sm text-muted" for="fsort">Sort</label><select id="fsort" class="input !min-h-[44px] !w-auto" data-ff="sort">' +
    [['featured', 'Featured'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name A–Z']].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>';

  function list() {
    var q = state.q.trim().toLowerCase();
    var out = S.fabrics().filter(function (f) {
      if (state.type && f.type !== state.type) return false;
      if (state.family && f.family !== state.family) return false;
      if (state.band && bandOf(f.pricePerMetre) !== state.band) return false;
      if (state.stock && !f.inStock) return false;
      if (state.newOnly && !f.isNew) return false;
      if (q) {
        var hay = [f.name, f.nameBn, f.type, f.color, f.note, S.fabricType(f.type).label].join(' ').toLowerCase();
        var words = q.split(/\s+/);
        for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
      }
      return true;
    });
    var idx = {};
    S.fabrics().forEach(function (f, i) { idx[f.id] = i; });
    out.sort(function (a, b) {
      if (state.sort === 'price-asc') return a.pricePerMetre - b.pricePerMetre;
      if (state.sort === 'price-desc') return b.pricePerMetre - a.pricePerMetre;
      if (state.sort === 'name') return a.name.localeCompare(b.name) || a.color.localeCompare(b.color);
      return idx[a.id] - idx[b.id];
    });
    return out;
  }

  function currentStyle() { return S.style(S.draft().styleId); }
  function card(f) {
    return '<article class="fabric-card" data-reveal>' +
      '<button type="button" class="fabric-media" data-fabric-open="' + esc(f.id) + '" aria-label="Details: ' + esc(f.name + ', ' + f.color) + '">' +
        '<img class="fade-img" src="' + esc(S.photo(f.image, 600)) + '" alt="' + esc(f.name + ' fabric texture') + '" width="600" height="450" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' + S.swatch(f) +
      '</button>' +
      '<div class="fabric-body">' +
        '<div class="flex flex-wrap gap-2">' + (f.inStock ? '<span class="chip chip-stock">In stock · sample</span>' : '<span class="chip chip-out">Ask for stock</span>') + (f.isNew ? '<span class="chip chip-new">New</span>' : '') + '</div>' +
        '<h2 class="fabric-title mt-2">' + esc(f.name) + '</h2>' +
        '<p class="fabric-specs"><span>' + esc(f.color) + '</span><span>' + esc(S.fabricType(f.type).label) + '</span><span>' + esc(f.width) + '" wide</span><span lang="bn" class="bn">' + esc(f.nameBn) + '</span></p>' +
        '<p class="fabric-price">' + esc(S.money(f.pricePerMetre)) + ' <small>per metre</small></p>' +
        '<div class="fabric-actions"><button type="button" class="btn btn-primary btn-sm" data-use-fabric="' + esc(f.id) + '">Use in my order</button><button type="button" class="btn btn-ghost btn-sm" data-fabric-open="' + esc(f.id) + '">Details</button></div>' +
      '</div></article>';
  }
  function chip(key, label) {
    return '<button type="button" class="chip chip-x" data-fclear="' + key + '" aria-label="Remove filter: ' + esc(label) + '">' + esc(label) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>';
  }
  function update() {
    var l = list();
    document.querySelector('[data-fabric-count]').innerHTML = '<b>' + l.length + '</b> of ' + S.fabrics().length + ' fabrics';
    var chips = [];
    if (state.q.trim()) chips.push(chip('q', '“' + state.q.trim() + '”'));
    if (state.type) chips.push(chip('type', S.fabricType(state.type).label));
    if (state.family) chips.push(chip('family', (S.byId(D.colorFamilies, state.family) || {}).label));
    if (state.band) chips.push(chip('band', (S.byId(D.fabricBands, state.band) || {}).label));
    if (state.stock) chips.push(chip('stock', 'In stock'));
    if (state.newOnly) chips.push(chip('newOnly', 'New arrivals'));
    if (chips.length > 1) chips.push('<button type="button" class="link-stitch !min-h-[36px] text-sm" data-freset>Reset all</button>');
    document.querySelector('[data-fabric-chips]').innerHTML = chips.join('');
    if (!l.length) {
      grid.innerHTML = '<div class="empty-state col-span-full" role="status"><div class="empty-ico"><i data-lucide="layers" class="h-6 w-6" aria-hidden="true"></i></div><h3 class="h-card">No fabric on this shelf</h3>' +
        '<p class="text-muted mt-2">' + (state.newOnly ? 'New arrivals are added here as they come in from the weavers. ' : '') + 'Try another type or colour, or bring your own fabric.</p>' +
        '<div class="mt-5"><button type="button" class="btn btn-primary btn-sm" data-freset>Reset filters</button></div></div>';
    } else {
      grid.innerHTML = l.slice(0, state.shown).map(card).join('');
    }
    var row = document.querySelector('[data-fabric-more-row]');
    row.hidden = l.length <= state.shown;
    document.querySelector('[data-fabric-more]').textContent = 'Show more fabrics (' + Math.max(0, l.length - state.shown) + ' more)';
    S.paintSwatches(grid);
    S.refresh(grid);
  }
  function reset() {
    state.q = ''; state.type = ''; state.family = ''; state.band = ''; state.stock = false; state.newOnly = false; state.shown = PAGE;
    toolbar.querySelectorAll('[data-ff]').forEach(function (el) { if (el.type === 'checkbox') el.checked = false; else el.value = ''; });
    update();
  }

  function useFabric(fid) {
    var f = S.fabric(fid);
    if (!f) return;
    var st = currentStyle();
    if (st && S.ownOnly(st)) { S.toast(st.name + ' uses your own saree — no fabric needed', 'error'); return; }
    S.saveDraft({ fabricId: f.id });
    S.toast(st ? f.name + ' (' + f.color + ') added to your ' + st.name + ' order' : f.name + ' saved — now choose a style');
    renderRail();
  }

  function detail(fid, trigger) {
    var f = S.fabric(fid);
    if (!f) return;
    var st = currentStyle();
    var metres = st ? S.metresFor(st) : 0;
    var host = document.querySelector('[data-fabric-detail]');
    document.getElementById('fd-title').textContent = S.fabricType(f.type).label + ' · ' + f.color;
    var needs = st && !S.ownOnly(st) ?
      '<div class="note-box"><i data-lucide="ruler" class="h-5 w-5" aria-hidden="true"></i><p>For your <b>' + esc(st.name) + '</b> you need <b>' + esc(metres) + ' m</b>: ' + esc(metres) + ' × ' + esc(S.money(f.pricePerMetre)) + ' = <b>' + esc(S.money(Math.round(metres * f.pricePerMetre))) + '</b>.</p></div>' :
      '<div class="note-box"><i data-lucide="ruler" class="h-5 w-5" aria-hidden="true"></i><p>Choose a style to see how many metres you need. Typical: panjabi ' + esc(S.cfg.fabric.metresByStyle.panjabi) + ' m, kurti ' + esc(S.cfg.fabric.metresByStyle.kurti) + ' m, blouse ' + esc(S.cfg.fabric.metresByStyle.blouse) + ' m, three-piece ' + esc(S.cfg.fabric.metresByStyle.threepiece) + ' m.</p></div>';
    var styles = S.styles().filter(function (s) { return (s.recommendedFabrics || []).indexOf(f.type) >= 0; }).slice(0, 4);
    host.innerHTML =
      '<div class="drawer-hero"><img class="fade-img" src="' + esc(S.photo(f.image, 1000)) + '" alt="' + esc(f.name + ' fabric, ' + f.color) + '" width="1000" height="625" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' + S.swatch(f, 'swatch-lg') + '</div>' +
      '<div><h2 class="h-card">' + esc(f.name) + ' <span lang="bn" class="bn text-muted text-lg">' + esc(f.nameBn) + '</span></h2><p class="text-soft mt-2 mb-0">' + esc(f.note) + '</p></div>' +
      '<div><p class="opt-group-label">Texture close-up</p><div class="closeup"><img src="' + esc(S.photo(f.image, 800)) + '" alt="Close-up of the ' + esc(f.name.toLowerCase()) + ' weave" width="800" height="267" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"></div></div>' +
      '<dl class="kv"><dt>Colour</dt><dd>' + esc(f.color) + '</dd><dt>Type</dt><dd>' + esc(S.fabricType(f.type).label) + '</dd><dt>Width</dt><dd>' + esc(f.width) + ' inches</dd><dt>Price</dt><dd>' + esc(S.money(f.pricePerMetre)) + ' per metre</dd><dt>Drape</dt><dd>' + esc(f.drape) + '</dd><dt>Care</dt><dd>' + esc(f.care) + '</dd><dt>Stock</dt><dd>' + (f.inStock ? 'In stock (sample data — confirmed on WhatsApp)' : 'Ask us — limited lengths') + '</dd></dl>' +
      needs +
      (styles.length ? '<div><p class="opt-group-label">Good for</p><div class="flex flex-wrap gap-2">' + styles.map(function (s) { return '<a class="chip chip-x" href="/style?id=' + encodeURIComponent(s.id) + '#fabric">' + esc(s.name) + '</a>'; }).join('') + '</div></div>' : '') +
      '<div class="actions-row"><button type="button" class="btn btn-primary" data-use-fabric="' + esc(f.id) + '" data-close-after>Add to order</button><a class="btn btn-ghost" target="_blank" rel="noopener" href="' + esc(S.waUrl('Assalamu alaikum, is ' + f.name + ' (' + f.color + ') available?')) + '"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Ask about stock</a></div>';
    S.paintSwatches(host);
    S.refresh(host);
    S.openOverlay('fabric-drawer', trigger);
  }

  function renderRail() { S.renderMiniRail(document.querySelector('[data-mini-rail]')); }

  var t;
  toolbar.addEventListener('input', function (e) {
    if (e.target.getAttribute('data-ff') !== 'q') return;
    window.clearTimeout(t);
    t = window.setTimeout(function () { state.q = e.target.value.slice(0, 60); state.shown = PAGE; update(); }, 120);
  });
  document.addEventListener('change', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-ff');
    if (!k || k === 'q') return;
    state[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    state.shown = PAGE;
    update();
  });
  toolbar.addEventListener('submit', function (e) { e.preventDefault(); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target : null;
    if (!el) return;
    var use = el.closest('[data-use-fabric]');
    if (use) { useFabric(use.getAttribute('data-use-fabric')); if (use.hasAttribute('data-close-after')) S.closeOverlay('fabric-drawer'); return; }
    var open = el.closest('[data-fabric-open]');
    if (open) { detail(open.getAttribute('data-fabric-open'), open); return; }
    var c = el.closest('[data-fclear]');
    if (c) {
      var k = c.getAttribute('data-fclear');
      state[k] = (k === 'stock' || k === 'newOnly') ? false : '';
      var input = toolbar.querySelector('[data-ff="' + k + '"]');
      if (input) { if (input.type === 'checkbox') input.checked = false; else input.value = ''; }
      state.shown = PAGE;
      update();
      return;
    }
    if (el.closest('[data-freset]')) { reset(); return; }
    if (el.closest('[data-fabric-more]')) {
      var before = state.shown;
      state.shown += PAGE;
      update();
      var cards = grid.querySelectorAll('.fabric-media');
      if (cards[before]) cards[before].focus();
    }
  });

  update();
  renderRail();
  S.onChange(function (what) { if (what === 'draft' || what === 'profile') renderRail(); });
  var pid = S.param('id');
  if (pid && S.fabric(pid)) detail(pid, null);
  else if (pid) S.toast('That fabric is no longer in the library', 'error');
})();
