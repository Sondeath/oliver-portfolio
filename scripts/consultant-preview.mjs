// A local-only feature gate. Cloudflare branch builds must never publish this
// unfinished consultant or switch existing CTAs without explicit approval.
export function consultantPreviewEnabled(origin, env = process.env) {
  if (env.CONSULTANT_PREVIEW !== "1") return false;
  const url = new URL(origin);
  if (url.protocol !== "http:" || url.hostname !== "127.0.0.1") {
    throw new Error(
      "CONSULTANT_PREVIEW requires explicit loopback SITE_ORIGIN",
    );
  }
  return true;
}
export function consultantReleaseEnabled(origin, env = process.env) {
  if (env.CONSULTANT_RELEASE !== "1" && !(env.WORKERS_CI_BRANCH === "main" && new URL(origin).origin === "https://oliverlibic.dev")) return false;
  if (new URL(origin).origin !== "https://oliverlibic.dev") throw Error("CONSULTANT_RELEASE is only for the production origin");
  return true;
}
export const consultantFiles = [
  "index.html",
  "consultant.css",
  "consultant.js",
  "pricing.mjs",
  "consultation-scope.mjs",
  "fonts/anton-regular.woff2",
  "fonts/inter-regular.woff2",
  "fonts/inter-medium.woff2",
  "fonts/ANTON-OFL.txt",
  "fonts/OFL.txt",
  "brand/main-logo-384.webp",
  "brand/main-logo-768.webp",
  "brand/odtlacok-o-640.webp",
];
const text = {
  sk: {
    cta: "Získať návrh webu",
    intro: "Začnite krátkou AI konzultáciou. Zadanie doladíme spolu.",
    title: 'Váš web. Nové možnosti<span class="accent">.</span>',
    kicker: "Máte v pláne nový web, aplikáciu alebo e-shop?",
    noteLabel: "Bez registrácie",
    note: "Zadajte adresu svojho webu alebo začnite od nuly. Získate personalizovaný návrh a nezáväzný odhad ešte predtým, než vyplníte kontaktné údaje.",
    fallback: "Priamy e-mail",
    heroLabel: "AI PROJEKTOVÝ KONZULTANT",
    heroHeading: "Predstavte si svoj nový web.",
    heroDetail: "Za pár otázok získate odporúčané riešenie, rozsah a orientačnú investíciu. Prispôsobené vášmu podnikaniu.",
    existing: "Analyzovať môj web",
    newWeb: "Navrhnúť nový web",
    free: "Bezplatné · 2–3 minúty · bez registrácie",
    ribbon: "Čo môže váš web robiť lepšie?",
    ribbonText:
      "Vyskúšajte AI konzultáciu a získajte prvý návrh pre vaše podnikanie.",
  },
  en: {
    cta: "Get a website concept",
    intro:
      "Start with a short AI consultation. We’ll refine the brief together.",
    title: 'Your website. New possibilities<span class="accent">.</span>',
    kicker: "Planning a website, web app or online store?",
    noteLabel: "No registration",
    note: "Enter a URL or start from scratch. Get a personalized concept and an indicative estimate before sharing your contact details.",
    fallback: "Direct email",
    heroLabel: "AI PROJECT CONSULTANT",
    heroHeading: "Imagine your new website.",
    heroDetail: "Answer a few questions and get a recommended solution, scope and indicative investment tailored to your business.",
    existing: "Analyze my website",
    newWeb: "Design a new website",
    free: "Free · 2–3 minutes · no registration",
    ribbon: "What could your website do better?",
    ribbonText:
      "Try the AI consultation and get a first concept for your business.",
  },
};
const arrow =
  '<img class="icon" src="/assets/icons/arrow-up-right.svg" width="24" height="24" alt="">';
export function applyConsultantPreview(html, lang, page = "home", release = false) {
  const c = text[lang];
  const target = (release ? "https://ai.oliverlibic.dev/?lang=" : "/consultant/?lang=") + lang;
  // Replace only prominent, generic/web-related mail actions. Merch and automation
  // have specialized needs outside the prototype scope; keep their targeted mail links.
  html = html.replace(
    /<a\b([^>]*\bhref="mailto:libic\.oliver@gmail\.com[^\"]*"[^>]*)>([\s\S]*?)<\/a>/g,
    (all, attrs, children) => {
      const cls = attrs.match(/\bclass="([^"]*)"/)?.[1] || "";
      if (cls.includes("contact-invitation"))
        return `<div class="consultant-close"><h2 id="contact-title">${c.title}</h2><p>${c.note}</p><a class="button consultant-primary" href="${target}">${c.cta}${arrow}</a></div>`;
      if (cls.includes("menu-email"))
        return `<a class="button consultant-menu" href="${target}">${c.cta}${arrow}</a>`;
      if (cls.includes("contact-email"))
        return all.replace(
          "contact-email",
          "contact-email consultant-fallback",
        );
      const isGeneric =
        cls.split(" ").includes("button") ||
        cls.includes("service-feature--web") ||
        (cls.includes("text-link") &&
          (children.includes("Napísať e-mail") ||
            children.includes("Email me")));
      if (!isGeneric) return all;
      const a = attrs.replace(/href="[^"]*"/, `href="${target}"`);
      if (cls.includes("service-feature--web")) {
        children = children
          .replace(
            /<span class="service-action">\s*<span[^>]*>[^<]*<\/span>/,
            `<span class="service-action"><span>${c.cta}</span>`,
          )
          .replace(
            /(<span\s+class="sr-only"[^>]*>)[\s\S]*?(<\/span>)/,
            `$1 — ${c.cta}$2`,
          );
        return `<a${a}>${children}</a>`;
      }
      const icon = children.match(/<img\b[^>]*>/)?.[0] || arrow;
      return `<a${a}><span>${c.cta}</span>${icon}</a>`;
    },
  );
  if (page === "home") {
    // Match the consultant's human, editorial Inter hierarchy without changing the brand mark or page metadata.
    const headings = lang === "sk" ? {
      hero: ["Zanechajte", "odtlačok."],
      work: 'Vybrané projekty<span class="accent">.</span>',
      services: 'S čím vám pomôžem<span class="accent">?</span>',
      process: 'Od návrhu po spustenie<span class="accent">.</span>',
    } : {
      hero: ["Make your", "mark."],
      work: 'Selected work<span class="accent">.</span>',
      services: 'How I can help<span class="accent">.</span>',
      process: 'From concept to launch<span class="accent">.</span>',
    };
    let heroLine = 0;
    html = html.replace(/(<span class="hero-line">)[^<]*(<\/span>)/g,
      (all, before, after) => before + (headings.hero[heroLine++] ?? "") + after);
    for (const id of ["work", "services", "process"]) {
      html = html.replace(new RegExp('(<h2[^>]*id="' + id + '-title"[^>]*>)[\\s\\S]*?</h2>'),
        (all, before) => before + headings[id] + "</h2>");
    }
    // Preserve a word boundary when the editorial line breaks become responsive.
    html = html.replace(/(<h3[^>]*>)([^<]*)<br\s*\/?>([^<]*)(<span class="accent">)/g, "$1$2 $3$4");

    // Replace the decorative stage with the actual entry point, above the fold.
    html = html.replace(/<section class="hero"/, '<section class="hero consultant-hero"');
    html = html.replace(/<figure\s+class="hero-scene"[\s\S]*?<\/figure>/, `<aside class="consultant-hero-card" aria-labelledby="ai-hero-title"><div class="consultant-hero-meta"><span><i aria-hidden="true"></i> ${c.heroLabel}</span><span>01 / 04</span></div><div class="consultant-hero-body"><p class="consultant-hero-kicker">OLIVER LIBIČ · AI STUDIO</p><h2 id="ai-hero-title">${c.heroHeading}</h2><p>${c.heroDetail}</p><a class="consultant-hero-action" href="${target}">${c.existing}${arrow}</a><a class="consultant-hero-action secondary" href="${target}&amp;start=new">${c.newWeb}${arrow}</a></div><div class="consultant-hero-foot">${c.free}</div></aside>`);

    html = html.replace(
      /(<p class="process-description"[^>]*>)[\s\S]*?(<\/p>)/,
      `$1${c.intro}$2`,
    );
    html = html.replace(
      /(<p class="contact-kicker"[^>]*>)[\s\S]*?(<\/p>)/,
      `$1${c.kicker}$2`,
    );
    html = html.replace(
      /<div class="contact-note">[\s\S]*?<\/div>/,
      `<div class="contact-note"><p class="micro">${c.noteLabel}</p><p>${lang === "sk" ? "Konzultácia trvá približne 2–3 minúty. Zadanie odošlete až vtedy, keď budete chcieť." : "The consultation takes about 2–3 minutes. Send your brief only when you are ready."}</p></div>`,
    );
    html = html.replace(
      /(<div class="contact-address"><p[^>]*>)[\s\S]*?(<\/p>)/,
      `$1${c.fallback}$2`,
    );
    const ribbon = `<section class="consultant-ribbon section-pad" aria-labelledby="consultant-ribbon-title"><div class="consultant-ribbon-inner"><div><p class="eyebrow">AI CONSULTANT / 01</p><h2 id="consultant-ribbon-title">${c.ribbon}</h2><p>${c.ribbonText}</p></div><a class="button consultant-primary" href="${target}">${c.cta}${arrow}</a></div></section>`;
    html = html.replace(
      /(<section\s+class="services-section section-pad")/,
      ribbon + "\n$1",
    );
  }
  return html;
}
export const consultantPreviewSecurityHeaders = {
  "Content-Security-Policy":
    "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-Robots-Tag": "noindex, nofollow",
};
