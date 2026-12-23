/* ============================================================
   SUI & SUTO ATELIER — policy tabs (/policy#refunds)
   Tabs with arrow-key navigation; the hash opens a tab and is
   kept in step when another tab is chosen. Without JavaScript
   every section is shown one after another.
   ============================================================ */
(function () {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-policy-tabs] [role="tab"]'));
  if (!tabs.length) return;
  function select(tab, focus, updateHash) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      t.classList.toggle('is-on', on);
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (updateHash) {
      try { window.history.replaceState(null, '', '#' + tab.getAttribute('aria-controls')); } catch (err) { /* ignore */ }
    }
  }
  function fromHash() {
    var id = (window.location.hash || '').slice(1);
    var t = tabs.filter(function (x) { return x.getAttribute('aria-controls') === id; })[0];
    select(t || tabs[0], false, false);
    if (t) {
      var bar = document.querySelector('[data-policy-tabs]');
      if (bar) { try { bar.scrollIntoView({ block: 'start' }); } catch (err) { /* ignore */ } }
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false, true); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true, true); }
    });
  });
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
