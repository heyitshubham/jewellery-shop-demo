// Swarnika Jewellers demo: one shared state drives the website, the WhatsApp
// bot, order tracking and both phone apps. Change a rate in the owner app and
// every price on the page follows.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const now = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const WA = "919315884679";

// ---------- state ----------
export const state = {
  rates: { 24: 128500, 22: 117800, 18: 96400, ag: 175000 },   // gold per 10 g, silver per kg (demo, Dec 2026 level)
  prev: null,
  updated: "10:00 am",
  app: "owner",
  tab: { owner: "rate", customer: "home" },
};

export const DESIGNS = [
  { id: "d1", type: "ring", name: "Classic Band Ring", p: 22, w: 5.6, mk: 10, tag: "Daily wear", huid: "7K3QXA" },
  { id: "d2", type: "ring", name: "Solitaire Style Ring", p: 18, w: 3.8, mk: 15, tag: "Engagement", huid: "A92LMP" },
  { id: "d3", type: "bangle", name: "Rajwadi Kada", p: 22, w: 24.5, mk: 12, tag: "Bridal", huid: "Q4ZT8R" },
  { id: "d4", type: "bangle", name: "Daily Bangles (pair)", p: 22, w: 18.2, mk: 9, tag: "Best seller", huid: "H6WN2C" },
  { id: "d5", type: "chain", name: "Rope Chain 20\"", p: 22, w: 12.4, mk: 8, tag: "Men", huid: "M1RD5Y" },
  { id: "d6", type: "chain", name: "Box Chain 18\"", p: 22, w: 9.1, mk: 8, tag: "Unisex", huid: "B8PX4K" },
  { id: "d7", type: "earring", name: "Temple Jhumka", p: 22, w: 8.6, mk: 14, tag: "Shaadi season", huid: "T2JV9E" },
  { id: "d8", type: "earring", name: "Stud Tops", p: 18, w: 2.4, mk: 16, tag: "Gift", huid: "Z5CQ7N" },
  { id: "d9", type: "pendant", name: "Laxmi Pendant", p: 22, w: 4.8, mk: 12, tag: "Dhanteras", huid: "L3HU6F" },
  { id: "d10", type: "pendant", name: "Heart Pendant", p: 18, w: 3.1, mk: 15, tag: "Gift", huid: "W9GB1S" },
];

const STAGES = ["Order liya", "Design", "Casting", "Polish", "Ready"];
// Totals are fixed at the rate locked on the booking day (advance paid), like a real order book.
const BOOKED = { 24: 126900, 22: 116300, 18: 95200 };
const ORDERS = [
  { id: "SJ-1042", item: "Rani Haar, 22K", p: 22, w: 32.4, mk: 12, who: "Priya S.", stage: 2, advance: 100000, pickup: "Shaniwar, 18 tareekh" },
  { id: "SJ-1047", item: "Temple Jhumka, 22K", p: 22, w: 8.6, mk: 14, who: "Meena R.", stage: 4, advance: 40000, pickup: "Aaj, 5–8 pm" },
  { id: "SJ-1039", item: "Rajwadi Kada, 22K", p: 22, w: 24.5, mk: 12, who: "Ankit J.", stage: 3, advance: 120000, pickup: "Kal, 11 am se" },
  { id: "SJ-1051", item: "Gents Ring, 22K", p: 22, w: 7.2, mk: 10, who: "Rahul K.", stage: 1, advance: 20000, pickup: "Agle hafte" },
].map(o => ({ ...o, total: Math.round(priceOf(o, BOOKED).total / 100) * 100 }));

// ---------- prices ----------
export function priceOf(d, rates = state.rates) {
  const gold = d.w / 10 * rates[d.p];
  const making = gold * d.mk / 100;
  const gst = (gold + making) * 0.03;
  return { gold, making, gst, total: gold + making + gst };
}

// ---------- jewellery art (SVG, gold gradient) ----------
let gid = 0;
export function art(type) {
  const g = "j" + (++gid);
  const defs = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".35" stop-color="#e9b949"/><stop offset=".7" stop-color="#a8741f"/><stop offset="1" stop-color="#f6d57e"/></linearGradient><radialGradient id="${g}s" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d9f1ff"/><stop offset="1" stop-color="#7fb2d9"/></radialGradient></defs>`;
  const f = `url(#${g})`;
  const shapes = {
    ring: `<ellipse cx="60" cy="72" rx="34" ry="30" fill="none" stroke="${f}" stroke-width="10"/><path d="M47 40l13-17 13 17-13 12z" fill="url(#${g}s)" stroke="${f}" stroke-width="2"/>`,
    bangle: `<ellipse cx="60" cy="62" rx="44" ry="40" fill="none" stroke="${f}" stroke-width="11"/><ellipse cx="60" cy="62" rx="44" ry="40" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="2 7" opacity=".8"/>`,
    chain: `<path d="M18 30c8 52 76 52 84 0" fill="none" stroke="${f}" stroke-width="7" stroke-dasharray="7 3" stroke-linecap="round"/><circle cx="60" cy="74" r="6" fill="${f}"/>`,
    earring: `<circle cx="60" cy="20" r="8" fill="none" stroke="${f}" stroke-width="4"/><path d="M60 28v8" stroke="${f}" stroke-width="4"/><path d="M34 70a26 30 0 0 1 52 0z" fill="${f}"/><g fill="${f}">${[38, 46, 54, 62, 70, 78, 86].map(x => `<circle cx="${x - 2}" cy="${76 + (x % 16 ? 2 : 6)}" r="3.4"/>`).join("")}</g><circle cx="60" cy="54" r="5" fill="#c0392b"/>`,
    haar: haar(f, g),
    pendant: `<path d="M60 24v10" stroke="${f}" stroke-width="5"/><circle cx="60" cy="22" r="6" fill="none" stroke="${f}" stroke-width="4"/><path d="M60 98C26 74 30 42 48 40c7-1 12 4 12 9 0-5 5-10 12-9 18 2 22 34-12 58z" fill="${f}"/><circle cx="60" cy="62" r="7" fill="url(#${g}s)"/>`,
  };
  return `<svg viewBox="0 0 120 110" aria-hidden="true">${defs}${shapes[type]}</svg>`;
}

// necklace: drops hung along a curve, red stone pendant in the middle
function haar(f, g) {
  const pt = t => { const u = 1 - t; return [u*u*u*14 + 3*u*u*t*20 + 3*u*t*t*100 + t*t*t*106, u*u*u*22 + 3*u*u*t*66 + 3*u*t*t*66 + t*t*t*22]; };
  const drops = [];
  for (let i = 1; i < 12; i++) {
    if (i === 6) continue;
    const [x, y] = pt(i / 12), len = 5 + 5 * Math.sin(Math.PI * i / 12);
    drops.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}v${len.toFixed(1)}" stroke="${f}" stroke-width="1.6"/><circle cx="${x.toFixed(1)}" cy="${(y + len + 2.4).toFixed(1)}" r="2.6" fill="${f}"/>`);
  }
  const [cx, cy] = pt(0.5);
  return `<path d="M14 22C20 66 100 66 106 22" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/><path d="M14 22C20 66 100 66 106 22" fill="none" stroke="#fff3c4" stroke-width="1.2" stroke-dasharray="1.5 4" opacity=".8"/>${drops.join("")}<path d="M${cx} ${cy - 2}l-11 10 11 20 11-20z" fill="${f}"/><circle cx="${cx}" cy="${cy + 11}" r="5.2" fill="#c0392b"/><circle cx="${cx}" cy="${cy + 23}" r="2.6" fill="url(#${g}s)"/>`;
}

// ---------- rates on the page ----------
function paintRates(flash = false) {
  for (const k of ["24", "22", "18", "ag"]) {
    $$(`[data-rate="${k}"]`).forEach(el => (el.textContent = inr(state.rates[k])));
    const d = $(`[data-delta="${k}"]`);
    if (d) {
      if (state.prev && state.prev[k] !== state.rates[k]) {
        const diff = state.rates[k] - state.prev[k];
        d.textContent = `${diff > 0 ? "▲" : "▼"} ${inr(Math.abs(diff))} aaj subah se`;
        d.classList.toggle("down", diff < 0);
      } else d.textContent = "Aaj subah 10:00 baje set";
    }
    if (flash) $$(`.tick[data-k="${k}"]`).forEach(t => { t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash"); });
  }
  $$("[data-updated]").forEach(el => (el.textContent = state.updated));
}

// ---------- catalogue ----------
let cat = "all";
function paintCards() {
  $("#cards").innerHTML = DESIGNS.filter(d => cat === "all" || d.type === cat).map(d => {
    const pr = priceOf(d);
    return `<article class="card reveal in">
      <div class="art"><span class="badge">${d.tag}</span>${art(d.type)}<button class="v360" data-v="${d.id}">360° dekhiye</button></div>
      <div class="body"><h4>${d.name}</h4><p class="meta">${d.p}K · ${d.w} g · making ${d.mk}% · HUID ${d.huid}</p>
      <div class="row"><div class="price">${inr(pr.total)}<small>aaj ke rate pe, GST ke saath</small></div>
      <button class="ask" data-ask="${d.id}">Poochiye →</button></div></div></article>`;
  }).join("");
}

// ---------- calculator ----------
function paintCalc() {
  const w = +$("#w").value, p = +$("#pur").value, mk = +$("#mk").value;
  $("#wOut").textContent = w.toFixed(1) + " g";
  $("#mOut").textContent = mk + "%";
  const pr = priceOf({ w, p, mk });
  $("#cGold").textContent = inr(pr.gold);
  $("#cMake").textContent = inr(pr.making);
  $("#cGst").textContent = inr(pr.gst);
  $("#cTotal").textContent = inr(pr.total);
}

// ---------- WhatsApp bot ----------
const body = () => $("#waBody");
function bubble(cls, html) {
  const el = document.createElement("div");
  el.className = "msg " + cls;
  el.innerHTML = `${html}<time>${now()}${cls === "out" ? " ✓✓" : ""}</time>`;
  body().appendChild(el);
  body().scrollTop = body().scrollHeight;
  return el;
}
function botSay(html, delay = 700) {
  const t = document.createElement("div");
  t.className = "typing";
  t.innerHTML = "<i></i><i></i><i></i>";
  body().appendChild(t);
  body().scrollTop = body().scrollHeight;
  return new Promise(res => setTimeout(() => { t.remove(); res(bubble("in", html)); }, delay));
}
function rateText() {
  const r = state.rates;
  return `Aaj ka rate (${state.updated} update) 🪙\n24K: ${inr(r[24])} /10g\n22K: ${inr(r[22])} /10g\n18K: ${inr(r[18])} /10g\nSilver: ${inr(r.ag)} /kg\n\nMaking charges aur 3% GST alag. Design ki photo bhejiye, price bata dete hain.`;
}
function orderText(o) {
  return `Order ${o.id}: ${o.item}\nAbhi stage: ${STAGES[o.stage]} ${"●".repeat(o.stage + 1)}${"○".repeat(4 - o.stage)}\nPickup: ${o.pickup}\nHar stage pe aapko yahin update milega 🙏`;
}
async function ask(q, text) {
  bubble("out", text);
  const s = q.toLowerCase();
  if (/rate|bhav|bhaav|bhav|aaj ka/.test(s)) return botSay(rateText());
  if (/photo|design|📷|kitne ka|price/.test(s)) {
    const d = DESIGNS[6], pr = priceOf(d);
    return botSay(`Ye design mila 👇\n${d.name}, ${d.p}K, lagbhag ${d.w} g\n\nAaj ke rate pe:\nGold ${inr(pr.gold)} + making ${d.mk}% ${inr(pr.making)} + GST ${inr(pr.gst)}\n= lagbhag ${inr(pr.total)}\n\nExact price weight ke baad. Shop pe dekhne aayenge?`);
  }
  if (/order|status|kahan|ban gaya|haar/.test(s)) return botSay(orderText(ORDERS[0]));
  if (/balance|pay|upi|baaki/.test(s)) {
    const o = ORDERS[1];
    return botSay(`${o.item} ready hai ✨\nBalance: ${inr(o.total - o.advance)}\n<a class="pay" href="#app" data-upi>UPI se pay karein</a>\nPay hote hi receipt yahin aa jaayegi. Pickup: ${o.pickup}`);
  }
  if (/making|gst|hallmark|huid/.test(s)) return botSay("Har design pe making alag hai, 8% se 16%. Sab jewellery BIS hallmark (HUID) ke saath. GST 3%.");
  if (/^(hi+|hello|namaste|hey|hii)\b/.test(s)) return botSay("Namaste 🙏 Swarnika Jewellers mein swagat hai.\nLikhiye: rate · design photo · mera order · balance");
  return botSay("Shukriya 🙏 Aapka sawaal shop ko bhej diya hai, thodi der mein jawab aayega.\n(Jo bot ko nahi pata, woh owner ki list mein jaata hai.)");
}
const QTEXT = { rate: "rate", photo: "📷 [design photo]", order: "Mera order kahan tak pahuncha?", balance: "Balance kitna hai?" };

// ---------- order tracking ----------
function paintTrack(id) {
  const o = ORDERS.find(x => x.id === id.trim().toUpperCase());
  const out = $("#trackOut");
  if (!o) { out.innerHTML = `<div class="track-card"><p>Ye order number nahi mila. Demo ke liye SJ-1042 ya SJ-1047 try kijiye.</p></div>`; return; }
  const bal = o.total - o.advance;
  out.innerHTML = `<div class="track-card">
    <header><div><b>${o.item}</b><br><span>${o.id} · ${o.who} · ${o.w} g</span></div><span>Updated ${now()}</span></header>
    <div class="stages"><div class="bar" style="width:0"></div>${STAGES.map((s, i) => `<div class="stage ${i <= o.stage ? "done" : ""} ${i === o.stage ? "now" : ""}"><i>${i < o.stage ? "✓" : i + 1}</i>${s}</div>`).join("")}</div>
    <div class="track-foot"><p>Advance: <b>${inr(o.advance)}</b> · Balance: <b>${inr(bal)}</b><br>Pickup: <b>${o.pickup}</b></p>
    ${o.stage === 4 ? `<a class="btn btn-gold" href="#app" data-upi>Balance UPI se pay karein</a>` : `<span class="micro">Har stage pe WhatsApp update aata hai</span>`}</div></div>`;
  requestAnimationFrame(() => { $(".stages .bar", out).style.width = `${(o.stage / 4) * 80}%`; });
}

// ---------- phone apps ----------
const TABS = {
  owner: [["rate", "🪙", "Rate"], ["karigar", "🛠️", "Karigar"], ["orders", "📦", "Orders"], ["designs", "💍", "Designs"]],
  customer: [["home", "🏠", "Home"], ["designs", "💍", "Designs"], ["order", "📦", "Mera order"], ["pay", "💳", "Pay"]],
};
function toast(html) {
  const t = $("#toast");
  t.innerHTML = html;
  t.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("show"), 3200);
}
const SCREENS = {
  owner: {
    rate: () => `<p class="a-sub">Subah 10:00 · Owner app</p><h3 class="a-h">Aaj ka rate</h3><p class="a-sub">Ek baar daaliye. Website, WhatsApp aur saare design prices apne aap update.</p>
      <div class="a-card">${[["24", "24K", "999 fine, /10g"], ["22", "22K", "916 hallmark, /10g"], ["18", "18K", "750, /10g"], ["ag", "Silver", "999, /kg"]].map(([k, l, s]) =>
        `<div class="a-field"><label>${l}<small>${s}</small></label><input inputmode="numeric" data-r="${k}" value="${state.rates[k]}"></div>`).join("")}
      <button class="a-btn" id="saveRate">Rate update karein</button></div>
      <div class="a-card"><b>Aaj WhatsApp pe</b><p class="a-sub" style="margin:4px 0 0">"rate" wale sawaal: 58 · jawab bot ne diye: 58 · aapke liye: 3</p></div>`,
    karigar: () => `<h3 class="a-h">Karigar board</h3><p class="a-sub">Order aage badhaiye, customer ko WhatsApp update khud jaata hai.</p>
      <div class="kb">${STAGES.slice(1).map((s, i) => {
        const items = ORDERS.filter(o => o.stage === i + 1);
        return `<div class="kb-col"><h5>${s}<span>${items.length}</span></h5>${items.map(o => `<div class="kb-item"><div><b>${o.item}</b><small>${o.id} · ${o.who}</small></div>${o.stage < 4 ? `<button data-move="${o.id}">${STAGES[o.stage + 1]} →</button>` : `<button data-upilink="${o.id}">UPI link</button>`}</div>`).join("") || `<p class="a-sub">Khaali</p>`}</div>`;
      }).join("")}</div>`,
    orders: () => `<h3 class="a-h">Orders</h3><p class="a-sub">Advance, balance aur pickup ek jagah.</p><div class="a-list">${ORDERS.map(o => `<div class="kb-item"><div><b>${o.item}</b><small>${o.id} · balance ${inr(o.total - o.advance)}</small><div class="a-mini-stages">${STAGES.map((_, i) => `<i class="${i <= o.stage ? "on" : ""}"></i>`).join("")}</div></div><button data-remind="${o.id}">Remind</button></div>`).join("")}</div>`,
    designs: () => `<h3 class="a-h">Designs</h3><p class="a-sub">Photo aur weight daaliye, price aaj ke rate se khud.</p><div class="a-grid">${DESIGNS.slice(0, 6).map(d => `<div class="a-tile">${art(d.type)}${d.name}<b>${inr(priceOf(d).total)}</b></div>`).join("")}</div><button class="a-btn" id="addDesign">+ Naya design</button>`,
  },
  customer: {
    home: () => `<p class="a-sub">Namaste, Priya 👋</p><h3 class="a-h">Swarnika</h3>
      <div class="a-card a-hero"><small>Aaj ka rate · ${state.updated}</small><div class="a-rates">${[["24", "24K"], ["22", "22K"], ["18", "18K"], ["ag", "Silver/kg"]].map(([k, l]) => `<div><span>${l}</span><b>${inr(state.rates[k])}</b></div>`).join("")}</div></div>
      <div class="a-card"><b>Aapka order</b><p class="a-sub" style="margin:4px 0 6px">${ORDERS[0].item} · ${STAGES[ORDERS[0].stage]}</p><div class="a-mini-stages">${STAGES.map((_, i) => `<i class="${i <= ORDERS[0].stage ? "on" : ""}"></i>`).join("")}</div></div>
      <b>Naye designs</b><div class="a-grid" style="margin-top:8px">${DESIGNS.slice(2, 6).map(d => `<div class="a-tile">${art(d.type)}${d.name}<b>${inr(priceOf(d).total)}</b></div>`).join("")}</div>`,
    designs: () => `<h3 class="a-h">Designs</h3><p class="a-sub">Sab price aaj ke rate pe, GST ke saath.</p><div class="a-grid">${DESIGNS.map(d => `<div class="a-tile">${art(d.type)}${d.name}<b>${inr(priceOf(d).total)}</b></div>`).join("")}</div>`,
    order: () => { const o = ORDERS[0]; return `<h3 class="a-h">Mera order</h3><p class="a-sub">${o.id} · ${o.item}</p><div class="a-card">${STAGES.map((s, i) => `<div class="a-field"><label>${i < o.stage ? "✅" : i === o.stage ? "🟡" : "⚪"} ${s}</label><small>${i < o.stage ? "ho gaya" : i === o.stage ? "abhi chal raha" : ""}</small></div>`).join("")}</div><div class="a-card"><b>Pickup</b><p class="a-sub" style="margin:4px 0 0">${o.pickup}</p></div>`; },
    pay: () => { const o = ORDERS[1]; return `<h3 class="a-h">Balance</h3><p class="a-sub">${o.item} ready hai ✨</p><div class="a-card"><div class="a-field"><label>Total</label><b>${inr(o.total)}</b></div><div class="a-field"><label>Advance</label><b>${inr(o.advance)}</b></div><div class="a-field"><label>Balance</label><b>${inr(o.total - o.advance)}</b></div><button class="a-btn green" id="payNow">UPI se pay karein</button></div><p class="a-sub">GPay, PhonePe, Paytm ya koi bhi UPI app. Pay hote hi receipt WhatsApp pe.</p>`; },
  },
};
function paintApp() {
  const a = state.app, t = state.tab[a];
  $("#screen").innerHTML = SCREENS[a][t]();
  $("#screen").scrollTop = 0;
  $("#tabbar").innerHTML = TABS[a].map(([k, ic, l]) => `<button class="${k === t ? "active" : ""}" data-tab="${k}"><span>${ic}</span>${l}</button>`).join("");
  $$(".seg button").forEach(b => b.classList.toggle("active", b.dataset.app === a));
}

// ---------- pricing ----------
export const PLANS = [
  { name: "Rate Bot", for: "Shuruaat ke liye, sabse kam kharch", setup: 4999, month: 499, days: "3 din",
    items: ["Owner app: rate screen", "WhatsApp pe \"rate\" ka auto-reply", "1 page website, live rate ke saath", "WhatsApp button + Google Maps", "Rate jitni baar chahe badliye"] },
  { name: "Website + Orders", for: "Zyaadatar shops ke liye", setup: 14999, month: 999, days: "7 din", best: true,
    items: ["Rate Bot ka sab kuch", "Design catalogue (50 designs), aaj ke rate pe price", "Design photo pe andaaza price", "Karigar board: design, casting, polish, ready", "Har stage pe customer ko WhatsApp update", "Balance ka UPI link + pickup time"] },
  { name: "Website + App", for: "Badi shop ya 2+ branch", setup: 29999, month: 1499, days: "15–21 din",
    items: ["Website + Orders ka sab kuch", "Customer app (Android, Play Store)", "iPhone ke liye web app", "Unlimited designs + 360° view", "3 staff logins", "Mahine ki report: orders, pending balance"] },
];
function paintPlans() {
  $("#plans").innerHTML = PLANS.map(p => `<article class="plan ${p.best ? "best" : ""}">${p.best ? `<span class="tag">Sabse zyada liya jaata</span>` : ""}
    <h3>${p.name}</h3><p class="for">${p.for}</p><div class="p1">${inr(p.setup)} <small>ek baar setup</small></div><div class="p2">+ ${inr(p.month)} / mahina · ready ${p.days} mein</div>
    <ul>${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
    <a class="btn ${p.best ? "btn-gold" : "btn-ghost"}" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(`Jewellery demo dekha. "${p.name}" plan ke baare mein baat karni hai.`)}">Is plan ke liye baat karein</a></article>`).join("");
}

// One place that changes the rate: the owner app and the admin price sync both
// use it, and every part of the page (and the other modules) follows.
export function setRates(next, when = now()) {
  state.prev = { ...state.rates }; state.rates = { ...state.rates, ...next }; state.updated = when;
  paintRates(true); paintCards(); paintCalc(); paintApp();
  window.dispatchEvent(new Event("rates"));
}

// ---------- events ----------
document.addEventListener("click", e => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.matches(".chip")) { cat = t.dataset.cat; $$(".chip").forEach(c => c.classList.toggle("active", c === t)); paintCards(); }
  else if (t.dataset.v) { const d = DESIGNS.find(x => x.id === t.dataset.v); window.dispatchEvent(new CustomEvent("open3d", { detail: { ...d, price: inr(priceOf(d).total) } })); }
  else if (t.dataset.ask) { const d = DESIGNS.find(x => x.id === t.dataset.ask); location.hash = "whatsapp"; ask("photo", `${d.name} ka price kitna hoga?`); }
  else if (t.dataset.q) ask(t.dataset.q, QTEXT[t.dataset.q]);
  else if (t.id === "calcAsk") { e.preventDefault(); $("#whatsapp").scrollIntoView(); bubble("out", `${$("#w").value} g, ${$("#pur").value}K ka kya price hoga?`); botSay(`Aaj ke rate pe lagbhag ${$("#cTotal").textContent} (making ${$("#mk").value}% aur GST ke saath). Design pasand ho toh photo bhejiye 🙏`); }
  else if (t.dataset.app) { state.app = t.dataset.app; paintApp(); $("#phone").classList.add("focus"); }
  else if (t.dataset.tab) { state.tab[state.app] = t.dataset.tab; paintApp(); }
  else if (t.id === "saveRate") {
    const next = { ...state.rates };
    $$("[data-r]").forEach(i => { const v = parseInt(String(i.value).replace(/\D/g, ""), 10); if (v > 0) next[i.dataset.r] = v; });
    setRates(next);
    toast(`<b>Rate save.</b> Website, WhatsApp reply aur ${DESIGNS.length} designs ke price naye rate pe.`);
  }
  else if (t.dataset.move) {
    const o = ORDERS.find(x => x.id === t.dataset.move); o.stage = Math.min(4, o.stage + 1); paintApp(); paintTrack($("#trackId").value);
    toast(o.stage === 4 ? `<b>WhatsApp → ${o.who}:</b> ${o.item} ready ✨ Balance ${inr(o.total - o.advance)} ka UPI link bheja.` : `<b>WhatsApp → ${o.who}:</b> Aapka order ab "${STAGES[o.stage]}" stage pe hai.`);
  }
  else if (t.dataset.upilink || t.dataset.remind) { const o = ORDERS.find(x => x.id === (t.dataset.upilink || t.dataset.remind)); toast(`<b>WhatsApp → ${o.who}:</b> Balance ${inr(o.total - o.advance)} ka UPI link, pickup ${o.pickup}.`); }
  else if (t.id === "addDesign") toast("Demo: photo lijiye, weight daaliye, design catalogue mein. Price khud calculate.");
  else if (t.id === "payNow" || t.hasAttribute("data-upi")) { if (t.hasAttribute("data-upi")) { state.app = "customer"; state.tab.customer = "pay"; paintApp(); } else toast("Demo: yahan GPay / PhonePe / Paytm khulega. Pay hote hi receipt WhatsApp pe."); }
});
$("#waForm").addEventListener("submit", e => { e.preventDefault(); const v = $("#waText").value.trim(); if (!v) return; $("#waText").value = ""; ask(v, v); });
$("#trackForm").addEventListener("submit", e => { e.preventDefault(); paintTrack($("#trackId").value); });
["w", "pur", "mk"].forEach(id => $("#" + id).addEventListener("input", paintCalc));

// subtle 3D tilt on cards
document.addEventListener("pointermove", e => {
  const c = e.target.closest?.(".rate-card, .plan");
  if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
});
document.addEventListener("pointerout", e => { const c = e.target.closest?.(".rate-card, .plan"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && (x.target.classList.add("in"), io.unobserve(x.target))), { threshold: .12 });
$$(".sec-head, .rate-card, .feat-grid article, .plan, .calc, .wa, .phone-wrap, .track-card").forEach(el => { el.classList.add("reveal"); io.observe(el); });

// ---------- boot ----------
paintRates(); paintCards(); paintCalc(); paintTrack("SJ-1042"); paintApp(); paintPlans();
$$(".plan").forEach(el => { el.classList.add("reveal"); io.observe(el); });
setTimeout(() => botSay("Namaste 🙏 Swarnika Jewellers mein swagat hai.\nLikhiye: rate · design photo · mera order · balance", 300), 600);
