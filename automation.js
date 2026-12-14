// WhatsApp automation walkthrough (the r11 reel, playable on the page).
// Four steps play in a phone on their own: rate auto-reply, design photo to
// price, karigar stage updates, haar ready + UPI + pickup, then the "READY"
// summary. Prices come from the same live rates as the rest of the site.

import { state, priceOf, art } from "./app.js";
import { L } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");

const root = $("#automation");
const phone = $("#apPhone");
const ABORT = Symbol("abort");
let run = 0;

// Verma ji's order: price follows today's 22K rate, advance is fixed.
const ORDER = { who: "Verma ji", item: L("Rani haar", "Rani necklace"), w: 32.4, p: 22, mk: 12, advance: 100000, shaadi: "20 Dec" };
const DESIGN = { code: "SJ-D214", name: L("Rani haar (temple)", "Rani necklace (temple)"), w: 18, p: 22, mk: 12 };

// ---------- one run of the timeline; a newer run aborts older ones ----------
function ctx() {
  const id = ++run;
  const live = () => { if (id !== run) throw ABORT; };
  const wait = ms => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(ABORT)), ms));
  return { live, wait };
}

// ---------- phone helpers ----------
const statusTime = t => ($("#apTime").textContent = t);
function showApp(html) {
  phone.dataset.mode = "app";
  $("#apApp").innerHTML = html;
}
function showDark(html) {
  phone.dataset.mode = "dark";
  $("#apDark").innerHTML = html;
}
function showChat(name, sub, av) {
  phone.dataset.mode = "chat";
  $("#apName").textContent = name;
  $("#apSub").textContent = sub;
  $("#apAv").textContent = av;
  $("#apMsgs").innerHTML = "";
}
function add(el) {
  $("#apMsgs").appendChild(el);
  return el;
}
function chip(text) {
  const el = document.createElement("div");
  el.className = "ap-chip";
  el.textContent = text;
  return add(el);
}
function bubble(side, html, time, tag) {
  const el = document.createElement("div");
  el.className = "ap-msg " + side;
  el.innerHTML = `${tag ? `<small class="ap-tag">${tag.startsWith("🤖") ? tag : "⚡ " + tag}</small>` : ""}${html}<time>${time}${side === "out" ? ' <b class="ap-ticks">✓✓</b>' : ""}</time>`;
  return add(el);
}
async function say(c, side, html, time, tag, typing = 900) {
  const t = add(Object.assign(document.createElement("div"), { className: "ap-typing " + side, innerHTML: "<i></i><i></i><i></i>" }));
  try { await c.wait(typing); } finally { t.remove(); }
  return bubble(side, html, time, tag);
}
async function tap(c, el) {
  if (!el) return;
  el.classList.add("ap-tap");
  await c.wait(650);
  el.classList.remove("ap-tap");
}
async function typeInto(c, el, text) {
  for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await c.wait(70); }
}
function setStep(i) {
  $$(".ap-step", root).forEach((li, k) => {
    li.classList.toggle("now", k === i);
    li.classList.toggle("done", k < i);
  });
}

// ---------- the four steps ----------
const RATE_ROWS = [["24", "24K", "/10g"], ["22", "22K", "/10g"], ["18", "18K", "/10g"], ["ag", "Silver", "/kg"]];

async function stepRate(c) {
  statusTime("10:00");
  showApp(`<p class="ap-k">${L("Owner app · subah 10:00 · ek baar", "Owner app · 10:00 am · once a day")}</p><h4>${L("Aaj ka rate", "Today's rate")}</h4>
    ${RATE_ROWS.map(([k, l, u]) => `<div class="ap-rate"><span class="kt ${k === "ag" ? "ag" : ""}">${l}</span><b data-ty="${k}"></b><small>${u}</small></div>`).join("")}
    <button class="ap-btn" id="apSave">Save</button><p class="ap-note" id="apSaved"></p>`);
  for (const [k] of RATE_ROWS) await typeInto(c, $(`[data-ty="${k}"]`, phone), inr(state.rates[k]));
  await tap(c, $("#apSave"));
  $("#apSaved").textContent = L("✓ Website, WhatsApp reply aur saare design prices update", "✓ Website, WhatsApp replies and all design prices updated");
  await c.wait(1400);

  statusTime("11:44");
  showChat("Neha (Rohini)", L("Customer · auto-reply ON", "Customer · auto-reply on"), "N");
  await c.wait(400);
  await say(c, "in", L("Bhaiya rate?", "What's today's rate?"), "11:44 am", null, 500);
  const r = state.rates;
  await say(c, "out", `<b>${L("Aaj ka rate", "Today's rate")} (${state.updated}):</b>\n24K ${inr(r[24])} /10g\n22K ${inr(r[22])} /10g\n18K ${inr(r[18])} /10g\nSilver ${inr(r.ag)} /kg\n${L("Making + GST alag", "Making + GST extra")} 🙏<span class="ap-link">${L("Designs dekhein", "See designs")}</span>`, "11:44 am", L("🤖 AI reply · aaj ka rate", "🤖 AI reply · today's rate"), 1000);
  await c.wait(900);
  await say(c, "in", L("Thank you! Shaam ko aati hoon 😊", "Thank you! I'll come by this evening 😊"), "11:45 am", null, 1100);
  await c.wait(1800);
}

async function stepDesign(c) {
  statusTime("12:04");
  showChat("Rohit (Pitampura)", L("Customer · auto-reply ON", "Customer · auto-reply on"), "R");
  await c.wait(400);
  await say(c, "in", `<span class="ap-img">${art("haar")}</span>`, "12:04 pm", null, 600);
  await say(c, "in", L("Ye kitne ka padega? 🙏", "How much would this cost? 🙏"), "12:04 pm", null, 700);
  const pr = priceOf(DESIGN);
  const card = await say(c, "out", `<b>${L(`Design ${DESIGN.code} mila ✓`, `Design ${DESIGN.code} found ✓`)}</b><span class="ap-rows"><span>Weight</span><i>${DESIGN.w.toFixed(1)} g</i><span>Purity</span><i>${DESIGN.p}K (916)</i><span>${L("Gold (aaj ka rate)", "Gold (today's rate)")}</span><i data-v="gold"></i><span>Making ${DESIGN.mk}%</span><i data-v="mk"></i><span>GST 3%</span><i data-v="gst"></i><span class="tot">${L("Andaaza price", "Estimate")}</span><i class="tot" data-v="tot"></i></span><span class="ap-link">${L("Shop pe dekhne ka time book karein", "Book a time to see it in the shop")}</span>`,
    "12:04 pm", "🤖 AI photo match · catalogue", 1300);
  for (const [k, v] of [["gold", pr.gold], ["mk", pr.making], ["gst", pr.gst], ["tot", pr.total]]) { await c.wait(380); $(`[data-v="${k}"]`, card).textContent = inr(v); }
  await c.wait(900);
  await say(c, "in", L("Kal 4 baje aa jaate hain 👍", "We'll come tomorrow at 4 👍"), "12:06 pm", null, 1000);
  await say(c, "out", L("Booked ✓ Kal 4:00 pm. Design counter pe ready rahega 🙏", "Booked ✓ Tomorrow 4:00 pm. The design will be ready at the counter 🙏"), "12:06 pm", "🤖 AI · visit booked", 800);
  await c.wait(1800);
}

const BOARD = [
  ["Verma ji", L("Rani haar · 20 Dec", "Rani necklace · 20 Dec"), 1],
  ["Bansal", L("Kangan ×4 · 18 Dec", "Bangles ×4 · 18 Dec"), 2],
  ["Sharma", L("Jhumka · 22 Dec", "Jhumkas · 22 Dec"), 0],
];
const STAGE_NAMES = ["Design", "Casting", "Polish", "Ready"];
function board(stageOfVerma) {
  return `<p class="ap-k">Owner app · Swarnika · 14 orders</p><h4>${L("Karigar board", "Workshop board")}</h4>
    <div class="ap-heads">${STAGE_NAMES.map(s => `<span>${s}</span>`).join("")}</div>
    ${BOARD.map(([n, s, st], i) => { const at = i === 0 ? stageOfVerma : st; return `<div class="ap-ord ${i === 0 ? "hl" : ""}"><div><b>${n}</b><small>${s}</small></div><div class="ap-bars">${STAGE_NAMES.map((_, k) => `<i class="${k <= at ? "on" : ""} ${k === 3 && k <= at ? "ready" : ""}"></i>`).join("")}</div></div>`; }).join("")}
    <button class="ap-btn" id="apNext">Verma ji: ${STAGE_NAMES[Math.min(stageOfVerma + 1, 3)]} ✓</button>
    <p class="ap-note" id="apSent"></p>`;
}

async function stepKarigar(c) {
  statusTime("10:10");
  showApp(board(0));
  await c.wait(1100);
  await tap(c, $("#apNext"));
  showApp(board(1));
  $("#apSent").textContent = L("✓ Verma ji ko WhatsApp update gaya", "✓ WhatsApp update sent to Verma ji");
  await c.wait(1500);

  statusTime("5:30");
  showChat("Verma ji", `Order SJ-1042 · ${ORDER.item}`, "V");
  chip("8 Dec");
  bubble("out", L("Verma ji, aapke Rani haar ka design final ✓", "Verma ji, the design for your Rani necklace is final ✓"), "10:12 am", "Order update · design");
  await c.wait(900);
  chip("12 Dec");
  await say(c, "out", L("Casting ho gayi ✓ Ab polish mein hai.", "Casting done ✓ Now in polishing."), "5:30 pm", "Order update · casting", 900);
  await c.wait(800);
  await say(c, "in", L("Bahut badhiya beta 🙏", "Wonderful, thank you 🙏"), "5:31 pm", null, 1100);
  await c.wait(1800);
}

async function stepReady(c) {
  const pr = priceOf(ORDER), bal = pr.total - ORDER.advance;
  statusTime("11:00");
  showChat("Verma ji", `Order SJ-1042 · ${ORDER.item}`, "V");
  chip("15 Dec");
  await c.wait(400);
  await say(c, "out", `<span class="ap-img big">${art("haar")}</span>${L("Aapka Rani haar ready hai ✨", "Your Rani necklace is ready ✨")}`, "11:00 am", "Order update · ready", 900);
  await c.wait(700);
  await say(c, "out", `<b>Balance + pickup</b><span class="ap-rows"><span>Total (${ORDER.w} g, 22K)</span><i>${inr(pr.total)}</i><span>${L("Advance mila ✓", "Advance received ✓")}</span><i>${inr(ORDER.advance)}</i><span class="tot">Balance</span><i class="tot">${inr(bal)}</i></span><span class="ap-pay" id="apPay">${L("UPI se pay", "Pay by UPI")} ${inr(bal)}</span><span class="ap-pick">${L("Pickup: kal 5 PM ✓", "Pickup: tomorrow 5 PM ✓")}</span>`,
    "11:00 am", "Auto · UPI link", 900);
  await c.wait(1100);
  await tap(c, $("#apPay"));
  await say(c, "in", L("Paid ✓ Kal aata hoon 🙏", "Paid ✓ See you tomorrow 🙏"), "11:04 am", null, 900);
  await say(c, "out", L(`Payment mil gaya ✓ ${inr(bal)}\nReceipt: SJ-R-1042\nKal 5 PM, haar counter pe ready rahega.`, `Payment received ✓ ${inr(bal)}\nReceipt: SJ-R-1042\nTomorrow 5 PM, the necklace will be ready at the counter.`), "11:04 am", "Auto · receipt", 900);
  await c.wait(2000);
}

async function finale(c) {
  statusTime("9:30");
  showDark(`<p class="ap-k">${ORDER.who} · ${ORDER.item}</p><h4>${L("Shaadi", "Wedding")}: ${ORDER.shaadi}</h4>
    <div class="ap-ready"><span class="ap-img">${art("haar")}</span><div><small>STATUS</small><b>READY ✓</b><p>${L("15 Dec · 5 din pehle<br>Paid · pickup kal", "15 Dec · 5 days early<br>Paid · pickup tomorrow")}</p></div></div>
    <div class="ap-stats"><div><small>${L("Aaj rate replies", "Rate replies today")}</small><b class="gold" id="apCount">0</b></div><div><small>Orders late</small><b>0</b></div></div>
    <p class="ap-end">${L("Sabko reply gaya. Aur aap… counter pe.", "Everyone got a reply. And you… stayed at the counter.")}</p>`);
  const n = $("#apCount");
  for (let i = 1; i <= 60; i++) { n.textContent = i; await c.wait(22); }
  await c.wait(4200);
}

const STEPS = [stepRate, stepDesign, stepKarigar, stepReady];

async function play(from = 0) {
  const c = ctx();
  try {
    for (let i = from; i < STEPS.length; i++) {
      setStep(i);
      await STEPS[i](c);
    }
    setStep(STEPS.length);
    await finale(c);
    c.live();
    play(0);
  } catch (e) {
    if (e !== ABORT) throw e;
  }
}

// ---------- start when the section is on screen; steps are clickable ----------
let started = false;
new IntersectionObserver(es => {
  if (!started && es.some(e => e.isIntersecting)) { started = true; play(0); }
}, { threshold: 0.35 }).observe(root);

root.addEventListener("click", e => {
  const s = e.target.closest("[data-step]");
  if (s) { started = true; play(+s.dataset.step); }
  else if (e.target.closest("#apReplay")) { started = true; play(0); }
});
