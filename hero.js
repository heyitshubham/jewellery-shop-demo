// First screen: the jeweller's problem first, then the same day with the system.
// A lock screen fills with the usual Saturday mess; then every notification
// turns into "handled". Visitors can flip between the two themselves.

import { state, priceOf } from "./app.js";
import { L } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const stack = $("#heroStack");
const list = $("#hsList");

// [icon, from, time, the mess, problem solved, how (chip), what happened]
const ITEMS = () => L([
  ["💬", "Neha · WhatsApp", "11:44", "🎤 Voice note: \"Bhaiya baais carat kya chal raha?\"", "Rate ka sawaal", "🤖 AI WhatsApp", `Voice note samjha, 22K ${inr(state.rates[22] / 10)}/g turant bheja`],
  ["📷", "Rohit · WhatsApp", "11:52", "Ye haar kitne ka padega? 🙏", "Photo pe price", "🤖 AI photo match", `Wahi design mila: 18 g, 22K = ${inr(priceOf({ w: 18, p: 22, mk: 12 }).total)}`],
  ["📞", "Verma ji · 3 missed calls", "12:10", "Haar kab tak ready hoga? Shaadi 20 ko hai", "\"Haar kab tak?\"", "🤖 AI call assistant", "AI ne call uthaya: polish mein, 15 Dec ready"],
  ["🛠️", "Salim karigar", "12:31", "Bangles ready. 2 gram ghata hai bhai", "Karigar ka ghata", "🤖 AI hisaab", "2.18 g zyada = ₹28,000. AI: 3 mahine se badh raha"],
  ["🔐", "Girvi register", "2:20", "Sharma ji ka byaaj 2 mahine se baaki", "Girvi ka byaaj", "⏰ Auto reminder", "Byaaj + UPI link WhatsApp pe chala gaya"],
  ["⚖️", "Counter 1", "4:02", "Purane sone pe phir bahas: \"mera 22 carat hai!\"", "Purane sone ki bahas", "🔬 XRF + AI", "AI ne Hinglish voice note mein report samjhayi"],
  ["📦", "Shaam ki ginti", "8:40", "Tray 2 mein ek jhumka kam!", "Gaayab jhumka", "📡 RFID + AI CCTV", "AI ne CCTV clip dhoondha: Counter 2, 4:12 pm"],
], [
  ["💬", "Neha · WhatsApp", "11:44", "🎤 Voice note: \"What's 22 carat today?\"", "Rate question", "🤖 AI WhatsApp", `Understood the voice note, sent 22K ${inr(state.rates[22] / 10)}/g instantly`],
  ["📷", "Rohit · WhatsApp", "11:52", "How much would this necklace be? 🙏", "Price from a photo", "🤖 AI photo match", `Matched the design: 18 g, 22K = ${inr(priceOf({ w: 18, p: 22, mk: 12 }).total)}`],
  ["📞", "Verma ji · 3 missed calls", "12:10", "When will the necklace be ready? Wedding is on the 20th", "\"When is it ready?\"", "🤖 AI call assistant", "AI took the call: in polishing, ready 15 Dec"],
  ["🛠️", "Salim (workshop)", "12:31", "Bangles ready. 2 grams short, bhai", "Workshop gold loss", "🤖 AI accounts", "2.18 g extra = ₹28,000. AI: rising for 3 months"],
  ["🔐", "Gold loan register", "2:20", "Sharma ji's interest is 2 months overdue", "Loan interest", "⏰ Auto reminder", "Interest + UPI link sent on WhatsApp"],
  ["⚖️", "Counter 1", "4:02", "Old-gold argument again: \"mine is 22 carat!\"", "Old-gold argument", "🔬 XRF + AI", "AI explained the report in a voice note"],
  ["📦", "Closing count", "8:40", "One jhumka missing from tray 2!", "Missing earring", "📡 RFID + AI CCTV", "AI found the CCTV clip: Counter 2, 4:12 pm"],
]);

let mode = "mess", run = 0, auto = true;
const wait = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej()), ms));

function paint(n, calmCount = 0) {
  const items = ITEMS();
  while (list.children.length > n) list.lastElementChild.remove();
  while (list.children.length < n) list.appendChild(Object.assign(document.createElement("div"), { className: "hs-n" }));
  items.slice(0, n).forEach(([ic, from, t, mess, prob, how, did], i) => {
    const el = list.children[i], done = i < calmCount;
    if (el.dataset.done === String(done) && el.dataset.v === did) return;   // unchanged: keep it still
    el.dataset.done = done; el.dataset.v = did;
    el.classList.toggle("done", done);
    el.innerHTML = done
      ? `<i>✓</i><div><b><span class="hs-prob">${prob}</span><em class="hs-how">${how}</em></b><p>${did}</p></div>`
      : `<i>${ic}</i><div><b>${from}<time>${t}</time></b><p>${mess}</p></div>`;
  });
  $("#hsCount").textContent = calmCount ? L(`${calmCount} kaam AI ne sambhale`, `${calmCount} jobs handled by AI`) : `${12 + n * 6} unread`;
  $("#hsTime").textContent = n ? items[n - 1][2] : "11:40";
}
function setMode(m) {
  mode = m;
  stack.dataset.mode = m;
  $$(".hs-toggle button").forEach(b => b.classList.toggle("on", b.dataset.hs === m));
  $("#hsFoot").innerHTML = m === "mess" ? L("Ye har jeweller ka shanivaar hai.", "Every jeweller's Saturday.") : L("Wahi din. <b>AI + system ne 7 kaam khud kiye</b>, aap counter pe.", "Same day. <b>AI + the system did 7 jobs</b> while you stayed at the counter.");
}

async function play() {
  const id = ++run, total = ITEMS().length;
  try {
    for (;;) {
      setMode("mess");
      paint(0);
      for (let n = 1; n <= total; n++) { paint(n); await wait(650, id); }
      await wait(2200, id);
      setMode("calm");
      for (let c = 1; c <= total; c++) { paint(total, c); await wait(380, id); }
      await wait(5200, id);
      if (!auto) return;
    }
  } catch { /* a newer run took over */ }
}

stack.addEventListener("click", e => {
  const b = e.target.closest("[data-hs]");
  if (!b) return;
  auto = false; run++;
  setMode(b.dataset.hs);
  paint(ITEMS().length, b.dataset.hs === "calm" ? ITEMS().length : 0);
});
addEventListener("rates", () => { if (mode === "calm") paint(ITEMS().length, ITEMS().length); });

if (new URLSearchParams(location.search).has("pose") || matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(ITEMS().length); }
else play();
