// Rendering for the deal list and the per-deal page. One job: turn deal objects
// into the HTML the page shows. No fetching, no state — just markup.

import { CHECKED_AT, discountOf, verdictLabel } from "./deals.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function checkedText(iso) {
  const d = new Date(iso);
  return (
    "Checked " +
    d.getUTCDate() +
    " Nov 2026, " +
    String(d.getUTCHours()).padStart(2, "0") +
    ":" +
    String(d.getUTCMinutes()).padStart(2, "0") +
    " UTC"
  );
}

export function alsoAtText(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return "";
  const parts = deal.alsoAt.map((a) => a.store + " " + money(a.price));
  return "Also at: " + parts.join(" · ");
}

export function cardHTML(deal) {
  const off = discountOf(deal);
  return (
    '<article class="card">' +
    '<h3><a href="#/deal/' + deal.id + '">' + deal.title + "</a></h3>" +
    '<div class="meta"><span class="store">' + deal.store + "</span>" +
    '<span class="cat">' + deal.category + "</span></div>" +
    '<div class="prices"><span class="now">' + money(deal.price) + "</span>" +
    '<span class="was">' + money(deal.was) + "</span>" +
    '<span class="off">-' + off + "%</span></div>" +
    '<div><span class="verdict ' + deal.verdict + '">' + verdictLabel(deal.verdict) + "</span></div>" +
    '<p class="note">' + deal.note + "</p>" +
    (deal.alsoAt ? '<p class="also">' + alsoAtText(deal) + "</p>" : "") +
    '<p class="checked">' + checkedText(deal.checked) + " — " + deal.source + "</p>" +
    '<a class="buy" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + " &rarr;</a>" +
    "</article>"
  );
}

export function detailHTML(deal) {
  const off = discountOf(deal);
  return (
    '<div class="detail"><a class="back" href="#/">&larr; All deals</a>' +
    '<article class="card">' +
    "<h2>" + deal.title + "</h2>" +
    '<div class="meta"><span class="store">' + deal.store + "</span>" +
    '<span class="cat">' + deal.category + "</span>" +
    "<span>" + deal.brand + "</span></div>" +
    '<div class="prices"><span class="now">' + money(deal.price) + "</span>" +
    '<span class="was">' + money(deal.was) + "</span>" +
    '<span class="off">-' + off + "% — you save " + money(deal.was - deal.price) + "</span></div>" +
    '<div><span class="verdict ' + deal.verdict + '">' + verdictLabel(deal.verdict) + "</span></div>" +
    '<p class="note">' + deal.note + "</p>" +
    (deal.alsoAt ? '<p class="also">' + alsoAtText(deal) + "</p>" : "") +
    '<p class="checked">' + checkedText(deal.checked) + " — price read in: " + deal.source + ". " +
    "Prices change through the day; confirm at the store before you buy.</p>" +
    '<a class="buy" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + " &rarr;</a>" +
    "</article></div>"
  );
}

export function checkedLineText() {
  return "Prices checked " + checkedText(CHECKED_AT).replace("Checked ", "");
}
