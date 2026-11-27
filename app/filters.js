// Filtering and sorting for the deal list. One job: turn the deal array and the
// toolbar's state into the ordered list the page shows.

import { discountOf } from "./deals.js";

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function matchesQuery(deal, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  const hay = [deal.title, deal.brand, deal.store, deal.category, deal.note]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, state) {
  const query = state.query || "";
  const category = state.category || "";
  const store = state.store || "";
  const minOff = Number(state.minOff || 0);
  const sort = state.sort || "discount";

  let out = deals.filter((deal) => {
    if (!matchesQuery(deal, query)) return false;
    if (category && deal.category !== category) return false;
    if (store && deal.store !== store) return false;
    if (discountOf(deal) < minOff) return false;
    return true;
  });

  const byDiscount = (a, b) => discountOf(b) - discountOf(a);
  if (sort === "discount") out.sort(byDiscount);
  else if (sort === "price-low") out.sort((a, b) => a.price - b.price || byDiscount(a, b));
  else if (sort === "price-high") out.sort((a, b) => b.price - a.price || byDiscount(a, b));
  else if (sort === "verdict")
    out.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || byDiscount(a, b),
    );
  return out;
}
