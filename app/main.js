// Deal Beacon: the app. Renders the list and the per-deal pages on hash routes, and
// keeps the search, filters and sort live as the shopper types.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and source
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from './data.js';
import { dealPage, dealRows, listPage, missingPage, percentOff, saving } from './views.js';

const app = document.getElementById('app');

const state = { q: '', category: '', store: '', minOff: 0, verdict: '', sort: 'off' };

function applyFilters(all) {
  const q = state.q.trim().toLowerCase();
  const shown = all.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.category === '' || d.category === state.category) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= state.minOff &&
      (state.verdict === '' || d.verdict === state.verdict),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saving(b) - saving(a),
    save: (a, b) => saving(b) - saving(a) || percentOff(b) - percentOff(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  return shown.sort(by);
}

function renderList() {
  const filtered = applyFilters(deals);
  app.innerHTML = listPage(deals, { ...state, categories: CATEGORIES, stores: STORES });
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  const refresh = () => {
    const rows = applyFilters(deals);
    grid.innerHTML = dealRows(rows);
    count.textContent = `${rows.length} of ${deals.length} deals · sorted by ${document.getElementById('sort').selectedOptions[0].textContent.toLowerCase()}`;
  };
  const wire = (id, key, parse) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state[key] = parse ? parse(el.value) : el.value;
      refresh();
    });
    el.addEventListener('change', () => {
      state[key] = parse ? parse(el.value) : el.value;
      refresh();
    });
  };
  wire('q', 'q');
  wire('category', 'category');
  wire('store', 'store');
  wire('minOff', 'minOff', (v) => Number(v));
  wire('verdict', 'verdict');
  wire('sort', 'sort');
  refresh();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Beacon`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = 'Deal Beacon — Black Friday deals, checked';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
