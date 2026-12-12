/* Formula handbook: search, week filter, addresses (#f-…) and printing. No external libraries. */
(() => {
  const root = document.querySelector('[data-hb-root]');
  if (!root) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const cards = $$('.hb-card', root);
  const sections = $$('.hb-section', root).filter(s => s.querySelector('.hb-card'));
  const search = $('[data-hb-search]', root);
  const weekButtons = $$('[data-hb-week]', root);
  const status = $('[data-hb-status]', root);
  const empty = $('[data-hb-empty]', root);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Search text: lower case, accents removed (the cards carry the same normalised text in data-search).
  const norm = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const state = { q: '', week: 0 };

  function apply() {
    const words = norm(state.q).split(' ').filter(Boolean);
    let shown = 0;
    cards.forEach(card => {
      const inWeek = !state.week || card.dataset.weeks.split(' ').includes(String(state.week));
      const text = card.dataset.search;
      const match = words.every(w => text.includes(w));
      card.hidden = !(inWeek && match);
      if (!card.hidden) shown++;
    });
    sections.forEach(sec => {
      const n = $$('.hb-card', sec).filter(c => !c.hidden).length;
      sec.hidden = n === 0;
      const count = $(`[data-hb-count="${sec.id.slice(4)}"]`, root);
      if (count) count.textContent = n;
      const tocItem = count && count.closest('li');
      if (tocItem) tocItem.classList.toggle('hb-toc-off', n === 0);
    });
    const filtered = words.length || state.week;
    status.textContent = filtered ? `${shown} of ${cards.length} formulas` : `${cards.length} formulas`;
    empty.hidden = shown !== 0;
  }
  function setWeek(w) {
    state.week = w;
    weekButtons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.hbWeek) === w)));
    apply();
  }
  function reset() { state.q = ''; search.value = ''; setWeek(0); }

  search.addEventListener('input', () => { state.q = search.value; apply(); });
  search.addEventListener('keydown', ev => { if (ev.key === 'Escape') { reset(); } });
  weekButtons.forEach(b => b.addEventListener('click', () => setWeek(Number(b.dataset.hbWeek))));
  $('[data-hb-reset]', root).addEventListener('click', () => { reset(); search.focus(); });
  $('[data-hb-print]', root).addEventListener('click', () => window.print());

  // Open the card or section named in the address; clear the filters first if it is hidden.
  function goToAddress(smooth) {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ''; }
    if (!id) return;
    const target = document.getElementById(id);
    if (!target || !root.contains(target)) return;
    if (target.hidden || target.closest('[hidden]')) reset();
    // 'instant' overrides the site-wide smooth scrolling on page load (older browsers fall back to a plain jump).
    try { target.scrollIntoView({ block: 'start', behavior: smooth && !reduceMotion ? 'smooth' : 'instant' }); }
    catch (e) { target.scrollIntoView(true); }
    if (target.classList.contains('hb-card')) {
      target.classList.remove('hb-targeted');
      void target.offsetWidth;   // restart the highlight animation
      target.classList.add('hb-targeted');
      setTimeout(() => target.classList.remove('hb-targeted'), 2200);
    }
  }
  window.addEventListener('hashchange', () => goToAddress(true));
  apply();
  if (location.hash) goToAddress(false);
})();
