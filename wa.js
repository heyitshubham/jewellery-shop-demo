// WhatsApp automation page: plays real jewellery enquiries in a phone,
// shows what the system did behind each reply, plus the owner's inbox.
// Demo shop and numbers. Rates match the main demo (Dec 2026 level).

import { L } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const WA = "919315884679";

const RATE = { 24: 128500, 22: 117800, 18: 96400, ag: 175000 };   // per 10 g, silver per kg
const BOOKED22 = 116300;                                          // rate locked on the booking day
function price(p, w, mk, rate = RATE[p]) {
  const gold = (rate / 10) * w, making = (gold * mk) / 100, gst = (gold + making) * 0.03;
  return { gold, making, gst, total: gold + making + gst };
}

// ---------- jewellery drawings (same style as the main demo) ----------
let gid = 0;
function art(type) {
  const g = "w" + (++gid);
  const defs = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".35" stop-color="#e9b949"/><stop offset=".7" stop-color="#a8741f"/><stop offset="1" stop-color="#f6d57e"/></linearGradient><radialGradient id="${g}s" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d9f1ff"/><stop offset="1" stop-color="#7fb2d9"/></radialGradient></defs>`;
  const f = `url(#${g})`;
  const shapes = {
    ring: `<ellipse cx="60" cy="72" rx="34" ry="30" fill="none" stroke="${f}" stroke-width="10"/><path d="M47 40l13-17 13 17-13 12z" fill="url(#${g}s)" stroke="${f}" stroke-width="2"/>`,
    bangle: `<ellipse cx="60" cy="62" rx="44" ry="40" fill="none" stroke="${f}" stroke-width="11"/><ellipse cx="60" cy="62" rx="44" ry="40" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="2 7" opacity=".8"/>`,
    chain: `<path d="M18 30c8 52 76 52 84 0" fill="none" stroke="${f}" stroke-width="7" stroke-dasharray="7 3" stroke-linecap="round"/><circle cx="60" cy="74" r="6" fill="${f}"/>`,
    earring: `<circle cx="60" cy="20" r="8" fill="none" stroke="${f}" stroke-width="4"/><path d="M60 28v8" stroke="${f}" stroke-width="4"/><path d="M34 70a26 30 0 0 1 52 0z" fill="${f}"/><g fill="${f}">${[38, 46, 54, 62, 70, 78, 86].map(x => `<circle cx="${x - 2}" cy="${76 + (x % 16 ? 2 : 6)}" r="3.4"/>`).join("")}</g><circle cx="60" cy="54" r="5" fill="#c0392b"/>`,
    haar: `<path d="M14 22C20 66 100 66 106 22" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/><path d="M14 22C20 66 100 66 106 22" fill="none" stroke="#fff3c4" stroke-width="1.2" stroke-dasharray="1.5 4" opacity=".8"/><path d="M60 54l-11 10 11 20 11-20z" fill="${f}"/><circle cx="60" cy="67" r="5.2" fill="#c0392b"/><circle cx="60" cy="79" r="2.6" fill="url(#${g}s)"/>`,
    pendant: `<path d="M60 24v10" stroke="${f}" stroke-width="5"/><circle cx="60" cy="22" r="6" fill="none" stroke="${f}" stroke-width="4"/><path d="M60 98C26 74 30 42 48 40c7-1 12 4 12 9 0-5 5-10 12-9 18 2 22 34-12 58z" fill="${f}"/><circle cx="60" cy="62" r="7" fill="url(#${g}s)"/>`,
    mangal: `<path d="M16 20C22 62 98 62 104 20" fill="none" stroke="#1b1b1b" stroke-width="4" stroke-dasharray="1 4" stroke-linecap="round"/><path d="M16 20C22 62 98 62 104 20" fill="none" stroke="${f}" stroke-width="1.4"/><circle cx="50" cy="66" r="9" fill="${f}"/><circle cx="70" cy="66" r="9" fill="${f}"/><circle cx="60" cy="56" r="3" fill="${f}"/>`,
  };
  return `<svg viewBox="0 0 120 110" aria-hidden="true">${defs}${shapes[type]}</svg>`;
}

// ---------- message pieces ----------
const card = (type, name, meta, p) => `<div class="wc"><div class="wc-img">${art(type)}</div><b>${name}</b><span>${meta}</span><em>≈ ${inr(p.total)}</em></div>`;
const btns = list => `<div class="wbtns">${list.map(b => `<span>${b}</span>`).join("")}</div>`;
const photo = (type, cap) => `<div class="img">${art(type)}</div>${cap || ""}`;
const voice = (len, tr) => `<div class="voice"><i>▶</i><span class="wave">${Array.from({ length: 26 }, (_, i) => `<b style="height:${4 + ((i * 7) % 13)}px"></b>`).join("")}</span><small>${len}</small></div><div class="tr">${L("Transcript", "Transcript")}: “${tr}”</div>`;
const loc = () => `<div class="loc"><div class="map"><i>📍</i></div><b>Swarnika Jewellers</b><span>${L("Main Bazaar, gate no. 2 ke saamne", "Main Bazaar, opposite gate no. 2")}</span></div>`;
const docf = name => `<div class="docf"><i>📄</i><div><b>${name}</b><span>PDF · 1 page</span></div></div>`;

// ---------- the enquiries ----------
// who: c = customer, b = bot (shop number), h = shop staff, s = system note
const jh = price(22, 8.6, 14), cb = price(22, 10.2, 15);
const s1 = price(22, 14.8, 12), s2 = price(18, 12.5, 18), s3 = price(22, 13.2, 12);
const m1 = price(22, 2.6, 16), m2 = price(18, 3.4, 18);
const ord = price(22, 8.6, 14, BOOKED22), bal = ord.total - 40000;
const old20 = (RATE[22] / 10) * 20;
const rateList = `24K: ${inr(RATE[24])} /10g\n22K: ${inr(RATE[22])} /10g\n18K: ${inr(RATE[18])} /10g\n${L("Chandi", "Silver")}: ${inr(RATE.ag)} /kg`;

const SCENARIOS = [
  { id: "rate", icon: "🪙", label: L("Aaj ka rate", "Today's rate"), sub: L("Din ka sabse common sawaal", "The most common question"),
    steps: [
      { who: "c", at: "10:41 am", t: L("bhaiya aaj ka bhav kya hai 22 carat", "hi what's the 22 carat rate today") },
      { who: "b", at: "10:41 am", t: L(`Namaste 🙏 Aaj ka rate (10:00 am update):\n${rateList}\n\nMaking charges aur 3% GST alag.`, `Hello 🙏 Today's rate (updated 10:00 am):\n${rateList}\n\nMaking charges and 3% GST extra.`) + btns([L("Designs dekhiye", "See designs"), L("Shop ka address", "Shop address"), L("Rate alert chahiye", "Get rate alerts")]),
        log: [["🧠", L("\"bhav\", \"22 carat\" padha, sawaal samjha: aaj ka rate. Spelling galat ho, Hindi ho ya English, sab chalta hai.", "Read \"rate\" and \"22 carat\": the question is today's rate. Typos, Hindi or English, all fine.")],
              ["🔎", L("Owner app se aaj ka rate liya, jo subah 10 baje daala tha.", "Took today's rate from the owner app, entered at 10 am.")],
              ["💬", L("2 second mein jawab gaya. Staff ka phone nahi baja.", "Replied in 2 seconds. No staff phone rang.")]] },
      { who: "c", at: "10:42 am", t: L("Rate alert chahiye", "Get rate alerts") },
      { who: "b", at: "10:42 am", t: L("Ho gaya ✅ Jab bhi 22K ka rate ₹500 se zyada girega, aapko yahin message aa jaayega. Band karna ho to STOP likhiye.", "Done ✅ Whenever 22K drops by more than ₹500 you'll get a message here. Reply STOP to turn it off."),
        log: [["🗂️", L("Customer \"Rate alert\" list mein jud gaya, apni marzi se (opt-in). Rate girte hi isko message jaayega.", "Customer joined the rate-alert list by choice (opt-in). They get a message when the rate drops.")]] },
    ] },
  { id: "photo", icon: "📷", label: L("Photo se price", "Price from a photo"), sub: L("Instagram ka screenshot bheja", "Sent an Instagram screenshot"),
    steps: [
      { who: "c", at: "11:05 am", t: photo("earring", L("ye jhumka kitne ka padega? same chahiye", "how much would this jhumka cost? want the same")) },
      { who: "b", at: "11:05 am", t: L("Aapke design se milte-julte 2 design hamare paas hain 👇", "We have 2 designs close to yours 👇") + `<div class="wcards">${card("earring", "Temple Jhumka", "22K · 8.6 g · making 14%", jh)}${card("earring", "Chand Bali", "22K · 10.2 g · making 15%", cb)}</div>` + L("Aaj ke rate pe andaaza, GST ke saath. Exact price weight ke baad.", "Estimates at today's rate, GST included. Exact price after weighing.") + btns([L("Shop pe dekhna hai", "See it in the shop"), L("Video call pe dikhaiye", "Show me on video call")]),
        log: [["🧠", L("AI ne photo dekhi: 22K jhumka, temple design, laal stone.", "AI looked at the photo: 22K jhumka, temple style, red stone.")],
              ["🔎", L("Aapke catalogue ke 50 designs mein se 2 sabse milte-julte nikale.", "Found the 2 closest of the 50 designs in your catalogue.")],
              ["🧮", L(`Price khud lagaya: gold ${inr(jh.gold)} + making ${inr(jh.making)} + GST ${inr(jh.gst)}. "Andaaza" likha, pakka nahi.`, `Priced it: gold ${inr(jh.gold)} + making ${inr(jh.making)} + GST ${inr(jh.gst)}. Marked as an estimate, not final.`)]] },
      { who: "c", at: "11:07 am", t: L("Video call pe dikhaiye", "Show me on video call") },
      { who: "b", at: "11:07 am", t: L("Zaroor 🙏 Aaj ka koi time chuniye, Neha ji aapko video call karengi:", "Sure 🙏 Pick a time today and Neha will video call you:") + btns(["12:30 pm", "4:00 pm", "6:30 pm"]) },
      { who: "c", at: "11:07 am", t: "4:00 pm" },
      { who: "b", at: "11:08 am", t: L("Pakka ✅ Aaj 4:00 pm, Neha ji ka video call. 3:50 pe yaad dila denge.", "Confirmed ✅ Today 4:00 pm, video call with Neha. We'll remind you at 3:50."),
        log: [["🔔", L("Neha ke phone pe task: \"4 pm video call, Temple Jhumka dikhana\". 3:50 pe customer ko reminder.", "Task on Neha's phone: \"4 pm video call, show Temple Jhumka\". Reminder to the customer at 3:50.")]] },
    ] },
  { id: "bridal", icon: "👰", label: L("Shaadi ka set", "Bridal set"), sub: L("Bada order, sahi lead", "A big order, a real lead"),
    steps: [
      { who: "c", at: "12:18 pm", t: L("Beti ki shaadi hai. 2 lakh tak ka light weight set chahiye", "My daughter is getting married. Need a light set up to 2 lakh") },
      { who: "b", at: "12:18 pm", t: L("Bahut badhai ho 🎉 Sahi set dikhane ke liye 2 chhoti baatein:\nShaadi kab hai?", "Congratulations 🎉 Two quick things so we show the right sets:\nWhen is the wedding?") + btns([L("1 mahine mein", "Within a month"), L("1–3 mahine", "1–3 months"), L("3 mahine baad", "After 3 months")]) },
      { who: "c", at: "12:19 pm", t: L("1–3 mahine", "1–3 months") },
      { who: "b", at: "12:19 pm", t: L("Plain gold pasand hai ya stone / polki wala?", "Plain gold or with stones / polki?") + btns([L("Plain gold", "Plain gold"), "Polki / kundan", L("Dono dikhaiye", "Show both")]) },
      { who: "c", at: "12:19 pm", t: L("Dono dikhaiye", "Show both") },
      { who: "b", at: "12:20 pm", t: L("2 lakh ke andar ye 3 set 👇", "3 sets within 2 lakh 👇") + `<div class="wcards three">${card("haar", "Light Rani Set", "22K · 14.8 g", s1)}${card("haar", "Polki Choker", "18K · 12.5 g", s2)}${card("haar", "Temple Necklace", "22K · 13.2 g", s3)}</div>` + L("Shop pe aur bhi 20+ set hain. Ek baar aakar pehen ke dekhiye?", "20+ more sets in the shop. Would you like to come and try them on?") + btns([L("Shanivaar 11 am", "Saturday 11 am"), L("Shanivaar 4 pm", "Saturday 4 pm"), L("Ravivaar 12 pm", "Sunday 12 pm")]),
        log: [["🧠", L("Samjha: bridal set, budget ₹2 lakh, shaadi 1–3 mahine mein. Sirf 2 sawaal pooche, lambi form nahi.", "Understood: bridal set, budget ₹2 lakh, wedding in 1–3 months. Asked only 2 questions, no long form.")],
              ["🔎", L("Catalogue se budget ke andar ke set chune, aaj ke rate pe.", "Picked sets within budget from the catalogue, at today's rate.")]] },
      { who: "c", at: "12:21 pm", t: L("Shanivaar 11 am", "Saturday 11 am") },
      { who: "b", at: "12:21 pm", t: L("Booking pakki ✅ Shanivaar 11 am. Neha ji ye teeno set aur kuch aur aapke liye tayaar rakhengi.", "Booked ✅ Saturday 11 am. Neha will keep these three sets and a few more ready for you.") + loc(),
        log: [["🔥", L("Lead \"Hot\" tag ke saath owner ke inbox mein: Bridal · ₹2L · 1–3 mahine · visit Shanivaar 11 am.", "Lead tagged \"Hot\" in the owner's inbox: Bridal · ₹2L · 1–3 months · visit Saturday 11 am.")],
              ["🔔", L("Neha ko task. Customer ko Shukravaar shaam reminder + location.", "Task for Neha. Reminder + location to the customer on Friday evening.")]] },
    ] },
  { id: "exchange", icon: "♻️", label: L("Purana sona", "Old gold exchange"), sub: L("\"Kitna milega?\"", "\"How much will I get?\"") ,
    steps: [
      { who: "c", at: "1:02 pm", t: L("purana sona hai 20 gram, exchange mein kitna milega? naye kangan lene hain", "I have 20 grams of old gold, how much in exchange? want new bangles") },
      { who: "b", at: "1:02 pm", t: L(`Purane sone ki value uski purity pe hoti hai. Shop pe karat meter se aapke saamne check hota hai, 5 minute.\n\nAgar 22K nikla, aaj ke rate pe 20 g ≈ ${inr(old20)} tak.\nExchange mein ye poori value naye kangan mein jud jaati hai.\n\nHallmark wala ho to bill / HUID saath laaiye.`, `Old gold is valued by its purity. We test it in front of you on a karat meter, 5 minutes.\n\nIf it's 22K, 20 g at today's rate ≈ up to ${inr(old20)}.\nIn an exchange this full value goes toward the new bangles.\n\nIf it's hallmarked, bring the bill / HUID.`) + btns([L("Kangan ke design", "Bangle designs"), L("Visit book karein", "Book a visit")]),
        log: [["🧠", L("Samjha: old gold exchange, 20 g, naye kangan.", "Understood: old gold exchange, 20 g, new bangles.")],
              ["🛡️", L("Shop ke rule ke hisaab se jawab: purity check ke bina pakki value nahi batayi. Sirf \"22K nikla to\" wala andaaza.", "Answered by the shop's rule: no fixed value without a purity test. Only an \"if it's 22K\" estimate.")]] },
      { who: "c", at: "1:04 pm", t: L("Visit book karein", "Book a visit") },
      { who: "b", at: "1:04 pm", t: L("Kal ka time chuniye 🙏", "Pick a time tomorrow 🙏") + btns(["11:30 am", "3:00 pm", "6:00 pm"]) },
      { who: "c", at: "1:04 pm", t: "6:00 pm" },
      { who: "b", at: "1:05 pm", t: L("Pakka ✅ Kal 6:00 pm. Purana sona aur ID saath laaiye.", "Confirmed ✅ Tomorrow 6:00 pm. Please bring the old gold and an ID."),
        log: [["🗂️", L("Inbox mein: Exchange · 20 g · kangan · kal 6 pm. Counter pe pehle se pata hai kaun aa raha hai.", "In the inbox: Exchange · 20 g · bangles · tomorrow 6 pm. The counter knows who is coming.")]] },
    ] },
  { id: "order", icon: "📦", label: L("Order kahan tak?", "Order status"), sub: L("Karigar ko phone nahi", "No call to the workshop"),
    steps: [
      { who: "c", at: "3:12 pm", t: L("mera rani haar kab tak banega?", "when will my rani necklace be ready?") },
      { who: "b", at: "3:12 pm", t: L("Priya ji, aapka order SJ-1042 (Rani Haar, 22K):\nStage: Casting ho gayi ✅, ab Polish ●●●○○\nPickup: Shaniwar, 18 tareekh\n\nHar stage pe yahin update aata rahega 🙏", "Priya, your order SJ-1042 (Rani necklace, 22K):\nStage: Casting done ✅, now Polish ●●●○○\nPickup: Saturday the 18th\n\nYou'll get an update right here at every stage 🙏") + photo("haar", `<small class="cap">${L("Karigar ki aaj ki photo", "Today's photo from the workshop")}</small>`),
        log: [["🔎", L("Customer ka number pehchana, uska order SJ-1042 nikala.", "Recognised the customer's number and found order SJ-1042.")],
              ["🛠️", L("Karigar board se live stage liya. Karigar ne subah app pe photo daali thi.", "Took the live stage from the workshop board. The karigar posted a photo in the app this morning.")],
              ["💬", L("Na owner ne karigar ko phone kiya, na customer ko call-back.", "The owner didn't call the karigar, and nobody had to call back.")]] },
    ] },
  { id: "balance", icon: "💳", label: L("Ready + balance", "Ready + balance"), sub: L("Shop khud batata hai", "The shop tells them first"),
    steps: [
      { who: "s", t: L("Karigar ne board pe \"Ready\" kiya", "Karigar marked the order \"Ready\"") },
      { who: "b", at: "5:30 pm", t: L(`Meena ji, khushkhabri ✨ Aapka Temple Jhumka (SJ-1047) ready hai.\n\nTotal (booking ke din ka rate): ${inr(ord.total)}\nAdvance: ${inr(40000)}\nBalance: ${inr(bal)}`, `Meena, good news ✨ Your Temple Jhumka (SJ-1047) is ready.\n\nTotal (at the booking-day rate): ${inr(ord.total)}\nAdvance: ${inr(40000)}\nBalance: ${inr(bal)}`) + `<a class="pay">${L("UPI se pay karein", "Pay by UPI")}</a>` + btns([L("Shop pe pay karunga", "I'll pay at the shop")]),
        log: [["⚡", L("Board pe \"Ready\" hote hi message khud gaya. Kisi ko yaad nahi rakhna pada.", "The message went the moment it was marked \"Ready\". Nobody had to remember.")]] },
      { who: "c", at: "5:34 pm", t: L("Paid ✅ ₹77,441 UPI", "Paid ✅ ₹77,441 UPI").replace("₹77,441", inr(bal)) },
      { who: "b", at: "5:34 pm", t: L("Payment mil gaya, shukriya 🙏 Bill yahan hai 👇\nPickup: aaj 5–8 pm, ya jab aapko theek lage.", "Payment received, thank you 🙏 Your bill is below 👇\nPickup: today 5–8 pm, or whenever suits you.") + docf("Bill-SJ-1047.pdf"),
        log: [["✅", L("Payment gateway se \"paid\" aaya, order book mein entry, GST bill + HUID ke saath PDF.", "The payment gateway confirmed it, the order book updated, and a GST bill with HUID went out as a PDF.")]] },
    ] },
  { id: "scheme", icon: "🗓️", label: L("Gold scheme", "Gold savings scheme"), sub: L("Kisht ka reminder", "Instalment reminders"),
    steps: [
      { who: "b", at: "9:00 am", t: L("Namaste Sunita ji 🙏 Aapki Swarnika Gold Scheme ki 7vi kisht (₹5,000) 10 tareekh ko due hai.", "Hello Sunita 🙏 Instalment 7 (₹5,000) of your Swarnika Gold Scheme is due on the 10th.") + `<a class="pay">${L("₹5,000 UPI se pay karein", "Pay ₹5,000 by UPI")}</a>`,
        log: [["⏰", L("Scheme register se: 7vi kisht 3 din mein due. Reminder khud gaya.", "From the scheme register: instalment 7 due in 3 days. Reminder sent automatically.")]] },
      { who: "c", at: "9:14 am", t: L("Paid ✅", "Paid ✅") },
      { who: "b", at: "9:14 am", t: L("Mil gaya ✅ 7 / 11 kisht poori.\nJama: ₹35,000\nScheme poori: 10 June. 12va mahina shop ki taraf se 🎁\n\nBalance dekhna ho to kabhi bhi \"scheme\" likhiye.", "Received ✅ 7 of 11 instalments paid.\nSaved: ₹35,000\nScheme ends: 10 June. The 12th month is on us 🎁\n\nType \"scheme\" any time to see your balance."),
        log: [["🗂️", L("Kisht register mein chadhi. Owner ko mahine ke end mein scheme report.", "Instalment recorded. The owner gets a scheme report at month end.")]] },
    ] },
  { id: "voice", icon: "🎙️", label: L("Voice note, raat 9:40", "Voice note at 9:40 pm"), sub: L("Shop band, jawab chalu", "Shop closed, replies still on"),
    steps: [
      { who: "s", t: L("Raat 9:40 · shop band hai", "9:40 pm · the shop is closed") },
      { who: "c", at: "9:40 pm", t: voice("0:12", L("bhaiya mangalsutra dikhao, 30-40 hazaar wala, chhota sa", "show me a mangalsutra, around 30-40 thousand, a small one")) },
      { who: "b", at: "9:40 pm", t: L("Ji zaroor 🙏 ₹30–40 hazaar mein ye 2 mangalsutra 👇", "Of course 🙏 2 mangalsutras within ₹30–40 thousand 👇") + `<div class="wcards">${card("mangal", "Short Mangalsutra", "22K · 2.6 g", m1)}${card("mangal", "Diamond-cut Mangalsutra", "18K · 3.4 g", m2)}</div>` + L("Shop kal 10:30 am khulegi. Kisi ko hold karwa dein?", "The shop opens at 10:30 am tomorrow. Shall we keep one on hold?") + btns([L("Pehla hold karo", "Hold the first one"), L("Kal call kijiye", "Call me tomorrow")]),
        log: [["🎙️", L("Voice note ko text mein badla. Hindi, Punjabi, Gujarati, Marathi, Tamil, Bengali sab chalte hain.", "Turned the voice note into text. Hindi, Punjabi, Gujarati, Marathi, Tamil, Bengali all work.")],
              ["🌙", L("Shop band thi, phir bhi customer ko jawab mila. Subah tak wait nahi, dusri dukaan pe nahi gaya.", "The shop was closed and the customer still got an answer. No waiting till morning, no going to another shop.")]] },
      { who: "c", at: "9:41 pm", t: L("Kal call kijiye", "Call me tomorrow") },
      { who: "b", at: "9:41 pm", t: L("Theek hai 🙏 Kal 11 baje tak Rohit ji call karenge. Shubh ratri.", "Sure 🙏 Rohit will call you by 11 am tomorrow. Good night."),
        log: [["🔔", L("Subah 10:30 pe Rohit ki list mein sabse upar: \"Mangalsutra ₹30–40k, call karna hai\".", "At 10:30 am it's top of Rohit's list: \"Mangalsutra ₹30–40k, call back\".")]] },
    ] },
  { id: "handoff", icon: "🙋", label: L("Discount / shikayat", "Discount / complaint"), sub: L("Bot rukta hai, aap sambhalte ho", "The bot steps back, you take over"),
    steps: [
      { who: "c", at: "3:15 pm", t: L("Temple Jhumka ka last price kya hoga? discount do toh aaj hi le lungi", "What's your best price on the Temple Jhumka? I'll buy today if you give a discount") },
      { who: "b", at: "3:15 pm", t: L("Aapka sawaal owner Rohit ji ko bhej diya hai, woh 10 minute mein khud jawab denge 🙏", "I've passed this to Rohit, the owner. He'll reply himself within 10 minutes 🙏"),
        log: [["🛡️", L("Discount, final price, shikayat: bot inka jawab KABHI khud nahi deta. Shop ka rule.", "Discounts, final prices, complaints: the bot NEVER answers these itself. Shop rule.")],
              ["🙋", L("Rohit ke phone pe: \"Anjali, Temple Jhumka, aaj lena chahti hai, discount maang rahi\" + poori chat ka saar.", "On Rohit's phone: \"Anjali, Temple Jhumka, wants to buy today, asking for a discount\" + a summary of the chat.")]] },
      { who: "s", t: L("Rohit ne chat sambhali", "Rohit took over the chat") },
      { who: "h", at: "3:21 pm", t: L(`Anjali ji, Rohit bol raha hoon 🙏 Aaj lene pe making 14% ki jagah 12% kar dete hain. Total ≈ ${inr(price(22, 8.6, 12).total)}. Kitne baje aa rahi hain?`, `Anjali, this is Rohit 🙏 If you buy today, we'll do 12% making instead of 14%. Total ≈ ${inr(price(22, 8.6, 12).total)}. What time will you come in?`) },
      { who: "c", at: "3:22 pm", t: L("5 baje aati hoon 👍", "I'll come at 5 👍"),
        log: [["🤝", L("Price ka faisla aapka. Bot sirf saamne laaya, sahi waqt pe.", "The price was your call. The bot only brought it to you, in time.")]] },
    ] },
];

// ---------- the player ----------
const stage = $("#scStage"), body = $("#waBody2"), log = $("#behind");
let playId = 0;

function bubble(m) {
  if (m.who === "s") {
    const el = document.createElement("div");
    el.className = "sysnote";
    el.textContent = m.t;
    return el;
  }
  const el = document.createElement("div");
  el.className = "msg " + (m.who === "c" ? "out" : "in") + (m.who === "h" ? " human" : "");
  el.innerHTML = `${m.who === "h" ? `<span class="who">Rohit · Swarnika</span>` : ""}${m.t}<time>${m.at}${m.who === "c" ? " ✓✓" : ""}</time>`;
  return el;
}
function addLog(items, instant) {
  for (const [ic, txt] of items) {
    const li = document.createElement("li");
    li.innerHTML = `<i>${ic}</i><span>${txt}</span>`;
    if (!instant) li.classList.add("new");
    log.appendChild(li);
  }
}
async function play(id, instant = false) {
  const my = ++playId;
  const sc = SCENARIOS.find(s => s.id === id);
  $$("#scTabs button").forEach(b => b.classList.toggle("on", b.dataset.id === id));
  body.innerHTML = "";
  log.innerHTML = "";
  $("#behindTitle").textContent = sc.label;
  stage.dataset.sc = id;
  for (const m of sc.steps) {
    if (!instant) {
      if (m.who === "b" || m.who === "h") {
        const t = document.createElement("div");
        t.className = "typing";
        t.innerHTML = "<i></i><i></i><i></i>";
        body.appendChild(t);
        body.scrollTop = body.scrollHeight;
        await sleep(m.who === "h" ? 1700 : 1000);
        t.remove();
      } else await sleep(m.who === "s" ? 500 : 900);
      if (my !== playId) return;
    }
    body.appendChild(bubble(m));
    if (m.log) addLog(m.log, instant);
    if (!instant) { body.scrollTop = body.scrollHeight; log.scrollTop = log.scrollHeight; await sleep(m.who === "c" ? 500 : 1300); if (my !== playId) return; }
  }
  $("#replay").hidden = false;
}

$("#scTabs").innerHTML = SCENARIOS.map(s => `<button data-id="${s.id}"><i>${s.icon}</i><b>${s.label}</b><small>${s.sub}</small></button>`).join("");
$("#scTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { $("#replay").hidden = true; play(b.dataset.id); stage.scrollIntoView({ block: "nearest", behavior: "smooth" }); } });
$("#replay").addEventListener("click", () => { $("#replay").hidden = true; play(stage.dataset.sc); });

// start when the phone comes into view
let started = false;
new IntersectionObserver(es => { if (!started && es.some(e => e.isIntersecting)) { started = true; play("rate"); } }, { threshold: 0.3 }).observe(stage);

// for screenshots: render a whole conversation at once
window.waShow = id => { started = true; return play(id, true); };
window.waList = () => SCENARIOS.map(s => ({ id: s.id, icon: s.icon, label: s.label, sub: s.sub, log: s.steps.flatMap(m => m.log || []) }));

// ---------- hero phone: a loop of short questions ----------
const HERO = [
  [L("aaj ka rate?", "today's rate?"), L(`22K: ${inr(RATE[22])} /10g ✅`, `22K: ${inr(RATE[22])} /10g ✅`)],
  [L("📷 ye ring kitne ki?", "📷 how much is this ring?"), L(`Classic Band Ring ≈ ${inr(price(22, 5.6, 10).total)}`, `Classic Band Ring ≈ ${inr(price(22, 5.6, 10).total)}`)],
  [L("mera order?", "my order?"), L("SJ-1042: Polish ●●●○○, pickup 18 tareekh", "SJ-1042: Polish ●●●○○, pickup on the 18th")],
  [L("shop kab khulti hai?", "when do you open?"), L("Roz 10:30 am – 8:30 pm, Mangal band 🙏", "Daily 10:30 am – 8:30 pm, closed Tuesdays 🙏")],
];
async function heroLoop() {
  const box = $("#heroChat");
  if (!box) return;
  for (let i = 0; ; i = (i + 1) % HERO.length) {
    const [q, a] = HERO[i];
    box.innerHTML = "";
    const c = document.createElement("div"); c.className = "msg out"; c.innerHTML = `${q}<time>✓✓</time>`; box.appendChild(c);
    await sleep(700);
    const t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>"; box.appendChild(t);
    await sleep(900);
    t.remove();
    const b = document.createElement("div"); b.className = "msg in"; b.innerHTML = `${a}<time>${L("2 sec mein", "in 2 sec")}</time>`; box.appendChild(b);
    await sleep(2600);
  }
}
heroLoop();

// ---------- owner inbox ----------
const LEADS = [
  { n: "Priya Sharma", tag: ["🔥 Hot", L("Bridal", "Bridal")], last: L("Shanivaar 11 am visit book", "Visit booked, Sat 11 am"), who: "Neha",
    sum: L("Beti ki shaadi 1–3 mahine mein. Light weight set, budget ₹2 lakh. Plain gold aur polki dono dekhna chahti hain. 3 set bheje, Light Rani Set pe 2 baar click kiya.", "Daughter's wedding in 1–3 months. Light set, ₹2 lakh budget. Wants to see plain gold and polki. Sent 3 sets; she opened the Light Rani Set twice."),
    next: L("Shanivaar 11 am visit. Light Rani Set + 4–5 aur set 1.5–2.2 lakh ke tayaar rakhiye.", "Visit Sat 11 am. Keep the Light Rani Set + 4–5 more sets in the ₹1.5–2.2 lakh range ready."), draft: "" },
  { n: "Anjali Verma", tag: [L("💬 Aapka jawab chahiye", "💬 Needs your reply"), "Temple Jhumka"], last: L("Discount maang rahi hai", "Asking for a discount"), who: "Rohit",
    sum: L("Temple Jhumka (22K, 8.6 g) aaj lena chahti hai. Last price aur discount pooch rahi hai. Bot ne price ka faisla aap pe chhoda.", "Wants to buy the Temple Jhumka (22K, 8.6 g) today. Asking for the best price and a discount. The bot left the price decision to you."),
    next: L("Aap decide kijiye. Neeche AI ka suggest kiya hua jawab hai, badal ke bhej sakte hain.", "Your decision. Below is a reply the AI suggests; edit it before sending."),
    draft: L(`Anjali ji, Rohit bol raha hoon 🙏 Aaj lene pe making 14% ki jagah 12% kar dete hain. Total ≈ ${inr(price(22, 8.6, 12).total)}. Kitne baje aa rahi hain?`, `Anjali, this is Rohit 🙏 If you buy today, we'll do 12% making instead of 14%. Total ≈ ${inr(price(22, 8.6, 12).total)}. What time will you come in?`) },
  { n: "Rakesh Gupta", tag: ["♻️ Exchange", "20 g"], last: L("Kal 6 pm visit", "Visit tomorrow 6 pm"), who: "Counter",
    sum: L("20 g purana sona (customer kehte hain 22K), naye kangan mein exchange. Pakki value nahi batayi, karat check shop pe.", "20 g of old gold (customer says 22K) to exchange for new bangles. No fixed value given; karat test in the shop."),
    next: L("Kal 6 pm. Karat meter free rakhiye, kangan ke 22–26 g wale design nikal ke rakhiye.", "Tomorrow 6 pm. Keep the karat meter free and the 22–26 g bangle designs out."), draft: "" },
  { n: "Mohit Jain", tag: [L("🔧 Repair", "🔧 Repair")], last: L("Ring ka stone gir gaya", "Stone fell out of a ring"), who: "Rohit",
    sum: L("6 mahine purani ring (bill SJ-0981) ka stone gir gaya. Photo bheji hai. Thoda naraz hain.", "Stone fell out of a 6-month-old ring (bill SJ-0981). Sent a photo. A bit upset."),
    next: L("Shikayat hai, isliye bot ne khud jawab nahi diya. Aap call kar lijiye.", "It's a complaint, so the bot didn't reply itself. Please call him."),
    draft: L("Mohit ji, maafi chahte hain 🙏 Ring kal le aaiye, stone free mein lag jaayega, 2 din mein wapas.", "Mohit, we're sorry about this 🙏 Bring the ring in tomorrow; we'll reset the stone free and return it in 2 days.") },
  { n: L("+ 51 aur chats", "+ 51 more chats"), tag: ["🤖 " + L("Bot ne poore kiye", "Handled by the bot")], last: L("Rate 38 · order 9 · scheme 4", "Rate 38 · orders 9 · scheme 4"), who: "Bot",
    sum: L("Aaj ke 51 sawaal bot ne khud poore kiye: 38 rate, 9 order status, 4 scheme balance. Inmein aapko kuch nahi karna.", "The bot fully handled 51 chats today: 38 rate, 9 order status, 4 scheme balance. Nothing for you to do."),
    next: L("Kuch nahi. Chahein to koi bhi chat khol ke padh sakte hain.", "Nothing. You can still open and read any chat."), draft: "" },
];
function paintLead(i) {
  const d = LEADS[i];
  $$("#ibList button").forEach((b, j) => b.classList.toggle("on", i === j));
  $("#ibDetail").innerHTML = `<header><b>${d.n}</b><span>${d.tag.map(t => `<em>${t}</em>`).join("")}</span></header>
    <h4>${L("AI ka saar", "AI summary")}</h4><p>${d.sum}</p>
    <h4>${L("Agla kadam", "Next step")}</h4><p>${d.next}</p>
    ${d.draft ? `<h4>${L("Suggested jawab", "Suggested reply")}</h4><div class="draft">${d.draft}</div><div class="ib-act"><button class="btn btn-gold btn-sm" data-send>${L("Bhejiye", "Send")}</button><button class="btn btn-ghost btn-sm" data-send>${L("Badal ke bhejiye", "Edit and send")}</button></div>` : ""}
    <p class="ib-who">${L("Kiske paas", "Assigned to")}: <b>${d.who}</b></p>`;
}
$("#ibList").innerHTML = LEADS.map((d, i) => `<button data-i="${i}"><b>${d.n}</b><span>${d.last}</span><small>${d.tag[0]}</small></button>`).join("");
$("#ibList").addEventListener("click", e => { const b = e.target.closest("button"); if (b) paintLead(+b.dataset.i); });
$("#ibDetail").addEventListener("click", e => {
  if (!e.target.closest("[data-send]")) return;
  const a = $("#ibDetail .ib-act");
  a.innerHTML = `<span class="sent">✓ ${L("Demo: jawab chala gaya, customer ke WhatsApp pe Rohit ke naam se.", "Demo: reply sent to the customer's WhatsApp under Rohit's name.")}</span>`;
});
paintLead(0);

// contact links carry a prefilled message
for (const a of $$("[data-wa]")) a.href = `https://wa.me/${WA}?text=${encodeURIComponent(L("WhatsApp automation page dekha, apni shop ke liye baat karni hai", "I saw the WhatsApp automation page and want to talk about my shop"))}`;
