// Bootstrap for The Friday List: builds the toolbar from the deal data, wires
// search / filters / sort, and routes between the list and a per-deal page.

import { CATEGORIES, DEALS, STORES, discountOf } from "./deals.js";
import { applyFilters } from "./filters.js";
import { cardHTML, checkedLineText, detailHTML } from "./views.js";

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const resultline = document.getElementById("resultline");
const stats = document.getElementById("stats");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store");
const minOffSelect = document.getElementById("minoff");
const sortSelect = document.getElementById("sort");
const chips = document.getElementById("chips");
const toolbar = document.getElementById("toolbar");
const checkedLine = document.getElementById("checked-line");
const app = document.getElementById("app");

const state = { query: "", category: "", store: "", minOff: 0, sort: "discount" };

function buildToolbar() {
  for (const store of STORES) {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    storeSelect.appendChild(opt);
  }
  const all = document.createElement("button");
  all.className = "chip";
  all.type = "button";
  all.textContent = "All categories";
  all.setAttribute("aria-pressed", "true");
  all.addEventListener("click", () => {
    state.category = "";
    syncChips();
    render();
  });
  chips.appendChild(all);
  for (const cat of CATEGORIES) {
    const btn = document.createElement("button");
    btn.className = "chip";
    btn.type = "button";
    btn.textContent = cat;
    btn.dataset.category = cat;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      state.category = state.category === cat ? "" : cat;
      syncChips();
      render();
    });
    chips.appendChild(btn);
  }
}

function syncChips() {
  for (const btn of chips.querySelectorAll(".chip")) {
    const cat = btn.dataset.category || "";
    btn.setAttribute("aria-pressed", String(cat === state.category));
  }
}

function renderStats() {
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const best = DEALS.reduce((m, d) => Math.max(m, discountOf(d)), 0);
  stats.innerHTML =
    "<span class='stat'><b>" + DEALS.length + "</b> deals</span>" +
    "<span class='stat'><b>" + CATEGORIES.length + "</b> categories</span>" +
    "<span class='stat'><b>" + STORES.length + "</b> stores</span>" +
    "<span class='stat'><b>" + newLows + "</b> new lows</span>" +
    "<span class='stat'>up to <b>" + best + "% off</b></span>";
}

function renderList() {
  const shown = applyFilters(DEALS, state);
  grid.innerHTML = shown.map(cardHTML).join("");
  empty.hidden = shown.length > 0;
  const bits = [];
  bits.push("Showing " + shown.length + " of " + DEALS.length + " deals");
  if (state.category) bits.push("in " + state.category);
  if (state.store) bits.push("at " + state.store);
  if (Number(state.minOff) > 0) bits.push(Number(state.minOff) + "% off or more");
  if (state.query) bits.push('matching "' + state.query + '"');
  resultline.textContent = bits.join(" · ") + ".";
}

function render() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  const toolbarVisible = !match;
  toolbar.style.display = toolbarVisible ? "" : "none";
  stats.style.display = toolbarVisible ? "" : "none";
  resultline.style.display = toolbarVisible ? "" : "none";
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      grid.innerHTML = detailHTML(deal);
      empty.hidden = true;
      window.scrollTo(0, 0);
      return;
    }
  }
  renderList();
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});
minOffSelect.addEventListener("change", () => {
  state.minOff = minOffSelect.value;
  render();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});
window.addEventListener("hashchange", render);

checkedLine.textContent = checkedLineText();
buildToolbar();
renderStats();
render();
