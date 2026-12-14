// Language: Hinglish (default) or English. Chosen with the switch in the nav,
// or ?lang=en in the link; remembered on this device. Static page text is
// swapped from the dictionary below; scripts use L(hinglish, english).

const q = new URLSearchParams(location.search).get("lang");
if (q === "en" || q === "hi") localStorage.setItem("lang", q);
export const LANG = localStorage.getItem("lang") === "en" ? "en" : "hi";
export const L = (hi, en) => (LANG === "en" ? en : hi);

// Hinglish text fragment (whitespace-collapsed) → English
const DICT = {
  "Demo website": "Demo website",
  "· aapki shop ke naam se banegi ·": "· built under your shop's name ·",
  "purani WordPress / Shopify site ka revamp bhi": "we also rebuild old WordPress / Shopify sites",
  "Aaj ka rate": "Today's rate", "Har jeweller": "Every jeweller", "Price": "Pricing", "App dekhiye": "See the app",
  "Jewellers ke liye · shaadi season": "For jewellers · wedding season",
  "Counter pe customer.": "A customer at the counter.",
  "Phone pe 60 log:": "60 people on the phone:",
  "\"Bhaiya, rate?\"": "\"What's today's rate?\"",
  "Upar se karigar ka hisaab, purane sone ki bahas, girvi ka byaaj, aur shaam ko tray mein ek jhumka kam. Ab ye sab": "Plus the workshop's metal account, old-gold arguments, overdue loan interest, and one earring missing from the tray at closing. Now an",
  "AI wala system": "AI-powered system",
  "khud sambhalta hai: WhatsApp pe jawab, photo se price, karigar ka hisaab, tray ki ginti. Aap bas counter pe customer ko time dijiye.": "handles it for you: WhatsApp replies, prices from a photo, workshop accounts, tray counts. You stay with the customer at the counter.",
  "60 second mein dekhiye kaise": "See how in 60 seconds",
  "Apni dukaan ki mushkil chuniye": "Pick your shop's problem",
  "Demo rate. Subah owner app mein ek baar daala, har jawab isi se jaata hai.": "Demo rate. Entered once each morning in the owner app; every reply uses it.",
  "Updated:": "Updated:",
  "😩 Aaj ka din": "😩 Today",
  "😌 System ke saath": "😌 With the system",
  "Shanivaar, 14 December": "Saturday, 14 December",
  "Ye har jeweller ka shanivaar hai.": "Every jeweller's Saturday.",
  "📷 AI photo se price": "📷 AI price from a photo",
  "Live rate board": "Live rate board",
  "Rate ek jagah.": "Set the rate once.",
  "Har jagah update.": "Updated everywhere.",
  "Owner app mein rate badlo, website, WhatsApp reply aur har design ka price apne aap naye rate pe. Neeche app mein try kijiye.": "Change the rate in the owner app and the website, WhatsApp replies and every design price follow. Try it in the app below.",
  "per 10 gram": "per 10 grams",
  "Making charges aur 3% GST alag. Har design ka final price neeche calculator mein.": "Making charges and 3% GST extra. Final price for any design in the calculator below.",
  "Har design ka price,": "Every design priced",
  "aaj ke rate pe.": "at today's rate.",
  "Weight aur making ke saath, aaj ke rate se calculate. Kisi bhi design ko 360° mein ghuma ke dekhiye.": "Worked out from weight, making charge and today's rate. Spin any design in 360°.",
  "Sab": "All",
  "Purity": "Purity", "Making charges": "Making charges", "Gold value": "Gold value", "Making": "Making",
  "Andaaza price": "Estimated price",
  "WhatsApp pe poochiye": "Ask on WhatsApp",
  "Shaadi season mein phone": "In wedding season the phone",
  "khud jawab deta hai.": "answers itself.",
  "Din mein 60 baar \"aaj ka rate?\", design ki photo pe \"kitne ka?\", \"haar kab tak?\". Ye sab WhatsApp pe apne aap, aur aap counter pe customer ke saath.": "\"Today's rate?\" 60 times a day, \"how much?\" on every design photo, \"when is my necklace ready?\". All answered on WhatsApp automatically while you stay with the customer at the counter.",
  "Subah ek baar aaj ka rate": "Set today's rate once in the morning",
  "Koi \"rate\" likhe ya voice note bheje, AI samajh ke turant reply: 24K, 22K, 18K, silver": "Someone types \"rate\" or sends a voice note; AI understands and replies instantly: 24K, 22K, 18K, silver",
  "Design ki photo aayi?": "A design photo comes in?",
  "AI photo se catalogue ka design pehchanta hai, weight × aaj ka rate = price": "AI matches the photo to your catalogue: weight × today's rate = price",
  "Karigar board": "Workshop board",
  "Design, casting, polish, ready. Har stage pe customer ko update": "Design, casting, polish, ready. The customer is updated at every stage",
  "Haar ready": "Necklace ready",
  "Photo, balance ka UPI link aur pickup time, saath mein": "Photo, balance payment link and pickup time, together",
  "↻ Shuru se dekhiye": "↻ Watch from the start",
  "Meri shop ke liye chahiye": "I want this for my shop",
  "Kisi bhi step pe click karke wahin se dekhiye. Upar owner app mein rate badlenge toh yahan ke reply bhi naye rate pe.": "Click any step to jump to it. Change the rate in the owner app and these replies use the new rate.",
  "WhatsApp rate auto-reply": "WhatsApp rate auto-reply",
  "Din mein 60 baar": "60 times a day:",
  "\"aaj ka rate?\"": "\"today's rate?\"",
  "Ab jawab khud jaata hai.": "Now it answers itself.",
  "Customer jo bhi pooche, aaj ke rate aur aapke catalogue se turant jawab. Jo bot ko nahi pata, woh aapki list mein aata hai.": "Whatever customers ask is answered instantly from today's rate and your catalogue. Anything the bot can't answer lands in your list.",
  "\"rate\" likha, aaj ka 24K, 22K, 18K, silver rate": "\"rate\": today's 24K, 22K, 18K and silver rates",
  "Design ki photo, aaj ke rate pe andaaza price": "Design photo: estimated price at today's rate",
  "\"mera order\", order ka stage aur pickup time": "\"my order\": current stage and pickup time",
  "\"balance\", UPI link, pay hote hi receipt": "\"balance\": payment link, receipt as soon as it's paid",
  "Business account · online": "Business account · online",
  "📷 design photo": "📷 design photo",
  "mera order kahan hai?": "where is my order?",
  "balance pay": "pay balance",
  "\"Bhaiya, mera haar ban gaya?\"": "\"Is my necklace ready yet?\"",
  "Phone ki zarurat nahi.": "No phone call needed.",
  "Order number daaliye. Demo ke liye SJ-1042 ya SJ-1047 try kijiye.": "Enter an order number. For the demo try SJ-1042 or SJ-1047.",
  "Status dekhiye": "Check status",
  "Website ke saath app": "An app with the website",
  "Owner ke liye app.": "An app for the owner.",
  "Customer ke liye bhi.": "And one for customers.",
  "Phone pe ek tap. Owner app mein rate daaliye ya karigar board pe order aage badhaiye, poori website aur customer ka WhatsApp update ho jaata hai. Ye app sach mein chal rahi hai, click kar ke dekhiye.": "One tap on the phone. Enter the rate or move an order on the workshop board, and the website and the customer's WhatsApp update. This app really works; click around.",
  "Owner app": "Owner app", "Customer app": "Customer app",
  "Rate screen:": "Rate screen:", "subah ek baar 24K, 22K, 18K, silver": "24K, 22K, 18K and silver, once each morning",
  "Karigar board:": "Workshop board:", "design, casting, polish, ready": "design, casting, polish, ready",
  "Balance + pickup:": "Balance + pickup:", "ready hote hi UPI link": "payment link as soon as it's ready",
  "Customer app:": "Customer app:", "rate, designs, apna order, payment": "rates, designs, their order, payment",
  "Har tarah ka jeweller · India se Dubai, London, New York": "Every kind of jeweller · India, Dubai, London, New York",
  "Rate batana aasaan hai.": "Quoting the rate is easy.",
  "Asli mushkilein ye hain.": "These are the real problems.",
  "Purane sone ki bahas, karigar ka hisaab, girvi, gaayab piece, cash ke niyam. Apni dukaan ka type chuniye, uski 3 sabse badi mushkilein aur har ek ka chalta hua hal dekhiye.": "Old-gold arguments, workshop accounts, gold loans, missing pieces, cash rules. Pick your kind of shop to see its three hardest problems and a working fix for each.",
  "Demo numbers. Niyam (tax, cash limit, KYC) aasaan karke dikhaye hain; asli setup aapke CA / lawyer ke saath final hota hai. India ke rate upar owner app se aate hain.": "Demo numbers. Tax, cash-limit and KYC rules are simplified; the real setup is finalised with your accountant or lawyer. India rates come from the owner app above.",
  "Purani WordPress / Shopify website?": "Old WordPress / Shopify website?",
  "Plugin ka jhanjhat band.": "No more plugin headaches.",
  "Apni coded website, apna admin panel.": "Your own coded website and admin panel.",
  "Aapki abhi ki website ko poori tarah custom code mein dobara banate hain: aapke design, aapke products, aapka data. Admin panel se koi bhi badlav khud kijiye, aur gold rate apne aap sync hokar har product ka price badal deta hai.": "We rebuild your current website in fully custom code: your design, your products, your data. Change anything yourself from the admin panel, and the gold rate syncs automatically to reprice every product.",
  "Abhi: WordPress / Shopify": "Now: WordPress / Shopify",
  "Website 5–8 second mein khulti hai, customer chala jaata hai": "Pages take 5–8 seconds to load and customers leave",
  "Gold rate badla toh 200 products ka price haath se": "Gold moves and 200 prices are changed by hand",
  "Plugin update hua, website toot gayi": "A plugin updates and the site breaks",
  "Har feature ke liye alag app, alag monthly fees": "A separate app and monthly fee for every feature",
  "Theme jaisi har doosri dukaan ki, waisi aapki": "Same theme as every other shop",
  "Stock khatam, phir bhi website pe \"Buy now\"": "Sold out, but the site still says \"Buy now\"",
  "Revamp ke baad: fully coded": "After the rebuild: fully coded",
  "1 second mein khulti hai, phone pe app jaisi": "Loads in about a second and feels like an app on phones",
  "Gold rate auto-sync:": "Gold rate auto-sync:",
  "IBJA, MCX, metals API ya supplier se. Har product ka price khud": "from IBJA, MCX, a metals API or your supplier. Every price updates itself",
  "Stock sync:": "Stock sync:", "counter pe bika, website pe turant update": "sold at the counter, updated online instantly",
  "Admin panel:": "Admin panel:", "product, photo, banner, offer, rate: sab khud badliye, developer ki zaroorat nahi": "products, photos, banners, offers, rates: change it all yourself, no developer needed",
  "Aapka design, aapka code, aapka data. Koi plugin fees nahi": "Your design, your code, your data. No plugin fees",
  "Purane URL wahi rehte hain (301 redirect), Google ranking safe": "Old URLs keep working (301 redirects), so Google rankings are safe",
  "Purana data import": "Import your old data", "Products, photos, customers, orders: WooCommerce / Shopify se seedha": "Products, photos, customers, orders: straight from WooCommerce / Shopify",
  "Naya design + admin": "New design + admin", "Aapki dukaan ki pehchaan, preview link pe dekhte rahiye": "Built around your brand; watch progress on a preview link",
  "Rate + stock sync": "Rate + stock sync", "Rate source aur billing/stock software se jod dete hain": "Connected to your rate source and billing / stock software",
  "Live, bina downtime": "Live with no downtime", "Same domain, same URLs, Google ranking safe": "Same domain, same URLs, rankings safe",
  "Apni website ka link bhejiye": "Send us your website link",
  "Demo mein rate simulated hai. Asli setup mein aapka chuna hua licensed source / API, aur aapke billing software ka stock.": "Rates in this demo are simulated. The real setup uses the licensed source or API you choose and stock from your billing software.",
  "Poora system, screen by screen": "The whole system, screen by screen",
  "6 cheezein jo": "6 things that",
  "roz ka time bachati hain": "save time every day",
  "Subah ek baar 24K, 22K, 18K aur silver ka rate. Rate badle toh ek tap mein naya.": "24K, 22K, 18K and silver once each morning. Rate moves? One tap.",
  "Rate auto-reply": "Rate auto-reply",
  "WhatsApp pe \"rate\" likhe, aaj ka rate turant. Making aur GST alag likha hota hai.": "Someone types \"rate\" on WhatsApp and gets today's rate instantly, with making and GST shown separately.",
  "Har design ka photo aur weight. Customer photo bheje, aaj ke rate pe andaaza price.": "Photo and weight for every design. A customer sends a photo and gets an estimate at today's rate.",
  "Har order ka stage ek screen pe: design, casting, polish, ready.": "Every order's stage on one screen: design, casting, polish, ready.",
  "Customer updates": "Customer updates",
  "Order ke time number liya, har stage pe customer ko WhatsApp update.": "Number taken at order time; WhatsApp update at every stage.",
  "Balance + pickup": "Balance + pickup",
  "Ready hote hi balance ka UPI link aur pickup ka time.": "Payment link for the balance and pickup time as soon as it's ready.",
  "Chhoti shop ke budget mein.": "Priced for small shops.",
  "Bina lambe contract.": "No long contracts.",
  "Ek baar setup, phir chhota monthly. Jo chahiye wahi lijiye, baad mein upgrade kijiye.": "One-time setup, then a small monthly fee. Take only what you need and upgrade later.",
  "WhatsApp Business ke message charges Meta leta hai, actual pe. Domain (.in / .com) actual pe, lagbhag ₹800–1,200 saal. Prices GST alag.": "WhatsApp Business message charges are billed by Meta at cost. Domain (.in / .com) at cost, about ₹800–1,200 a year. Prices exclude GST.",
  "Ye demo aapki shop ke naam se,": "This demo, under your shop's name,",
  "7 din mein.": "in 7 days.",
  "15 minute ki call pe screen share karke poora system dikha deta hoon. Aapke rate, aapke designs, aapka naam.": "On a 15-minute call I'll walk you through the whole system on screen share: your rates, your designs, your name.",
  "ek demo shop hai. Rate, designs aur orders sample hain.": "is a demo shop. Rates, designs and orders are samples.",
  "Website + app by": "Website + app by",
  "Drag karke ghumaiye": "Drag to rotate",
  "📄 Poori details PDF mein": "📄 Full details (PDF)",
  "Poora WhatsApp automation dekhiye: 9 asli chat →": "See the full WhatsApp automation: 9 real chats →",
  "📄 Saare plans aur poora system PDF mein (14 page)": "📄 All plans and the full system as a PDF (14 pages, in Hinglish)",
  // attributes
  "Kuch bhi likhiye, jaise: rate": "Type anything, e.g. rate",
  "Aaj vs system ke saath": "Today vs with the system",
};

function translatePage() {
  document.documentElement.lang = "en";
  document.title = document.documentElement.dataset.enTitle || "Swarnika Jewellers · Demo website + app";
  // pages can carry their own English next to the Hinglish
  for (const el of document.querySelectorAll("[data-en]")) el.innerHTML = el.dataset.en;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement.closest("script,style,svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n; (n = walk.nextNode());) {
    const key = n.nodeValue.replace(/\s+/g, " ").trim();
    if (key && DICT[key] !== undefined) {
      const lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
      n.nodeValue = lead + DICT[key] + tail;
    }
  }
  for (const el of document.querySelectorAll("[placeholder],[aria-label]")) {
    for (const a of ["placeholder", "aria-label"]) { const v = el.getAttribute(a); if (v && DICT[v]) el.setAttribute(a, DICT[v]); }
  }
}

// the nav switch
function mountSwitch() {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  const sw = document.createElement("div");
  sw.className = "lang-sw";
  sw.setAttribute("role", "group");
  sw.setAttribute("aria-label", "Language");
  sw.innerHTML = `<button data-lang="hi" class="${LANG === "hi" ? "on" : ""}">Hinglish</button><button data-lang="en" class="${LANG === "en" ? "on" : ""}">English</button>`;
  nav.insertBefore(sw, nav.querySelector(".btn"));
  sw.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || b.dataset.lang === LANG) return;
    localStorage.setItem("lang", b.dataset.lang);
    const u = new URL(location.href);
    u.searchParams.delete("lang");
    location.replace(u.toString());
  });
}

if (LANG === "en") translatePage();
mountSwitch();
