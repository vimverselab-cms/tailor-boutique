/* ============================================================
   SUI & SUTO ATELIER — landing + studio UI
   Catalogue mount, fabric swatch teaser, measurement teaser
   diagram, tailor cards, timelines table, rush note, review
   slider with "load more", care strip, FAQ accordion and the
   hero measurement card (shows your saved profile if any).
   Every block renders only when its host exists on the page.
   ============================================================ */
(function () {
  'use strict';
  var S = window.Store;
  var M = window.Measure;
  if (!S) return;
  var D = S.data;
  var C = S.cfg;
  var esc = S.esc;
  function $(sel) { return document.querySelector(sel); }

  /* catalogue on the landing page */
  var catHost = $('[data-catalogue]');
  if (catHost && window.Catalogue && document.body.getAttribute('data-page') === 'index') window.Catalogue.mount(catHost, {});

  /* hero measurement card: show the saved profile when there is one */
  (function () {
    var p = S.profile();
    if (!p || !M) return;
    var ids = ['chest', 'length', 'sleeve'];
    if (!ids.every(function (id) { return typeof p.values[id] === 'number'; })) return;
    ids.forEach(function (id) {
      var el = document.querySelector('[data-meas-card="' + id + '"]');
      if (el) el.innerHTML = esc(M.fmt(p.values[id], p.unit)) + '<small>' + (p.unit === 'cm' ? 'cm' : 'in') + '</small>';
    });
    var t = $('[data-meas-card-title]');
    if (t) t.textContent = p.label || 'Your profile';
  })();

  /* marquee: duplicate the items once so the loop is seamless */
  (function () {
    var track = $('[data-marquee]');
    if (!track || track.getAttribute('data-doubled')) return;
    var copy = track.innerHTML;
    var holder = document.createElement('div');
    holder.innerHTML = copy;
    Array.prototype.slice.call(holder.children).forEach(function (el) { el.setAttribute('aria-hidden', 'true'); track.appendChild(el); });
    track.setAttribute('data-doubled', '1');
  })();

  /* fabric swatch teaser: one fabric of each type first, then the rest, 10 in all */
  (function () {
    var host = $('[data-swatch-teaser]');
    if (!host) return;
    var seen = {};
    var first = [], rest = [];
    S.fabrics().forEach(function (f) { if (!seen[f.type]) { seen[f.type] = true; first.push(f); } else rest.push(f); });
    host.innerHTML = first.concat(rest).slice(0, 10).map(function (f) {
      return '<a class="swatch-tile" data-reveal href="/fabric?id=' + encodeURIComponent(f.id) + '">' + S.swatch(f) +
        '<span><b>' + esc(f.name) + '</b><small>' + esc(f.color) + ' · <span lang="bn" class="bn">' + esc(f.nameBn) + '</span></small></span>' +
        '<span class="price-chip">' + esc(S.money(f.pricePerMetre)) + '/m</span></a>';
    }).join('');
    S.paintSwatches(host);
    S.refresh(host);
  })();

  /* measurement teaser: diagram + point chips that highlight */
  (function () {
    var host = $('[data-teaser-diagram]');
    var pointsHost = $('[data-teaser-points]');
    if (!host || !M) return;
    host.innerHTML = M.diagram({ title: 'Where we measure: neck, shoulder, chest, waist, hip, sleeve, length and more' });
    var ids = ['chest', 'shoulder', 'waist', 'sleeve', 'length', 'hip', 'inseam'];
    if (pointsHost) {
      pointsHost.innerHTML = ids.map(function (id) {
        var f = M.field(id);
        return '<button type="button" class="chip chip-x" data-point-btn="' + id + '" aria-pressed="false">' + esc(f.label) + '</button>';
      }).join('');
    }
    var i = 0, timer = null;
    function show(id) {
      M.highlight(host, id);
      if (pointsHost) pointsHost.querySelectorAll('[data-point-btn]').forEach(function (b) {
        var on = b.getAttribute('data-point-btn') === id;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    show(ids[0]);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) timer = window.setInterval(function () { i = (i + 1) % ids.length; show(ids[i]); }, 2600);
    if (pointsHost) pointsHost.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-point-btn]');
      if (!b) return;
      if (timer) { window.clearInterval(timer); timer = null; }
      show(b.getAttribute('data-point-btn'));
    });
  })();

  /* tailor cards */
  (function () {
    var host = $('[data-tailors]');
    if (!host) return;
    var limit = Number(host.getAttribute('data-limit')) || 99;
    host.innerHTML = (D.tailors || []).slice(0, limit).map(function (t) {
      return '<article class="tailor-card" data-reveal><div class="media"><img class="fade-img" src="' + esc(S.photo(t.image, 520)) + '" alt="' + esc(t.name + ', ' + t.role.toLowerCase() + ', at work') + '" width="520" height="520" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"></div>' +
        '<div class="tailor-body"><span class="tailor-years">' + esc(t.years) + ' years at the table</span><h3>' + esc(t.name) + '</h3><p class="tailor-role">' + esc(t.role) + '</p><p class="tailor-spec">' + esc(t.speciality) + '</p></div></article>';
    }).join('');
    S.refresh(host);
  })();

  /* timelines table (one row per category) + rush note */
  (function () {
    var body = $('[data-timeline-rows]');
    if (body) {
      body.innerHTML = (D.categories || []).map(function (cat) {
        var list = S.styles().filter(function (s) { return s.category === cat.id; });
        if (!list.length) return '';
        var days = list.map(S.baseDays);
        var lo = Math.min.apply(null, days), hi = Math.max.apply(null, days);
        var from = Math.min.apply(null, list.map(function (s) { return s.stitchingFrom; }));
        var window_ = cat.id === 'saree' ? 'Collect at the studio, or courier 1–3 days' : 'Dhaka 1–2 days after ready · outside Dhaka 2–4 days';
        return '<tr><td><a class="text-link" href="/styles?cat=' + encodeURIComponent(cat.id) + '">' + esc(cat.label) + '</a> <span lang="bn" class="bn text-muted text-sm">' + esc(cat.labelBn) + '</span></td>' +
          '<td class="num">' + (lo === hi ? lo : lo + '–' + hi) + ' days' + (cat.id === 'bridal' ? ' · 2 fittings' : '') + '</td><td>' + esc(window_) + '</td><td class="num">from ' + esc(S.money(from)) + '</td></tr>';
      }).join('');
    }
    var note = $('[data-rush-note]');
    if (note) {
      var ch = C.charges || {}, t = C.timelines || {};
      note.textContent = 'Rush orders add ' + (ch.rushPercent || 0) + '% to stitching and options and aim for about ' + (t.rushDays || 3) + ' days instead of ' + (t.standardDays || 7) + ', subject to availability. Bridal pieces need about ' + (t.bridalDays || 21) + ' days and two fittings, so they are not taken as rush orders. Delivery: ' + S.money(ch.deliveryInsideDhaka) + ' inside Dhaka, ' + S.money(ch.deliveryOutside) + ' outside Dhaka, free pickup from the studio.';
    }
  })();

  /* reviews: slider + load more */
  (function () {
    var host = $('[data-reviews]');
    if (!host) return;
    var all = (D.reviews || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var shown = Math.min(6, all.length);
    function initials(n) { return String(n).split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
    function render() {
      host.innerHTML = all.slice(0, shown).map(function (r) {
        var d = new Date(r.date);
        return '<article class="review" aria-label="Review by ' + esc(r.name) + '">' + S.stars(r.rating) +
          '<blockquote>“' + esc(r.text) + '”</blockquote>' +
          '<p class="text-sm text-muted m-0">' + esc(r.style) + '</p>' +
          '<footer><span class="initials" aria-hidden="true">' + esc(initials(r.name)) + '</span><span><b>' + esc(r.name) + '</b><span>' + esc(r.city) + (isNaN(d.getTime()) ? '' : ' · ' + esc(S.formatDate(d, true).replace(/^\w+ /, ''))) + '</span></span></footer></article>';
      }).join('');
      var more = $('[data-more-reviews]');
      if (more) more.hidden = shown >= all.length;
      S.icons();
    }
    render();
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-slide]');
      if (b) {
        var dir = Number(b.getAttribute('data-slide')) || 1;
        var card = host.querySelector('.review');
        var step = card ? card.getBoundingClientRect().width + 20 : 320;
        try { host.scrollBy({ left: dir * step, behavior: 'smooth' }); } catch (err) { host.scrollLeft += dir * step; }
        return;
      }
      if (e.target.closest && e.target.closest('[data-more-reviews]')) {
        var before = shown;
        shown = all.length;
        render();
        var target = host.querySelectorAll('.review')[before];
        if (target) { target.setAttribute('tabindex', '-1'); try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); } try { target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); } catch (err) { /* ignore */ } }
      }
    });
    host.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { host.scrollLeft += 320; }
      if (e.key === 'ArrowLeft') { host.scrollLeft -= 320; }
    });
  })();

  /* care strip */
  (function () {
    var host = $('[data-care]');
    if (!host) return;
    host.innerHTML = (D.care || []).map(function (c) {
      return '<div class="care-item"><i data-lucide="' + esc(c.icon) + '" class="h-5 w-5" aria-hidden="true"></i><b>' + esc(c.title) + '</b><p>' + esc(c.text) + '</p></div>';
    }).join('');
    S.icons();
  })();

  /* FAQ accordion */
  (function () {
    var host = $('[data-faq]');
    if (!host) return;
    host.innerHTML = (D.faqs || []).map(function (f, i) {
      return '<div class="faq-item"><h3 class="m-0"><button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a-' + i + '" id="faq-q-' + i + '"><span>' + esc(f.q) + '</span><span class="faq-ico" aria-hidden="true"><i data-lucide="plus" class="h-4 w-4"></i></span></button></h3>' +
        '<div class="faq-a" id="faq-a-' + i + '" role="region" aria-labelledby="faq-q-' + i + '"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('');
    host.addEventListener('click', function (e) {
      var q = e.target.closest && e.target.closest('.faq-q');
      if (!q) return;
      var item = q.closest('.faq-item');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    S.icons();
  })();

  /* map links follow CONFIG.studio.mapUrl */
  document.querySelectorAll('[data-map-link]').forEach(function (a) { if ((C.studio || {}).mapUrl) a.setAttribute('href', C.studio.mapUrl); });

  /* studio process timeline */
  (function () {
    var host = $('[data-process]');
    if (!host) return;
    host.innerHTML = (D.process || []).map(function (p, i) {
      return '<li data-reveal><span class="dot" aria-hidden="true"></span><span class="mono text-primary-ink">' + S.pad(i + 1) + '</span><b>' + esc(p.title) + '</b><p>' + esc(p.text) + '</p></li>';
    }).join('');
    S.refresh(host);
  })();
})();
