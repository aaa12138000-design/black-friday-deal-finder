// HTML for the deal finder, built from the deal data. Every value is escaped before it
// goes into the page, so a product name or source can never break the markup.

import { VERDICTS } from './data.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saving = (d) => Math.round((d.was - d.price) * 100) / 100;
const checkedDay = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET';

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${escape(d.verdict)}" title="${escape(v.note)}">${escape(v.label)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saving(d))}</p>
  <p class="why">${verdictBadge(d)} ${escape(d.why)}</p>
  <p class="meta">Checked ${checkedDay(d.checked)} · ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Clear the search or loosen a filter.</p>';
  return deals.map(dealCard).join('');
}

export function topPicks(deals) {
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a) || saving(b) - saving(a)).slice(0, 3);
  return `<section class="picks" aria-label="Best of the weekend">
  <h2>Best of the weekend</h2>
  <ol>${best
    .map(
      (d, i) => `<li><span class="rank">${i + 1}</span>
      <a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
      <span class="pick-price">${usd(d.price)} <s>${usd(d.was)}</s> · ${percentOff(d)}% off at ${escape(d.store)}</span>
      <span class="pick-why">${verdictBadge(d)} ${escape(d.why)}</span></li>`,
    )
    .join('')}</ol>
</section>`;
}

export function listPage(deals, state) {
  return `${topPicks(deals)}
<section class="controls" aria-label="Search and filter">
  <label>Search <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “Dyson”…" value="${escape(state.q)}"></label>
  <label>Category
    <select id="category">
      <option value="">All categories</option>
      ${state.categories.map((c) => `<option value="${escape(c)}"${c === state.category ? ' selected' : ''}>${escape(c)}</option>`).join('')}
    </select>
  </label>
  <label>Store
    <select id="store">
      <option value="">All stores</option>
      ${state.stores.map((s) => `<option value="${escape(s)}"${s === state.store ? ' selected' : ''}>${escape(s)}</option>`).join('')}
    </select>
  </label>
  <label>Discount
    <select id="minOff">
      <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
      <option value="20"${state.minOff === 20 ? ' selected' : ''}>20% off or more</option>
      <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Verdict
    <select id="verdict">
      <option value="">Any verdict</option>
      <option value="new-low"${state.verdict === 'new-low' ? ' selected' : ''}>New low only</option>
      <option value="strong"${state.verdict === 'strong' ? ' selected' : ''}>Strong deals</option>
      <option value="routine"${state.verdict === 'routine' ? ' selected' : ''}>Routine savings</option>
    </select>
  </label>
  <label>Sort
    <select id="sort">
      <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest discount</option>
      <option value="save"${state.sort === 'save' ? ' selected' : ''}>Biggest saving ($)</option>
      <option value="low"${state.sort === 'low' ? ' selected' : ''}>Lowest price</option>
      <option value="high"${state.sort === 'high' ? ' selected' : ''}>Highest price</option>
    </select>
  </label>
</section>
<p class="count" id="count"></p>
<div class="grid" id="grid">${dealRows(deals)}</div>`;
}

export function dealPage(d) {
  const v = VERDICTS[d.verdict];
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saving(d))} off the usual ${usd(d.was)}.</p>
  <h2>Is it really a deal?</h2>
  <p>${verdictBadge(d)} ${escape(v.note)}. ${escape(d.why)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Checked</dt><dd>${checkedDay(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big" href="${escape(d.url)}" rel="noopener" target="_blank">View it at ${escape(d.store)} &rarr;</a></p>
  <p class="note">Prices move fast over Black Friday weekend — the store's page is the final word.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
