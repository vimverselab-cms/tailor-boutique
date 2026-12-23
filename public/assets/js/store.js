/* ============================================================
   SUI & SUTO ATELIER — shared store module (window.Store)
   One order draft, measurement profiles, order history, pricing,
   theme, toasts, overlays and the site chrome (announcement,
   header, full-screen menu, footer, WhatsApp bubble).
   Loaded after config.js and data.js on every page.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var KEYS = CFG.storageKeys || {};

  /* ---------------- helpers ---------------- */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (err) { return false; }
  }
  function remove(key) { try { window.localStorage.removeItem(key); } catch (err) { /* private mode */ } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function ref() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'TB') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }
  function num(n) {
    var value = Math.round(Number(n) || 0);
    try { return value.toLocaleString(CFG.numberLocale || 'en-IN'); } catch (err) { return String(value); }
  }
  function money(n) { return (CFG.currency || '৳') + num(n); }
  function round10(n) { return Math.round((Number(n) || 0) / 10) * 10; }
  function photo(id, width) {
    if (!id) return '/assets/img/fallback.svg';
    if (/^https?:|^\//.test(id)) return id;
    return 'https://images.unsplash.com/' + id + '?w=' + (width || 900) + '&q=80&auto=format&fit=crop';
  }
  function param(name) { try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; } }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function formatDate(d, withYear) {
    if (!(d instanceof Date)) d = new Date(d);
    if (isNaN(d.getTime())) return '';
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : '');
  }
  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function waUrl(message) {
    var n = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (err) { /* ignore */ }
    }
  }
  function byId(list, id) {
    list = list || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ---------------- data lookups ---------------- */
  function styles() { return Array.isArray(DATA.styles) ? DATA.styles : []; }
  function style(id) { return byId(styles(), id); }
  function fabrics() { return Array.isArray(DATA.fabrics) ? DATA.fabrics : []; }
  function fabric(id) { return byId(fabrics(), id); }
  function option(id) { return byId(DATA.options, id); }
  function category(id) { return byId(DATA.categories, id) || { id: id, label: id || '', labelBn: '' }; }
  function fabricType(id) { return byId(DATA.fabricTypes, id) || { id: id, label: id || '' }; }

  /** Metres of fabric for a style: style.metres, else CONFIG.fabric.metresByStyle[category]. */
  function metresFor(s) {
    if (!s) return 0;
    if (typeof s.metres === 'number') return s.metres;
    var map = (CFG.fabric || {}).metresByStyle || {};
    return typeof map[s.category] === 'number' ? map[s.category] : 2.5;
  }
  function ownOnly(s) { return !!(s && (s.ownFabricOnly || metresFor(s) === 0)); }

  /** Options a style offers, grouped: [{group, items:[option]}] */
  function optionsFor(s) {
    if (!s) return [];
    var groups = DATA.optionGroups || [];
    var out = [];
    groups.forEach(function (g) {
      if ((s.options || []).indexOf(g.id) < 0) return;
      var items = (DATA.options || []).filter(function (o) {
        return o.group === g.id && (!o.for || o.for.indexOf(s.category) >= 0);
      });
      if (items.length) out.push({ group: g, items: items });
    });
    return out;
  }
  /** Default choices: the free option of each required single-choice group. */
  function defaultOptions(s) {
    var picks = [];
    optionsFor(s).forEach(function (g) {
      if (!g.group.single || g.group.optional) return;
      var free = g.items.filter(function (o) { return !o.price; })[0] || g.items[0];
      if (free) picks.push(free.id);
    });
    return picks;
  }
  /** Keeps only valid option ids for the style, one per single-choice group. */
  function cleanOptions(s, ids) {
    if (!s || !Array.isArray(ids)) return defaultOptions(s);
    var allowed = {};
    optionsFor(s).forEach(function (g) { g.items.forEach(function (o) { allowed[o.id] = g.group; }); });
    var seen = {};
    var out = [];
    ids.forEach(function (id) {
      var g = allowed[id];
      if (!g || out.indexOf(id) >= 0) return;
      if (g.single) { if (seen[g.id]) return; seen[g.id] = true; }
      out.push(id);
    });
    optionsFor(s).forEach(function (g) {
      if (g.group.single && !g.group.optional && !seen[g.group.id]) {
        var free = g.items.filter(function (o) { return !o.price; })[0] || g.items[0];
        if (free) out.push(free.id);
      }
    });
    return out;
  }

  /* ---------------- timelines ---------------- */
  function baseDays(s) {
    var t = CFG.timelines || {};
    if (s && typeof s.days === 'number') return s.days;
    if (s && s.category === 'bridal') return t.bridalDays || 21;
    return t.standardDays || 7;
  }
  function rushAvailable(s) {
    var t = CFG.timelines || {};
    return !!s && !s.noRush && baseDays(s) > (t.rushDays || 3);
  }
  function extraDays(optionIds) {
    return (optionIds || []).indexOf('emb-zari') >= 0 ? 4 : 0;
  }
  function daysFor(s, rush, optionIds) {
    var t = CFG.timelines || {};
    var d = rush && rushAvailable(s) ? (t.rushDays || 3) : baseDays(s);
    return d + extraDays(optionIds);
  }
  /** Ready date from today: skips Fridays (studio closed). */
  function readyDate(days, from) {
    var d = from ? new Date(from.getTime()) : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + (Number(days) || 0));
    if (d.getDay() === 5) d.setDate(d.getDate() + 1);
    return d;
  }

  /* ---------------- draft ---------------- */
  var DRAFT_KEY = KEYS.draft || 'tb.draft.v1';
  function emptyDraft() {
    return { v: 1, styleId: null, fabricId: null, options: [], rush: false, meas: { source: 'profile', profileId: null, inline: null }, delivery: {}, payment: { method: 'bkash', trxId: '' }, notes: '', ack: false, keepMeasurements: true, updatedAt: null };
  }
  function sanitiseDraft(d) {
    var out = emptyDraft();
    if (!isObj(d)) return out;
    var s = style(d.styleId);
    out.styleId = s ? s.id : null;
    if (d.fabricId === 'own') out.fabricId = 'own';
    else if (fabric(d.fabricId)) out.fabricId = d.fabricId;
    if (s && ownOnly(s)) out.fabricId = 'own';
    out.options = s ? cleanOptions(s, Array.isArray(d.options) ? d.options : null) : [];
    out.rush = !!d.rush && rushAvailable(s);
    if (isObj(d.meas)) {
      out.meas.source = d.meas.source === 'inline' ? 'inline' : 'profile';
      out.meas.profileId = typeof d.meas.profileId === 'string' ? d.meas.profileId : null;
      out.meas.inline = window.Measure && d.meas.inline ? window.Measure.normalise(d.meas.inline) : null;
    }
    if (isObj(d.delivery)) {
      ['name', 'phone', 'district', 'area', 'address', 'landmark', 'window'].forEach(function (k) {
        if (typeof d.delivery[k] === 'string') out.delivery[k] = d.delivery[k].slice(0, 300);
      });
      out.delivery.pickup = !!d.delivery.pickup;
    }
    if (isObj(d.payment)) {
      out.payment.method = ['bkash', 'nagad', 'studio'].indexOf(d.payment.method) >= 0 ? d.payment.method : 'bkash';
      out.payment.trxId = typeof d.payment.trxId === 'string' ? d.payment.trxId.slice(0, 40) : '';
    }
    out.notes = typeof d.notes === 'string' ? d.notes.slice(0, 600) : '';
    out.ack = !!d.ack;
    out.keepMeasurements = d.keepMeasurements !== false;
    out.updatedAt = d.updatedAt || null;
    return out;
  }
  function draft() { return sanitiseDraft(read(DRAFT_KEY, null)); }
  function saveDraft(patch) {
    var current = draft();
    var next = current;
    Object.keys(patch || {}).forEach(function (k) {
      if (isObj(patch[k]) && isObj(current[k])) next[k] = Object.assign({}, current[k], patch[k]);
      else next[k] = patch[k];
    });
    next.updatedAt = new Date().toISOString();
    next = sanitiseDraft(next);
    write(DRAFT_KEY, next);
    emit('draft');
    return next;
  }
  function clearDraft() { remove(DRAFT_KEY); emit('draft'); }

  /* ---------------- measurement profiles ---------------- */
  var PROFILE_KEY = KEYS.profile || 'tb.profile.v1';
  function profileStore() {
    var raw = read(PROFILE_KEY, null);
    var out = { v: 1, active: null, list: [] };
    if (!isObj(raw) || !Array.isArray(raw.list)) return out;
    raw.list.slice(0, 8).forEach(function (p) {
      var n = window.Measure ? window.Measure.normalise(p) : null;
      if (n && n.id) out.list.push(n);
    });
    out.active = byId(out.list, raw.active) ? raw.active : (out.list[0] ? out.list[0].id : null);
    return out;
  }
  function profiles() { return profileStore().list; }
  function profile(id) { var s = profileStore(); return byId(s.list, id || s.active); }
  function saveProfile(p, makeActive) {
    if (!window.Measure) return null;
    var n = window.Measure.normalise(p);
    if (!n) return null;
    if (!n.id) n.id = uid('pf');
    n.updatedAt = new Date().toISOString();
    var s = profileStore();
    var found = false;
    s.list = s.list.map(function (x) { if (x.id === n.id) { found = true; return n; } return x; });
    if (!found) s.list.unshift(n);
    s.list = s.list.slice(0, 8);
    if (makeActive !== false) s.active = n.id;
    if (!write(PROFILE_KEY, s)) return null;
    emit('profile');
    return n;
  }
  function deleteProfile(id) {
    var s = profileStore();
    s.list = s.list.filter(function (x) { return x.id !== id; });
    if (s.active === id) s.active = s.list[0] ? s.list[0].id : null;
    if (s.list.length) write(PROFILE_KEY, s); else remove(PROFILE_KEY);
    emit('profile');
  }
  function setActiveProfile(id) {
    var s = profileStore();
    if (!byId(s.list, id)) return;
    s.active = id;
    write(PROFILE_KEY, s);
    emit('profile');
  }

  /* ---------------- order history ---------------- */
  var ORDERS_KEY = KEYS.orders || 'tb.orders.v1';
  function orders() {
    var list = read(ORDERS_KEY, []);
    return Array.isArray(list) ? list.filter(function (o) { return isObj(o) && typeof o.ref === 'string'; }).slice(0, 20) : [];
  }
  function addOrder(o) {
    var list = orders().filter(function (x) { return x.ref !== o.ref; });
    list.unshift(o);
    write(ORDERS_KEY, list.slice(0, 20));
    emit('orders');
  }

  /* ---------------- change events ---------------- */
  var listeners = [];
  function emit(what) {
    listeners.forEach(function (fn) { try { fn(what); } catch (err) { /* ignore */ } });
  }
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }
  window.addEventListener('storage', function (e) {
    if (e.key === DRAFT_KEY) emit('draft');
    else if (e.key === PROFILE_KEY) emit('profile');
    else if (e.key === ORDERS_KEY) emit('orders');
  });

  /* ---------------- pricing ---------------- */
  function isDhaka(district) { return String(district || '').toLowerCase() === 'dhaka'; }
  /**
   * Full breakdown for a draft-like object {styleId, fabricId, options, rush, delivery}.
   * stitching = style "from" price; fabric = metres × price per metre (0 for own fabric);
   * options = sum of chosen options; rush = rushPercent of (stitching + options);
   * delivery = inside/outside Dhaka fee (0 for studio pickup or before a district is chosen).
   * advance = advancePercent of the total, rounded to ৳10; balance = total − advance.
   */
  function quote(d) {
    d = d || {};
    var s = style(d.styleId);
    var q = { style: s, fabric: null, own: false, metres: 0, stitching: 0, fabricCost: 0, options: [], optionsCost: 0, rushAvailable: false, rush: false, rushCost: 0, delivery: 0, deliveryKnown: false, subtotal: 0, total: 0, advance: 0, balance: 0, days: 0, ready: null };
    if (!s) return q;
    var ch = CFG.charges || {};
    q.stitching = s.stitchingFrom || 0;
    q.metres = metresFor(s);
    q.own = ownOnly(s) || d.fabricId === 'own';
    q.fabric = q.own ? null : fabric(d.fabricId);
    q.fabricCost = q.fabric ? Math.round(q.metres * q.fabric.pricePerMetre) : 0;
    var ids = cleanOptions(s, d.options);
    q.options = ids.map(option).filter(Boolean);
    q.optionsCost = q.options.reduce(function (sum, o) { return sum + (o.price || 0); }, 0);
    q.rushAvailable = rushAvailable(s);
    q.rush = !!d.rush && q.rushAvailable;
    q.rushCost = q.rush ? Math.round((q.stitching + q.optionsCost) * (ch.rushPercent || 0) / 100) : 0;
    var del = d.delivery || {};
    if (del.pickup) { q.delivery = 0; q.deliveryKnown = true; }
    else if (del.district) { q.delivery = isDhaka(del.district) ? (ch.deliveryInsideDhaka || 0) : (ch.deliveryOutside || 0); q.deliveryKnown = true; }
    q.subtotal = q.stitching + q.fabricCost + q.optionsCost + q.rushCost;
    q.total = q.subtotal + q.delivery;
    var pct = ((CFG.payments || {}).advancePercent || 0) / 100;
    q.advance = Math.min(q.total, round10(q.total * pct));
    q.balance = q.total - q.advance;
    q.days = daysFor(s, q.rush, ids);
    q.ready = readyDate(q.days);
    return q;
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'tb.theme.v1';
  var THEME_COLOR = { light: '#FAF6F0', dark: '#12100F' };
  function currentTheme() { return document.documentElement.classList.contains('dark') ? 'dark' : 'light'; }
  function syncTheme() {
    var dark = currentTheme() === 'dark';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? THEME_COLOR.dark : THEME_COLOR.light);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    });
    document.querySelectorAll('[data-logo]').forEach(function (img) {
      img.setAttribute('src', dark ? '/assets/img/logo-dark.svg' : '/assets/img/logo-light.svg');
    });
  }
  function applyTheme(mode, persist) {
    var root = document.documentElement;
    root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) { try { window.localStorage.setItem(THEME_KEY, mode); } catch (err) { /* ignore */ } }
    syncTheme();
    window.clearTimeout(applyTheme.t);
    applyTheme.t = window.setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var mode = saved === 'dark' || saved === 'light' ? saved : (mq && mq.matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    if (!saved && mq) {
      var onSys = function (e) {
        var still = null;
        try { still = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
        if (!still) applyTheme(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onSys); else if (mq.addListener) mq.addListener(onSys);
    }
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(message, kind) {
    var host = document.getElementById('toast');
    if (!host) return;
    var icon = kind === 'error' ? 'alert-triangle' : (kind === 'info' ? 'info' : 'check');
    host.innerHTML = '<div class="toast-card' + (kind === 'error' ? ' is-error' : '') + '"><span class="toast-ico"><i data-lucide="' + icon + '" class="h-4 w-4" aria-hidden="true"></i></span><span>' + esc(message) + '</span></div>';
    icons();
    window.requestAnimationFrame(function () { host.classList.add('is-on'); });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { host.classList.remove('is-on'); }, 3600);
  }

  /* ---------------- overlays (menu, drawer, modal, viewer) ---------------- */
  var stack = [];
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return !el.closest('[hidden]'); });
  }
  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel) return;
    for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return;
    stack.push({ id: id, panel: panel, trigger: trigger || document.activeElement });
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      var target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
    document.dispatchEvent(new CustomEvent('overlay:opened', { detail: { id: id } }));
  }
  function closeOverlay(id) {
    if (!stack.length) return;
    var index = stack.length - 1;
    if (id) {
      index = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; }
      if (index < 0) return;
    }
    var entry = stack.splice(index, 1)[0];
    entry.panel.classList.remove('is-open');
    entry.panel.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-open="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    window.setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, 260);
    if (!stack.length) document.body.classList.remove('is-locked');
    var t = entry.trigger;
    if (t && typeof t.focus === 'function' && document.contains(t)) {
      try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); }
    }
    document.dispatchEvent(new CustomEvent('overlay:closed', { detail: { id: entry.id } }));
  }
  function isOpen(id) { for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return true; return false; }

  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var list = focusables(top.panel);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function copyText(text) {
    var done = function () { toast('Copied to clipboard'); };
    var fail = function () { toast('Copy failed — select and copy it by hand', 'error'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) done(); else fail();
    } catch (err) { fail(); }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var opener = t.closest('[data-open]');
    if (opener) { e.preventDefault(); openOverlay(opener.getAttribute('data-open'), opener); return; }
    var closer = t.closest('[data-close]');
    if (closer) {
      var href = closer.tagName === 'A' ? closer.getAttribute('href') : null;
      if (href && href.charAt(0) !== '#') { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      e.preventDefault();
      closeOverlay(closer.getAttribute('data-close') || undefined);
      return;
    }
    var toggler = t.closest('[data-theme-toggle]');
    if (toggler) { e.preventDefault(); applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var copier = t.closest('[data-copy]');
    if (copier) { e.preventDefault(); copyText(copier.getAttribute('data-copy') || ''); return; }
    var top = t.closest('[data-to-top]');
    if (top) {
      e.preventDefault();
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
      var main = document.getElementById('main');
      if (main) { main.setAttribute('tabindex', '-1'); try { main.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
    }
  });

  /* ---------------- chrome ---------------- */
  var NAV = [
    { key: 'styles', label: 'Styles', href: '/styles' },
    { key: 'fabric', label: 'Fabrics', href: '/fabric' },
    { key: 'measure', label: 'Measurement guide', href: '/measure' },
    { key: 'how', label: 'How it works', href: '/#how' },
    { key: 'studio', label: 'Studio', href: '/studio' },
    { key: 'contact', label: 'Contact', href: '/studio#visit' }
  ];
  function activeKey(page) {
    if (page === 'style' || page === 'styles') return 'styles';
    if (page === 'fabric' || page === 'measure' || page === 'studio') return page;
    return '';
  }
  function logo(dark) {
    return '<img data-logo src="/assets/img/logo-' + (dark ? 'dark' : 'light') + '.svg" alt="' + esc(CFG.brandName) + '" width="188" height="40" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">';
  }
  function themeButton(extra) {
    return '<button type="button" class="icon-btn theme-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-ico theme-ico-moon" aria-hidden="true"><i data-lucide="moon" class="h-[18px] w-[18px]"></i></span>' +
      '<span class="theme-ico theme-ico-sun" aria-hidden="true"><i data-lucide="sun" class="h-[18px] w-[18px]"></i></span>' +
      '</button>';
  }
  function announcement() {
    var today = isoDay(new Date());
    var list = Array.isArray(CFG.announcements) ? CFG.announcements : [];
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (a && a.text && (!a.from || a.from <= today) && (!a.to || a.to >= today)) return a.text;
    }
    return CFG.announcementFallback || '';
  }
  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    var key = activeKey(page);
    var note = announcement();
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      (note ? '<div class="announce" role="note"><div class="wrap announce-inner"><i data-lucide="scissors" class="h-3.5 w-3.5 shrink-0" aria-hidden="true"></i><span>' + esc(note) + '</span><a href="/order" class="announce-link">Start an order<i data-lucide="arrow-right" class="h-3.5 w-3.5" aria-hidden="true"></i></a></div></div>' : '') +
      '<header class="site-header" data-header>' +
        '<div class="wrap header-row">' +
          '<a href="/" class="brand-link" aria-label="' + esc(CFG.brandName) + ' — home">' + logo(false) + '</a>' +
          '<nav class="main-nav" aria-label="Main">' +
            NAV.map(function (n) {
              var on = n.key === key;
              return '<a href="' + n.href + '" class="nav-link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span>' + esc(n.label) + '</span></a>';
            }).join('') +
          '</nav>' +
          '<div class="header-actions">' +
            themeButton('hidden sm:inline-flex') +
            '<a href="/measure#profile" class="btn btn-ghost btn-sm hidden md:inline-flex' + (page === 'measure' ? ' is-current' : '') + '"><i data-lucide="ruler" class="h-4 w-4" aria-hidden="true"></i>My measurements</a>' +
            '<a href="/order" class="btn btn-primary btn-sm hidden sm:inline-flex"' + (page === 'order' ? ' aria-current="page"' : '') + '>Start an order</a>' +
            '<button type="button" class="icon-btn xl:hidden" data-open="site-menu" aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><i data-lucide="menu" class="h-5 w-5" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      renderMenu(key);
  }
  function renderMenu(key) {
    var links = NAV.concat([{ key: 'order', label: 'Start an order', href: '/order' }, { key: 'policy', label: 'Policies', href: '/policy' }]);
    return '<div class="overlay menu-overlay" id="site-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="menu-panel">' +
        '<div class="wrap menu-top">' + logo(false) +
          '<button type="button" class="icon-btn" data-close="site-menu" data-autofocus aria-label="Close menu"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button>' +
        '</div>' +
        '<nav class="wrap menu-links" aria-label="Mobile">' +
          links.map(function (n, i) {
            return '<a href="' + n.href + '" class="menu-link' + (n.key === key ? ' is-active' : '') + '" data-close="site-menu"><span class="menu-num">' + pad(i + 1) + '</span><span class="menu-label">' + esc(n.label) + '</span></a>';
          }).join('') +
        '</nav>' +
        '<div class="wrap menu-foot">' +
          '<div class="menu-theme"><span><b>Appearance</b><small>Paper or midnight</small></span>' + themeButton('') + '</div>' +
          '<a href="/measure#profile" class="btn btn-ghost w-full justify-center" data-close="site-menu"><i data-lucide="ruler" class="h-4 w-4" aria-hidden="true"></i>My measurements</a>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-primary w-full justify-center"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>WhatsApp the studio</a>' +
          '<p class="mono-note">' + esc((CFG.studio || {}).hours) + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function social(href, icon, label) {
    return '<a href="' + esc(href || '#') + '" class="social-btn" aria-label="' + esc(label) + '" target="_blank" rel="noopener"><i data-lucide="' + icon + '" class="h-4 w-4" aria-hidden="true"></i></a>';
  }
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var s = CFG.social || {};
    var st = CFG.studio || {};
    var cats = DATA.categories || [];
    var types = DATA.fabricTypes || [];
    host.innerHTML =
      '<footer class="site-footer" id="contact">' +
        '<div class="stitch-line stitch-line-light" aria-hidden="true"></div>' +
        '<div class="wrap">' +
          '<div class="footer-cta">' +
            '<div class="min-w-0"><p class="eyebrow eyebrow-light">Not sure about fabric?</p>' +
              '<p class="footer-cta-title">Send a photo of the occasion.<br class="hidden sm:block"> <em>We will suggest the cloth.</em></p></div>' +
            '<a href="' + esc(waUrl(CFG.whatsappFabricHelp)) + '" target="_blank" rel="noopener" class="btn btn-primary"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Send a photo on WhatsApp</a>' +
          '</div>' +
          '<ol class="footer-steps" aria-label="How it works">' +
            ['Pick a style', 'Choose fabric or bring your own', 'Save your measurements', 'Confirm on WhatsApp'].map(function (t, i) {
              return '<li><span class="footer-step-num">' + pad(i + 1) + '</span>' + esc(t) + '</li>';
            }).join('') +
          '</ol>' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a href="/" class="inline-flex" aria-label="' + esc(CFG.brandName) + ' — home"><img src="/assets/img/logo-dark.svg" alt="' + esc(CFG.brandName) + '" width="188" height="40" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'"></a>' +
              '<p class="footer-blurb">A small made-to-measure studio in Dhanmondi since ' + esc(CFG.since) + '. We cut by hand, stitch one piece per tailor and keep your measurements for next time.</p>' +
              '<div class="footer-social">' + social(s.facebook, 'facebook', 'Facebook') + social(s.instagram, 'instagram', 'Instagram') + social(s.youtube, 'youtube', 'YouTube') + social(s.tiktok, 'music-2', 'TikTok') +
                '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" class="social-btn" aria-label="WhatsApp" target="_blank" rel="noopener"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i></a></div>' +
            '</div>' +
            '<div><h2 class="footer-head">Shop styles</h2><ul class="footer-list">' +
              cats.map(function (c) { return '<li><a href="/styles?cat=' + encodeURIComponent(c.id) + '">' + esc(c.label) + '</a></li>'; }).join('') +
            '</ul></div>' +
            '<div><h2 class="footer-head">Fabric</h2><ul class="footer-list">' +
              types.slice(0, 6).map(function (t) { return '<li><a href="/fabric?type=' + encodeURIComponent(t.id) + '">' + esc(t.label) + '</a></li>'; }).join('') +
              '<li><a href="/fabric?new=1">New arrivals <span class="footer-tag">soon</span></a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Studio</h2><ul class="footer-list">' +
              '<li><a href="/studio">Our story</a></li><li><a href="/studio#tailors">Tailors</a></li><li><a href="/studio#process">Process</a></li><li><a href="/studio#careers">Apprenticeships <span class="footer-tag">open</span></a></li>' +
            '</ul><h2 class="footer-head mt-8">Help</h2><ul class="footer-list">' +
              '<li><a href="/measure">Measurement guide</a></li><li><a href="/#timelines">Delivery timelines</a></li><li><a href="/policy#measurement">Alterations</a></li><li><a href="/policy#care">Care guide</a></li><li><a href="/policy#refunds">Returns</a></li><li><a href="/#faq">FAQ</a></li>' +
            '</ul></div>' +
            '<div class="footer-contact"><h2 class="footer-head">Contact</h2>' +
              '<address class="not-italic">' +
                '<a class="footer-line" href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i><span>WhatsApp — click to chat</span></a>' +
                '<a class="footer-line" href="tel:' + esc(st.phoneHref) + '"><i data-lucide="phone" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.phone) + '</span></a>' +
                '<a class="footer-line" href="mailto:' + esc(st.email) + '"><i data-lucide="mail" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.email) + '</span></a>' +
                '<p class="footer-line"><i data-lucide="map-pin" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.address) + '</span></p>' +
                '<p class="footer-line"><i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(st.hours) + '<br><small>' + esc(st.friday) + '</small></span></p>' +
              '</address>' +
              '<a href="' + esc(st.mapUrl) + '" target="_blank" rel="noopener" class="btn btn-outline-light btn-sm mt-4"><i data-lucide="navigation" class="h-4 w-4" aria-hidden="true"></i>Get directions</a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<p>© ' + new Date().getFullYear() + ' ' + esc(CFG.brandName) + '. Sample theme content; prices are “from” prices.</p>' +
            '<div class="pay-chips" aria-label="Payment methods"><span class="pay-chip">bKash</span><span class="pay-chip">Nagad</span><span class="pay-chip">Cash on delivery</span></div>' +
            '<p class="footer-links"><a href="/policy#privacy">Privacy</a><a href="/policy#terms">Terms</a><a href="/policy#refunds">Refunds</a>' +
              '<button type="button" class="to-top" data-to-top>Back to top<i data-lucide="arrow-up" class="h-3.5 w-3.5" aria-hidden="true"></i></button></p>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<div class="wa-wrap"><a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="wa-bubble" aria-label="Chat with ' + esc(CFG.brandName) + ' on WhatsApp" aria-describedby="wa-tip">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"/></svg>' +
        '<span class="wa-pulse" aria-hidden="true"></span></a><span class="wa-tip" id="wa-tip" role="tooltip">Send us a reference photo</span></div>' +
      '<div id="toast" class="toast-host" role="status" aria-live="polite"></div>';
  }

  function initBubbleTip() {
    var wrap = document.querySelector('.wa-wrap');
    if (!wrap) return;
    var seen = read(KEYS.seen || 'tb.seen.v1', null);
    if (seen) return;
    window.setTimeout(function () {
      wrap.classList.add('show-tip');
      write(KEYS.seen || 'tb.seen.v1', { tip: new Date().toISOString() });
      window.setTimeout(function () { wrap.classList.remove('show-tip'); }, 4200);
    }, 4000);
  }

  function initScroll() {
    var header = document.querySelector('[data-header]');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  function reveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in), .stitch-draw:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }
  /** Fades images in once loaded. */
  function fadeImages(root) {
    (root || document).querySelectorAll('img.fade-img:not(.is-loaded)').forEach(function (img) {
      if (img.complete && img.naturalWidth) { img.classList.add('is-loaded'); return; }
      img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true });
      img.addEventListener('error', function () { img.classList.add('is-loaded'); }, { once: true });
    });
  }
  function refresh(root) { icons(); reveal(root); fadeImages(root); }

  /* ---------------- shared bits for pages ---------------- */
  function swatch(f, extra) {
    if (!f) return '<span class="swatch swatch-own ' + (extra || '') + '" aria-hidden="true"></span>';
    return '<span class="swatch swatch-' + esc(f.type) + ' ' + (extra || '') + '" data-hex="' + esc(f.hex) + '" aria-hidden="true"></span>';
  }
  /** Paints swatch chips from data-hex (no inline style attributes in the markup). */
  function paintSwatches(root) {
    (root || document).querySelectorAll('[data-hex]').forEach(function (el) {
      el.style.setProperty('--sw', el.getAttribute('data-hex'));
    });
  }
  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i data-lucide="star" class="h-3.5 w-3.5 ' + (i <= n ? 'star-on' : 'star-off') + '" aria-hidden="true"></i>';
    return '<span class="stars" role="img" aria-label="' + esc(n) + ' out of 5">' + out + '</span>';
  }
  function styleCard(s) {
    var count = (s.recommendedFabrics || []).length ? fabrics().filter(function (f) { return s.recommendedFabrics.indexOf(f.type) >= 0; }).length : 0;
    var cat = category(s.category);
    return '<article class="style-card" data-reveal>' +
      '<a href="/style?id=' + encodeURIComponent(s.id) + '" class="style-card-media" aria-label="' + esc(s.name) + ' — view style">' +
        '<img class="fade-img" src="' + esc(photo(s.image, 640)) + '" alt="' + esc(s.name) + '" width="640" height="800" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
        '<span class="style-code">' + esc(s.code) + '</span>' +
        (s.isNew ? '<span class="chip chip-new">New</span>' : '') +
      '</a>' +
      '<div class="style-card-body">' +
        '<p class="style-cat">' + esc(cat.label) + ' <span lang="bn" class="bn">' + esc(s.nameBn) + '</span></p>' +
        '<h3 class="style-name"><a href="/style?id=' + encodeURIComponent(s.id) + '">' + esc(s.name) + '</a></h3>' +
        '<div class="style-meta">' +
          '<p class="style-price"><span class="from">from</span> ' + esc(money(s.stitchingFrom)) + ' <span class="unit">stitching</span></p>' +
          '<span class="chip chip-soft">' + (ownOnly(s) ? 'Your own fabric' : esc(count) + ' fabrics') + '</span>' +
        '</div>' +
        '<a href="/style?id=' + encodeURIComponent(s.id) + '#fabric" class="link-stitch">' + (ownOnly(s) ? 'Book this service' : 'Choose fabric') + '<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
      '</div>' +
    '</article>';
  }

  /** Compact "Your order" rail (fabric and measure pages). */
  function renderMiniRail(host) {
    if (!host) return;
    var d = draft();
    var q = quote(d);
    if (!q.style) {
      host.innerHTML = '<div class="mini-rail"><p class="eyebrow">Your order</p><p class="mt-2 text-sm text-muted">No style chosen yet. One order is one piece: a style, a fabric and your measurements.</p><a href="/styles" class="btn btn-ghost btn-sm mt-4">Browse styles</a></div>';
      icons();
      return;
    }
    var p = d.meas.source === 'inline' ? d.meas.inline : profile(d.meas.profileId);
    host.innerHTML = '<div class="mini-rail">' +
      '<p class="eyebrow">Your order</p>' +
      '<p class="mini-rail-title">' + esc(q.style.name) + ' <span class="mono">' + esc(q.style.code) + '</span></p>' +
      '<ul class="mini-rail-list">' +
        '<li>' + swatch(q.fabric, 'swatch-sm') + '<span>' + (q.own ? 'Bringing my own fabric' : (q.fabric ? esc(q.fabric.name + ' · ' + q.fabric.color) : 'Fabric not chosen')) + '</span></li>' +
        '<li><i data-lucide="ruler" class="h-4 w-4" aria-hidden="true"></i><span>' + (p ? esc(p.label || 'Measurements') + ' · ' + esc(Object.keys(p.values || {}).length) + ' saved' : 'Measurements not added') + '</span></li>' +
      '</ul>' +
      '<p class="mini-rail-total"><span>Estimate</span><b>' + esc(money(q.subtotal)) + '</b></p>' +
      '<a href="/order" class="btn btn-primary btn-sm w-full justify-center mt-3">Continue order<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
    '</div>';
    paintSwatches(host);
    icons();
  }

  /* ---------------- public API ---------------- */
  window.Store = {
    cfg: CFG, data: DATA, keys: KEYS,
    esc: esc, read: read, write: write, remove: remove, pad: pad, uid: uid, ref: ref,
    num: num, money: money, round10: round10, photo: photo, param: param,
    formatDate: formatDate, isoDay: isoDay, waUrl: waUrl, icons: icons, byId: byId,
    styles: styles, style: style, fabrics: fabrics, fabric: fabric, option: option, category: category, fabricType: fabricType,
    metresFor: metresFor, ownOnly: ownOnly, optionsFor: optionsFor, defaultOptions: defaultOptions, cleanOptions: cleanOptions,
    baseDays: baseDays, daysFor: daysFor, rushAvailable: rushAvailable, readyDate: readyDate, isDhaka: isDhaka,
    draft: draft, saveDraft: saveDraft, clearDraft: clearDraft, emptyDraft: emptyDraft,
    profiles: profiles, profile: profile, saveProfile: saveProfile, deleteProfile: deleteProfile, setActiveProfile: setActiveProfile,
    orders: orders, addOrder: addOrder, onChange: onChange, quote: quote,
    toast: toast, copyText: copyText, openOverlay: openOverlay, closeOverlay: closeOverlay, isOpen: isOpen,
    reveal: reveal, refresh: refresh, applyTheme: applyTheme,
    swatch: swatch, paintSwatches: paintSwatches, stars: stars, styleCard: styleCard, renderMiniRail: renderMiniRail
  };

  /* ---------------- boot ---------------- */
  initTheme();
  var page = (document.body && document.body.getAttribute('data-page')) || '';
  renderHeader(page);
  renderFooter();
  syncTheme();
  initScroll();
  initBubbleTip();
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var path = el.getAttribute('data-cfg').split('.');
    var v = CFG;
    for (var i = 0; i < path.length && v !== undefined && v !== null; i++) v = v[path[i]];
    if (v !== undefined && v !== null && typeof v !== 'object') el.textContent = String(v);
  });
  document.querySelectorAll('[data-money]').forEach(function (el) {
    var path = el.getAttribute('data-money').split('.');
    var v = CFG;
    for (var i = 0; i < path.length && v !== undefined && v !== null; i++) v = v[path[i]];
    if (typeof v === 'number') el.textContent = money(v);
  });
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.setAttribute('href', waUrl(a.getAttribute('data-wa') || CFG.whatsappHello));
  });
  paintSwatches();
  refresh();
})();
