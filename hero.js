// First screen: the jeweller's problem first, then the same day with the system.
// A lock screen fills with the usual Saturday mess; then every notification
// turns into "handled". Visitors can flip between the two themselves.

import { state, priceOf } from "./app.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const stack = $("#heroStack");
const list = $("#hsList");

// [icon, from, time, the mess, what the system did]
const ITEMS = () => [
  ["💬", "Neha · WhatsApp", "11:44", "Bhaiya aaj ka rate? 22 carat?", `Auto-reply gaya: 22K ${inr(state.rates[22] / 10)}/g, 24K ${inr(state.rates[24] / 10)}/g`],
  ["📷", "Rohit · WhatsApp", "11:52", "Ye haar kitne ka padega? 🙏", `Catalogue match: 18 g, 22K, andaaza ${inr(priceOf({ w: 18, p: 22, mk: 12 }).total)}. Visit kal 4 baje book`],
  ["📞", "Verma ji · 3 missed calls", "12:10", "Haar kab tak ready hoga? Shaadi 20 ko hai", "Order update gaya: polish mein, 15 Dec ready"],
  ["🛠️", "Salim karigar", "12:31", "Bangles ready. 2 gram ghata hai bhai", "Hisaab: allowed 2%, 2.18 g zyada, ₹28,000 karigar ke khaate mein"],
  ["🔁", "Mehta Jewellers", "1:05", "Mangalsutra memo pe hai, kal lauta dunga", "Memo due kal. Reminder aur list mein entry ✓"],
  ["🔐", "Girvi register", "2:20", "Sharma ji ka byaaj 2 mahine se baaki", "Byaaj reminder + UPI link apne aap gaya"],
  ["⚖️", "Counter 1", "4:02", "Purane sone pe phir bahas: \"mera 22 carat hai!\"", "XRF report customer ke WhatsApp pe. Parchi saaf, bahas khatam"],
  ["📦", "Shaam ki ginti", "8:40", "Tray 2 mein ek jhumka kam!", "RFID scan 40 sec: aakhri baar Counter 2, 4:12 pm, Ravi"],
];

let mode = "mess", run = 0, auto = true;
const wait = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej()), ms));

function paint(n, calmCount = 0) {
  const items = ITEMS();
  while (list.children.length > n) list.lastElementChild.remove();
  while (list.children.length < n) list.appendChild(Object.assign(document.createElement("div"), { className: "hs-n" }));
  items.slice(0, n).forEach(([ic, from, t, mess, calm], i) => {
    const el = list.children[i], done = i < calmCount;
    if (el.dataset.done === String(done) && el.dataset.v === calm) return;   // unchanged: keep it still
    el.dataset.done = done; el.dataset.v = calm;
    el.classList.toggle("done", done);
    el.innerHTML = `<i>${done ? "✓" : ic}</i><div><b>${from}<time>${t}</time></b><p>${done ? calm : mess}</p></div>`;
  });
  $("#hsCount").textContent = calmCount ? `${calmCount} khud sambhale · aapke liye 3` : `${12 + n * 6} unread`;
  $("#hsTime").textContent = n ? items[n - 1][2] : "11:40";
}
function setMode(m) {
  mode = m;
  stack.dataset.mode = m;
  $$(".hs-toggle button").forEach(b => b.classList.toggle("on", b.dataset.hs === m));
  $("#hsFoot").innerHTML = m === "mess" ? "Ye har jeweller ka shanivaar hai." : "Wahi din. <b>Phone ne khud sambhala</b>, aap counter pe.";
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
