/* Glossary (Task 28): filter by words and by week, letter jump bar, highlight the targeted term.
   Without JavaScript the page is a complete static A–Z list. */
(function () {
  'use strict';
  var root = document.querySelector('[data-gl-root]');
  if (!root) return;

  // Same normalisation as search/search.js: superscript digits, Greek letters as names, accents removed.
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  var GREEK = { 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'theta', 'λ': 'lambda',
    'μ': 'mu', 'ν': 'nu', 'π': 'pi', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ω': 'omega', 'Γ': 'gamma', 'Δ': 'delta',
    'Ω': 'omega', 'ƛ': 'lambda', 'χ': 'chi' };
  function norm(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      out += SUP[c] || (GREEK[c] ? ' ' + GREEK[c] + ' ' : c);
    }
    out = out.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
    out = out.replace(/[^a-z0-9]+/g, ' ').replace(/([0-9])(?=[a-z])|([a-z])(?=[0-9])/g, '$1$2 ');
    return out.split(' ').filter(Boolean);
  }

  var input = root.querySelector('[data-gl-filter]');
  var status = root.querySelector('[data-gl-status]');
  var empty = root.querySelector('[data-gl-empty]');
  var searchLink = root.querySelector('[data-gl-search-link]');
  var weekBtns = Array.prototype.slice.call(root.querySelectorAll('[data-gl-week]'));
  var groups = Array.prototype.slice.call(root.querySelectorAll('[data-gl-group]'));
  var letterLinks = {};
  Array.prototype.forEach.call(root.querySelectorAll('[data-gl-letter]'), function (a) { letterLinks[a.getAttribute('data-gl-letter')] = a; });

  var terms = Array.prototype.slice.call(root.querySelectorAll('.gl-term')).map(function (el) {
    var head = norm(el.querySelector('h3').textContent + ' ' + (el.querySelector('.gl-aka') ? el.querySelector('.gl-aka').textContent : ''));
    var body = norm(el.querySelector('.gl-def').textContent);
    return { el: el, head: ' ' + head.join(' ') + ' ', all: ' ' + head.concat(body).join(' ') + ' ',
      weeks: el.getAttribute('data-weeks').split(' ') };
  });
  var total = terms.length;
  var week = '0';

  function has(text, tok) { return tok.length < 2 || /^[0-9]+$/.test(tok) ? text.indexOf(' ' + tok + ' ') >= 0 : text.indexOf(' ' + tok) >= 0; }

  function apply() {
    var toks = norm(input.value);
    var shown = 0;
    terms.forEach(function (t) {
      var ok = (week === '0' || t.weeks.indexOf(week) >= 0) && toks.every(function (k) { return has(t.all, k); });
      t.el.hidden = !ok;
      if (ok) shown++;
    });
    groups.forEach(function (g) {
      var any = !!g.querySelector('.gl-term:not([hidden])');
      g.hidden = !any;
      var a = letterLinks[g.getAttribute('data-gl-group')];
      if (a) a.classList.toggle('gl-letter-dim', !any);
    });
    var filtered = toks.length || week !== '0';
    status.textContent = filtered ? shown + ' of ' + total + ' terms' : total + ' terms';
    empty.hidden = shown > 0;
    if (searchLink) searchLink.href = '../search/' + (input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : '');
  }

  input.addEventListener('input', apply);
  input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; apply(); } });
  weekBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      week = b.getAttribute('data-gl-week');
      weekBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  root.querySelector('[data-gl-reset]').addEventListener('click', function () {
    input.value = ''; week = '0';
    weekBtns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-gl-week') === '0' ? 'true' : 'false'); });
    apply(); input.focus();
  });

  // A link to a term (from search, a lesson or "See also") must show it even when a filter hides it.
  function target() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    if (el.hidden || (el.parentNode && el.parentNode.hidden)) {
      input.value = ''; week = '0';
      weekBtns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-gl-week') === '0' ? 'true' : 'false'); });
      apply();
    }
    Array.prototype.forEach.call(root.querySelectorAll('.gl-targeted'), function (x) { x.classList.remove('gl-targeted'); });
    if (el.classList.contains('gl-term')) el.classList.add('gl-targeted');
    el.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  window.addEventListener('hashchange', target);
  apply();
  target();
})();
