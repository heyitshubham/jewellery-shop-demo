// Website revamp: the admin panel a jeweller gets when we move them off
// WordPress / Shopify. The live part is the gold price sync: pick a source,
// press sync, and every product price (and the whole demo site) follows.
// Rates here are simulated; the real build reads a licensed feed or API.

import { state, DESIGNS, priceOf, setRates } from "./app.js";
import { L } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const root = $("#revamp");

const SOURCES = {
  ibja: { name: "IBJA rate (India Bullion)", note: L("Roz subah/shaam ka benchmark rate", "Daily morning/evening benchmark rate"), every: L("Din mein 2 baar", "Twice a day") },
  mcx: { name: "MCX gold (live)", note: L("Exchange price + aapka premium", "Exchange price + your premium"), every: L("Har 15 minute", "Every 15 minutes") },
  api: { name: "Metals API (3rd party)", note: L("Jo provider aap chunein, uski API key", "Any provider you choose, with its API key"), every: L("Har 5 minute", "Every 5 minutes") },
  supplier: { name: L("Aapke bullion supplier ka rate", "Your bullion supplier's rate"), note: L("Supplier ki sheet / API se", "From the supplier's sheet / API"), every: L("Jab supplier badle", "Whenever the supplier changes it") },
  manual: { name: "Manual (owner app)", note: L("Subah ek baar khud daaliye", "Enter it yourself each morning"), every: L("Jab aap badlein", "Whenever you change it") },
};
// demo stock per design: some sold out, so "stock sync" has something to show
const STOCK = [4, 2, 1, 6, 3, 0, 5, 9, 2, 0];

let source = "mcx", premium = 0.8, onlyStock = true, last = null, syncing = false, log = [];

function render() {
  $("#rvAdmin").innerHTML = `
    <div class="rv-bar"><b>Admin · Gold price sync</b><span class="rv-live ${syncing ? "on" : ""}">${syncing ? "Syncing…" : "● Auto sync ON"}</span></div>
    <div class="rv-grid">
      <div class="rv-set">
        <label class="f"><span>${L("Rate kahan se aaye", "Rate source")}</span><div class="in"><select id="rvSrc">${Object.entries(SOURCES).map(([k, v]) => `<option value="${k}" ${k === source ? "selected" : ""}>${v.name}</option>`).join("")}</select></div></label>
        <p class="rv-note">${SOURCES[source].note} · <b>${SOURCES[source].every}</b></p>
        <label class="f"><span>${L("Aapka premium / margin", "Your premium / margin")} <output>${premium.toFixed(1)}%</output></span><input type="range" id="rvPrem" min="0" max="3" step="0.1" value="${premium}"></label>
        <label class="f chk"><input type="checkbox" id="rvStock" ${onlyStock ? "checked" : ""}><span>${L(`Stock 0 hua toh website pe "Order pe banega" dikhaye`, `At zero stock, show "Made to order" on the website`)}</span></label>
        <button class="btn btn-gold btn-sm" id="rvSync" ${syncing ? "disabled" : ""}>⟳ Sync now</button>
        <div class="rv-rates">${[["24", "24K"], ["22", "22K"], ["18", "18K"]].map(([k, l]) => `<div><span>${l}</span><b>${inr(state.rates[k] / 10)}/g</b>${last && last.prev[k] !== state.rates[k] ? `<small class="${state.rates[k] > last.prev[k] ? "up" : "down"}">${state.rates[k] > last.prev[k] ? "▲" : "▼"} ${inr(Math.abs(state.rates[k] - last.prev[k]) / 10)}</small>` : ""}</div>`).join("")}</div>
      </div>
      <div class="rv-table">
        <table class="lg"><thead><tr><th>Product</th><th>Wt · K</th><th>Stock</th><th>${L("Website price", "Website price")}</th></tr></thead><tbody>
        ${DESIGNS.map((d, i) => {
          const now = priceOf(d).total, was = last ? priceOf(d, last.prev).total : now, st = STOCK[i];
          return `<tr class="${last ? "hit" : ""}"><td>${d.name}<small>SKU SW-${d.p}-${String(400 + i * 7).padStart(4, "0")}</small></td><td>${d.w} g · ${d.p}K</td>
            <td>${st ? `<span class="pill ok">${st}</span>` : `<span class="pill ${onlyStock ? "info" : "bad"}">${onlyStock ? L("Order pe banega", "Made to order") : "0"}</span>`}</td>
            <td><b>${inr(now)}</b>${last && Math.round(was) !== Math.round(now) ? `<small><s>${inr(was)}</s></small>` : ""}</td></tr>`;
        }).join("")}
        </tbody></table>
        <p class="rv-sum">${last ? L(`✓ <b>${last.when}</b> · ${SOURCES[last.src].name} se rate aaya · <b>214 products</b> ke price ${last.ms} ms mein update · website, app, WhatsApp bot sab naye rate pe`, `✓ <b>${last.when}</b> · rate from ${SOURCES[last.src].name} · <b>214 product</b> prices updated in ${last.ms} ms · website, app and WhatsApp bot all on the new rate`) : L("10 designs dikhaye hain; asli shop mein poora catalogue (yahan 214 products) ek saath.", "10 designs shown; in a real shop the whole catalogue (214 products here) updates at once.")}</p>
        ${log.length ? `<ul class="rv-log">${log.map(l => `<li>${l}</li>`).join("")}</ul>` : ""}
      </div>
    </div>`;
}

async function sync() {
  if (syncing) return;
  syncing = true; render();
  await new Promise(r => setTimeout(r, 900));
  // simulated market move; the real system reads the chosen source
  const move = (Math.random() * 0.9 + 0.15) * (Math.random() < 0.6 ? 1 : -1) / 100;
  const prev = { ...state.rates }, f = (1 + move) * (1 + premium / 100) / (1 + (last?.prem ?? premium) / 100);
  const next = { 24: Math.round(prev[24] * f / 10) * 10, 22: Math.round(prev[22] * f / 10) * 10, 18: Math.round(prev[18] * f / 10) * 10 };
  const when = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  setRates(next, when);
  last = { prev, src: source, when, ms: 840 + Math.round(Math.random() * 500), prem: premium };
  log.unshift(`${when} · ${SOURCES[source].name} · 24K ${inr(next[24])}/10g (${move > 0 ? "+" : ""}${(move * 100).toFixed(2)}%)`);
  log = log.slice(0, 3);
  syncing = false; render();
}

root.addEventListener("click", e => { if (e.target.closest("#rvSync")) sync(); });
root.addEventListener("input", e => {
  if (e.target.id === "rvSrc") source = e.target.value;
  else if (e.target.id === "rvPrem") { premium = +e.target.value; e.target.previousElementSibling.querySelector("output").textContent = premium.toFixed(1) + "%"; return; }
  else if (e.target.id === "rvStock") onlyStock = e.target.checked;
  else return;
  render();
});
addEventListener("rates", () => { if (!syncing) render(); });

render();
