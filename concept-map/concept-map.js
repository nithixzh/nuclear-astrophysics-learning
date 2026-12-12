/* Course concept map: interactive map and list view of how the eight weeks connect.
   Data: map-data.js (window.CONCEPT_MAP). No external libraries. */
(() => {
  'use strict';
  const D = window.CONCEPT_MAP;
  const root = document.querySelector('[data-cm-root]');
  if (!D || !root) return;

  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, el = root) => el.querySelector(sel);
  const $$ = (sel, el = root) => Array.from(el.querySelectorAll(sel));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const flat = s => s.replace(/\n/g, ' ');
  const svgEl = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const wrap = (text, max) => {
    const words = text.split(' '), lines = [];
    let line = '';
    for (const w of words) {
      if (line && (line + ' ' + w).length > max) { lines.push(line); line = w; }
      else line = line ? line + ' ' + w : w;
    }
    if (line) lines.push(line);
    return lines;
  };

  // ---------------------------------------------------------------- data indexes
  const nodes = D.nodes, edges = D.edges;
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const regionById = Object.fromEntries(D.regions.map(r => [r.id, r]));
  edges.forEach((e, i) => { e.i = i; e.future = byId[e.a].future || byId[e.b].future; });
  const outOf = id => edges.filter(e => e.a === id);
  const into = id => edges.filter(e => e.b === id);
  const edgeBetween = (a, b) => edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  const weeksOf = n => [...new Set(n.refs.map(r => r[0]))].sort((a, b) => a - b);
  const lessonTitle = r => D.lessons[r[0] + '/' + r[1]] || r[1];
  const pad2 = w => String(w).padStart(2, '0');
  // Address of one lesson: the week page opens the topic named after # (Task 24).
  const lessonHref = r => `../week-${pad2(r[0])}/#${encodeURIComponent(r[1])}`;
  // Lessons of one week, in page order (D.lessons keeps the order of the week page's menu).
  const lessonsOfWeek = w => Object.keys(D.lessons).filter(k => k.split('/')[0] === String(w)).map(k => [w, k.slice(k.indexOf('/') + 1)]);

  const state = {
    view: window.innerWidth < 760 ? 'list' : 'map',
    selected: null, week: 0, cumulative: false, future: false,
    story: null, step: 0, playing: false, focusEdge: null, allLinks: false
  };

  // ---------------------------------------------------------------- SVG map
  const svg = $('.cm-svg');
  const [W, H] = D.size;
  const M = 24;
  const full = {x: -M, y: -M, w: W + 2 * M, h: H + 2 * M};
  let vb = {...full};
  const setVB = v => { vb = v; svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); };
  setVB(vb);

  const defs = svgEl('defs', {}, svg);
  [['base', '#4a5f7a'], ['out', '#79d9e8'], ['in', '#f2c77b'], ['story', '#8de2c0'], ['region', '#8696aa']].forEach(([k, c]) => {
    const m = svgEl('marker', {id: 'cm-arrow-' + k, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: k === 'region' ? '5' : '7', markerHeight: k === 'region' ? '5' : '7', orient: 'auto-start-reverse'}, defs);
    svgEl('path', {d: 'M0,0 L10,5 L0,10 z', fill: c}, m);
  });
  const gRegions = svgEl('g', {class: 'cm-regions'}, svg);
  const gRegionLinks = svgEl('g', {class: 'cm-region-links'}, svg);
  const gEdges = svgEl('g', {class: 'cm-edges'}, svg);
  const gNodes = svgEl('g', {class: 'cm-nodes'}, svg);
  const gBadges = svgEl('g', {class: 'cm-badges'}, svg);
  const gLabels = svgEl('g', {class: 'cm-edge-labels'}, svg);

  // regions
  D.regions.forEach(r => {
    const g = svgEl('g', {class: `cm-region cm-r-${r.id}`}, gRegions);
    svgEl('rect', {x: r.x, y: r.y, width: r.w, height: r.h, rx: 16}, g);
    const lines = r.title.length * 10.6 > r.w - 44 ? wrap(r.title, Math.max(10, Math.floor((r.w - 44) / 10.6))) : [r.title];
    lines.forEach((ln, i) => {
      const t = svgEl('text', {x: r.x + 22, y: r.y + (lines.length > 1 ? 26 + i * 21 : 36), class: 'cm-region-title'}, g);
      t.textContent = ln.toUpperCase();
    });
  });

  // region-level arrows (the big-picture loop)
  const B = id => regionById[id];
  const regionGeom = {
    'early>obs': () => { const a = B('early'), b = B('obs'); const y = a.y + a.h * 0.56; return {d: `M${a.x - 8},${y} L${b.x + b.w + 10},${y}`, lx: (a.x + b.x + b.w) / 2, ly: y - 14, anchor: 'above', max: 22}; },
    'obs>theory': () => { const a = B('obs'), b = B('theory'); const x = b.x + b.w * 0.24; return {d: `M${x},${a.y + a.h + 8} L${x},${b.y - 10}`, lx: x + 14, ly: (a.y + a.h + b.y) / 2, anchor: 'right', max: 26}; },
    'found>theory': () => { const a = B('found'), b = B('theory'); const y = a.y + a.h * 0.5; return {d: `M${a.x + a.w + 8},${y} L${b.x - 10},${y}`, lx: (a.x + a.w + b.x) / 2, ly: y - 14, anchor: 'above', max: 14}; },
    'theory>burn': () => { const a = B('theory'), b = B('burn'); const y = a.y + a.h * 0.5; return {d: `M${a.x + a.w + 8},${y} L${b.x - 10},${y}`, lx: (a.x + a.w + b.x) / 2, ly: y - 14, anchor: 'above', max: 14}; },
    'burn>heavy': () => { const a = B('burn'), b = B('heavy'); const y = a.y + a.h * 0.5; return {d: `M${a.x + a.w + 8},${y} L${b.x - 10},${y}`, lx: (a.x + a.w + b.x) / 2, ly: y - 14, anchor: 'above', max: 14}; },
    'burn>obs': () => { const a = B('burn'), b = B('obs'); const x = a.x + 70; return {d: `M${x},${a.y - 8} L${x},${b.y + b.h + 10}`, lx: x + 14, ly: (b.y + b.h + a.y) / 2, anchor: 'right', max: 28}; },
    'heavy>obs': () => { const a = B('heavy'), b = B('obs'); const x1 = a.x + 60, y1 = a.y - 8, x2 = b.x + b.w - 40, y2 = b.y + b.h + 10; return {d: `M${x1},${y1} C${x1},${y1 - 50} ${x2},${y2 + 50} ${x2},${y2}`, lx: (x1 + x2) / 2 + 20, ly: (y1 + y2) / 2, anchor: 'centre', max: 24}; },
    'lab>theory': () => { const a = B('lab'), b = B('theory'); const x = b.x + b.w * 0.18; return {d: `M${x},${a.y - 8} L${x},${b.y + b.h + 10}`, lx: x + 14, ly: (b.y + b.h + a.y) / 2, anchor: 'right', max: 22}; },
    'theory>lab': () => { const a = B('theory'), b = B('lab'); const x = a.x + a.w * 0.62; return {d: `M${x},${a.y + a.h + 8} L${x},${b.y - 10}`, lx: x + 14, ly: (a.y + a.h + b.y) / 2, anchor: 'right', max: 26}; }
  };
  const pill = (parent, lines, cx, cy, anchor, cls, fs = 14) => {
    const lh = fs + 3, cw = fs * 0.56;
    const w = Math.max(...lines.map(l => l.length)) * cw + 16, h = lines.length * lh + 10;
    let x = cx - w / 2, y = cy - h / 2;
    if (anchor === 'above') y = cy - h;
    if (anchor === 'right') x = cx;
    const g = svgEl('g', {class: cls}, parent);
    svgEl('rect', {x, y, width: w, height: h, rx: 7}, g);
    lines.forEach((ln, i) => {
      const t = svgEl('text', {x: x + w / 2, y: y + 5 + fs * 0.95 + i * lh, 'text-anchor': 'middle', style: `font-size:${fs}px`}, g);
      t.textContent = ln;
    });
    return {g, box: {x, y, w, h}};
  };
  D.regionLinks.forEach(l => {
    const geo = regionGeom[l.a + '>' + l.b];
    if (!geo) return;
    const G = geo();
    svgEl('path', {d: G.d, class: 'cm-region-link', 'marker-end': 'url(#cm-arrow-region)'}, gRegionLinks);
    pill(gRegionLinks, wrap(l.label, G.max), G.lx, G.ly, G.anchor, 'cm-region-label', 14);
  });

  // concept links: routes are precomputed through the gaps between boxes (map-data.js)
  const roundedPath = pts => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let k = 1; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
      const r = Math.min(10, Math.hypot(x1 - x0, y1 - y0) / 2, Math.hypot(x2 - x1, y2 - y1) / 2);
      const ax = x1 - Math.sign(x1 - x0) * r, ay = y1 - Math.sign(y1 - y0) * r;
      const bx = x1 + Math.sign(x2 - x1) * r, by = y1 + Math.sign(y2 - y1) * r;
      d += ` L${ax},${ay} Q${x1},${y1} ${bx},${by}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${last[0]},${last[1]}`;
  };
  const pointAt = (e, t) => {
    const P = e.path; let total = 0; const seg = [];
    for (let k = 1; k < P.length; k++) { const l = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); seg.push(l); total += l; }
    let goal = t * total;
    for (let k = 1; k < P.length; k++) {
      if (goal <= seg[k - 1] || k === P.length - 1) { const f = seg[k - 1] ? Math.min(1, goal / seg[k - 1]) : 0; return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f]; }
      goal -= seg[k - 1];
    }
    return P[P.length - 1];
  };
  edges.forEach(e => {
    e.el = svgEl('path', {d: roundedPath(e.path), class: 'cm-edge' + (e.future ? ' cm-future' : ''), 'marker-end': 'url(#cm-arrow-base)'}, gEdges);
  });

  // nodes
  nodes.forEach(n => {
    const g = svgEl('g', {class: `cm-node cm-r-${n.region}` + (n.future ? ' cm-future' : ''), transform: `translate(${n.x},${n.y})`, tabindex: '0', role: 'button', 'data-id': n.id}, gNodes);
    const wk = n.future ? 'SUPPLEMENTARY' : weeksOf(n).map(w => 'W' + w).join(' · ');
    g.setAttribute('aria-label', `${flat(n.label)} ${wk}. ${n.future ? 'Supplementary: future scope' : 'Taught in week ' + weeksOf(n).join(', ')}. Press Enter for details.`);
    svgEl('rect', {width: n.w, height: n.h, rx: 9}, g);
    const lines = n.label.split('\n');
    lines.forEach((ln, i) => {
      if (i) g.appendChild(document.createTextNode(' '));
      const t = svgEl('text', {x: n.w / 2, y: (lines.length === 1 ? 25 : 19 + i * 17), 'text-anchor': 'middle', class: 'cm-node-label'}, g);
      t.textContent = ln;
    });
    g.appendChild(document.createTextNode(' '));
    const t = svgEl('text', {x: n.w / 2, y: n.h - 7, 'text-anchor': 'middle', class: 'cm-node-weeks'}, g);
    t.textContent = wk;
    n.el = g;
  });

  // ---------------------------------------------------------------- view box: pan and zoom
  const frame = $('.cm-map-frame');
  const unitsPerPx = () => { const r = svg.getBoundingClientRect(); return Math.max(vb.w / Math.max(1, r.width), vb.h / Math.max(1, r.height)); };
  let anim = 0;
  const animateTo = (target, ms = 520) => {
    cancelAnimationFrame(anim);
    if (reduceMotion || ms === 0) { setVB(target); return; }
    const from = {...vb}, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setVB({x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e});
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  };
  const zoomBy = (f, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) => {
    const w = Math.min(full.w * 1.05, Math.max(360, vb.w * f));
    const h = w * vb.h / vb.w;
    animateTo({x: cx - (cx - vb.x) * w / vb.w, y: cy - (cy - vb.y) * h / vb.h, w, h}, 260);
  };
  const fitView = () => {
    const r = svg.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return;
    if (r.width < 600) {  // phones: start at a readable scale on the top-left of the map
      const w = 760, h = w * r.height / r.width;
      animateTo({x: full.x, y: full.y, w, h}); return;
    }
    const asp = r.width / Math.max(1, r.height);
    let w = full.w, h = full.h;
    if (w / h < asp) w = h * asp; else h = w / asp;
    animateTo({x: full.x - (w - full.w) / 2, y: full.y - (h - full.h) / 2, w, h});
  };
  const focusOn = ids => {
    const ns = ids.map(i => byId[i]).filter(Boolean);
    if (!ns.length) return;
    const minX = Math.min(...ns.map(n => n.x)), maxX = Math.max(...ns.map(n => n.x + n.w));
    const minY = Math.min(...ns.map(n => n.y)), maxY = Math.max(...ns.map(n => n.y + n.h));
    const r = svg.getBoundingClientRect(), asp = r.width / Math.max(1, r.height);
    if (r.width < 20 || r.height < 20) return;
    const inside = minX > vb.x + 30 && maxX < vb.x + vb.w - 30 && minY > vb.y + 30 && maxY < vb.y + vb.h - 30;
    const phone = r.width < 600;
    const readable = vb.w <= (phone ? 900 : 1250);
    if (inside && readable) return;
    let w = Math.max(maxX - minX + (phone ? 120 : 360), phone ? 520 : 900), h = w / asp;
    if (h < maxY - minY + 240) { h = maxY - minY + 240; w = h * asp; }
    w = Math.min(w, full.w); h = w / asp;
    animateTo({x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h});
  };
  $('[data-cm-zoom="in"]').addEventListener('click', () => zoomBy(0.75));
  $('[data-cm-zoom="out"]').addEventListener('click', () => zoomBy(1.33));
  $('[data-cm-zoom="fit"]').addEventListener('click', fitView);
  svg.addEventListener('wheel', ev => {
    if (!ev.ctrlKey && !ev.metaKey) return;
    ev.preventDefault();
    const r = svg.getBoundingClientRect(), u = unitsPerPx();
    const cx = vb.x + (ev.clientX - r.left - (r.width - vb.w / u) / 2) * u;
    const cy = vb.y + (ev.clientY - r.top - (r.height - vb.h / u) / 2) * u;
    zoomBy(ev.deltaY > 0 ? 1.15 : 0.87, cx, cy);
  }, {passive: false});
  let drag = null;
  svg.addEventListener('pointerdown', ev => {
    drag = {x: ev.clientX, y: ev.clientY, vb: {...vb}, moved: false, id: ev.pointerId, target: ev.target};
  });
  svg.addEventListener('pointermove', ev => {
    if (!drag || drag.id !== ev.pointerId) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) { drag.moved = true; svg.setPointerCapture(ev.pointerId); svg.classList.add('cm-dragging'); cancelAnimationFrame(anim); }
    const u = unitsPerPx();
    setVB({...drag.vb, x: drag.vb.x - dx * u, y: drag.vb.y - dy * u});
  });
  const endDrag = ev => {
    if (!drag || drag.id !== ev.pointerId) return;
    const wasDrag = drag.moved, target = drag.target;
    drag = null; svg.classList.remove('cm-dragging');
    if (wasDrag || ev.type === 'pointercancel') return;
    const g = target.closest && target.closest('.cm-node');
    if (g) select(g.dataset.id === state.selected && !state.story ? null : g.dataset.id);
    else if (!state.story) select(null);
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  gNodes.addEventListener('keydown', ev => {
    const g = ev.target.closest('.cm-node');
    if (!g) return;
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(g.dataset.id); }
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !state.story && state.selected) select(null); });

  // ---------------------------------------------------------------- highlighting
  const visible = n => state.future || !n.future;
  // links of a concept in panel order (leads to, then comes from), numbered from 1
  const linkOrder = id => {
    const m = new Map(); let k = 0;
    [...outOf(id), ...into(id)].forEach(e => { if (visible(byId[e.a]) && visible(byId[e.b])) m.set(e.i, ++k); });
    return m;
  };
  const inWeek = n => {
    if (!state.week) return true;
    if (n.future) return false;
    return weeksOf(n).some(w => state.cumulative ? w <= state.week : w === state.week);
  };
  const clearLabels = () => { while (gLabels.firstChild) gLabels.firstChild.remove(); while (gBadges.firstChild) gBadges.firstChild.remove(); };
  const placeEdgeLabels = (list, keepClear, dry = false) => {
    const placed = []; let all = true;
    const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    list.forEach(({e, cls}) => {
      const lines = wrap(e.verb, 24);
      let done = false;
      for (let pass = 0; pass < 2 && !done; pass++) for (const t of [0.5, 0.38, 0.62, 0.28, 0.72, 0.2, 0.8]) {
        const p = pointAt(e, t);
        const fs = 12.5, w = Math.max(...lines.map(l => l.length)) * fs * 0.56 + 14, h = lines.length * (fs + 3) + 8;
        const box = {x: p[0] - w / 2, y: p[1] - h / 2, w, h};
        const clear = pass === 0 ? nodes.filter(visible) : keepClear;
        if (placed.some(b => overlap(b, box)) || clear.some(n => overlap({x: n.x - 2, y: n.y - 2, w: n.w + 4, h: n.h + 4}, box))) continue;
        placed.push(box);
        if (!dry) pill(gLabels, lines, p[0], p[1], 'centre', 'cm-edge-label ' + cls, fs);
        done = true; break;
      }
      if (!done) all = false;
    });
    return all;
  };
  const render = () => {
    clearLabels();
    const story = state.story && D.stories.find(s => s.id === state.story);
    const storyIds = story ? story.steps.slice(0, state.step + 1).map(s => s.node) : [];
    const current = story ? story.steps[state.step].node : null;
    const sel = story ? current : state.selected;
    const nbr = new Set();
    edges.forEach(e => {
      let show = visible(byId[e.a]) && visible(byId[e.b]);
      let cls = 'cm-edge' + (e.future ? ' cm-future' : ''), marker = 'base';
      if (show && sel && !story && (e.a === sel || e.b === sel)) {
        cls += e.a === sel ? ' cm-out' : ' cm-in'; marker = e.a === sel ? 'out' : 'in';
        nbr.add(e.a === sel ? e.b : e.a);
      }
      if (story) {
        for (let k = 1; k <= state.step; k++) {
          const a = story.steps[k - 1].node, b = story.steps[k].node;
          if ((e.a === a && e.b === b) || (e.a === b && e.b === a)) { cls += ' cm-story' + (k === state.step ? ' cm-story-current' : ''); marker = 'story'; }
        }
      }
      if (state.focusEdge === e.i) { cls += ' cm-focus'; }
      const involved = /cm-(out|in|story|focus)/.test(cls);
      if (!state.allLinks && !involved) show = false;
      e.el.style.display = show ? '' : 'none';
      if ((sel || story) && !involved) cls += ' cm-faded';
      if (state.week && !(inWeek(byId[e.a]) && inWeek(byId[e.b]))) cls += ' cm-wk-off';
      e.el.setAttribute('class', cls);
      e.el.setAttribute('marker-end', `url(#cm-arrow-${marker})`);
    });
    nodes.forEach(n => {
      n.el.style.display = visible(n) ? '' : 'none';
      const c = n.el.classList;
      c.toggle('cm-sel', n.id === sel);
      c.toggle('cm-nbr', nbr.has(n.id));
      c.toggle('cm-story-on', storyIds.includes(n.id));
      c.toggle('cm-dim', !!sel && n.id !== sel && !nbr.has(n.id) && !storyIds.includes(n.id));
      c.toggle('cm-wk-off', !inWeek(n));
      n.el.setAttribute('aria-pressed', n.id === sel ? 'true' : 'false');
    });
    // edge labels on the map (all links of the selected concept, or the story's current link)
    if (sel && !story) {
      const order = linkOrder(sel);
      const list = edges.filter(e => order.has(e.i)).map(e => ({e, cls: e.a === sel ? 'cm-out' : 'cm-in'}));
      const keep = [byId[sel], ...[...nbr].map(i => byId[i])];
      if (list.length <= 4 && placeEdgeLabels(list, keep, true)) placeEdgeLabels(list, keep);
      else {
        list.forEach(({e, cls}) => {
          const p = pointAt(e, e.a === sel ? 0.9 : 0.1);
          const g = svgEl('g', {class: 'cm-link-num ' + cls}, gBadges);
          svgEl('circle', {cx: p[0], cy: p[1], r: 11}, g);
          const t = svgEl('text', {x: p[0], y: p[1] + 4.5, 'text-anchor': 'middle'}, g);
          t.textContent = String(order.get(e.i));
        });
        const f = list.find(x => x.e.i === state.focusEdge);
        if (f) placeEdgeLabels([f], keep);
      }
    } else if (story && state.step > 0) {
      const e = edgeBetween(story.steps[state.step - 1].node, current);
      if (e) placeEdgeLabels([{e, cls: 'cm-story'}], storyIds.map(i => byId[i]));
    } else if (state.focusEdge !== null) {
      placeEdgeLabels([{e: edges[state.focusEdge], cls: 'cm-out'}], []);
    }
    if (story) {
      story.steps.slice(0, state.step + 1).forEach((s, k) => {
        const n = byId[s.node];
        const g = svgEl('g', {class: 'cm-badge' + (k === state.step ? ' cm-badge-current' : '')}, gBadges);
        svgEl('circle', {cx: n.x + 2, cy: n.y + 2, r: 13}, g);
        const t = svgEl('text', {x: n.x + 2, y: n.y + 7, 'text-anchor': 'middle'}, g);
        t.textContent = String(k + 1);
      });
    }
    renderList();
  };

  // ---------------------------------------------------------------- side panel
  const panel = $('.cm-panel');
  const regionChip = n => `<span class="cm-chip cm-r-${n.region}"><i></i>${esc(regionById[n.region].title)}</span>`;
  const taughtIn = n => n.future ? '' : `<h3>Taught in</h3><ul class="cm-taught">${n.refs.map(r =>
    `<li><a href="${lessonHref(r)}">Week ${r[0]} · ${esc(lessonTitle(r))}</a></li>`).join('')}</ul>
    <p class="cm-hint">Each link opens that lesson on its week page.</p>`;
  const sourcesOf = n => n.future ? `<h3>Sources</h3><ul class="cm-sources">${n.sources.map(s =>
    `<li><a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a></li>`).join('')}</ul>` : '';
  const linkItem = (e, dir, num) => {
    const other = byId[dir === 'out' ? e.b : e.a];
    if (!visible(other)) return '';
    const sentence = dir === 'out'
      ? `This ${esc(e.verb)} <strong>${esc(flat(other.label))}</strong>.`
      : `<strong>${esc(flat(other.label))}</strong> ${esc(e.verb)} this.`;
    return `<li><button type="button" class="cm-link cm-${dir}" data-go="${other.id}" data-edge="${e.i}">
      <span class="cm-link-arrow" aria-hidden="true">${num ? `<b class="cm-num">${num}</b>` : ''}${dir === 'out' ? '→' : '←'}</span>
      <span><span class="cm-link-text">${sentence}</span><span class="cm-link-why">${esc(e.why)}</span></span></button></li>`;
  };
  const nodePanel = id => {
    const n = byId[id];
    const numbered = linkOrder(id);
    const outs = outOf(id).map(e => linkItem(e, 'out', numbered.get(e.i))).join('');
    const ins = into(id).map(e => linkItem(e, 'in', numbered.get(e.i))).join('');
    return `${regionChip(n)}${n.future ? '<span class="cm-supp">SUPPLEMENTARY · FUTURE SCOPE</span>' : ''}
      <h2>${esc(flat(n.label))}</h2><p>${esc(n.text)}</p>
      ${taughtIn(n)}${sourcesOf(n)}
      ${outs ? `<h3>Leads to</h3><ul class="cm-links">${outs}</ul>` : ''}
      ${ins ? `<h3>Comes from</h3><ul class="cm-links">${ins}</ul>` : ''}
      <button type="button" class="cm-btn cm-clear" data-clear>Clear selection</button>`;
  };
  const weeksShown = () => state.cumulative ? Array.from({length: state.week}, (_, k) => k + 1) : [state.week];
  const weekPanel = () => {
    const list = nodes.filter(n => !n.future && inWeek(n));
    const title = state.cumulative && state.week > 1 ? `Weeks 1–${state.week}` : `Week ${state.week}: ${esc(D.weeks[state.week] || '')}`;
    return `<span class="cm-chip"><i></i>Week filter</span><h2>${title}</h2>
      <p>${list.length} concepts on the map are taught ${state.cumulative && state.week > 1 ? 'in these weeks' : 'in this week'}. The others are faded. Choose one to see how it connects.</p>
      <ul class="cm-plain">${list.map(n => `<li><button type="button" class="cm-textbtn" data-go="${n.id}">${esc(flat(n.label))}</button></li>`).join('')}</ul>
      <h3>Open a lesson</h3>
      ${weeksShown().map(w => { const ls = lessonsOfWeek(w); return `<details class="cm-lessons" data-cm-lessons="${w}"${weeksShown().length === 1 ? ' open' : ''}>
        <summary>Week ${w} lessons <span class="cm-lessons-count">${ls.length}</span></summary>
        <ol>${ls.map(r => `<li><a href="${lessonHref(r)}">${esc(lessonTitle(r))}</a></li>`).join('')}</ol></details>`; }).join('')}
      <p><a href="../week-${pad2(state.week)}/">Open the Week ${state.week} page</a></p>`;
  };
  const defaultPanel = () => `<span class="cm-chip"><i></i>How to read the map</span>
      <h2>Start anywhere</h2>
      <p>The seven coloured regions are the main parts of the course. The large arrows between them show the big loop: observations pose questions, nuclear physics and reaction theory give rates, rates drive stellar burning, burning predicts what we observe, and laboratory measurements supply the cross-sections.</p>
      <ul class="cm-steps">
        <li><strong>Choose a concept</strong> to see what it means, which lessons teach it, and what it leads to (cyan) and comes from (gold).</li>
        <li><strong>Start a guided story</strong> to follow one question through the course step by step.</li>
        <li><strong>Pick a week</strong> to see which concepts it covers.</li>
        <li><strong>Switch on future scope</strong> to see current research that builds on the course (supplementary, dashed outlines).</li>
        <li><strong>Show every link at once</strong> draws every link faintly, for an overview of how densely the course is connected.</li>
      </ul>
      <p class="cm-hint">Drag to move the map; use + and − (or Ctrl + scroll) to zoom. List view gives the whole map as text.</p>`;
  const storyPanel = () => {
    const s = D.stories.find(x => x.id === state.story), st = s.steps[state.step], n = byId[st.node];
    const last = state.step === s.steps.length - 1;
    return `<span class="cm-chip cm-chip-story"><i></i>Guided story · step ${state.step + 1} of ${s.steps.length}</span>
      <h2>${esc(s.title)}</h2><p class="cm-question">${esc(s.question)}</p>
      <ol class="cm-story-steps">${s.steps.map((x, k) => `<li class="${k === state.step ? 'cm-now' : k < state.step ? 'cm-done' : ''}">${esc(flat(byId[x.node].label))}</li>`).join('')}</ol>
      <div class="cm-story-now"><span class="cm-step-num">${state.step + 1}</span><div><h3>${esc(flat(n.label))}</h3><p>${esc(st.text)}</p>
      ${n.refs.length ? `<p class="cm-hint">Taught in: ${n.refs.map(r => `<a href="${lessonHref(r)}">Week ${r[0]} · ${esc(lessonTitle(r))}</a>`).join('; ')}</p>` : ''}</div></div>
      <div class="cm-story-controls">
        <button type="button" class="cm-btn" data-story="back" ${state.step === 0 ? 'disabled' : ''}>← Back</button>
        <button type="button" class="cm-btn" data-story="play" aria-pressed="${state.playing}">${state.playing ? 'Pause' : 'Play'}</button>
        <button type="button" class="cm-btn cm-btn-primary" data-story="next" ${last ? 'disabled' : ''}>Next →</button>
      </div>
      <div class="cm-story-controls"><button type="button" class="cm-btn" data-story="restart">Restart</button><button type="button" class="cm-btn" data-story="exit">Exit story</button></div>`;
  };
  const renderPanel = () => {
    panel.innerHTML = state.story ? storyPanel() : state.selected ? nodePanel(state.selected) : state.week ? weekPanel() : defaultPanel();
  };
  panel.addEventListener('click', ev => {
    const go = ev.target.closest('[data-go]');
    if (go) { state.focusEdge = null; select(go.dataset.go); return; }
    if (ev.target.closest('[data-clear]')) { select(null); return; }
    const sb = ev.target.closest('[data-story]');
    if (sb) storyAction(sb.dataset.story);
  });
  const focusEdgeFrom = ev => {
    const b = ev.target.closest && ev.target.closest('[data-edge]');
    const v = b ? Number(b.dataset.edge) : null;
    if (v !== state.focusEdge) { state.focusEdge = v; render(); }
  };
  panel.addEventListener('pointerover', focusEdgeFrom);
  panel.addEventListener('focusin', focusEdgeFrom);
  panel.addEventListener('pointerleave', () => { if (state.focusEdge !== null) { state.focusEdge = null; render(); } });

  // ---------------------------------------------------------------- list view (text version of the map)
  const list = $('.cm-list');
  const renderList = () => {
    if (state.view !== 'list') return;
    const open = new Set($$('details[open]', list).map(d => d.dataset.id));
    if (state.selected) open.add(state.selected);
    list.innerHTML = D.regions.map(r => {
      const items = nodes.filter(n => n.region === r.id && visible(n) && inWeek(n));
      if (!items.length) return '';
      return `<section class="cm-list-region cm-r-${r.id}"><h2><i></i>${esc(r.title)}</h2><p class="cm-hint">${esc(r.desc)}</p>
        ${items.map(n => `<details data-id="${n.id}" ${open.has(n.id) ? 'open' : ''}><summary>${esc(flat(n.label))}
          <span class="cm-list-weeks">${n.future ? 'SUPPLEMENTARY' : weeksOf(n).map(w => 'Week ' + w).join(', ')}</span></summary>
          <p>${esc(n.text)}</p>${taughtIn(n)}${sourcesOf(n)}
          ${outOf(n.id).some(e => visible(byId[e.b])) ? `<h3>Leads to</h3><ul class="cm-links">${outOf(n.id).map(e => linkItem(e, 'out')).join('')}</ul>` : ''}
          ${into(n.id).some(e => visible(byId[e.a])) ? `<h3>Comes from</h3><ul class="cm-links">${into(n.id).map(e => linkItem(e, 'in')).join('')}</ul>` : ''}
        </details>`).join('')}</section>`;
    }).join('') || '<p>No concepts match this filter.</p>';
  };
  list.addEventListener('click', ev => {
    const go = ev.target.closest('[data-go]');
    if (!go) return;
    ev.preventDefault();
    select(go.dataset.go);
    const d = list.querySelector(`details[data-id="${go.dataset.go}"]`);
    if (d) d.querySelector('summary').focus({preventScroll: true});
  });

  // ---------------------------------------------------------------- actions
  const updateHash = () => {
    try { history.replaceState(null, '', state.selected ? '#' + state.selected : location.pathname + location.search); } catch (e) { /* file:// or sandbox */ }
  };
  function select(id) {
    if (id && !byId[id]) return;
    if (id && byId[id].future && !state.future) setFuture(true);
    state.selected = id;
    renderPanel(); render(); updateHash();
    if (id && state.view === 'map') {
      focusOn([id, ...outOf(id).map(e => e.b), ...into(id).map(e => e.a)].filter(i => visible(byId[i])));
      if (window.innerWidth < 1100) panel.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest'});
    }
    if (id && state.view === 'list') {
      const d = list.querySelector(`details[data-id="${id}"]`);
      if (d) { d.open = true; d.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'start'}); }
    }
  }
  let timer = 0;
  const stopPlay = () => { clearTimeout(timer); state.playing = false; };
  const showStep = () => {
    const s = D.stories.find(x => x.id === state.story);
    renderPanel(); render();
    const ids = [s.steps[state.step].node];
    if (state.step > 0) ids.push(s.steps[state.step - 1].node);
    focusOn(ids);
    if (state.playing) {
      if (state.step < s.steps.length - 1) timer = setTimeout(() => { state.step++; showStep(); }, 6000);
      else { stopPlay(); renderPanel(); }
    }
  };
  function storyAction(a) {
    const s = D.stories.find(x => x.id === state.story);
    if (!s) return;
    if (a === 'next' && state.step < s.steps.length - 1) { clearTimeout(timer); state.step++; }
    if (a === 'back' && state.step > 0) { clearTimeout(timer); state.step--; }
    if (a === 'restart') { clearTimeout(timer); state.step = 0; }
    if (a === 'play') { if (state.playing) { stopPlay(); renderPanel(); return; } state.playing = true; if (state.step === s.steps.length - 1) state.step = 0; }
    if (a === 'exit') { stopPlay(); state.story = null; storySelect.value = ''; renderPanel(); render(); fitView(); return; }
    showStep();
    const btn = panel.querySelector(`[data-story="${a}"]`);
    if (btn && !btn.disabled) btn.focus(); else if (a !== 'play') { const nx = panel.querySelector('[data-story="next"]:not([disabled])') || panel.querySelector('[data-story="back"]'); if (nx) nx.focus(); }
  }
  const storySelect = $('[data-cm-story]');
  storySelect.innerHTML = '<option value="">Choose a guided story…</option>' + D.stories.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('');
  storySelect.addEventListener('change', () => {
    stopPlay();
    if (!storySelect.value) { storyAction('exit'); return; }
    state.story = storySelect.value; state.step = 0; state.selected = null; updateHash();
    setView('map');
    showStep();
  });

  const findSelect = $('[data-cm-find]');
  const fillFind = () => {
    const opts = nodes.filter(visible).map(n => [flat(n.label), n.id]).sort((a, b) => a[0].localeCompare(b[0]));
    findSelect.innerHTML = '<option value="">Find a concept…</option>' + opts.map(([l, i]) => `<option value="${i}">${esc(l)}</option>`).join('');
  };
  findSelect.addEventListener('change', () => {
    const id = findSelect.value;
    if (!id) return;
    if (state.story) storyAction('exit');
    select(id); findSelect.value = '';
  });

  const weekBtns = $$('[data-cm-week]');
  weekBtns.forEach(b => b.addEventListener('click', () => {
    state.week = Number(b.dataset.cmWeek);
    weekBtns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    if (!state.story && !state.selected) renderPanel();
    render();
  }));
  const cumBox = $('[data-cm-cumulative]');
  cumBox.addEventListener('change', () => { state.cumulative = cumBox.checked; if (!state.story && !state.selected) renderPanel(); render(); });

  const allBox = $('[data-cm-all-links]');
  allBox.addEventListener('change', () => { state.allLinks = allBox.checked; render(); });
  const futBox = $('[data-cm-future]');
  function setFuture(on) {
    state.future = on; futBox.checked = on;
    if (!on && state.selected && byId[state.selected].future) state.selected = null;
    fillFind(); renderPanel(); render();
  }
  futBox.addEventListener('change', () => setFuture(futBox.checked));

  const viewBtns = $$('[data-cm-view]');
  function setView(v) {
    state.view = v;
    viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.cmView === v ? 'true' : 'false'));
    $('.cm-stage').hidden = v !== 'map';
    list.hidden = v !== 'list';
    if (v === 'list') { if (state.story) storyAction('exit'); renderList(); }
    else requestAnimationFrame(() => { if (!state.selected && !state.story) fitView(); });
  }
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.cmView)));

  $('[data-cm-print]').addEventListener('click', () => window.print());
  let printState = null;
  window.addEventListener('beforeprint', () => {
    printState = state.view;
    if (state.view !== 'list') { state.view = 'list'; renderList(); list.hidden = false; }
    $$('details', list).forEach(d => { d.dataset.wasOpen = d.open ? '1' : ''; d.open = true; });
  });
  window.addEventListener('afterprint', () => {
    $$('details', list).forEach(d => { d.open = d.dataset.wasOpen === '1'; });
    if (printState && printState !== 'list') setView(printState);
  });

  // future-scope reference list in the "About" section
  const refs = $('[data-cm-future-refs]');
  if (refs) refs.innerHTML = nodes.filter(n => n.future).map(n => `<li><strong>${esc(flat(n.label))}.</strong> ${n.sources.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join('; ')}</li>`).join('');

  // ---------------------------------------------------------------- start
  fillFind();
  setView(state.view);
  renderPanel(); render();
  const h = decodeURIComponent(location.hash.slice(1));
  if (byId[h]) select(h);
  if ('ResizeObserver' in window) {
    let last = 0;
    new ResizeObserver(() => { const w = frame.clientWidth; if (Math.abs(w - last) > 40 && !state.selected && !state.story) { last = w; fitView(); } }).observe(frame);
  }
})();
