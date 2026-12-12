/* Site search (Task 28). The index (search-index.js) holds the text of every lesson, every formula card and every
   glossary term. All words of the query must appear; a word of two or more letters also matches longer words that
   start with it. Greek letters can be typed as names (gamma, alpha, nu) and superscripts as plain digits. */
(function () {
  'use strict';
  var root = document.querySelector('[data-sr-root]');
  var IDX = window.SEARCH_INDEX;
  if (!root || !IDX) return;

  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  var GREEK = { 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'theta', 'λ': 'lambda',
    'μ': 'mu', 'ν': 'nu', 'π': 'pi', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ω': 'omega', 'Γ': 'gamma', 'Δ': 'delta',
    'Ω': 'omega', 'ƛ': 'lambda', 'χ': 'chi' };
  var NAME2GREEK = {};
  Object.keys(GREEK).forEach(function (k) { (NAME2GREEK[GREEK[k]] = NAME2GREEK[GREEK[k]] || []).push(k); });
  var SUPOF = {}; Object.keys(SUP).forEach(function (k) { SUPOF[SUP[k]] = (SUPOF[SUP[k]] || '') + k; });
  var STOP = { the: 1, a: 1, an: 1, of: 1, and: 1, in: 1, to: 1, is: 1, are: 1, what: 1, how: 1, why: 1, for: 1, on: 1, with: 1, does: 1, do: 1 };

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
  function exactOnly(tok) { return tok.length < 2 || /^[0-9]+$/.test(tok); }
  function count(text, tok, cap) {
    var needle = ' ' + tok + (exactOnly(tok) ? ' ' : ''), n = 0, i = text.indexOf(needle);
    while (i >= 0 && n < cap) { n++; i = text.indexOf(needle, i + needle.length - 1); }
    return n;
  }

  var KIND = { l: 'Lesson', h: 'Formula card', g: 'Glossary' };
  var items = IDX.items.map(function (it) {
    var t = norm(it.t), x = norm(it.x), a = norm(it.a || '');
    var t0 = norm(it.t.replace(/\([^)]*\)/g, ' ')).join(' ');  // title without its bracketed symbol, e.g. "Fano factor (F)"
    return { it: it, t: ' ' + t.join(' ') + ' ', t0: t0, a: ' ' + a.join(' ') + ' ', x: ' ' + x.join(' ') + ' ' };
  });

  var input = root.querySelector('[data-sr-q]');
  var form = root.querySelector('[data-sr-form]');
  var list = root.querySelector('[data-sr-results]');
  var status = root.querySelector('[data-sr-status]');
  var more = root.querySelector('[data-sr-more]');
  var kindBtns = Array.prototype.slice.call(root.querySelectorAll('[data-sr-kind]'));
  var kind = 'all', results = [], shown = 0, toks = [], PAGE = 30;

  function score(d, q, phrase) {
    var s = 0;
    for (var i = 0; i < q.length; i++) {
      var k = q[i];
      var inT = count(d.t, k, 1), inA = count(d.a, k, 1), inX = count(d.x, k, 40);
      if (!inT && !inA && !inX) return 0;
      s += inT * 12 + inA * 6 + Math.min(inX, 40) * (d.it.k === 'l' ? 0.4 : 1.5);
    }
    if (phrase.length > 1) {
      if (d.t.indexOf(phrase) >= 0) s += 40;
      if (d.a.indexOf(phrase) >= 0) s += 25;
      s += Math.min(count(d.x, phrase.trim(), 10), 10) * 6;
    }
    var title = d.t.trim(), qq = phrase.trim();
    if (title === qq || d.t0 === qq) s += 120;
    else if (d.a.indexOf(' ' + qq + ' ') >= 0 && qq.length > 1) s += 60;
    if (d.it.k === 'g') s += 6; else if (d.it.k === 'h') s += 3;
    return s;
  }

  // ---- snippet and highlighting on the original text
  function tokPattern(tok) {
    if (/^[0-9]+$/.test(tok)) {
      var p = '';
      for (var i = 0; i < tok.length; i++) p += '[' + tok[i] + (SUPOF[tok[i]] || '') + ']';
      return '(?<![0-9' + Object.keys(SUP).join('') + '])' + p + '(?![0-9' + Object.keys(SUP).join('') + '])';
    }
    var alts = [tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')];
    if (NAME2GREEK[tok]) alts = alts.concat(NAME2GREEK[tok]);
    var core = '(?:' + alts.join('|') + ')';
    return (exactOnly(tok) ? '(?<![\\p{L}])' + core + '(?![\\p{L}])' : '(?<![\\p{L}])' + core + '[\\p{L}]*');
  }
  function makeRe(q) {
    if (!q.length) return null;
    try { return new RegExp(q.map(tokPattern).join('|'), 'giu'); } catch (e) { return null; }
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mark(text, re) {
    if (!re) return esc(text);
    var out = '', last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(text)) !== null) {
      if (m[0] === '') { re.lastIndex++; continue; }
      out += esc(text.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }
  function snippet(text, re, q) {
    var LEN = 240;
    if (text.length <= LEN + 40) return mark(text, re);
    var pos = 0;
    if (re) {
      // Prefer the place where the most different query words appear close together.
      var best = -1, bestN = 0, hits = [], m;
      re.lastIndex = 0;
      while ((m = re.exec(text)) !== null && hits.length < 400) { if (m[0] === '') { re.lastIndex++; continue; } hits.push([m.index, norm(m[0]).join(' ')]); }
      for (var i = 0; i < hits.length; i++) {
        var seen = {};
        for (var j = i; j < hits.length && hits[j][0] - hits[i][0] < LEN - 60; j++) seen[hits[j][1]] = 1;
        var n = Object.keys(seen).length;
        if (n > bestN) { bestN = n; best = hits[i][0]; }
      }
      if (best >= 0) pos = best;
    }
    var start = Math.max(0, pos - 70);
    if (start > 0) { var sp = text.indexOf(' ', start); if (sp > 0 && sp < pos) start = sp + 1; }
    var end = Math.min(text.length, start + LEN);
    if (end < text.length) { var sp2 = text.lastIndexOf(' ', end); if (sp2 > pos) end = sp2; }
    return (start > 0 ? '… ' : '') + mark(text.slice(start, end), re) + (end < text.length ? ' …' : '');
  }

  function render() {
    var list2 = kind === 'all' ? results : results.filter(function (r) { return r.d.it.k === kind; });
    var re = makeRe(toks);
    var html = '';
    var upto = Math.min(list2.length, shown);
    for (var i = 0; i < upto; i++) {
      var it = list2[i].d.it;
      html += '<li class="sr-item sr-kind-' + it.k + '"><div class="sr-meta"><span class="sr-badge">' + KIND[it.k] + '</span>' +
        (it.s ? '<span class="sr-sub">' + esc(it.s) + '</span>' : '') + '</div>' +
        '<a class="sr-title" href="' + esc(it.u) + '">' + mark(it.t, re) + '</a>' +
        '<p class="sr-snippet">' + snippet(it.x, re, toks) + '</p></li>';
    }
    list.innerHTML = html;
    more.hidden = list2.length <= shown;
    var counts = { all: results.length, l: 0, h: 0, g: 0 };
    results.forEach(function (r) { counts[r.d.it.k]++; });
    kindBtns.forEach(function (b) {
      var k = b.getAttribute('data-sr-kind');
      b.querySelector('[data-sr-count]').textContent = toks.length ? counts[k] : '';
    });
    if (!toks.length) status.textContent = 'Type a word or phrase to search ' + IDX.counts.l + ' lessons, ' + IDX.counts.h + ' formula cards and ' + IDX.counts.g + ' glossary terms.';
    else if (!results.length) status.textContent = 'No results. Check the spelling, use fewer words, or try the glossary.';
    else status.textContent = list2.length + (list2.length === 1 ? ' result' : ' results') + (kind === 'all' ? '' : ' in ' + KIND[kind].toLowerCase() + (kind === 'g' ? '' : 's')) + (list2.length > upto ? ', showing ' + upto : '') + '.';
  }

  function run(updateUrl) {
    var raw = input.value.trim();
    var all = norm(raw);
    toks = all.filter(function (k) { return !STOP[k]; });
    if (!toks.length) toks = all;
    var phrase = ' ' + all.join(' ') + ' ';
    results = [];
    if (toks.length) {
      for (var i = 0; i < items.length; i++) {
        var s = score(items[i], toks, phrase);
        if (s > 0) results.push({ d: items[i], s: s });
      }
      results.sort(function (a, b) { return b.s - a.s || a.d.it.o - b.d.it.o; });
    }
    shown = PAGE;
    render();
    if (updateUrl) {
      var url = location.pathname + (raw ? '?q=' + encodeURIComponent(raw) : '');
      try { history.replaceState(null, '', url); } catch (e) { /* file:// or sandboxed */ }
    }
  }

  var timer = null;
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { run(true); }, 120); });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); run(true); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Escape' && input.value) { input.value = ''; run(true); } });
  kindBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      kind = b.getAttribute('data-sr-kind');
      kindBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      shown = PAGE; render();
    });
  });
  more.addEventListener('click', function () { shown += PAGE; render(); });

  var q0 = new URLSearchParams(location.search).get('q');
  if (q0) input.value = q0;
  run(false);
})();
