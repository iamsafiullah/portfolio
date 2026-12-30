/* Safi Ullah portfolio — chat assistant
   Runs entirely in the browser on GitHub Pages: no server, no paid API.
   Answers come from the packages, FAQ and experience already published on the site.
   Leads go to Safi by email (Web3Forms) and by a one-tap WhatsApp message. */
(function () {
  "use strict";
  if (window.__saChatLoaded) return;
  window.__saChatLoaded = true;

  var CFG = {
    owner: "Safi",
    brand: "Safi's Assistant",
    whatsapp: "971562221544",
    email: "safiorakzai007@gmail.com",
    web3formsKey: "f597f9e5-c5ea-4a63-9950-d14dc57005e3",
    site: "https://iamsafiullah.github.io/portfolio/"
  };

  /* ---------------------------------------------------------------- content */

  var PKG = {
    seo: {
      title: "SEO & AI Search (monthly)",
      tiers: [
        {
          id: "seo-basic", name: "Basic SEO", price: "AED 800/month",
          points: ["Technical SEO audit", "On-page optimization (up to 10 pages)", "Google Business Profile setup", "Monthly ranking report"]
        },
        {
          id: "seo-growth", name: "Growth SEO", price: "AED 1,800/month", popular: true,
          points: ["Everything in Basic", "Content strategy & 4 articles a month", "Local + AI search (GEO/AEO) optimization", "Bi-weekly reports"]
        },
        {
          id: "seo-full", name: "Full SEO", price: "AED 3,500/month",
          points: ["Everything in Growth", "Conversion rate optimization", "Schema & Core Web Vitals work", "Weekly reports and strategy calls"]
        }
      ],
      note: "Billed monthly. Rankings take time and no position is guaranteed."
    },
    web: {
      title: "Web development (one-time)",
      tiers: [
        {
          id: "web-business", name: "Business Website", price: "AED 800 one-time",
          points: ["Up to 5 pages", "Mobile-friendly design", "On-page SEO basics and speed setup", "WhatsApp and contact form", "Delivered in about 1-2 weeks"]
        },
        {
          id: "web-pro", name: "Professional Website", price: "AED 1,600 one-time", popular: true,
          points: ["Up to 10 pages (WordPress or custom)", "Custom design", "Technical SEO, schema and GA4 analytics", "Bilingual (English/Arabic) on request", "30 days of support after launch"]
        },
        {
          id: "web-shop", name: "E-commerce Store", price: "AED 2,200 one-time",
          points: ["Shopify or WooCommerce", "Up to 50 products set up", "Payment and shipping setup", "Product-page SEO and tracking", "30 days of support after launch"]
        }
      ],
      note: "Domain, hosting and premium plugins are billed at cost. Larger scopes are quoted separately."
    },
    ads: {
      title: "Paid ads (monthly)",
      tiers: [
        {
          id: "ads-google", name: "Google Ads", price: "AED 600/month",
          points: ["Account setup and keyword research", "1-2 campaigns", "Conversion tracking (GA4/GTM)", "Monthly report"]
        },
        {
          id: "ads-both", name: "Google + Meta Ads", price: "AED 1,200/month", popular: true,
          points: ["Google and Meta campaigns", "Ad copy and creative direction", "Retargeting setup", "Bi-weekly optimization and report"]
        },
        {
          id: "ads-full", name: "Full Ads Management", price: "AED 2,200/month",
          points: ["Multi-channel campaign management", "A/B testing and landing-page advice", "Looker Studio dashboard", "Weekly reports and calls"]
        }
      ],
      note: "Ad spend goes to Google/Meta directly and is not included in the fee."
    }
  };

  var BIZ = ["Restaurant / Café", "Clinic / Healthcare", "Real estate", "Salon / Spa", "Retail / E-commerce", "Uniforms / Industrial", "Business services", "Other"];

  /* --------------------------------------------------------------- utilities */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function has(re, s) { return re.test(s); }
  function money(tier) { return tier.price; }
  function tierList(group) {
    return PKG[group].tiers.map(function (t) { return t.name + " - " + t.price; }).join(" · ");
  }
  function bullets(tier) {
    return "<ul>" + tier.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
  }
  function waLink(text) {
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text || "");
  }
  function mailLink(subject, body) {
    return "mailto:" + CFG.email + "?subject=" + encodeURIComponent(subject || "Website enquiry") +
      "&body=" + encodeURIComponent(body || "");
  }
  function stripCardNumbers(s) {
    return String(s || "").replace(/\b(?:\d[ -]?){13,19}\b/g, "[removed]");
  }
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s.trim()); }
  function isPhone(s) {
    var digits = s.replace(/[^\d]/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }

  /* -------------------------------------------------------------- intents */

  var INTENTS = [
    { id: "price", re: /\b(price|prices|pricing|cost|costs|how much|rate|rates|charges?|fees?|budget|quote|kitna|kitne|qeemat|qimat|paise|paisa)\b/i },
    { id: "seo", re: /\b(seo|search engine|rank(ing)?|google (page|ranking|rank)|organic)\b/i },
    { id: "ads", re: /\b(ads?|adwords|ppc|google ads|meta ads|facebook ads|instagram ads|campaigns?)\b/i },
    { id: "website", re: /\b(website|web ?site|web design|web development|landing page|shopify|wordpress|woocommerce|online store|e-?commerce)\b/i },
    { id: "ai", re: /\b(ai search|chatgpt|geo|aeo|ai overviews?|perplexity|gemini)\b/i },
    { id: "proof", re: /\b(results?|proof|case stud\w*|portfolio|examples?|clients?|who (have|has) (you|he) worked|experience)\b/i },
    { id: "time", re: /\b(how long|timeline|how soon|kitna time|kitne din|duration|delivery time|weeks?|months?)\b/i },
    { id: "guarantee", re: /\b(guarantee|guaranteed|promise|number one|no\. ?1|#1|first page|top of google)\b/i },
    { id: "payment", re: /\b(pay|payment|payments|card|visa|mastercard|cash|bank transfer|invoice|deposit|advance|instal?ments?)\b/i },
    { id: "human", re: /\b(human|real person|talk to|speak to|call me|whatsapp|phone|contact (him|safi)|safi)\b/i },
    { id: "arabic", re: /\b(arabic|عربي|العربية|urdu|hindi)\b/i },
    { id: "location", re: /\b(where|based|location|office|abu dhabi|dubai)\b/i },
    { id: "lead", re: /\b(take my details|my details|contact me|call me|get in touch|send (it|this) to (safi|him)|pass my|share my)/i },
    { id: "greet", re: /^(hi+|hello+|hey+|salam|assalam\w*|as-?salam\w*|aoa|hy|good (morning|afternoon|evening)|hola)\b/i },
    { id: "thanks", re: /\b(thanks?|thank you|thx|shukriya|jazak\w*|ok thanks)\b/i },
    { id: "bye", re: /\b(bye|goodbye|khuda hafiz|see you|that'?s all)\b/i }
  ];
  function classify(text) {
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i].re.test(text)) return INTENTS[i].id;
    }
    return null;
  }

  function detectCity(t) {
    var s = t.toLowerCase();
    if (/abu ?dhabi|abudhabi|au ?h\b|mussafah|musaffah/.test(s)) return "Abu Dhabi";
    if (/dubai/.test(s)) return "Dubai";
    if (/sharjah|ajman|ras al|fujairah|umm al|al ain/.test(s)) return "Another emirate";
    if (/qatar|doha|saudi|riyadh|jeddah|kuwait|bahrain|oman|muscat|pakistan|uk|usa|canada|europe|outside/.test(s)) return "Outside the UAE";
    if (/\buae\b|united arab/.test(s)) return "UAE";
    return null;
  }
  function detectSite(t) {
    var s = t.toLowerCase();
    if (/\b(no|not yet|none|nahi|nhi|nothing)\b/.test(s)) return false;
    if (/\b(yes|yeah|yep|haan|han|already|have one|we have|i have)\b/.test(s)) return true;
    if (/https?:\/\/|www\.|\.(com|ae|net|org|io|co)\b/.test(s)) return true;
    return null;
  }
  function detectNeed(t) {
    var s = t.toLowerCase();
    if (/both|everything|full package|seo.*(and|plus|\+).*(website|site)|website.*(and|plus|\+).*seo/.test(s)) return "combo";
    if (/not sure|don'?t know|unsure|pata nahi|samajh nahi|help me (decide|choose)/.test(s)) return "unsure";
    if (/ads?|ppc|adwords|google ads|meta ads|facebook ads|instagram ads/.test(s)) return "ads";
    if (/seo|rank|search engine|google page|organic/.test(s)) return "seo";
    if (/website|web ?site|web design|web dev|landing page|shopify|wordpress|store|e-?commerce/.test(s)) return "web";
    return null;
  }

  /* ------------------------------------------------------------ recommendation */

  function recommend() {
    var biz = (state.biz || "").toLowerCase();
    var city = state.city || "";
    var competitive = /restaurant|clinic|real estate|salon|retail|e-?commerce/.test(biz) || city === "Dubai";
    var ecom = /retail|e-?commerce|store|shop/.test(biz);

    if (state.need === "web") {
      if (ecom) return PKG.web.tiers[2];
      if (competitive || state.hasSite === false && /clinic|real estate|business/.test(biz)) return PKG.web.tiers[1];
      return state.hasSite === false ? PKG.web.tiers[1] : PKG.web.tiers[0];
    }
    if (state.need === "ads") {
      if (ecom) return PKG.ads.tiers[1];
      return state.hasSite === false ? PKG.ads.tiers[0] : PKG.ads.tiers[1];
    }
    if (state.need === "seo") {
      if (ecom && competitive) return PKG.seo.tiers[2];
      if (competitive) return PKG.seo.tiers[1];
      return PKG.seo.tiers[1];
    }
    // unsure: no site yet -> build one first; otherwise SEO
    if (state.hasSite === false) return ecom ? PKG.web.tiers[2] : PKG.web.tiers[1];
    return competitive ? PKG.seo.tiers[1] : PKG.seo.tiers[0];
  }
  function groupOf(tier) {
    if (PKG.seo.tiers.indexOf(tier) > -1) return "seo";
    if (PKG.web.tiers.indexOf(tier) > -1) return "web";
    return "ads";
  }

  /* ------------------------------------------------------------------- DOM */

  var root, log, input, form, fab, panel, opened = false, busy = false;
  var queue = Promise.resolve();

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function build() {
    fab = el("button", "", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-4.1-1L3 20l1.2-4.3A8.4 8.4 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/></svg><span class="saFabLabel">Ask my assistant</span><span class="saFabDot"></span>');
    fab.id = "saChatFab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Open chat assistant");
    fab.addEventListener("click", toggle);

    panel = el("div", "");
    panel.id = "saChat";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat with Safi's assistant");
    panel.innerHTML =
      '<div class="saHead">' +
        '<div class="saAvatar">S</div>' +
        '<div class="saHeadTxt"><b>' + esc(CFG.brand) + '</b><span>Instant answers · Safi on WhatsApp</span></div>' +
        '<a class="saWa" href="' + waLink("Hi Safi, I'm on your portfolio site.") + '" target="_blank" rel="noopener" aria-label="Message Safi on WhatsApp"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.7-.8-1.9-.9-.3-.1-.5-.2-.7.1s-.8 1-1 1.2c-.2.2-.4.3-.7.1a7.6 7.6 0 0 1-2.2-1.4 8.3 8.3 0 0 1-1.5-1.9c-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5s0-.4 0-.6l-.9-2.1c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.1.2 2 3.3 5 4.5 1.8.7 2.5.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg></a>' +
        '<button class="saClose" type="button" aria-label="Close chat">&times;</button>' +
      '</div>' +
      '<div class="saLog" id="saLog" role="log" aria-live="polite" aria-atomic="false"></div>' +
      '<form class="saForm" id="saForm" autocomplete="off">' +
        '<input id="saInput" type="text" placeholder="Type your message…" aria-label="Your message" maxlength="600">' +
        '<button type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button>' +
      '</form>' +
      '<div class="saFoot">Automated assistant, replies from Safi\'s published packages. No payment is taken on this site.</div>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    log = panel.querySelector("#saLog");
    input = panel.querySelector("#saInput");
    form = panel.querySelector("#saForm");

    panel.querySelector(".saClose").addEventListener("click", close);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      input.value = "";
      send(v);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && opened) close();
    });
    window.addEventListener("scroll", refreshQuiet, { passive: true, capture: true });
    window.addEventListener("resize", refreshQuiet);
  }

  function open() {
    refreshQuiet();
    if (!opened) {
      opened = true;
      panel.classList.add("saOpen");
      fab.classList.remove("hasNews");
      requestAnimationFrame(function () { panel.classList.add("saIn"); });
      if (!state.started) { state.started = true; start(); }
      setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 240);
    }
  }
  function close() {
    opened = false;
    setTimeout(refreshQuiet, 360);
    panel.classList.remove("saIn");
    setTimeout(function () { panel.classList.remove("saOpen"); }, 340);
    fab.focus();
  }
  function toggle() { opened ? close() : open(); }

  // On phones the button steps aside while the hero's own buttons are on screen,
  // so it never sits on top of "See packages" or "More about me".
  function refreshQuiet() {
    if (!fab) return;
    var cta = document.querySelector(".hero-cta");
    var mobile = window.matchMedia("(max-width: 991px)").matches;
    var hide = false;
    if (cta && mobile && !opened) {
      var r = cta.getBoundingClientRect();
      // only step aside while the hero buttons actually share the bottom-right corner
      hide = r.bottom > window.innerHeight - 100 && r.top < window.innerHeight;
    }
    fab.classList.toggle("saQuiet", hide);
  }

  /* --------------------------------------------------------------- messages */

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }
  function addRow(who, html) {
    var row = el("div", "saRow" + (who === "me" ? " saMe" : ""));
    var b = el("div", "saBubble", html);
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
    return b;
  }
  function clearChips() {
    var c = log.querySelectorAll(".saChips");
    for (var i = 0; i < c.length; i++) c[i].remove();
  }
  function chips(list) {
    clearChips();
    var wrap = el("div", "saChips");
    list.forEach(function (label) {
      var b = el("button", "saChip", esc(label));
      b.type = "button";
      b.addEventListener("click", function () {
        clearChips();
        send(label);
      });
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    scrollDown();
  }
  function typing() {
    panel.classList.add("saBusy");
    var row = el("div", "saRow");
    var b = el("div", "saBubble", '<span class="saTyping"><i></i><i></i><i></i></span>');
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
    return row;
  }

  /* say([{t:"html", chips:[...], wait:ms, actions:[...]}]) — queued, sequential */
  function say(parts) {
    if (!Array.isArray(parts)) parts = [parts];
    parts.forEach(function (p) {
      queue = queue.then(function () {
        return new Promise(function (resolve) {
          var t = typing();
          var wait = p.wait != null ? p.wait : Math.min(1100, 320 + String(p.t || "").length * 9);
          setTimeout(function () {
            t.remove();
            panel.classList.remove("saBusy");
            var b = addRow("bot", p.t || "");
            if (p.actions) {
              var wrap = el("div", "saActions");
              p.actions.forEach(function (a) {
                var node = el(a.href ? "a" : "button", "saBtn" + (a.cls ? " " + a.cls : ""), a.label);
                if (a.href) { node.href = a.href; node.target = "_blank"; node.rel = "noopener"; }
                else {
                  node.type = "button";
                  node.addEventListener("click", function () { wrap.remove(); send(a.send || a.label); });
                }
                wrap.appendChild(node);
              });
              b.appendChild(wrap);
            }
            if (p.chips) chips(p.chips);
            resolve();
          }, wait);
        });
      });
    });
    return queue;
  }

  /* --------------------------------------------------------------- dialogue */

  var state = {
    started: false, need: null, biz: null, city: null, hasSite: null,
    name: null, company: null, contact: null, contactKind: null,
    pick: null, notes: [], transcript: [], sent: false, waiting: null
  };

  function remember(who, text) {
    state.transcript.push((who === "me" ? "Visitor: " : "Assistant: ") + String(text).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (state.transcript.length > 40) state.transcript.shift();
  }

  function start() {
    say([
      {
        t: "Hi, I'm " + esc(CFG.owner) + "'s assistant. I can explain what he does, tell you what it costs, and pass your details straight to him.<br>What do you need help with?",
        chips: ["A new website", "SEO / Google ranking", "Google or Meta Ads", "Not sure yet"]
      }
    ]);
    state.waiting = "need";
  }

  function askBiz() {
    state.waiting = "biz";
    return say([{ t: "Got it. What kind of business is it?", chips: BIZ }]);
  }
  function askCity() {
    state.waiting = "city";
    return say([{ t: "Which city are you in?", chips: ["Abu Dhabi", "Dubai", "Another emirate", "Outside the UAE"] }]);
  }
  function askSite() {
    state.waiting = "site";
    return say([{ t: "Do you already have a website?", chips: ["Yes, I have one", "No, nothing yet"] }]);
  }

  function showRecommendation() {
    var tier = recommend();
    state.pick = tier;
    var g = groupOf(tier);
    var why = state.need === "web"
      ? "For a " + (state.biz || "business").toLowerCase() + " in " + (state.city || "the UAE") + ", this is the package that fits."
      : state.need === "ads"
        ? "This is the ads package that fits a " + (state.biz || "business").toLowerCase() + "."
        : "For " + (state.biz || "your business").toLowerCase() + " in " + (state.city || "the UAE") + ", this is where I'd start.";

    state.waiting = "confirm";
    say([
      {
        t: "Based on that, I'd suggest <b>" + esc(tier.name) + "</b> — <b>" + esc(money(tier)) + "</b>." + bullets(tier) + why +
          '<span class="saSmall">' + esc(PKG[g].note) + " Prices exclude VAT where applicable.</span>",
        chips: ["Sounds good", "Show me a cheaper option", "I need a bigger scope", "I have a question"]
      }
    ]);
  }

  function cheaper() {
    var g = groupOf(state.pick);
    var list = PKG[g].tiers;
    var i = list.indexOf(state.pick);
    var tier = list[Math.max(0, i - 1)];
    state.pick = tier;
    state.waiting = "confirm";
    say([{
      t: "The lighter option is <b>" + esc(tier.name) + "</b> — <b>" + esc(money(tier)) + "</b>." + bullets(tier) +
        '<span class="saSmall">Same service, smaller scope. ' + esc(PKG[g].note) + "</span>",
      chips: ["Sounds good", "I need a bigger scope", "I have a question"]
    }]);
  }
  function bigger() {
    var g = groupOf(state.pick);
    var list = PKG[g].tiers;
    var i = list.indexOf(state.pick);
    var tier = list[Math.min(list.length - 1, i + 1)];
    state.pick = tier;
    state.waiting = "confirm";
    say([{
      t: "Then <b>" + esc(tier.name) + "</b> — <b>" + esc(money(tier)) + "</b> is the better fit." + bullets(tier) +
        '<span class="saSmall">' + esc(PKG[g].note) + "</span>",
      chips: ["Sounds good", "Show me a cheaper option", "I have a question"]
    }]);
  }

  function askName() {
    state.waiting = "name";
    say([{ t: "Great. What's your name?" }]);
  }
  function askCompany() {
    state.waiting = "company";
    say([{ t: "And the business name? (Type \"skip\" if you'd rather not say.)" }]);
  }
  function askContact() {
    state.waiting = "contact";
    say([{ t: "Last one — the best WhatsApp number or email for Safi to reply to?" }]);
  }

  function confirmLead() {
    state.waiting = "send";
    var lines = [
      "<b>Name:</b> " + esc(state.name || "-"),
      "<b>Business:</b> " + esc(state.company || "-"),
      "<b>City:</b> " + esc(state.city || "-"),
      "<b>Needs:</b> " + esc(labelNeed()),
      "<b>Recommended:</b> " + esc(state.pick ? state.pick.name + " (" + state.pick.price + ")" : "-"),
      "<b>Contact:</b> " + esc(state.contact || "-")
    ];
    say([{
      t: "Here's what I'll send to Safi:<br>" + lines.join("<br>") +
        '<span class="saSmall">He replies on WhatsApp or email, usually the same day.</span>',
      chips: ["Yes, send it", "Start over"]
    }]);
  }

  function labelNeed() {
    return state.need === "web" ? "New website" : state.need === "seo" ? "SEO / Google ranking"
      : state.need === "ads" ? "Google / Meta ads" : state.need === "combo" ? "Website + SEO" : "Not sure yet";
  }

  function summaryText() {
    var lines = [
      "New lead from the portfolio chat",
      "Name: " + (state.name || "-"),
      "Business: " + (state.company || "-"),
      "City: " + (state.city || "-"),
      "Needs: " + labelNeed(),
      "Recommended: " + (state.pick ? state.pick.name + " - " + state.pick.price : "-"),
      "Contact: " + (state.contact || "-")
    ];
    if (state.notes.length) lines.push("Notes: " + state.notes.join(" | "));
    return stripCardNumbers(lines.join("\n"));
  }

  function transcriptText() {
    return stripCardNumbers(state.transcript.join("\n")).slice(-1600);
  }

  function sendLead() {
    state.sent = true;
    state.waiting = null;
    var body = summaryText();
    var tr = transcriptText();
    var done = function (ok) {
      say([{
        t: (ok ? "&#10003; Sent to Safi." : "I couldn't send that automatically just now — tap below and it goes straight to him.") +
          "<br>He'll come back to you on " + esc(state.contact || "WhatsApp") + "." +
          '<span class="saSmall">Nothing was charged. Payment is only ever agreed directly with Safi.</span>',
        actions: [
          { label: "Send on WhatsApp", cls: "saWa", href: waLink(body + "\n\n---\n" + tr) },
          { label: "Email instead", cls: "saGhost", href: mailLink("Website enquiry from " + (state.name || "a visitor"), body + "\n\n" + tr) }
        ],
        chips: ["Ask something else"]
      }]);
      if (window.gtag) { try { window.gtag("event", "chat_lead", { need: labelNeed(), pkg: state.pick ? state.pick.id : "" }); } catch (e) {} }
    };

    if (!CFG.web3formsKey) { done(false); return; }

    var payload = {
      access_key: CFG.web3formsKey,
      subject: "Portfolio chat lead — " + labelNeed() + " — " + (state.company || state.name || "visitor"),
      from_name: (state.name || "Portfolio visitor") + " (chat assistant)",
      name: state.name || "",
      business: state.company || "",
      city: state.city || "",
      needs: labelNeed(),
      recommended_package: state.pick ? state.pick.name + " - " + state.pick.price : "",
      contact: state.contact || "",
      notes: state.notes.join(" | "),
      message: body + "\n\nConversation:\n" + tr,
      botcheck: false
    };
    if (isEmail(state.contact || "")) payload.email = state.contact;

    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (timer) clearTimeout(timer);
      done(!!(j && j.success));
    }).catch(function () {
      if (timer) clearTimeout(timer);
      done(false);
    });
  }

  /* ------------------------------------------------------------- free text */

  function answerIntent(id, raw) {
    switch (id) {
      case "price":
        return say([{
          t: "His published prices:<br><b>SEO & AI Search</b> (monthly): " + esc(tierList("seo")) +
            "<br><b>Websites</b> (one-time): " + esc(tierList("web")) +
            "<br><b>Paid ads</b> (monthly): " + esc(tierList("ads")) +
            '<span class="saSmall">Prices exclude VAT where applicable. Ad spend goes to Google/Meta directly. Domain and hosting are billed at cost.</span>' +
            "<br>Which one are you thinking about?",
          chips: ["Website", "SEO", "Ads", "Not sure yet"]
        }]);
      case "seo":
        state.need = "seo"; state.waiting = "biz";
        return say([{
          t: "SEO here means getting your business found on Google <i>and</i> in AI answers (ChatGPT, Perplexity, Google AI Overviews) — technical fixes, on-page work, Google Business Profile and content. Three monthly packages: " +
            esc(tierList("seo")) + '. <span class="saSmall">Rankings take time (usually 3-6 months) and no position is guaranteed.</span><br>What kind of business is it?',
          chips: BIZ
        }]);
      case "ads":
        state.need = "ads"; state.waiting = "biz";
        return say([{
          t: "He runs Google Ads and Meta Ads: setup, keyword research, conversion tracking and ongoing optimization. Packages: " +
            esc(tierList("ads")) + '. <span class="saSmall">Ad spend is paid to Google/Meta directly and is not part of the fee.</span><br>What kind of business is it?',
          chips: BIZ
        }]);
      case "website":
        state.need = "web"; state.waiting = "biz";
        return say([{
          t: "He builds WordPress, Shopify and custom sites — mobile-friendly, fast, SEO-ready, with WhatsApp and a contact form. Packages: " +
            esc(tierList("web")) + '. <span class="saSmall">Domain, hosting and premium plugins are billed at cost.</span><br>What kind of business is it?',
          chips: BIZ
        }]);
      case "ai":
        return say([{
          t: "That's GEO and AEO — making your business show up in AI answers and voice search, not only in the blue links. It's built into <b>Growth SEO</b> (AED 1,800/month) and above, and it's part of what he writes about on the blog.<br>Want me to suggest a package?",
          chips: ["Yes, suggest one", "See all prices"]
        }]);
      case "proof":
        return say([{
          t: "He works with 247 Uniforms (Abu Dhabi), Tasreea Business Center, Trendy by AD, Holly Holistic (Dubai), Scenic Tours Dubai and others — sites he built and now runs SEO for. The portfolio page has the Search Console and PageSpeed reports for them.<br>Want to see packages, or shall I take your details?",
          chips: ["See packages", "Take my details"]
        }]);
      case "time":
        return say([{
          t: "A <b>Business Website</b> is delivered in about 1-2 weeks. SEO is ongoing: usually 3-6 months before meaningful movement, faster on low-competition keywords. Ads start showing within days of launch.<br>Which one do you need?",
          chips: ["Website", "SEO", "Ads"]
        }]);
      case "guarantee":
        return say([{
          t: "No — and anyone who guarantees a #1 ranking is not being straight with you. He works on the things that move rankings (technical, content, local, AI search) and reports what changed every month. No position is guaranteed.<br>Want to talk about your site?",
          chips: ["Yes, take my details", "See packages"]
        }]);
      case "payment":
        return say([{
          t: "Nothing is paid on this site, and please don't send card details here. Packages are quoted in AED; payment and invoicing are agreed directly with Safi once the scope is clear.",
          chips: ["See packages", "Take my details"]
        }]);
      case "human":
        return say([{
          t: "You can message him directly on WhatsApp, or I can take your details and he'll come back to you.",
          actions: [{ label: "Open WhatsApp", cls: "saWa", href: waLink("Hi Safi, I'm on your portfolio site and would like to talk.") }],
          chips: ["Take my details"]
        }]);
      case "arabic":
        return say([{
          t: "He works in English, Urdu and Hindi. Websites can be built bilingual (English/Arabic) on request — that's included in the <b>Professional Website</b> package.",
          chips: ["See packages", "Take my details"]
        }]);
      case "location":
        return say([{
          t: "He's based in Abu Dhabi and works with businesses across the UAE and Qatar, remotely or on site in Abu Dhabi and Dubai.<br>Where are you based?",
          chips: ["Abu Dhabi", "Dubai", "Another emirate", "Outside the UAE"]
        }]);
      case "lead":
        if (state.pick) { askName(); return say([]); }
        if (!state.need || state.need === "unsure") {
          state.waiting = "need";
          return say([{ t: "Happy to. First — what do you need help with?", chips: ["A new website", "SEO / Google ranking", "Google or Meta Ads", "Not sure yet"] }]);
        }
        if (!state.biz) { askBiz(); return say([]); }
        if (!state.city) { askCity(); return say([]); }
        if (state.hasSite === null) { askSite(); return say([]); }
        askName();
        return say([]);
      case "greet":
        return say([{
          t: "Hello! What can I help you with?",
          chips: ["A new website", "SEO / Google ranking", "Google or Meta Ads", "Just a question"]
        }]);
      case "thanks":
        return say([{ t: "Any time. If you want Safi to look at your project, I can pass your details to him.", chips: ["Take my details", "I'm done"] }]);
      case "bye":
        return say([{ t: "Thanks for stopping by. If you need anything later, I'm right here.", chips: ["Take my details"] }]);
      default:
        return null;
    }
  }

  function reask(w) {
    if (w === "name") return say([{ t: "So — what's your name?" }]);
    if (w === "company") return say([{ t: "And the business name? (Type \"skip\" to leave it.)" }]);
    if (w === "contact") return say([{ t: "Just need the WhatsApp number or email for Safi to reply to." }]);
    if (w === "site") return say([{ t: "Back to it — do you already have a website?", chips: ["Yes, I have one", "No, nothing yet"] }]);
    if (w === "city") return say([{ t: "Which city are you in?", chips: ["Abu Dhabi", "Dubai", "Another emirate", "Outside the UAE"] }]);
    if (w === "biz") return say([{ t: "What kind of business is it?", chips: BIZ }]);
    if (w === "need") return say([{ t: "What do you need help with?", chips: ["A new website", "SEO / Google ranking", "Google or Meta Ads", "Not sure yet"] }]);
    if (w === "confirm") return say([{ t: "Does that package work for you?", chips: ["Sounds good", "Show me a cheaper option", "I need a bigger scope"] }]);
    return null;
  }

  function send(text) {
    if (busy) return;
    text = String(text).slice(0, 600);
    var low = text.toLowerCase();
    addRow("me", esc(text));
    remember("me", text);
    clearChips();

    // 1. slot capture takes priority when we are waiting for a value
    var handled = captureSlot(text);
    if (handled) return;

    // 2. intents
    if (/^(just )?(a )?question$|just asking|ask a question/i.test(low)) {
      say([{ t: "Go ahead — ask anything about his services, prices or how he works." }]);
      return;
    }

    var id = classify(text);
    if (id === "payment") { state.notes.push("asked about payment"); }
    var before = state.waiting;
    var flow = answerIntent(id, text);
    if (flow) {
      if (id === "greet" || id === "thanks" || id === "bye") return;
      if (state.waiting === before) reask(before);
      return;
    }

    // 3. fallback
    say([{
      t: "I didn't quite catch that. I can talk about websites, SEO, Google/Meta ads and prices — or pass your details to Safi.",
      chips: ["See prices", "Take my details", "Open WhatsApp"]
    }]);
  }

  function captureSlot(text) {
    var t = text.trim();
    var low = t.toLowerCase();

    // a real question beats a slot answer: answer it, then ask the question again
    var askish = /[?？]\s*$/.test(t) || /^(what|how|why|when|where|who|which|do|does|did|can|could|is|are|will|kitna|kitne|kya|kaise|kab)\b/i.test(t);
    if (askish && ["biz", "city", "name", "company"].indexOf(state.waiting) > -1) {
      var w = state.waiting;
      var qi = classify(t);
      if (qi && answerIntent(qi, t)) { if (state.waiting === w) reask(w); return true; }
      say([{ t: "Good question — Safi can answer that properly. I can take your details and he'll reply, or ask me something about the services and prices." }]);
      return true;
    }

    if (state.waiting === "need") {
      var n = detectNeed(low);
      if (/just a question|ask|question/.test(low)) {
        state.waiting = "need";
        say([{ t: "Go ahead — ask me anything about his services, prices or how he works." }]);
        return true;
      }
      state.need = n || "unsure";
      askBiz();
      return true;
    }

    if (state.waiting === "biz") {
      state.biz = t.length > 60 ? t.slice(0, 60) : t;
      askCity();
      return true;
    }

    if (state.waiting === "city") {
      state.city = detectCity(t) || t.slice(0, 40);
      askSite();
      return true;
    }

    if (state.waiting === "site") {
      var s = detectSite(low);
      if (s === null) {
        say([{ t: "Just so I get it right — do you already have a website?", chips: ["Yes, I have one", "No, nothing yet"] }]);
        return true;
      }
      state.hasSite = s;
      if (state.need === "combo") {
        state.need = "web";
        state.notes.push("wants website + SEO");
      }
      showRecommendation();
      return true;
    }

    if (state.waiting === "confirm") {
      if (/cheap|lower|small|less|budget|kam/.test(low)) { cheaper(); return true; }
      if (/bigger|more|grow|scale|full|everything|advanced/.test(low)) { bigger(); return true; }
      if (/question|ask|but |however|what |how |why /.test(low)) {
        var q = classify(low);
        if (q && answerIntent(q, t)) return true;
        say([{ t: "Sure — ask away. Or say <b>Sounds good</b> and I'll take your details for Safi." }]);
        return true;
      }
      if (/yes|sound|good|ok|okay|fine|perfect|haan|han|theek|go ahead|proceed/.test(low)) { askName(); return true; }
      // anything else: treat as a question about the recommendation
      var q2 = classify(low);
      if (q2 && answerIntent(q2, t)) return true;
      askName();
      return true;
    }

    if (state.waiting === "name") {
      var nm = t.replace(/^(my name is|i am|i'm|this is|naam)\s+/i, "").replace(/[.!]+$/, "");
      if (nm.length > 40) nm = nm.slice(0, 40);
      state.name = nm.charAt(0).toUpperCase() + nm.slice(1);
      askCompany();
      return true;
    }

    if (state.waiting === "company") {
      state.company = /^(skip|no|nahi|nhi|-)$/i.test(low) ? "" : t.slice(0, 60);
      askContact();
      return true;
    }

    if (state.waiting === "contact") {
      if (isEmail(t)) { state.contact = t; state.contactKind = "email"; confirmLead(); return true; }
      if (isPhone(t)) {
        state.contact = t.replace(/\s+/g, " ").trim();
        state.contactKind = "phone";
        confirmLead();
        return true;
      }
      if (/whatsapp|phone|email|number/.test(low) && t.split(" ").length <= 6) {
        say([{ t: "I just need the number or the email address itself — for example <b>+971 50 123 4567</b> or <b>you@company.ae</b>." }]);
        return true;
      }
      // maybe it's a question; otherwise take it as a note plus contact
      var q3 = classify(low);
      if (q3 && answerIntent(q3, t)) return true;
      say([{ t: "That doesn't look like a number or an email. Could you type the WhatsApp number or the email address?" }]);
      return true;
    }

    if (state.waiting === "send") {
      if (/yes|send|ok|okay|haan|han|theek|go|sure/.test(low)) { sendLead(); return true; }
      if (/start over|restart|no|change/.test(low)) {
        state.need = state.biz = state.city = state.hasSite = state.name = state.company = state.contact = state.pick = null;
        state.notes = [];
        say([{ t: "No problem, let's start again. What do you need help with?", chips: ["A new website", "SEO / Google ranking", "Google or Meta ads", "Not sure yet"] }]);
        state.waiting = "need";
        return true;
      }
      sendLead();
      return true;
    }

    return false;
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    if (document.getElementById("saChat")) return;
    build();

    refreshQuiet();

    var params = new URLSearchParams(location.search);
    if (params.get("chat") === "open" || params.get("chat") === "demo") open();
    if (params.get("chat") === "demo") demo();

    // gentle nudge: a green dot after the visitor has been reading for a while
    setTimeout(function () { if (!opened) fab.classList.add("hasNews"); }, 18000);
  }

  // scripted conversation for previews only (?chat=demo)
  function demo() {
    queue = queue.then(function () {
      var script = [
        ["A new website", null],
        ["Restaurant / Café", null],
        ["Dubai", null],
        ["No, nothing yet", null]
      ];
      var chain = Promise.resolve();
      script.forEach(function (s) {
        chain = chain.then(function () {
          return new Promise(function (r) { setTimeout(function () { addRow("me", esc(s[0])); remember("me", s[0]); clearChips(); captureSlot(s[0]); r(); }, 900); });
        });
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
