import { priceScope, estimatePrice, formatPriceRange, priceLabel, priceScopeNote } from "./pricing.mjs";
import { scopeQuestion } from "./consultation-scope.mjs";
const copy = {
  sk: {
    eyebrow: "AI PROJEKTOVÝ KONZULTANT / 01",
    hero1: "Váš web.",
    hero2: "Nové možnosti.",
    subtitle:
      "Získajte konkrétny plán webu, odporúčané funkcie a orientačnú investíciu pre váš projekt.",
    signal1: "Bez registrácie",
    signal2: "Nezáväzný návrh",
    signal3: "Cca 2–3 minúty",
    studioLabel: "DIGITÁLNE ŠTÚDIO",
    private: "Kontaktné údaje až na konci. Žiadne záväzky.",
    direct: "Kontaktujte ma ↗",
    prototype: "Izolovaný prototyp · bez ostrého odosielania",
    liveFooter: "Bezplatná AI konzultácia · kontaktné údaje až na konci",
    leadPrivacy: "Vaše meno, e-mail a zadanie použijem na vybavenie dopytu. Prevádzkovateľ: Oliver Libič. Po odoslaní sa uložia do oddelenej databázy Cloudflare v EÚ a doručia mi e-mailom. O prístup, opravu alebo vymazanie údajov môžete požiadať na libic.oliver@gmail.com.",
    dataNotice: "Nevkladajte dôverné ani osobné údaje do opisu projektu. Na vytvorenie konceptu používame zadané odpovede a verejný obsah webu. Kontakt mi odovzdáte až po potvrdení. Používame anonymné denné súčty krokov bez identifikátorov návštevníkov.",
    demo: "KONCEPT / DEMO",
    live: "AI KONZULTÁCIA",
    startTitle: "Začnime vaším webom.",
    startText: "Zadajte jeho adresu, alebo spoločne navrhneme úplne nový web.",
    url: "Adresa vášho webu",
    get: "Analyzovať môj web ↗",
    existingTitle: "Čo chcete na webe zmeniť?",
    existingSub: "Preskúmam domovskú stránku a až štyri relevantné verejné podstránky. Stačí vybrať, čo chcete dosiahnuť.",
    existingNotes: "Čo chcete zmeniť alebo zachovať? (nepovinné)",
    existingPlaceholder: "Napr. zastaraný dizajn, málo dopytov, zachovať referencie…",
    existingFinish: "Zanalyzovať web ↗",
    existingLoading: "Načítavam domovskú stránku a dostupné podstránky, pripravujem odporúčania podľa vašej priority.",
    existingResult: "Analýza vášho webu.",
    reviewFallbackNote: "Načítali sme verejné HTML. AI návrh sa nepodarilo vygenerovať; pozrite si overiteľné zistenia a všeobecné návrhy.",
    strengths: "Čo je dobré",
    opportunities: "Čo sa oplatí zlepšiť",
    observed: "Čo som našiel na webe",
    existingPriceNote: "Cena závisí od počtu stránok, aktuálneho systému a reálneho rozsahu zmien. Určím ju po upresnení, nie odhadom naslepo.",
    noWeb: "Zatiaľ nemám web",
    step1: "Aký projekt plánujete?",
    step1sub: "Vyberte typ riešenia. Detaily doladíme spolu.",
    step2: "Čo má váš web dosiahnuť?",
    step2sub: "Doplňte len to, čo viete. Túto časť môžete preskočiť.",
    business: "Čomu sa venujete a kto je váš zákazník? (nepovinné)",
    businessPlaceholder:
      "Napr. interiérové štúdio pre klientov, ktorí rekonštruujú bývanie…",
    step3: "Čo bude web potrebovať?",
    step3sub: "Vyberte funkcie, ktoré dávajú zmysel, alebo pokračujte bez výberu.",
    languages: "Jazyky webu",
    step4: "Akú investíciu plánujete?",
    step4sub: "Nepovinné. Pomôže nám to navrhnúť primeraný rozsah.",
    deadline: "Preferovaný termín",
    scopeQuestionLabel: "UPRESNENIE PROJEKTU / NEPOVINNÉ",
    scopeQuestionHint: "Pomôže pripraviť plán podľa vášho reálneho rozsahu. Pokojne preskočte.",
    launchPhase: "01 / Potrebné na spustenie",
    optionalPhase: "02 / Voliteľné vylepšenie neskôr",
    optionalNote: "Rozšírenie podľa potreby, nie podmienka spustenia.",
    phaseTitle: "Ako bude realizácia prebiehať",
    phasePlan: "01 · Upresnenie rozsahu a obsahu",
    phaseBuild: "02 · Návrh, vývoj a testovanie",
    phaseLaunch: "03 · Spustenie a odovzdanie",
    next: "Pokračovať →",
    back: "← Späť",
    finish: "Zobraziť môj návrh ↗",
    choose: "Vyberte aspoň jednu možnosť.",
    notSpecified: "Nezadané",
    invalidURL: "Zadajte platnú verejnú HTTPS adresu.",
    resultsLabel: "VÁŠ PERSONALIZOVANÝ KONCEPT",
    resultTitle: "Odporúčaný plán pre váš web.",
    findings: "01 / ZISTENIA",
    direction: "02 / ODPORÚČANÉ RIEŠENIE",
    steps: "03 / KONKRÉTNE ODPORÚČANIA",
    context: "01 / VÝCHODISKÁ PROJEKTU",
    nextReview: "Najprv si upresníme rozsah a priority; nejde o záväznú cenovú ponuku.",
    investment: "ORIENTAČNÁ INVESTÍCIA",
    nonbinding: "Odhad podľa rozsahu, nie záväzná ponuka.",
    leadCTA: "Odoslať dopyt ↗",
    restart: "Začať odznova",
    demoNote:
      "DEMO: výsledok je ilustračný, zadaný web sa v tomto náhľade nekontroluje. Žiadne dáta neodosielame.",
    limitNote:
      "Denný limit AI bol dosiahnutý. Stále môžete získať návrh z vašich odpovedí a poslať mi dopyt.",
    unavailable:
      "AI analýza momentálne nie je dostupná. Pokračujeme návrhom založeným na vašich odpovediach, nie na kontrole webu.",
    consultNote: "Web sa nepodarilo overiť. Odporúčanie vychádza z vášho zadania, nie z kontroly stránky.",
    newConsultNote: "AI návrh nového webu podľa zadaných požiadaviek.",
    liveNote:
      "Analýza dostupného verejného obsahu. Nehodnotíme vizuálnu kvalitu ani výkon bez merania.",
    leadTitle: "Dajme návrhu reálnu podobu.",
    leadIntro: "Skontrolujte krátky brief a doplňte kontakt.",
    name: "Vaše meno",
    email: "Firemný email",
    consent:
      "Súhlasím s použitím zadania a kontaktných údajov na vybavenie môjho dopytu.",
    leadDemo: "V deme ostanú údaje iba v tomto prehliadači; nič sa neodosiela.",
    send: "Odoslať zadanie ↗",
    simulate: "Simulovať odoslanie ↗",
    done: "Zadanie je pripravené.",
    doneDemo: "Toto je ukážka. Nič nebolo odoslané ani uložené na serveri.",
    doneLive:
      "Dopyt je prijatý. Ozvem sa vám čo najskôr.",
    donePending:
      "Zadanie evidujeme, ale odoslanie notifikačného e-mailu zatiaľ nie je potvrdené.",
    copy: "Skopírovať brief",
    copied: "Brief skopírovaný.",
    copyError: "Skopírujte brief manuálne zo zobrazeného textu.",
    working: "Pripravujem váš návrh…",
    loadingText: "Spracúvam vaše odpovede a pripravujem konkrétne odporúčania pre váš projekt.",
    loadingWait: "Môže to chvíľu trvať. Stránku netreba obnovovať.",
    loadingLong: "Model ešte pracuje. Výsledok zobrazím hneď, ako bude pripravený.",
    elapsed: "Uplynulo",
    clarification: "04 / ČO DOLADÍME PRED REALIZÁCIOU",
    verification: "Pred pokračovaním dokončite overenie.",
    sendError:
      "Zadanie sa nepodarilo prijať. Skopírujte zadanie a kontaktujte ma priamo.",
  },
  en: {
    eyebrow: "AI PROJECT CONSULTANT / 01",
    hero1: "Your website.",
    hero2: "New possibilities.",
    subtitle:
      "Get an actionable website plan, recommended features and an indicative investment for your project.",
    signal1: "No registration",
    signal2: "No commitment",
    signal3: "About 2–3 minutes",
    studioLabel: "DIGITAL STUDIO",
    private: "Contact details at the end. No obligations.",
    direct: "Contact me ↗",
    prototype: "Isolated prototype · no real submissions",
    liveFooter: "Free AI consultation · contact details only at the end",
    leadPrivacy: "I use your name, email and brief to respond to your inquiry. Controller: Oliver Libič. After submission, they are stored in a separate Cloudflare EU database and emailed to me. You can request access, correction or deletion at libic.oliver@gmail.com.",
    dataNotice: "Do not enter confidential or personal data in the project description. Your answers and public website content are used to generate a concept. Your contact details reach me only after you confirm. Anonymous daily step counts use no visitor identifiers.",
    demo: "CONCEPT / DEMO",
    live: "AI CONSULTATION",
    startTitle: "Let’s start with your website.",
    startText: "Enter its address, or let’s design a new one together.",
    url: "Website address",
    get: "Analyze my website ↗",
    existingTitle: "What would you like to change?",
    existingSub: "I’ll inspect your homepage and up to four relevant public subpages. Just choose your priority.",
    existingNotes: "What should change or stay? (optional)",
    existingPlaceholder: "E.g. outdated design, few inquiries, keep case studies…",
    existingFinish: "Analyze website ↗",
    existingLoading: "I’m reading the homepage and available subpages, then preparing recommendations around your priority.",
    existingResult: "Your website analysis.",
    reviewFallbackNote: "We retrieved the public HTML. AI recommendations could not be generated; here are observable findings and general suggestions.",
    strengths: "What’s working",
    opportunities: "What could be improved",
    observed: "What I found on the site",
    existingPriceNote: "The cost depends on page count, existing software and the scope of changes. I’ll estimate it after clarifying the scope, not guess.",
    noWeb: "I don’t have a website yet",
    step1: "What are you building?",
    step1sub: "Pick the type of project. We’ll refine the details together.",
    step2: "What should your website achieve?",
    step2sub: "Add only what you know. You may skip this step.",
    business: "What do you do and who is your customer? (optional)",
    businessPlaceholder: "E.g. an interior studio helping homeowners renovate…",
    step3: "What does your website need?",
    step3sub: "Choose the features that make sense, or continue without selecting any.",
    languages: "Website languages",
    step4: "What investment do you have in mind?",
    step4sub: "Optional. This helps suggest a suitable scope.",
    deadline: "Preferred timeline",
    scopeQuestionLabel: "PROJECT DETAILS / OPTIONAL",
    scopeQuestionHint: "This helps tailor the plan to your actual scope. Feel free to skip.",
    launchPhase: "01 / Required for launch",
    optionalPhase: "02 / Optional, for a later phase",
    optionalNote: "An extension if needed, not a launch requirement.",
    phaseTitle: "How the project will run",
    phasePlan: "01 · Confirm scope and content",
    phaseBuild: "02 · Design, build and test",
    phaseLaunch: "03 · Launch and handover",
    next: "Continue →",
    back: "← Back",
    finish: "Show my concept ↗",
    choose: "Choose at least one option.",
    notSpecified: "Not specified",
    invalidURL: "Enter a valid public HTTPS address.",
    resultsLabel: "YOUR PERSONALIZED CONCEPT",
    resultTitle: "Your recommended website plan.",
    findings: "01 / FINDINGS",
    direction: "02 / RECOMMENDED SOLUTION",
    steps: "03 / SPECIFIC RECOMMENDATIONS",
    context: "01 / PROJECT CONTEXT",
    nextReview: "We’ll first clarify the scope and priorities; this is not a binding quote.",
    investment: "ESTIMATED INVESTMENT",
    nonbinding: "Scope-based estimate, not a binding quote.",
    leadCTA: "Send inquiry ↗",
    restart: "Start over",
    demoNote:
      "DEMO: illustrative results, no real website analysis in this preview. Nothing is submitted.",
    limitNote:
      "The daily AI limit has been reached. You can still get a scope-based concept and send me your brief.",
    unavailable:
      "AI analysis is unavailable. This concept uses your answers, not a website review.",
    consultNote:
      "AI concept based on your answers; the website was not verified.",
    liveNote:
      "Based on available public content. Visual quality and speed were not measured.",
    leadTitle: "Let’s make the concept real.",
    leadIntro: "Review your brief and add your contact details.",
    name: "Your name",
    email: "Business email",
    consent:
      "I agree to the use of my brief and contact details to respond to my inquiry.",
    leadDemo:
      "In demo mode your information stays in this browser; nothing is sent.",
    send: "Submit my brief ↗",
    simulate: "Simulate submission ↗",
    done: "Your brief is ready.",
    doneDemo: "This is a demo. Nothing was sent or saved to a server.",
    doneLive:
      "Your inquiry has been received. I’ll be in touch as soon as possible.",
    donePending:
      "Your brief is recorded; the email notification is not yet confirmed.",
    copy: "Copy brief",
    copied: "Brief copied.",
    copyError: "Please copy the displayed brief manually.",
    working: "Preparing your project plan…",
    loadingText: "I’m processing your answers and preparing practical recommendations for your project.",
    loadingWait: "This may take a moment. No need to refresh.",
    loadingLong: "The model is still working. Your result will appear as soon as it is ready.",
    elapsed: "Elapsed",
    clarification: "04 / WHAT TO CLARIFY BEFORE BUILDING",
    verification: "Complete verification before continuing.",
    sendError:
      "Could not receive the brief. Copy it and contact me directly.",
  },
};
const choices = {
  reviewIntent: [
    ["design", "Vizuálny redesign", "Visual redesign"],
    ["rebuild", "Kompletná prerábka webu", "Complete website rebuild"],
    ["improve", "Vylepšenie funkcií alebo dopytov", "Improve functionality or inquiries"],
    ["review", "Nechám si poradiť", "Help me decide"],
  ],
  type: [
    ["website", "Firemný web", "Business website"],
    ["shop", "E-shop", "Online store"],
    ["landing", "Landing page", "Landing page"],
    ["app", "Webová aplikácia", "Web app"],
  ],
  goal: [
    ["leads", "Viac dopytov", "More inquiries"],
    ["booking", "Rezervácie", "Bookings"],
    ["sales", "Predaj", "Sales"],
    ["brand", "Prémiová prezentácia", "Premium brand"],
  ],
  features: [
    ["portfolio", "Portfólio / referencie", "Portfolio / cases"],
    ["forms", "Dopyt / rezervácia", "Inquiry / booking"],
    ["catalog", "Katalóg / predaj", "Catalog / sales"],
    ["automation", "AI / automatizácia", "AI / automation"],
    ["basic", "Zatiaľ stačí jednoduchý web", "Simple website for now"],
  ],
  languages: [
    ["sk", "Slovenčina", "Slovak"],
    ["en", "Slovenčina + angličtina", "Slovak + English"],
    ["other", "Viac jazykov", "More languages"],
    ["unknown", "Zatiaľ neviem", "Not sure yet"],
  ],
  budget: [
    ["under2", "Do 2 000 €", "Up to €2,000"],
    ["2to4", "2 000–4 000 €", "€2,000–4,000"],
    ["4to8", "4 000–8 000 €", "€4,000–8,000"],
    ["8plus", "8 000 € a viac", "€8,000+"],
    ["unknown", "Zatiaľ neviem", "Not sure yet"],
  ],
  deadline: [
    ["month", "Do mesiaca", "Within a month"],
    ["quarter", "1–3 mesiace", "1–3 months"],
    ["flex", "Flexibilný", "Flexible"],
    ["unknown", "Zatiaľ neviem", "Not sure yet"],
  ],
};
let lang =
    new URLSearchParams(location.search).get("lang") === "en" ? "en" : "sk",
  step = new URLSearchParams(location.search).get("start") === "new" ? 1 : 0,
  config = { mode: "demo" },
  out = null,
  accessToken = "",
  widget = null,
  leadId = null,
  leadEmailStatus = "pending";
let funnelStarted=false;
function markFunnelStart(){
  if(funnelStarted||config.mode!=="live"||config.privateSandbox)return;
  funnelStarted=true;
  fetch("./api/funnel-start",{method:"POST",credentials:"omit",cache:"no-store",mode:"same-origin",referrerPolicy:"no-referrer",keepalive:true}).catch(()=>{});
}
const fresh = () => ({
  url: "",
  type: "",
  reviewIntent: "",
  goal: [],
  business: "",
  scopeQuestion: "",
  scopeAnswer: "",
  features: [],
  languages: "unknown",
  budget: "unknown",
  deadline: "unknown",
});
let state = fresh();
const $ = (s) => document.querySelector(s),
  t = (k) => copy[lang][k],
  label = (key, value) =>
    choices[key].find((x) => x[0] === value)?.[lang === "sk" ? 1 : 2] || value;
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null)
      node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}
function tr(root = document) {
  root.querySelectorAll("[data-i]").forEach((x) => {
    x.textContent = t(x.dataset.i);
  });
  $("#demo-badge").textContent = config.privateSandbox ? (lang === "sk" ? "SÚKROMNÝ TEST / AI" : "PRIVATE TEST / AI") : t(config.mode === "live" ? "live" : "demo");
  if(config.privateSandbox) document.querySelectorAll('[data-i="prototype"]').forEach(x=>x.textContent=lang==="sk"?"Súkromný test · používajte iba fiktívne údaje":"Private test · use synthetic data only");
  if(config.mode==="live" && !config.privateSandbox) document.querySelectorAll('[data-i="prototype"]').forEach(x=>x.textContent=t("liveFooter"));
  document.documentElement.lang = lang;
  const portfolioLink = $("#portfolio-link");
  if(portfolioLink && config.mode==="live" && !config.privateSandbox) {
    portfolioLink.href = lang === "en" ? "https://oliverlibic.dev/en/" : "https://oliverlibic.dev/";
  }
  if (portfolioLink && document.body.dataset.integratedPreview === "1") {
    portfolioLink.href = lang === "en" ? "/en/" : "/";
    portfolioLink.setAttribute(
      "aria-label",
      lang === "en"
        ? "Back to Oliver Libič portfolio"
        : "Späť na portfólio Olivera Libiča",
    );
  }
  $("#sk").setAttribute("aria-pressed", String(lang === "sk"));
  $("#en").setAttribute("aria-pressed", String(lang === "en"));
}
function notify(s = "") {
  $("#status").textContent = s;
}
function field(k, kind, placeholder, value, fn, extra = {}) {
  const input = el(kind, {
    ...extra,
    placeholder,
    value,
    oninput: (e) => fn(e.target.value),
  });
  if (kind === "textarea") input.value = value;
  return el("label", { class: "field" }, t(k), input);
}
function buttons(key, multi = false) {
  return el(
    "div",
    { class: "option-grid" },
    choices[key].map(([value, sk, en]) => {
      const input = el("input", {
        type: multi ? "checkbox" : "radio",
        name: key,
        value,
        checked: multi ? state[key].includes(value) : state[key] === value,
        onchange: () => {
          if (multi) {
            state[key] = input.checked
              ? [...new Set([...state[key], value])]
              : state[key].filter((x) => x !== value);
          } else state[key] = value;
        },
      });
      return el("label", { class: "option" }, input, lang === "sk" ? sk : en);
    }),
  );
}
const button = (txt, fn, klass = "primary") =>
  el("button", { class: klass, type: "button", text: txt, onclick: fn });
function title(k, sub) {
  return [
    el("h2", { id: "screen-title", text: t(k) }),
    el("p", { class: "muted", text: t(sub) }),
  ];
}
function actions(next) {
  return el(
    "div",
    { class: "actions" },
    button(
      t("back"),
      () => {
        step--;
        render();
      },
      "secondary",
    ),
    button(t(step === 4 ? "finish" : "next"), next),
  );
}
function render() {
  notify();
  accessToken = "";
  if(widget !== null && window.turnstile) { try { window.turnstile.remove(widget); } catch {} }
  widget = null;
  const screen = $("#screen");
  screen.replaceChildren();
  const existing = !!state.url;
  $("#progress-label").textContent = existing && step > 0 ? "01 / 01" : step === 0 ? "00 / 04" : step <= 4 ? `0${step} / 04` : "04 / 04";
  $(".progress").dataset.step = String(existing && step > 0 ? 4 : Math.min(step, 4));
  if (step === 0) {
    const input = field(
      "url",
      "input",
      "www.example.sk",
      state.url,
      (v) => (state.url = v),
      { type: "url", autocomplete: "url", maxlength: "1500" },
    );
    const go = () => {
      let u = state.url.trim();
      if (!u.includes("://")) u = "https://" + u;
      try {
        const p = new URL(u);
        if (
          p.protocol !== "https:" ||
          p.username ||
          p.password ||
          !p.hostname.includes(".") ||
          p.hostname.includes(":") ||
          p.port ||
          /^\d+\.\d+\.\d+\.\d+$/.test(p.hostname) ||
          /(^|\.)(localhost|local|internal|lan|home|invalid|test|onion|arpa|workers\.dev|pages\.dev|cloudflareaccess\.com)$/i.test(p.hostname) || p.hostname.endsWith(".")
        )
          throw 0;
        const url = p.origin + "/";
        state = {...fresh(), url, type:"website"};
        step = 1;
        render();
      } catch {
        notify(t("invalidURL"));
      }
    };
    input.querySelector("input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
    });
    screen.append(
      ...title("startTitle", "startText"),
      input,
      el(
        "div",
        { class: "entry-actions" },
        button(t("get"), go),
        button(
          t("noWeb"),
          () => {
            if (state.url) state = fresh();
            state.url = "";
            step = 1;
            render();
          },
          "secondary",
        ),
      ),
    );
  } else if (step === 1 && state.url) {
    screen.append(
      ...title("existingTitle", "existingSub"),
      buttons("reviewIntent"),
      field("existingNotes", "textarea", t("existingPlaceholder"),state.business,v=>state.business=v,{maxlength:"800"})
    );
    if(config.mode==="live") {
      screen.append(el("p",{class:"small",text:t("dataNotice")}),el("div",{class:"challenge",id:"challenge"}));
    }
    screen.append(el("div",{class:"actions"},
      button(t("back"),()=>{step=0;render()},"secondary"),
      button(t("existingFinish"),()=>{
        if(!state.reviewIntent)return notify(t("choose"));
        state.type="website";
        markFunnelStart();
        generate();
      })
    ));
    if(config.mode==="live") mountChallenge("analyze");
  } else if (step === 1) {
    screen.append(
      ...title("step1", "step1sub"),
      buttons("type"),
      actions(() => {
        if (!state.type) return notify(t("choose"));
        markFunnelStart();
        step++;
        render();
      }),
    );
  } else if (step === 2) {
    screen.append(
      ...title("step2", "step2sub"),
      buttons("goal", true),
      field(
        "business",
        "textarea",
        t("businessPlaceholder"),
        state.business,
        (v) => (state.business = v),
        { maxlength: "800" },
      ),
      actions(() => {
        step++;
        render();
      }),
    );
  } else if (step === 3) {
    screen.append(
      ...title("step3", "step3sub"),
      buttons("features", true),
      el("p", { class: "field", text: t("languages") }),
      buttons("languages"),
      actions(() => {
        step++;
        render();
      }),
    );
  } else if (step === 4) {
    const q=scopeQuestion(state,lang);
    if(state.scopeQuestion!==q.key){state.scopeQuestion=q.key;state.scopeAnswer="";}
    const answer=el("textarea",{maxlength:500,placeholder:q.placeholder,oninput:e=>state.scopeAnswer=e.target.value});
    answer.value=state.scopeAnswer;
    screen.append(
      ...title("step4", "step4sub"),
      el("div",{class:"scope-question"},el("div",{class:"scope-kicker",text:t("scopeQuestionLabel")}),el("label",{class:"field"},q.label,answer),el("p",{class:"small",text:t("scopeQuestionHint")})),
      buttons("budget"),
      el("p", { class: "field", text: t("deadline") }),
      buttons("deadline"),
    );
    if (config.mode === "live") {
      screen.append(el("p",{class:"small",text:t("dataNotice")}));
      screen.append(el("div", { class: "challenge", id: "challenge" }));
    }
    screen.append(actions(generate));
    if (config.mode === "live") mountChallenge("analyze");
  } else if (step === 5) {
    screen.append($("#result-template").content.cloneNode(true));
    tr(screen);
    if(state.url && state.reviewIntent) { $("#screen-title").removeAttribute("data-i"); $("#screen-title").textContent=t("existingResult"); }
    $("#mode-note").textContent = t(
      out.mode === "live"
        ? out.reviewed
          ? "liveNote"
          : state.url ? "consultNote" : "newConsultNote"
        : out.mode === "limit"
          ? "limitNote"
          : out.mode === "fallback"
            ? out.reviewed ? "reviewFallbackNote" : "unavailable"
            : "demoNote",
    );
    const f = $("#findings");
    if (!out.reviewed) {
      $("#findings-label").removeAttribute("data-i");
      $("#findings-label").textContent = t("context");
      f.append(el("div", { class: "finding" },
        el("strong", { text: state.reviewIntent ? label("reviewIntent",state.reviewIntent) : label("type", state.type) }),
        el("span", { text: [state.business.trim(), ...state.goal.map(x => label("goal",x)), ...state.features.map(x => label("features",x))].filter(Boolean).join(" · ") || (lang === "sk" ? "Doplňujúce požiadavky zatiaľ nie sú určené." : "Additional requirements have not been specified.") })));
    } else {
      const groups=[["strength","strengths"],["opportunity","opportunities"],["observation","observed"]];
      for(const [kind,key] of groups) {
        const list=out.findings.filter(x=>(x.kind||"observation")===kind);
        if(!list.length)continue;
        if(state.reviewIntent) f.append(el("h4",{class:"plan-phase",text:t(key)}));
        for(const item of list)f.append(el("div",{class:"finding"},el("strong",{text:item.title}),el("span",{text:item.evidence})));
      }
    }
    $("#direction").textContent = out.direction;
    const steps = out.steps?.length === 4 ? out.steps : scopeSteps(state);
    const scope = $("#scope-steps");
    scope.append(el("h4",{class:"plan-phase",text:t("launchPhase")}));
    steps.forEach((item, index) => {
      if(index===3)scope.append(el("h4",{class:"plan-phase later",text:t("optionalPhase")}),el("p",{class:"small",text:t("optionalNote")}));
      scope.append(el("div", {class:"scope-step"}, el("span",{class:"scope-number",text:String(index+1).padStart(2,"0")}),
        el("div",{},el("strong",{text:item.title}),el("p",{text:item.detail}))));
    });
    scope.append(el("div",{class:"implementation-phases"},el("h4",{text:t("phaseTitle")}),el("ol",{},...["phasePlan","phaseBuild","phaseLaunch"].map(k=>el("li",{text:t(k)})))));
    if (out.clarification) {
      $("#scope-steps").after(el("h3",{text:t("clarification")}),el("p",{class:"clarification",text:out.clarification}));
    }
    $("#price").textContent = out.price;
    const breakdown=el("div",{class:"pricing-breakdown"});
    for(const item of priceScope(state).items)breakdown.append(el("div",{class:"price-row"},el("span",{text:priceLabel(item.key,lang)}),el("strong",{text:formatPriceRange(item)})));
    breakdown.append(el("p",{class:"small price-note",text:state.reviewIntent?t("existingPriceNote"):priceScopeNote(lang)}));
    $("#price").after(breakdown);
    $("#to-lead").onclick = () => {
      step = 6;
      render();
    };
    $("#restart").onclick = reset;
  } else if (step === 6) {
    const name = field("name", "input", "", "", () => {}, {
      autocomplete: "name",
      maxlength: "100",
      required: true,
    });
    const email = field("email", "input", "", "", () => {}, {
      type: "email",
      autocomplete: "email",
      maxlength: "190",
      required: true,
    });
    const checked = el("input", { type: "checkbox", required: true });
    const form = el(
      "form",
      {
        onsubmit: async (e) => {
          e.preventDefault();
          if (!form.reportValidity()) return;
          if (config.mode === "live" && !accessToken)
            return notify(t("verification"));
          const details = {
            name: name.querySelector("input").value.trim(),
            email: email.querySelector("input").value.trim(),
            consent: checked.checked,
          };
          if (config.mode === "live") {
            leadId ||= crypto.randomUUID();
            const submit = form.querySelector("button[type=submit]");
            submit.disabled = true;
            try {
              const r = await fetch("./api/lead", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  input: state,
                  lang,
                  contact: details,
                  proposal: out,
                  token: accessToken,
                  leadId,
                }),
              });
              if (!r.ok) throw 0;
              const data = await r.json();
              if (!data.accepted) throw 0;
              leadEmailStatus = data.emailStatus;
            } catch {
              submit.disabled = false;
              notify(t("sendError"));
              resetChallenge();
              return;
            }
          }
          step = 7;
          render();
        },
      },
      name,
      email,
      el("label", { class: "agree" }, checked, t("consent")),
      config.mode==="live" && !config.privateSandbox ? el("p",{class:"small",text:t("leadPrivacy")}) : null,
      config.mode === "live"
        ? el("div", { class: "challenge", id: "challenge" })
        : el("p", { class: "notice", text: t("leadDemo") }),
      el(
        "div",
        { class: "actions" },
        button(
          t("back"),
          () => {
            step = 5;
            render();
          },
          "secondary",
        ),
        el("button", {
          class: "primary",
          type: "submit",
          text: t(config.mode === "live" ? "send" : "simulate"),
        }),
      ),
    );
    screen.append(
      ...title("leadTitle", "leadIntro"),
      el("div", { class: "summary", text: brief() }),
      form,
    );
    if (config.mode === "live") mountChallenge("lead");
  } else if (step === 7) {
    screen.append(
      ...title(
        "done",
        config.mode === "live"
          ? leadEmailStatus === "provider_accepted"
            ? "doneLive"
            : "donePending"
          : "doneDemo",
      ),
      el("div", { class: "summary", text: brief() }),
      el(
        "div",
        { class: "actions" },
        button(t("copy"), async () => {
          try {
            await navigator.clipboard.writeText(brief());
            notify(t("copied"));
          } catch {
            notify(t("copyError"));
          }
        }),
        button(t("restart"), reset, "secondary"),
      ),
    );
  }
  tr();
  screen.focus({ preventScroll: true });
}
function estimate() { return estimatePrice(state,lang); }
function scopeSteps(data) {
  const local = (sk,en) => lang === "sk" ? sk : en;
  const item = (sk,en,desc,descEn) => ({title:local(sk,en),detail:local(desc,descEn)});
  if(data.reviewIntent){
    const first=data.reviewIntent==="design"
      ? item("Zachovať funkcie, upraviť vzhľad","Keep functionality, refresh design","Spoločne určiť, čo má zostať; pripraviť nový vizuálny smer pre už existujúce stránky.","Agree what must stay, then design a refreshed visual direction for existing pages.")
      : data.reviewIntent==="rebuild"
      ? item("Inventúra a migrácia","Inventory and migration","Pred prerábkou zmapovať existujúce stránky, funkcie, odkazy a obsah, ktorý treba zachovať.","Map existing pages, functions, URLs and content that must survive before rebuilding.")
      : item("Overenie priorít","Confirm priorities","Overiť hlavný cieľ, cesty návštevníkov a existujúce funkcie pred rozhodnutím o zmene.","Confirm the main goal, customer journeys and current functionality before deciding what to change.");
    return [first,
      item("Konkrétne návrhy úprav","Targeted improvement plan","Podľa verejného obsahu a vašej priority určiť konkrétne sekcie a kroky; nevymýšľať nedostatky webu.","Use publicly available content and your priority to define specific changes; avoid inventing defects."),
      item("Otestovať a zachovať fungujúce prvky","Test and preserve existing features","Pred nasadením overiť mobil, dôležité odkazy, kontakt, existujúce funkcie a zachovanie URL.","Before launch verify mobile layout, key links, contact, existing functionality and URL continuity."),
      item("Voliteľné rozšírenia","Optional improvements","Po overení výsledkov rozhodnúť, či majú zmysel ďalšie funkcie.","After validation, decide whether any additional features are worthwhile.")
    ];
  }
  const base = {
    website: [
      item("Domovská stránka a hlavná ponuka","Homepage and core offer","Hneď nad prehybom vysvetliť službu, pre koho je určená a zobraziť hlavný kontakt.","Above the fold, explain the service, audience and primary contact action."),
      item("Služby a dôveryhodnosť","Services and credibility","Samostatné sekcie pre služby, referencie a často kladené otázky; každá smeruje na dopyt.","Create service, case study and FAQ sections, each with a path to inquiry."),
      item("Meranie dopytov","Inquiry measurement","Jednoduchý kontaktný formulár s potvrdením a meraním úspešných odoslaní.","Use a concise inquiry form with confirmation and successful-submission tracking.")],
    shop: [
      item("Kategórie a vyhľadávanie","Categories and search","Prehľadné kategórie, filtre podľa vlastností produktov a mobilné vyhľadávanie; rozsah podľa katalógu.","Build clear categories, product-attribute filters and mobile search, sized to the catalog."),
      item("Produkt a košík","Product and checkout","Detail s cenou, dostupnosťou, variantmi a dodaním; krátky nákup bez povinnej registrácie, ak platforma dovolí.","Show price, availability, variants and delivery on product pages; enable guest checkout if supported."),
      item("Objednávky a analytika","Orders and analytics","Potvrdenie objednávky, jasné platby a doprava; merať pridania do košíka a dokončené objednávky.","Confirm orders, clarify payment and delivery, and track add-to-cart and completed orders.")],
    landing: [
      item("Jeden cieľ stránky","One page goal","Hero s konkrétnou ponukou, benefitom a jedným hlavným tlačidlom; bez zbytočnej navigácie.","Hero with a specific offer, benefit and one primary action, without distracting navigation."),
      item("Dôkazy a odpovede","Proof and answers","Referencie, ukážka služby a odpovede na typické námietky pred formulárom.","Place testimonials, service examples and answers to common objections before the form."),
      item("Dopyt a meranie","Inquiry and tracking","Krátky formulár a potvrdenie; merať kliky a odoslania podľa kanála kampane.","Short form and confirmation; track clicks and submissions by campaign channel.")],
    app: [
      item("MVP a používateľské roly","MVP and user roles","Zadefinovať jeden hlavný pracovný proces, vstupy, výstupy a oprávnenia pred vývojom.","Define one core workflow, inputs, outputs and access roles before development."),
      item("Dáta a používateľské rozhranie","Data and interface","Navrhnúť dátový model a obrazovky pre najčastejšie úlohy vrátane chybových stavov.","Design the data model and screens for common tasks, including error states."),
      item("Overenie a prevádzka","Validation and operations","Otestovať roly, obnovu dát a celý proces na skúšobných záznamoch; potom spustiť pilot.","Test roles, data recovery and the complete workflow with synthetic records before a pilot.")],
  }[data.type] || [];
  const requirements=[];
  if(data.goal.includes("booking"))requirements.push(local("Rezervácie: dostupnosť, pravidlá termínov, potvrdenie a úprava rezervácie.","Booking: availability, booking rules, confirmation and rescheduling."));
  if(data.features.includes("automation"))requirements.push(local("Automatizácia: zmapovať zdroj údajov, prepojenie a chybové stavy.","Automation: map source data, integration and failure handling."));
  if(data.features.includes("catalog")&&data.type!=="shop")requirements.push(local("Katalóg: kategórie, polia a spôsob aktualizácie.","Catalog: categories, fields and update workflow."));
  if(["en","other"].includes(data.languages))requirements.push(local("Jazykové verzie: rovnaká štruktúra a preložené formuláre.","Languages: matching structure and translated forms."));
  if(requirements.length)base[2].detail += " "+requirements.join(" ");
  base.push(item("Vyhodnotenie a ďalšie vylepšenia","Review and future improvements","Po spustení vyhodnotiť reálne používanie a podľa výsledkov doplniť užitočné rozšírenia.","After launch, review real usage and prioritize improvements based on the results."));
  return base.slice(0,4);
}
function fallback(mode = "demo") {
  const isSk = lang === "sk",
    goal = state.goal.map((x) => label("goal", x)).join(", ");
  let findings;
  if (mode === "demo" && state.url)
    findings = [
      {
        title: isSk
          ? "Ukážka: jasná cesta k dopytu"
          : "Example: clear path to inquiries",
        evidence: isSk
          ? "Ilustračné odporúčanie: viditeľný primárny kontakt, nie tvrdenie o tomto webe."
          : "Illustrative recommendation: visible primary contact, not a finding about this website.",
      },
    ];
  else
    findings = [
      {
        title: isSk
          ? "Projekt bez overenej webovej analýzy"
          : "Project without verified website analysis",
        evidence: isSk
          ? "Vychádzame z vašich odpovedí, nie z kontroly stránky."
          : "Based on your answers, not a website inspection.",
      },
    ];
  return {
    mode,
    findings,
    direction: [
      state.reviewIntent ? label("reviewIntent",state.reviewIntent) : label("type", state.type),
      state.languages !== "unknown" ? label("languages", state.languages) : "",
      ...state.features.map(x => label("features", x)),
    ].filter(Boolean).join(" · ") + ". " + (goal
      ? (isSk ? "Hlavný cieľ: " : "Primary goal: ") + goal + "."
      : (isSk ? "Rozsah a ciele doladíme spoločne." : "We will refine the scope and goals together.")),
    steps: scopeSteps(state),
    price: estimate(),
  };
}
let generating = false;
async function generate() {
  if (generating) return;
  if (config.mode === "live" && !accessToken) return notify(t("verification"));
  generating = true;
  const token = accessToken;
  const screen = $("#screen");
  const started = Date.now();
  const elapsed = el("span",{class:"loading-elapsed",text:t("elapsed")+" 0 s"});
  const hint = el("p",{class:"loading-hint",text:t("loadingWait")});
  screen.setAttribute("aria-busy","true");
  screen.replaceChildren(el("div",{class:"loading-state",role:"status","aria-live":"polite"},
    el("div",{class:"loading-badge"},el("span",{class:"live-dot"}),lang==="sk"?"AI KONZULTÁCIA":"AI CONSULTATION"),
    el("h2",{id:"screen-title",text:t("working")}),
    el("p",{class:"muted",text:t(state.reviewIntent?"existingLoading":"loadingText")}),
    el("div",{class:"loading-bar",role:"progressbar","aria-label":t("working")},el("span",{})),
    elapsed,hint));
  notify("");
  $("#sk").disabled = $("#en").disabled = true;
  screen.scrollIntoView({block:"start",behavior:"instant"});
  const ticker = setInterval(()=>{
    const secs = Math.floor((Date.now()-started)/1000);
    elapsed.textContent=t("elapsed")+" "+secs+" s";
    if(secs>=12)hint.textContent=t("loadingLong");
  },1000);
  out = fallback(config.mode === "live" ? "fallback" : "demo");
  try {
    if (config.mode === "live") {
      const qa = config.privateSandbox ? new URLSearchParams(location.search).get("qa_model") : null;
      const r = await fetch("./api/analyze"+(qa==="glm"||qa==="gemma"||qa==="gpt"?"?qa_model="+qa:""), {
        method:"POST",headers:{"content-type":"application/json"},
        body: JSON.stringify({input:state,lang,token}),
        signal: AbortSignal.timeout(48000),
      });
      if(r.status===429)out=fallback("limit");
      else if(r.ok){
        const data=await r.json();
        if(data.mode==="live"&&Array.isArray(data.findings)&&Array.isArray(data.steps)&&data.steps.length===4) {
          out={...out,...data,price:estimate()};
        } else if(data.mode==="limit") out=fallback("limit");
        else if(data.mode==="fallback") out={...out,findings:Array.isArray(data.findings)?data.findings:out.findings,reviewed:!!data.reviewed};
      }
    }
  } catch {} finally {
    clearInterval(ticker);
    generating=false;
    screen.removeAttribute("aria-busy");
    $("#sk").disabled=$("#en").disabled=false;
    step=5;
    render();
    $("#screen").scrollIntoView({block:"start",behavior:"instant"});
  }
}
function brief() {
  return [
    state.url || (lang === "sk" ? "Nový web" : "New website"),
    state.reviewIntent ? label("reviewIntent",state.reviewIntent) : label("type", state.type),
    `${state.reviewIntent?t("existingNotes"):(lang === "sk" ? "Podnikanie" : "Business")}: ${state.business.trim() || t("notSpecified")}`,
    ...(state.scopeAnswer ? [`${scopeQuestion(state,lang).label}: ${state.scopeAnswer}`] : []),
    ...(!state.reviewIntent ? [
      `${lang === "sk" ? "Ciele" : "Goals"}: ${state.goal.map((x) => label("goal", x)).join(", ") || t("notSpecified")}`,
      `${lang === "sk" ? "Funkcie" : "Features"}: ${state.features.map((x) => label("features", x)).join(", ") || t("notSpecified")}`,
      `${t("languages")}: ${label("languages", state.languages)}`,
      `${lang === "sk" ? "Rozpočet klienta" : "Client budget"}: ${label("budget", state.budget)}`,
      `${t("deadline")}: ${label("deadline", state.deadline)}`
    ]:[]),
    `${t("investment")}: ${out.price}`,
    `${t("direction")}: ${out.direction}`,
    ...(out.steps || scopeSteps(state)).map((x) => `${x.title}: ${x.detail}`),
    ...(out.clarification ? [out.clarification] : []),
    ...out.findings.map((x) => `${x.title}: ${x.evidence}`),
  ].join("\n");
}
function reset() {
  funnelStarted=false;
  state = fresh();
  out = null;
  leadId = null;
  leadEmailStatus = "pending";
  step = 0;
  render();
}
function resetChallenge() {
  accessToken = "";
  if (widget !== null && window.turnstile) window.turnstile.reset(widget);
}
let challengeScript;
async function mountChallenge(action) {
  if(config.privateSandbox) {
    accessToken = "private-sandbox";
    const target = $("#challenge");
    if (target) target.textContent = lang === "sk" ? "Overené súkromným prihlásením." : "Verified with private sign-in.";
    return;
  }
  try {
    if (!challengeScript) {
      challengeScript = new Promise((res, rej) => {
        const s = el("script", {
          src: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
          async: true,
          onload: res,
          onerror: rej,
        });
        document.head.append(s);
      });
    }
    await challengeScript;
    const target = $("#challenge");
    if (!target) return;
    widget = window.turnstile.render(target, {
      sitekey: config.siteKey,
      action,
      callback: (tok) => (accessToken = tok),
      "expired-callback": () => (accessToken = ""),
      "error-callback": () => {
        accessToken = "";
        notify(t("verification"));
      },
    });
  } catch {
    notify(t("verification"));
  }
}
$("#sk").onclick = () => {
  lang = "sk";
  tr();
  if (step === 5 && out?.mode !== "live") out = fallback(out.mode);
  render();
};
$("#en").onclick = () => {
  lang = "en";
  tr();
  if (step === 5 && out?.mode !== "live") out = fallback(out.mode);
  render();
};
tr();
render();
if (location.protocol === "https:" || location.protocol === "http:")
  fetch("./api/config", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((x) => {
      if (x?.mode === "live" && typeof x.siteKey === "string") {
        config = x;
        if(step>=2 || (step===1 && state.reviewIntent))markFunnelStart();
        tr();
        render();
      }
    })
    .catch(() => {});
