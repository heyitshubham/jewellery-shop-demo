// "Har jeweller ke liye": the hard, unglamorous problems of running a jewellery
// business, each as a small working tool. Pick a shop type (and region) and the
// page shows that shop's biggest headaches and the tool that fixes each one.
// India uses the live rates from the owner app; other regions follow a demo
// spot price. Rules are simplified for a demo and say so on the page.

import { state, DESIGNS, art } from "./app.js";
import { LANG } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $("#solutions");

// ---------- regions, money, gold rates ----------
const SPOT_USD_OZ = 4440;           // demo spot, USD per troy ounce of fine gold
const OZ = 31.1035;
const FX = { INR: 90, AED: 3.6725, USD: 1, GBP: 0.75 };
const FINE = { 24: 0.999, 22: 0.916, 21: 0.875, 18: 0.75, 14: 0.585, 10: 0.417, 9: 0.375 };
const REGIONS = {
  IN: { code: "IN", flag: "🇮🇳", name: "India", cur: "INR", locale: "en-IN", lang: LANG, karats: [24, 22, 18, 14], main: 22, tax: [["CGST 1.5%", 0.015], ["SGST 1.5%", 0.015]], money: 1 },
  AE: { code: "AE", flag: "🇦🇪", name: "UAE", cur: "AED", locale: "en-AE", lang: "en", karats: [24, 22, 21, 18], main: 22, tax: [["VAT 5%", 0.05]], money: 0.0408 },
  US: { code: "US", flag: "🇺🇸", name: "USA", cur: "USD", locale: "en-US", lang: "en", karats: [24, 18, 14, 10], main: 14, tax: [["Sales tax 8.875% (NYC)", 0.08875]], money: 0.0111 },
  UK: { code: "UK", flag: "🇬🇧", name: "UK", cur: "GBP", locale: "en-GB", lang: "en", karats: [24, 22, 18, 9], main: 18, tax: [["VAT 20%", 0.2]], money: 0.0083 },
};
let R = REGIONS.IN;
const T = (hi, en) => (R.lang === "hi" ? hi : en);
const money = (n, digits = 0) => new Intl.NumberFormat(R.locale, { style: "currency", currency: R.cur, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const g = (n, d = 2) => `${(+n).toFixed(d)} g`;
// convert a demo rupee amount into a round number in the region's currency
const local = inr => { const v = inr * R.money, step = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / step) * step; };

// selling rate per gram of a karat; India follows the owner app
function rpg(k) {
  if (R.code === "IN") return state.rates[k] ? state.rates[k] / 10 : (state.rates[24] / 10 / FINE[24]) * FINE[k];
  return (SPOT_USD_OZ / OZ) * FX[R.cur] * (FINE[k] / FINE[24]) * 1.0;
}
const purePerGram = () => rpg(24) / FINE[24];
const karatOf = p => (R.karats.includes(p) ? p : R.karats.find(k => k < p) ?? R.karats.at(-1));
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString(R.locale, { day: "numeric", month: "short", year: "numeric" }); };

// ---------- tiny form kit ----------
const F = {
  num: (k, label, v, step = 0.01, suf = "") => `<label class="f"><span>${label}</span><div class="in"><input type="number" data-k="${k}" value="${v}" step="${step}" min="0">${suf ? `<em>${suf}</em>` : ""}</div></label>`,
  range: (k, label, v, min, max, step, suf = "") => `<label class="f"><span>${label} <output data-o="${k}" data-suf="${suf}"></output></span><input type="range" data-k="${k}" value="${v}" min="${min}" max="${max}" step="${step}"></label>`,
  sel: (k, label, opts, v) => `<label class="f"><span>${label}</span><div class="in"><select data-k="${k}">${opts.map(([val, txt]) => `<option value="${val}" ${String(val) === String(v) ? "selected" : ""}>${txt}</option>`).join("")}</select></div></label>`,
  chk: (k, label, on) => `<label class="f chk"><input type="checkbox" data-k="${k}" ${on ? "checked" : ""}><span>${label}</span></label>`,
  seg: (k, opts, v) => `<div class="f seg2" data-seg="${k}">${opts.map(([val, txt]) => `<button type="button" data-segv="${val}" class="${val === v ? "on" : ""}">${txt}</button>`).join("")}</div>`,
};
const karatOpts = () => R.karats.map(k => [k, `${k}K (${(FINE[k] * 1000).toFixed(0)})`]);
function val(el, k) {
  const i = $(`[data-k="${k}"]`, el);
  if (i) return i.type === "checkbox" ? i.checked : i.type === "number" || i.type === "range" ? +i.value : i.value;
  const s = $(`[data-seg="${k}"] .on`, el);
  return s ? s.dataset.segv : undefined;
}
const row = (a, b, cls = "") => `<div class="r ${cls}"><span>${a}</span><b>${b}</b></div>`;
const alert = (kind, html) => `<div class="al ${kind}">${html}</div>`;
const wa = html => `<div class="wa-prev"><small>WhatsApp → customer</small>${html}</div>`;

// ---------- the tools ----------
const TOOLS = {
  ratelock: {
    icon: "🔒", name: ["Rate lock", "Rate lock"],
    pain: ["Shaadi 3 mahine baad hai, rate roz badal raha hai. Customer darta hai, aap bhi.", "The wedding is months away and gold moves every day. Lock the price, take a deposit, cover your risk."],
    render: () => `<div class="sol-grid"><div class="sol-in">
      ${F.num("w", T("Kitna gold (weight)", "Gold weight"), 50, 0.1, "g")}
      ${F.sel("k", T("Purity", "Karat"), karatOpts(), R.main)}
      ${F.range("adv", T("Advance", "Deposit"), 10, 5, 50, 1, "%")}
      ${F.range("days", T("Lock kitne din", "Lock for"), 90, 15, 180, 15, T(" din", " days"))}
      ${F.range("chg", T("Shaadi tak rate badla", "Gold price by the wedding"), 8, -15, 20, 1, "%")}
      ${F.chk("lower", T("Rate gira toh customer ko kam wala rate milega", "If the price falls, customer pays the lower price"), true)}
      ${F.chk("hedge", T("Lock ke din supplier se utna gold book kiya", "Bought the same metal from the supplier on lock day"), true)}
    </div><div class="sol-out" data-out></div></div>`,
    calc(el) {
      const w = val(el, "w"), k = +val(el, "k"), rate = rpg(k), chg = val(el, "chg") / 100;
      const value = w * rate, adv = value * val(el, "adv") / 100, fut = rate * (1 + chg);
      const pays = val(el, "lower") && chg < 0 ? w * fut : value;
      const saved = w * fut - pays;
      const risk = val(el, "hedge") ? 0 : Math.max(0, w * (fut - rate));
      const giveBack = val(el, "lower") && chg < 0 ? value - pays : 0;
      return `${row(T("Locked rate", "Locked price"), `${money(rate)}/g`)}${row(T("Metal value aaj", "Metal value today"), money(value))}
        ${row(T("Advance abhi", "Deposit now"), money(adv), "hl")}${row(T("Lock valid till", "Lock valid until"), addDays(val(el, "days")))}
        ${row(T("Shaadi ke din rate", "Price on the day"), `${money(fut)}/g`)}
        ${saved > 0 ? alert("ok", T(`Customer ne <b>${money(saved)}</b> bachaye. Ye aapki dukaan ka sabse bada selling point hai.`, `Customer saved <b>${money(saved)}</b>. That is the story they tell their family.`)) : ""}
        ${giveBack > 0 ? alert("info", T(`Rate gira: customer ko <b>${money(giveBack)}</b> kam dena hoga. Hedge kiya hai toh supplier wala gold bhi sasta, nuksaan nahi.`, `Price fell: customer pays <b>${money(giveBack)}</b> less. If you hedged, it costs you nothing extra.`)) : ""}
        ${risk > 0 ? alert("bad", T(`Hedge nahi kiya: dukaan ka nuksaan <b>${money(risk)}</b>. Lock ke din hi ${g(w, 1)} book kijiye.`, `Unhedged: the shop loses <b>${money(risk)}</b>. Book ${g(w, 1)} with your supplier on lock day.`)) : alert("ok", T("Dukaan ka risk: <b>0</b>. Lock + supplier booking ek saath.", "Shop risk: <b>zero</b>. Lock and supplier booking happen together."))}
        ${wa(T(`Neha ji, ${g(w, 1)} ${k}K ka rate <b>${money(rate)}/g</b> pe lock. Advance ${money(adv)} mila ✓ Lock ${addDays(val(el, "days"))} tak. 7 din pehle yaad dila denge 🙏`, `Hi ${R.code === "IN" ? "Neha" : "Emma"}, ${g(w, 1)} of ${k}K is locked at <b>${money(rate)}/g</b>. Deposit ${money(adv)} received ✓ Valid until ${addDays(val(el, "days"))}. We'll remind you a week before.`))}`;
    },
  },

  oldgold: {
    icon: "⚖️", name: ["Purana sona (exchange)", "Old gold buy / exchange"],
    pain: ["Purane gold pe har baar bahas: kitna shudh hai, kitna kata. Customer ko lagta hai thag rahe ho.", "Every old-gold deal ends in an argument about purity and deductions. Show the test, show the maths."],
    render: () => `<div class="sol-grid"><div class="sol-in">
      ${F.num("gross", T("Gross weight (kaante pe)", "Gross weight"), 24.6, 0.01, "g")}
      ${F.num("stone", T("Stone / lac / meena minus", "Stones / filler deducted"), 1.2, 0.01, "g")}
      ${F.sel("claim", T("Customer kehta hai", "Customer says it is"), karatOpts(), R.main)}
      ${F.range("xrf", T("XRF machine test", "XRF test result"), 89.2, 70, 99.9, 0.1, "%")}
      ${F.range("loss", T("Melting loss", "Melting loss"), 1, 0, 3, 0.1, "%")}
      ${F.seg("mode", [["ex", T("Naye gehne mein exchange", "Trade-in for new piece")], ["cash", T("Cash / bank mein", "Cash out")]], "ex")}
      ${F.range("cut", T("Cash pe kataut (policy)", "Cash-out margin (your policy)"), 2, 0, 6, 0.5, "%")}
    </div><div class="sol-out" data-out></div></div>`,
    calc(el) {
      const net = Math.max(0, val(el, "gross") - val(el, "stone")), pur = val(el, "xrf") / 100, claim = +val(el, "claim");
      const fine = net * pur * (1 - val(el, "loss") / 100), value = fine * purePerGram();
      const cash = val(el, "mode") === "cash", pay = cash ? value * (1 - val(el, "cut") / 100) : value;
      const short = FINE[claim] * 100 - val(el, "xrf");
      return `<div class="slip"><h5>${T("Purane sone ki parchi", "Old gold receipt")} · OG-${2380 + Math.round(net * 7)}</h5>
        ${row(T("Gross", "Gross"), g(val(el, "gross")))}${row(T("Stone/lac minus", "Less stones/filler"), "− " + g(val(el, "stone")))}${row(T("Net weight", "Net weight"), g(net))}
        ${row(T("XRF purity", "XRF purity"), `${val(el, "xrf").toFixed(1)}% (${(val(el, "xrf") / 100 * 24).toFixed(1)}K)`)}${row(T("Melting loss", "Melting loss"), val(el, "loss").toFixed(1) + "%")}
        ${row(T("Shudh sona (fine)", "Fine gold"), g(fine, 3), "hl")}${row(T("Aaj ka 24K rate", "Today's fine gold"), `${money(purePerGram())}/g`)}
        ${cash ? row(T(`Cash kataut ${val(el, "cut")}%`, `Cash margin ${val(el, "cut")}%`), "− " + money(value - pay)) : ""}
        ${row(cash ? T("Customer ko milega", "You pay") : T("Naye gehne mein adjust", "Credit towards new piece"), money(pay), "tot")}</div>
        ${short > 1 ? alert("info", T(`Customer ne ${claim}K bataya (${(FINE[claim] * 100).toFixed(1)}%), test mein ${val(el, "xrf").toFixed(1)}%. Machine report ki photo WhatsApp pe: bahas khatam, bharosa bana.`, `Sold as ${claim}K (${(FINE[claim] * 100).toFixed(1)}%), tested ${val(el, "xrf").toFixed(1)}%. The XRF report photo goes to the customer: no argument.`)) : alert("ok", T("Purity theek. Report customer ke WhatsApp pe, record dukaan ke paas.", "Purity matches. Report goes to the customer; the record stays with you."))}
        ${alert("ai", T(`🤖 <b>AI voice note</b> customer ko Hinglish mein: "Aapke gehne mein ${(val(el, "xrf") / 100 * 24).toFixed(1)} carat sona nikla, ${g(val(el, "stone"), 1)} stone/lac kata, isliye ${g(fine, 2)} shudh." Customer ghar pe family ko suna deta hai.`, "🤖 <b>AI explainer</b> sends the customer a plain-English summary of the test and every deduction, so nothing feels hidden."))}
        ${R.code === "IN" ? alert("muted", T("Gold ₹2 lakh se upar kharidne pe PAN/Form 60 aur ID record. Cash payment ₹2 lakh se kam.", "Buying gold over ₹2 lakh: record PAN/Form 60 and ID. Cash payments below ₹2 lakh.")): R.code === "UK" ? alert("muted", "Second-hand dealer rules: record seller ID and keep the item before melting (check your council's holding period).") : alert("muted", T("", "Record seller ID for every purchase; local AML rules apply."))}`;
    },
  },

  karigar: {
    icon: "🛠️", name: ["Karigar ka hisaab", "Workshop metal ledger"],
    pain: ["Karigar ko 250 g diya, gehne aaye, par beech mein kitna sona gaya? Saal ke end mein hisaab nahi milta.", "Metal goes out to the workshop and comes back as jewellery. Where did the missing grams go?"],
    data: [
      { n: "Ramesh (Kolkata karigar)", issued: 250, allow: 2.5, closed: true, back: [[131.2, 22], [134.6, 22], [1.8, 24]] },
      { n: "Salim (bangles)", issued: 180, allow: 2.0, closed: true, back: [[190.2, 22]] },
      { n: "Anil Casting Works", issued: 500, allow: 3.5, closed: false, back: [[402.6, 18]] },
    ],
    render() {
      return `<div class="sol-grid wide"><div class="sol-out" data-out></div><div class="sol-in">
        <h5>${T("Karigar se maal aaya", "Receive from workshop")}</h5>
        ${F.sel("who", T("Karigar", "Workshop"), this.data.map((d, i) => [i, d.n]), 2)}
        ${F.num("rw", T("Gehne ka weight", "Weight received"), 255, 0.01, "g")}
        ${F.sel("rk", T("Purity", "Karat"), karatOpts(), 18)}
        ${F.chk("close", T("Job poora (hisaab band karein)", "Job finished (close the account)"), true)}
        <button class="btn btn-gold btn-sm" data-act="receive">${T("Entry karein", "Add entry")}</button></div></div>`;
    },
    calc(el) {
      const rows = this.data.map(d => {
        const back = d.back.reduce((a, [w, k]) => a + w * FINE[k], 0), with_ = d.issued - back, allowed = d.issued * d.allow / 100, over = with_ - allowed;
        const status = !d.closed ? `<span class="pill">${T("Karigar ke paas", "At workshop")}: ${g(with_, 2)}</span>` : over > 0.05 ? `<span class="pill bad">${T("Zyada ghata", "Over limit")} ${g(over, 2)} · ${money(over * purePerGram())}</span>` : `<span class="pill ok">${T("Theek", "OK")} ✓</span>`;
        return `<tr><td><b>${d.n}</b><small>${T("Ghatna allowed", "Allowed loss")} ${d.allow}%</small></td><td>${g(d.issued, 2)}</td><td>${g(back, 2)}</td><td>${d.closed ? g(with_, 2) : "—"}</td><td>${status}</td></tr>`;
      }).join("");
      return `<table class="lg"><thead><tr><th>${T("Karigar", "Workshop")}</th><th>${T("Diya (fine)", "Issued (fine)")}</th><th>${T("Wapas (fine)", "Returned (fine)")}</th><th>${T("Ghata", "Loss")}</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        ${alert("ai", T("🤖 <b>AI ne pattern pakda:</b> Salim ka ghata 3 mahine se badh raha (1.6% → 1.9% → 3.2%). Agla maal dene se pehle baat kijiye.", "🤖 <b>AI spotted a trend:</b> Salim's loss has risen three months running (1.6% → 1.9% → 3.2%). Talk to them before issuing more metal."))}
        ${alert("info", T("Sab hisaab <b>fine gold</b> mein: 22K ke 100 g = 91.6 g shudh. Isliye karat badalne pe bhi hisaab sahi rehta hai.", "Everything is counted in <b>fine gold</b>: 100 g of 22K = 91.6 g pure, so mixed karats still reconcile."))}
        ${alert("muted", T("Har entry pe karigar ko WhatsApp: \"Aaj 255.00 g 18K mila, hisaab barabar\". Saal ke end ka jhagda khatam.", "Each entry messages the workshop with their running balance. No year-end disputes."))}`;
    },
    act(el, a) {
      if (a !== "receive") return;
      const d = this.data[+val(el, "who")];
      d.back.push([val(el, "rw"), +val(el, "rk")]);
      d.closed = val(el, "close");
    },
  },

  scheme: {
    icon: "🪙", name: ["Gold saving scheme", "Gold savings plan"],
    pain: ["11 mahine ki scheme register mein chalti hai: kaun chooka, kitna bana, yaad dilaana sab haath se.", "Monthly savings plans live in a notebook: missed payments, manual reminders, unclear balances."],
    render: () => `<div class="sol-grid"><div class="sol-in">
      ${F.num("inst", T("Har mahine", "Monthly payment"), local(5000), 1, R.cur)}
      ${F.range("n", T("Kitne mahine", "Months"), 11, 6, 11, 1, "")}
      ${F.seg("mode", [["gold", T("Har kisht se gold (grams)", "Buy grams each month")], ["cash", T("Paisa jama + bonus", "Save money + bonus")]], "gold")}
      ${F.chk("bonus", T("Aakhri kisht dukaan deti hai", "Shop pays the last instalment"), true)}
    </div><div class="sol-out" data-out></div></div>`,
    calc(el) {
      const inst = val(el, "inst"), n = val(el, "n"), k = R.main, r0 = rpg(k);
      let grams = 0, rows = "";
      for (let i = 0; i < n; i++) {
        const r = r0 * (1 + 0.009 * i + 0.018 * Math.sin(i * 1.7)), gr = inst / r;
        grams += gr;
        const late = i === 4;
        rows += `<tr class="${late ? "late" : ""}"><td>${i + 1}</td><td>${money(inst)}</td><td>${money(r)}</td><td>${gr.toFixed(3)} g</td><td>${late ? T("3 din late · auto reminder gaya ✓", "3 days late · reminder sent ✓") : "✓"}</td></tr>`;
      }
      const rEnd = r0 * (1 + 0.009 * n), bonus = val(el, "bonus") ? inst : 0, gold = val(el, "mode") === "gold";
      const total = gold ? (grams + bonus / rEnd) : inst * n + bonus;
      return `<table class="lg sm"><thead><tr><th>#</th><th>${T("Kisht", "Paid")}</th><th>${k}K/g</th><th>${T("Gold mila", "Gold")}</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        ${gold ? row(T("Maturity pe gold", "Gold at maturity"), `${total.toFixed(3)} g ${k}K`, "tot") + row(T("Aaj ke rate pe", "Worth at end rate"), money(total * rEnd)) : row(T("Maturity amount", "Amount at maturity"), money(total), "tot") + row(T("Kitne gram ka gehna (aakhri rate)", "Buys at end rate"), `${(total / rEnd).toFixed(3)} g ${k}K`)}
        ${alert("ok", T("Customer ka passbook uske phone pe: har kisht ki receipt, gram balance, agla due date.", "The customer sees a live passbook on their phone: receipts, grams, next due date."))}
        ${R.code === "IN" ? alert("muted", T("Scheme 12 mahine ke andar maal dekar band (Companies deposit rules). Exact terms apne CA se confirm karein.", "Schemes close with jewellery within 12 months (Companies deposit rules). Confirm exact terms with your CA.")) : alert("muted", "Savings plans and layaway are regulated differently by country. Terms are set with your accountant.")}`;
    },
  },

  loan: {
    icon: "🔐", name: ["Gold loan / girvi", "Gold loans / pawn"],
    pain: ["Girvi ka packet locker mein, byaaj register mein. Rate gira toh loan sona se bada ho jaata hai aur pata bhi nahi chalta.", "Pledged gold in the safe, interest in a ledger. When gold falls, loans go under water before anyone notices."],
    render: () => `<div class="sol-grid"><div class="sol-in">
      ${F.num("w", T("Gehno ka weight", "Pledged weight"), 40, 0.01, "g")}
      ${F.num("st", T("Stone minus", "Less stones"), 2, 0.01, "g")}
      ${F.sel("k", T("Purity (test ke baad)", "Tested karat"), karatOpts(), R.main)}
      ${F.range("ltv", T("Loan kitna (value ka)", "Loan-to-value"), 75, 50, 85, 1, "%")}
      ${F.range("int", T("Byaaj / mahina", "Interest / month"), 1.5, 0.5, 3, 0.1, "%")}
      ${F.range("m", T("Mahine", "Months"), 6, 1, 12, 1, "")}
      ${F.range("drop", T("Gold rate gira", "Gold price move"), -12, -25, 10, 1, "%")}
    </div><div class="sol-out" data-out></div></div>`,
    calc(el) {
      const net = val(el, "w") - val(el, "st"), k = +val(el, "k"), value = net * FINE[k] * purePerGram() * 0.97;
      const loan = value * val(el, "ltv") / 100, intr = loan * val(el, "int") / 100 * val(el, "m"), due = loan + intr;
      const nowVal = value * (1 + val(el, "drop") / 100), ltvNow = due / nowVal * 100;
      return `<div class="slip"><h5>${T("Girvi packet", "Pledge")} GL-${4400 + Math.round(net)} · ${T("Seal", "Seal")} #A-${7310 + Math.round(net * 3)} · Locker B-14</h5>
        ${row(T("Net weight", "Net weight"), g(net))}${row(T("Gold value (97% of fine)", "Collateral value (97% of fine)"), money(value))}
        ${row(T("Loan diya", "Loan amount"), money(loan), "hl")}${row(T(`Byaaj ${val(el, "m")} mahine`, `Interest, ${val(el, "m")} months`), money(intr))}
        ${row(T("Kul dena", "Total due"), money(due), "tot")}${row(T("Rate badalne ke baad LTV", "LTV after the price move"), ltvNow.toFixed(1) + "%")}</div>
        ${ltvNow > 95 ? alert("bad", T(`Loan sone ki value ke barabar pahunch gaya (${ltvNow.toFixed(0)}%). Customer ko part-payment ka notice + niyam ke hisaab se auction process.`, `The loan now exceeds the collateral (${ltvNow.toFixed(0)}%). Part-payment notice goes out; follow your legal notice period before any auction.`))
          : ltvNow > 85 ? alert("info", T(`LTV ${ltvNow.toFixed(0)}% ho gaya. System ne customer ko top-up / part-payment ka WhatsApp bhej diya.`, `LTV is ${ltvNow.toFixed(0)}%. A top-up / part-payment request went out automatically.`))
          : alert("ok", T(`LTV ${ltvNow.toFixed(0)}%: safe. Har mahine byaaj ka reminder apne aap.`, `LTV ${ltvNow.toFixed(0)}%: safe. Monthly interest reminders go out automatically.`))}
        ${alert("muted", T("Banks/NBFC ke liye RBI LTV limit; local pawnbroker state Money-Lenders Act ke license aur byaaj limit pe chalte hain.", R.code === "US" ? "Pawn rates, hold periods and reporting are set by state law." : "Interest caps, licensing and notice periods are set by local law."))}`;
    },
  },

  stock: {
    icon: "📦", name: ["Stock audit + memo", "Stock audit + memo goods"],
    pain: ["Roz shaam tray ginna ghanta bhar. Ek jhumka kam nikla: bika, memo pe gaya, ya chori?", "Counting trays takes an hour each night. One piece is short: sold, out on memo, or stolen?"],
    items: [
      ["SW-22-0412", "Rani haar", 22, 32.4, "in"], ["SW-22-0442", "Temple jhumka", 22, 8.62, "missing"], ["SW-18-0107", "Solitaire ring", 18, 3.84, "wt", 3.62],
      ["SW-22-0398", "Kada pair", 22, 24.5, "in"], ["SW-22-0455", "Rope chain 20\"", 22, 12.4, "in"], ["SW-22-0461", "Mangalsutra", 22, 14.2, "memo", "Mehta Jewellers (Zaveri Bazaar)", 1],
      ["SW-18-0122", "Stud tops", 18, 2.41, "in"], ["SW-22-0470", "Laxmi pendant", 22, 4.8, "in"], ["SW-22-0388", "Bangles (4 pc)", 22, 36.1, "sold", "SJ-B-2291"],
      ["SW-22-0477", "Gents ring", 22, 7.2, "in"], ["SW-22-0360", "Polki set", 22, 58.3, "memo", "Kapoor ji (home approval)", 0], ["SW-18-0131", "Nose pin", 18, 0.92, "in"],
    ],
    scanned: false,
    render() {
      return `<div class="scan-bar"><button class="btn btn-gold btn-sm" data-act="scan">📡 ${T("Tray scan karein (RFID)", "Scan trays (RFID)")}</button><span>${T("12 tagged piece · 2 tray · 1 counter", "12 tagged pieces · 2 trays · 1 counter")}</span></div><div data-out></div>`;
    },
    calc(el) {
      const done = this.scanned;
      const list = this.items.map(([tag, name, k, w, st, x, y]) => {
        let s = `<span class="pill">${T("scan baaki", "not scanned")}</span>`;
        if (done) s = st === "in" ? `<span class="pill ok">✓ tray</span>` : st === "sold" ? `<span class="pill">${T("bika", "sold")} · ${x}</span>` : st === "memo" ? `<span class="pill info">memo · ${x} · ${y ? T("kal due", "due tomorrow") : T("aaj 7 pm due", "due today 7 pm")}</span>` : st === "wt" ? `<span class="pill bad">${T("weight kam", "weight short")}: ${g(x)} vs ${g(w)}</span>` : `<span class="pill bad">${T("nahi mila", "missing")}</span>`;
        return `<tr><td><code>${tag}</code></td><td>${name} <small>${k}K · ${g(w)}</small></td><td>${s}</td></tr>`;
      }).join("");
      return `<table class="lg"><tbody>${list}</tbody></table>
        ${done ? alert("bad", T("<b>Temple jhumka SW-22-0442 nahi mila.</b> Aakhri RFID read: Counter 2, 4:12 pm. 🤖 <b>AI ne CCTV</b> mein us time ka clip dhoondh ke owner ko bheja (Ravi customer ko dikha raha tha).", "<b>Temple jhumka SW-22-0442 is missing.</b> Last RFID read: counter 2, 4:12 pm. 🤖 <b>AI searched the CCTV</b> and sent the owner the clip (Ravi was showing it to a customer).")) +
          alert("bad", T("<b>Solitaire ring 0.22 g halki.</b> Stone nikla ya piece badla gaya? Tray se alag rakha.", "<b>Solitaire ring is 0.22 g light.</b> Missing stone or a swapped piece? Pulled from the tray.")) +
          alert("info", T("2 piece memo pe: Mehta Jewellers (kal due), Kapoor ji (aaj 7 pm). Dono ko reminder gaya.", "2 pieces out on memo: Mehta Jewellers (due tomorrow), Kapoor family (today 7 pm). Reminders sent.")) +
          alert("ok", T("Hisaab: 8 tray mein + 1 bika (bill match) + 2 memo + 1 missing = 12. Scan time: 40 second.", "Reconciled: 8 in trays + 1 sold (bill matched) + 2 on memo + 1 missing = 12. Scan took 40 seconds.")) : ""}`;
    },
    act(el, a) {
      if (a !== "scan") return;
      this.scanned = false;
      const rows = () => $$("tbody tr", el);
      rows().forEach((tr, i) => setTimeout(() => tr.classList.add("hit"), 90 * i));
      setTimeout(() => { this.scanned = true; paintTool(); }, 90 * 12 + 300);
      return true;
    },
  },

  repair: {
    icon: "🔧", name: ["Repair desk", "Repair desk"],
    pain: ["Repair ka chain aaya, wapas gaya toh customer bola \"mera weight kam hai\". Koi record nahi.", "\"My chain came back lighter.\" Without a weigh-in photo, you can't prove otherwise."],
    tickets: [
      { id: "R-311", who: "Sunita", item: T("Chain 22K, hook toota", "Chain 22K, broken clasp"), win: 12.48, st: 0, stage: 3, due: 2 },
      { id: "R-312", who: "Fatima", item: "Jhumka screw + polish", win: 9.12, st: 6, stage: 1, due: 4 },
      { id: "R-314", who: "Mr. Clarke", item: "Ring resize N → P", win: 4.36, st: 1, stage: 2, due: 3 },
    ],
    stages: ["Received", "At workshop", "QC", "Ready", "Delivered"],
    render() {
      return `<div class="sol-grid wide"><div class="sol-out" data-out></div><div class="sol-in">
        <h5>${T("Naya repair", "New repair")}</h5>
        ${F.sel("item", T("Kya hai", "Item"), [["Chain", "Chain"], ["Ring resize", T("Ring size", "Ring resize")], ["Earring", T("Jhumka / earring", "Earring")], ["Stone setting", T("Stone lagana", "Stone setting")]], "Chain")}
        ${F.num("win", T("Weight (aate waqt)", "Weight in"), 7.85, 0.01, "g")}
        ${F.num("st", T("Stone count", "Stones"), 3, 1, "")}
        <button class="btn btn-gold btn-sm" data-act="new">${T("Ticket + photo", "Create ticket + photo")}</button></div></div>`;
    },
    calc() {
      return this.tickets.map(t => {
        const out = t.stage >= 3 ? +(t.win - (t.item.includes("polish") ? 0.03 : 0.01)).toFixed(2) : null;
        return `<div class="tk"><div><b>${t.id} · ${t.who}</b><small>${t.item} · in ${g(t.win)} · ${t.st} ${T("stone", "stones")} · 📷 4</small>
          <div class="a-mini-stages">${this.stages.map((_, i) => `<i class="${i <= t.stage ? "on" : ""}"></i>`).join("")}</div>
          <small>${this.stages[t.stage]}${out ? ` · out ${g(out)} (${T("polish loss", "polish loss")} ${g(t.win - out)}, ${T("pehle bataya tha", "disclosed at intake")})` : ""} · ${T("ready", "ready by")} ${addDays(t.due)}</small></div>
          ${t.stage < 4 ? `<button class="btn btn-ghost btn-sm" data-act="next" data-id="${t.id}">${this.stages[t.stage + 1]} →</button>` : ""}</div>`;
      }).join("") + (this.last ? wa(this.last) : "");
    },
    act(el, a, btn) {
      if (a === "new") {
        const id = "R-" + (315 + this.tickets.length), t = { id, who: T("Walk-in", "Walk-in"), item: val(el, "item"), win: val(el, "win"), st: val(el, "st"), stage: 0, due: 3 };
        this.tickets.unshift(t);
        this.last = T(`${id}: aapka ${t.item} mila. Weight ${g(t.win)}, ${t.st} stone, 4 photo saved. Ready ${addDays(3)} 🙏`, `${id}: we've received your ${t.item}. Weight ${g(t.win)}, ${t.st} stones, 4 photos on file. Ready ${addDays(3)}.`);
      } else if (a === "next") {
        const t = this.tickets.find(x => x.id === btn.dataset.id);
        t.stage++;
        this.last = t.stage === 3 ? T(`${t.id} ready ✨ Weight wapas ${g(t.win - 0.01)} (polish ${g(0.01)}). Pickup kal 11 se 8.`, `${t.id} is ready ✨ Weight out ${g(t.win - 0.01)} (polish ${g(0.01)}). Collect any time 10–6.`) : T(`${t.id}: ab "${this.stages[t.stage]}" stage pe.`, `${t.id} is now: ${this.stages[t.stage]}.`);
      }
    },
  },

  diamond: {
    icon: "💎", name: ["Diamond certificate", "Diamond certificate check"],
    pain: ["Natural aur lab-grown ek jaise dikhte hain. Galat bik gaya toh naam kharab, aur buy-back pe ghaata.", "Natural and lab-grown look identical. Mislabel one and you lose your reputation and your margin on buy-back."],
    certs: {
      "GIA 2141438167": { lab: "GIA", nat: true, ct: 1.01, col: "G", cl: "VS1", cut: "Excellent", sh: "Round", usd: 6800 },
      "IGI LG612345678": { lab: "IGI", nat: false, ct: 1.52, col: "E", cl: "VVS2", cut: "Ideal", sh: "Oval", usd: 1150, note: "CVD grown, post-growth treatment" },
      "IGI 598801234": { lab: "IGI", nat: true, ct: 0.5, col: "H", cl: "SI1", cut: "Very Good", sh: "Round", usd: 1400 },
    },
    render() {
      return `<div class="sol-grid"><div class="sol-in">
        ${F.sel("cert", T("Certificate number", "Report number"), [...Object.keys(this.certs), "GIA 0000000000"].map(c => [c, c]), "IGI LG612345678")}
        ${F.range("exN", T("Natural: exchange value", "Natural: trade-in value"), 90, 50, 100, 5, "%")}
        ${F.range("exL", T("Lab-grown: exchange value", "Lab-grown: trade-in value"), 25, 0, 80, 5, "%")}
      </div><div class="sol-out" data-out></div></div>`;
    },
    calc(el) {
      const c = this.certs[val(el, "cert")];
      if (!c) return alert("bad", T("Ye report number lab ke record mein nahi mila. Piece hold pe, customer ko bill nahi banega jab tak verify na ho.", "This report number doesn't match the lab record. The piece is put on hold and can't be billed until verified."));
      const price = c.usd * FX[R.cur], ex = price * (c.nat ? val(el, "exN") : val(el, "exL")) / 100;
      return `<div class="cert ${c.nat ? "" : "lab"}"><div class="gem">${art("ring")}</div><div>
          <span class="badge2">${c.nat ? T("Natural diamond", "Natural diamond") : T("Laboratory-grown diamond", "Laboratory-grown diamond")}</span>
          <h5>${c.ct} ct · ${c.sh}</h5><p>${c.col} colour · ${c.cl} · ${c.cut} cut · ${c.lab}${c.note ? " · " + c.note : ""}</p></div></div>
        ${row(T("Selling price (demo)", "Selling price (demo)"), money(price))}${row(T("Exchange / buy-back (aapki policy)", "Trade-in value (your policy)"), money(ex), "hl")}
        ${c.nat ? "" : alert("info", T("Bill, tag aur WhatsApp pe <b>\"Laboratory-grown diamond\"</b> apne aap likha jaata hai. Galti se \"natural\" nahi bik sakta.", "Invoice, tag and messages automatically say <b>\"laboratory-grown diamond\"</b> (FTC Jewelry Guides in the US). It can't be sold as natural by mistake."))}
        ${alert("ai", T("🤖 <b>AI ne certificate ki photo padhi</b>, number nikala aur lab ke record se match kiya. Laser inscription ki photo bhi same.", "🤖 <b>AI read the certificate photo</b>, pulled the report number and matched it to the lab record and the girdle inscription."))}
        ${alert("muted", T("Asli system mein report lab ki site se match hoti hai aur PDF bill ke saath save.", "In the real system the report is matched against the lab's record and the PDF is stored with the invoice."))}`;
    },
  },

  bill: {
    icon: "🧾", name: ["Bill + niyam", "Invoice + compliance"],
    pain: ["Bada bill, cash payment, PAN nahi, HUID likhna bhool gaye: ek galti aur notice aa jaata hai.", "Large cash sales trigger reporting rules that differ by country. Miss one and it's a fine, not a sale."],
    render: () => `<div class="sol-grid"><div class="sol-in">
      <div class="f"><span>${T("Items", "Items")}</span>${DESIGNS.slice(0, 7).map((d, i) => `<label class="chk-row"><input type="checkbox" data-k="i${i}" ${[2, 6].includes(i) ? "checked" : ""}> ${d.name} <small>${karatOf(d.p)}K · ${d.w} g</small></label>`).join("")}</div>
      ${F.num("cash", T("Cash mein", "Paid in cash"), local(150000), 1, R.cur)}
      ${R.code === "IN" ? F.chk("pan", T("Customer ka PAN liya", "Customer PAN recorded"), false) : F.chk("pan", "Customer ID recorded", false)}
    </div><div class="sol-out" data-out></div></div>`,
    calc(el) {
      let sub = 0, lines = "";
      DESIGNS.slice(0, 7).forEach((d, i) => {
        if (!val(el, "i" + i)) return;
        const k = karatOf(d.p), metal = d.w * rpg(k), mk = metal * d.mk / 100;
        sub += metal + mk;
        lines += `<tr><td>${d.name}<small>${k}K · ${g(d.w)}${R.code === "IN" ? ` · HUID ${d.huid}` : ""}</small></td><td>${money(metal + mk)}</td></tr>`;
      });
      const taxes = R.tax.map(([n, r]) => [n, sub * r]), total = sub + taxes.reduce((a, [, v]) => a + v, 0), cash = Math.min(val(el, "cash"), total), pan = val(el, "pan");
      const rules = [];
      if (R.code === "IN") {
        if (cash >= 200000) rules.push(alert("bad", T("Cash ₹2 lakh ya zyada nahi le sakte (Income Tax Sec 269ST). Baaki UPI / card / RTGS se.", "Cash of ₹2 lakh or more is not allowed (Income Tax Sec 269ST). Take the rest by UPI / card / RTGS.")));
        if (total > 200000 && !pan) rules.push(alert("bad", T("₹2 lakh se bada bill: PAN ya Form 60 zaroori (Rule 114B). Bill tab tak hold.", "Bill over ₹2 lakh: PAN or Form 60 required (Rule 114B). Invoice on hold until then.")));
        rules.push(alert("ok", T("Har item ka HUID bill pe. GST 3% (1.5 + 1.5). Making alag line mein.", "HUID for every item on the invoice. GST 3% (1.5 + 1.5). Making on a separate line.")));
      } else if (R.code === "AE") {
        if (cash >= 55000) rules.push(alert("bad", "Cash of AED 55,000 or more: customer due diligence (ID copy) and a goAML report (DPMS rules)."));
        rules.push(alert("muted", "Tourists may claim a VAT refund on jewellery (excluding the metal portion of investment gold)."));
      } else if (R.code === "US") {
        if (cash > 10000) rules.push(alert("bad", "Cash over $10,000: file IRS Form 8300 within 15 days."));
        rules.push(alert("muted", "Sales tax depends on the state and city. Demo uses New York City."));
      } else {
        if (cash >= 8600) rules.push(alert("bad", "Cash of €10,000 (about £8,600) or more: you must be HMRC-registered as a High Value Dealer and check ID."));
      }
      if (!rules.some(r => r.includes("al bad"))) rules.unshift(alert("ok", T("Bill sab niyam ke hisaab se: issue ho sakta hai ✓", "This invoice meets the rules and can be issued ✓")));
      return `<table class="lg"><tbody>${lines || `<tr><td>${T("Koi item chuniye", "Pick an item")}</td><td></td></tr>`}</tbody></table>
        ${row(T("Subtotal", "Subtotal"), money(sub))}${taxes.map(([n, v]) => row(n, money(v))).join("")}${row(T("Total", "Total"), money(total), "tot")}
        ${row(T("Cash", "Cash"), money(cash))}${row(T("Baaki UPI/card", "Balance by card/transfer"), money(Math.max(0, total - cash)))}
        ${rules.join("")}`;
    },
  },
};

// ---------- jeweller types ----------
const TYPES = [
  { id: "town", icon: "🏪", region: "IN", name: ["Shehar / kasbe ki gold shop", "Neighbourhood gold shop"], tools: ["oldgold", "scheme", "karigar"],
    pains: [["Aadha business purane sone ka exchange hai, aur har deal pe purity ki bahas", "Half the sales are trade-ins, each with an argument about purity"], ["Saving scheme register mein, kishtein chhoot jaati hain", "Savings plans tracked in a notebook"], ["Karigar ke paas gaya sona aur aaya maal match nahi hota", "Metal given to the workshop never quite reconciles"]] },
  { id: "bridal", icon: "👰", region: "IN", name: ["Bridal / shaadi showroom", "Bridal house"], tools: ["ratelock", "karigar", "bill"],
    pains: [["Booking 3–6 mahine pehle, rate beech mein upar-neeche", "Orders booked months ahead while gold swings"], ["Ek set, 4 karigar, delivery shaadi se pehle chahiye", "One bridal set, four workshops, a wedding-day deadline"], ["₹10–20 lakh ke bill: cash, PAN, HUID ke niyam", "Big tickets with strict cash and ID rules"]] },
  { id: "diamond", icon: "💎", region: "US", name: ["Diamond / lab-grown store", "Diamond & lab-grown store"], tools: ["diamond", "stock", "bill"],
    pains: [["Natural aur lab-grown alag pehchaanna aur bill pe sahi likhna", "Keeping natural and lab-grown apart, on the tag and the invoice"], ["Chhote, mehenge piece: ek bhi gaayab hua toh bada nuksaan", "Small, high-value pieces disappear easily"], ["Buy-back / upgrade policy har customer ko alag batayi jaati hai", "Upgrade and buy-back policy explained differently by each salesperson"]] },
  { id: "whole", icon: "🏭", region: "IN", name: ["Wholesaler / manufacturer", "Wholesaler / manufacturer"], tools: ["karigar", "stock", "ratelock"],
    pains: [["Kilo mein sona karigaron aur casting unit ke paas", "Kilos of metal sitting with workshops and casting units"], ["Retailers ke paas memo pe maal, wapas kab aayega pata nahi", "Stock out on memo with retailers, no due dates"], ["Retailer ka order fixed rate pe, metal ka rate floating", "Fixed-price orders against a floating metal price"]] },
  { id: "loan", icon: "🔐", region: "IN", name: ["Gold loan / girvi", "Gold loan / pawn shop"], tools: ["loan", "oldgold", "stock"],
    pains: [["Rate gira toh loan sone se bada ho gaya, pata hi nahi chala", "Gold falls and loans go under water unnoticed"], ["Purity galat aanki toh poora loan risk mein", "One wrong purity test puts the whole loan at risk"], ["Locker mein packet, register mein entry, dono match karna", "Matching sealed packets to the ledger"]] },
  { id: "souk", icon: "🕌", region: "AE", name: ["Dubai gold souk shop", "Gold souk shop (UAE)"], tools: ["bill", "oldgold", "stock"],
    pains: [["Tourist cash mein bada bill dete hain: KYC aur goAML report", "Tourists pay large amounts in cash: KYC and goAML reporting"], ["21K, 22K, 24K ek saath, har karat ka rate alag", "Several karats on the counter, each priced live"], ["Bheed mein tray se piece gaayab", "Busy counters, pieces walk"]] },
  { id: "indie", icon: "🛠️", region: "UK", name: ["Independent jeweller (UK/US)", "Independent jeweller (UK/US)"], tools: ["repair", "diamond", "bill"],
    pains: [["Repairs se roz customer aate hain, par tracking kaagaz pe", "Repairs bring customers in daily, tracked on paper envelopes"], ["\"Mera weight kam hai\" waale jhagde", "\"It came back lighter\" disputes"], ["Engagement ring: certificate aur lab-grown disclosure", "Engagement rings: certificates and lab-grown disclosure"]] },
  { id: "online", icon: "📱", region: "IN", name: ["Online / Instagram brand", "Online / Instagram brand"], tools: ["diamond", "repair", "stock"],
    pains: [["DM pe order, stock Excel mein, ek piece do logon ko bik gaya", "Orders in DMs, stock in a spreadsheet, the same piece sold twice"], ["Returns aur repairs courier se: weight ka proof chahiye", "Returns and repairs by courier need weight proof"], ["Lab-grown bechte ho toh har jagah saaf likhna zaroori", "Lab-grown must be labelled everywhere"]] },
];

// ---------- painting ----------
let type = TYPES[0], tool = type.tools[0];
function paintTypes() {
  $("#solTypes").innerHTML = TYPES.map(t => `<button class="${t === type ? "on" : ""}" data-type="${t.id}"><span>${t.icon}</span>${t.name[R.lang === "hi" ? 0 : 1]}</button>`).join("");
  $("#solRegion").innerHTML = Object.values(REGIONS).map(r => `<button class="${r === R ? "on" : ""}" data-region="${r.code}">${r.flag} ${r.name} · ${r.cur}</button>`).join("") +
    `<span class="sol-rate">${R.main}K: <b>${money(rpg(R.main))}/g</b> · 24K: <b>${money(rpg(24))}/g</b> ${R.code === "IN" ? T("(owner app se)", "") : "(demo spot)"}</span>`;
  $("#solProfile").innerHTML = `<h3>${type.icon} ${type.name[R.lang === "hi" ? 0 : 1]}</h3><p class="sub">${T("Is tarah ki dukaan ki 3 sabse badi mushkilein, aur har ek ka hal:", "The three hardest problems for this kind of shop, and the fix for each:")}</p>
    <ol>${type.pains.map((p, i) => `<li><span>${p[R.lang === "hi" ? 0 : 1]}</span><button data-tool="${type.tools[i]}">${TOOLS[type.tools[i]].icon} ${TOOLS[type.tools[i]].name[R.lang === "hi" ? 0 : 1]} →</button></li>`).join("")}</ol>`;
  $("#solTabs").innerHTML = Object.entries(TOOLS).map(([id, t]) => `<button class="${id === tool ? "on" : ""} ${type.tools.includes(id) ? "rel" : ""}" data-tool="${id}"><span>${t.icon}</span>${t.name[R.lang === "hi" ? 0 : 1]}</button>`).join("");
}
function paintTool() {
  const t = TOOLS[tool], panel = $("#solPanel");
  if (panel.dataset.tool !== tool || panel.dataset.region !== R.code) {
    panel.innerHTML = `<header><h4>${t.icon} ${t.name[R.lang === "hi" ? 0 : 1]}</h4><p>${t.pain[R.lang === "hi" ? 0 : 1]}</p></header><div class="sol-body">${t.render()}</div>`;
    panel.dataset.tool = tool; panel.dataset.region = R.code;
  }
  $$("[data-o]", panel).forEach(o => { const i = $(`[data-k="${o.dataset.o}"]`, panel); o.textContent = (+i.value).toString() + o.dataset.suf; });
  $("[data-out]", panel).innerHTML = t.calc(panel);
}
function paint() { paintTypes(); paintTool(); }

root.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || !root.contains(b)) return;
  if (b.dataset.type) { type = TYPES.find(t => t.id === b.dataset.type); R = REGIONS[type.region]; tool = type.tools[0]; paint(); }
  else if (b.dataset.region) { R = REGIONS[b.dataset.region]; paint(); }
  else if (b.dataset.tool) { tool = b.dataset.tool; paint(); if (innerWidth < 1000) $("#solPanel").scrollIntoView({ behavior: "smooth", block: "start" }); }
  else if (b.dataset.segv) { $$("button", b.parentElement).forEach(x => x.classList.toggle("on", x === b)); paintTool(); }
  else if (b.dataset.act) {
    const panel = $("#solPanel"), t = TOOLS[tool];
    if (!t.act?.(panel, b.dataset.act, b)) paintTool();   // act returns true when it repaints itself later
  }
});
root.addEventListener("input", e => { if (e.target.closest("#solPanel")) paintTool(); });
window.addEventListener("rates", () => { if (R.code === "IN") paint(); });

paint();
