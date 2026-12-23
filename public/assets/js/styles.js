/* ============================================================
   SUI & SUTO ATELIER — style catalogue (window.Catalogue)
   Category tabs, search with a removable chip, occasion /
   silhouette / sleeve / price-band filters, sort, live count,
   "nothing found" state and "Show more". Used on the landing
   page and on /styles (which also keeps filters in the URL).
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  if (!S) return;
  var D = S.data;
  var esc = S.esc;

  function bandOf(price) {
    var bands = D.priceBands || [];
    for (var i = 0; i < bands.length; i++) if (price >= bands[i].min && price <= bands[i].max) return bands[i].id;
    return '';
  }
  function labelOf(list, id) { var x = S.byId(list, id); return x ? x.label : id; }
  function selectHtml(id, label, list, value) {
    return '<div class="field"><label class="field-label" for="' + id + '">' + esc(label) + '</label><select id="' + id + '" class="input" data-filter="' + id.split('-').pop() + '">' +
      '<option value="">Any</option>' +
      list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === value ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') +
      '</select></div>';
  }

  function mount(host, opts) {
    if (!host) return null;
    opts = opts || {};
    var pageSize = Number(host.getAttribute('data-page-size')) || opts.pageSize || 9;
    var syncUrl = !!opts.syncUrl;
    var uidp = 'cat' + Math.random().toString(36).slice(2, 6);
    var state = { cat: '', q: '', occasion: '', silhouette: '', sleeve: '', band: '', sort: 'featured', shown: pageSize };

    if (syncUrl) {
      var p = function (k) { return S.param(k) || ''; };
      if (S.byId(D.categories, p('cat'))) state.cat = p('cat');
      state.q = p('q').slice(0, 60);
      if (S.byId(D.occasions, p('occasion'))) state.occasion = p('occasion');
      if (S.byId(D.silhouettes, p('silhouette'))) state.silhouette = p('silhouette');
      if (S.byId(D.sleeves, p('sleeve'))) state.sleeve = p('sleeve');
      if (S.byId(D.priceBands, p('band'))) state.band = p('band');
      if (['featured', 'price-asc', 'price-desc', 'name', 'fastest'].indexOf(p('sort')) >= 0) state.sort = p('sort');
    }

    function counts() {
      var c = {};
      S.styles().forEach(function (s) { c[s.category] = (c[s.category] || 0) + 1; });
      return c;
    }

    function shell() {
      var c = counts();
      host.innerHTML =
        '<div class="tabs-row" role="group" aria-label="Category">' +
          '<button type="button" class="tab-btn" data-cat="" aria-pressed="false">All <span class="tab-count">' + S.styles().length + '</span></button>' +
          (D.categories || []).map(function (cat) {
            return '<button type="button" class="tab-btn" data-cat="' + esc(cat.id) + '" aria-pressed="false">' + esc(cat.label) + ' <span class="tab-count">' + (c[cat.id] || 0) + '</span></button>';
          }).join('') +
        '</div>' +
        '<form class="toolbar" role="search" aria-label="Filter styles" data-toolbar>' +
          '<div class="field"><label class="field-label" for="' + uidp + '-q">Search</label><div class="search-box"><i data-lucide="search" class="h-4 w-4" aria-hidden="true"></i>' +
            '<input id="' + uidp + '-q" class="input" type="search" placeholder="Panjabi, PNJ-04, bridal…" autocomplete="off" data-filter="q" value="' + esc(state.q) + '"></div></div>' +
          selectHtml(uidp + '-occasion', 'Occasion', D.occasions || [], state.occasion) +
          selectHtml(uidp + '-silhouette', 'Silhouette', D.silhouettes || [], state.silhouette) +
          selectHtml(uidp + '-sleeve', 'Sleeve', D.sleeves || [], state.sleeve) +
          selectHtml(uidp + '-band', 'Stitching price', D.priceBands || [], state.band) +
        '</form>' +
        '<div class="result-bar">' +
          '<div class="flex flex-wrap items-center gap-3"><p class="result-count" aria-live="polite" data-count></p><div class="active-chips" data-chips></div></div>' +
          '<div class="flex items-center gap-2"><label class="text-sm text-muted" for="' + uidp + '-sort">Sort</label>' +
            '<select id="' + uidp + '-sort" class="input !min-h-[44px] !w-auto" data-filter="sort">' +
              [['featured', 'Featured'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['fastest', 'Fastest ready'], ['name', 'Name A–Z']].map(function (o) {
                return '<option value="' + o[0] + '"' + (state.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
              }).join('') +
            '</select></div>' +
        '</div>' +
        '<div class="style-grid" data-grid></div>' +
        '<div class="more-row" data-more-row><button type="button" class="btn btn-ghost" data-more>Show more styles</button></div>';
    }

    function filtered() {
      var q = state.q.trim().toLowerCase();
      var list = S.styles().filter(function (s) {
        if (state.cat && s.category !== state.cat) return false;
        if (state.occasion && (s.occasion || []).indexOf(state.occasion) < 0) return false;
        if (state.silhouette && s.silhouette !== state.silhouette) return false;
        if (state.sleeve && s.sleeve !== state.sleeve) return false;
        if (state.band && bandOf(s.stitchingFrom) !== state.band) return false;
        if (q) {
          var hay = [s.name, s.nameBn, s.code, s.summary, S.category(s.category).label].concat(s.recommendedFabrics || []).join(' ').toLowerCase();
          var words = q.split(/\s+/);
          for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
        }
        return true;
      });
      var idx = {};
      S.styles().forEach(function (s, i) { idx[s.id] = i; });
      list.sort(function (a, b) {
        if (state.sort === 'price-asc') return a.stitchingFrom - b.stitchingFrom;
        if (state.sort === 'price-desc') return b.stitchingFrom - a.stitchingFrom;
        if (state.sort === 'name') return a.name.localeCompare(b.name);
        if (state.sort === 'fastest') return S.baseDays(a) - S.baseDays(b) || a.stitchingFrom - b.stitchingFrom;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || idx[a.id] - idx[b.id];
      });
      return list;
    }

    function chip(key, label) {
      return '<button type="button" class="chip chip-x" data-clear="' + key + '" aria-label="Remove filter: ' + esc(label) + '">' + esc(label) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>';
    }

    function update() {
      host.querySelectorAll('[data-cat]').forEach(function (b) {
        var on = b.getAttribute('data-cat') === state.cat;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var list = filtered();
      var grid = host.querySelector('[data-grid]');
      var total = S.styles().length;
      host.querySelector('[data-count]').innerHTML = '<b>' + list.length + '</b> of ' + total + ' styles';
      var chips = [];
      if (state.q.trim()) chips.push(chip('q', '“' + state.q.trim() + '”'));
      if (state.cat) chips.push(chip('cat', S.category(state.cat).label));
      if (state.occasion) chips.push(chip('occasion', labelOf(D.occasions, state.occasion)));
      if (state.silhouette) chips.push(chip('silhouette', labelOf(D.silhouettes, state.silhouette)));
      if (state.sleeve) chips.push(chip('sleeve', labelOf(D.sleeves, state.sleeve)));
      if (state.band) chips.push(chip('band', labelOf(D.priceBands, state.band)));
      if (chips.length > 1) chips.push('<button type="button" class="link-stitch !min-h-[36px] text-sm" data-reset>Reset all</button>');
      host.querySelector('[data-chips]').innerHTML = chips.join('');

      if (!list.length) {
        grid.innerHTML = '<div class="empty-state col-span-full" role="status"><div class="empty-ico"><i data-lucide="scissors" class="h-6 w-6" aria-hidden="true"></i></div>' +
          '<h3 class="h-card">Nothing on the cutting table</h3><p class="text-muted mt-2">No style matches these filters. Try another category or clear the search.</p>' +
          '<div class="mt-5 flex flex-wrap justify-center gap-2"><button type="button" class="btn btn-primary btn-sm" data-reset>Reset filters</button>' +
          '<a class="btn btn-ghost btn-sm" href="' + esc(S.waUrl('Assalamu alaikum, I am looking for a style that is not on your website.')) + '" target="_blank" rel="noopener">Ask for a custom style</a></div></div>';
      } else {
        grid.innerHTML = list.slice(0, state.shown).map(S.styleCard).join('');
      }
      var moreRow = host.querySelector('[data-more-row]');
      moreRow.hidden = list.length <= state.shown;
      var more = host.querySelector('[data-more]');
      if (more) more.textContent = 'Show more styles (' + Math.max(0, list.length - state.shown) + ' more)';
      S.refresh(grid);
      if (syncUrl) syncToUrl();
    }

    function syncToUrl() {
      try {
        var params = new URLSearchParams();
        ['cat', 'q', 'occasion', 'silhouette', 'sleeve', 'band'].forEach(function (k) { if (state[k] && String(state[k]).trim()) params.set(k, String(state[k]).trim()); });
        if (state.sort !== 'featured') params.set('sort', state.sort);
        var qs = params.toString();
        window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
      } catch (err) { /* ignore */ }
    }

    function reset() {
      state.cat = ''; state.q = ''; state.occasion = ''; state.silhouette = ''; state.sleeve = ''; state.band = ''; state.shown = pageSize;
      host.querySelectorAll('[data-filter]').forEach(function (el) { if (el.getAttribute('data-filter') !== 'sort') el.value = ''; });
      update();
    }

    shell();
    var timer;
    host.addEventListener('input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-filter');
      if (k !== 'q') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { state.q = e.target.value.slice(0, 60); state.shown = pageSize; update(); }, 120);
    });
    host.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-filter');
      if (!k || k === 'q') return;
      state[k] = e.target.value;
      state.shown = pageSize;
      update();
    });
    host.addEventListener('submit', function (e) { e.preventDefault(); });
    host.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var cat = t.closest('[data-cat]');
      if (cat) { state.cat = cat.getAttribute('data-cat'); state.shown = pageSize; update(); return; }
      var clear = t.closest('[data-clear]');
      if (clear) {
        var k = clear.getAttribute('data-clear');
        state[k] = '';
        var input = host.querySelector('[data-filter="' + k + '"]');
        if (input) input.value = '';
        state.shown = pageSize;
        update();
        var focusTo = host.querySelector('[data-filter="q"]');
        if (focusTo) focusTo.focus();
        return;
      }
      if (t.closest('[data-reset]')) { reset(); return; }
      if (t.closest('[data-more]')) {
        var before = state.shown;
        state.shown += pageSize;
        update();
        var cards = host.querySelectorAll('.style-card a.style-card-media');
        if (cards[before]) cards[before].focus();
      }
    });
    update();
    return { state: state, update: update, filtered: filtered, reset: reset };
  }

  window.Catalogue = { mount: mount };

  if (document.body.getAttribute('data-page') === 'styles') {
    window.Catalogue.instance = mount(document.querySelector('[data-catalogue]'), { syncUrl: true });
  }
})();
