import { details, services, studies } from "../content/details.mjs";
import { routes } from "../content/routes.mjs";
import { CONTACT_EMAIL } from "../inquiry.js";

export const linkedin = "https://sk.linkedin.com/in/oliverlibic";
export const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const arrow = '<img class="icon" src="/assets/icons/arrow-up-right.svg" alt="" width="24" height="24" />';
const external = 'target="_blank" rel="noopener noreferrer"';

export function linkGroup(keys, lang, label) {
  return `<nav class="guide-links" aria-label="${escape(label)}">
    <p class="eyebrow">${escape(label)}</p>
    <div>${keys.map(key => `<a href="${routes[key][lang]}"><span>${escape(details[key][lang].label)}</span>${arrow}</a>`).join("\n")}</div>
  </nav>`;
}

export function homeLinks(html, lang) {
  const sk = lang === "sk";
  return html
    .replace("<!-- studies -->", linkGroup(studies, lang, sk ? "Ako vznikli tieto projekty" : "Behind the projects"))
    .replace("<!-- services -->", linkGroup(services, lang, sk ? "Podrobne o službách" : "Explore my services"))
    .replace("<!-- profile -->", `<a class="profile-link" href="${linkedin}" ${external}>Oliver Libič · LinkedIn ${arrow}</a>`);
}

export function detailLayout(template, key, lang) {
  const sk = lang === "sk";
  const { image, related, client, live, [lang]: entry } = details[key];
  const study = studies.includes(key);
  const kind = study ? (sk ? "Prípadová štúdia" : "Case study") : (sk ? "Služba" : "Service");
  const home = routes.home[lang];
  const section = study ? "work" : "services";
  const imageBase = "/assets/projects/live/" + image;
  const [width,height] = image === "becool-shop" ? [1085,1085] : image === "marathon" ? [960,600] : [1280,800];
  const candidates = (image === "marathon" ? [352] : [480,800]).map(w => imageBase + "-" + w + ".webp " + w + "w");
  candidates.push(imageBase + ".webp " + width + "w");
  const email = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(entry.subject);
  const action = `<a class="button" href="${email}">${escape(entry.action)}${arrow}</a>`;
  const target = live ?? routes[related[0]][lang];
  const example = live ? (sk ? "Otvoriť " : "Visit ") + client : (sk ? "Ako vznikol " : "Explore ") + details[related[0]][lang].label;
  const main = `<main id="main" class="guide section-pad" tabindex="-1">
    <article>
      <header class="guide-cover">
        <div>
          <a class="eyebrow guide-back" href="${home}#${section}"><span aria-hidden="true">←</span> ${sk ? "Portfólio" : "Portfolio"}</a>
          <p class="eyebrow">${kind} · Oliver Libič · Bratislava</p>
          <h1>${escape(entry.heading)}<span class="accent" aria-hidden="true">.</span></h1>
          <p class="guide-lead">${escape(entry.intro)}</p>
          ${action}
        </div>
        <figure>
          <a href="${target}" ${live ? external : ""}>
            <span class="guide-window">
              <img src="${imageBase}.webp" srcset="${candidates.join(", ")}" sizes="(max-width: 860px) 90vw, (max-width: 1490px) 46vw, 680px" alt="${escape(entry.caption)}" width="${width}" height="${height}" fetchpriority="high" />
            </span>
            <span class="guide-view">${escape(example)}${arrow}</span>
          </a>
        </figure>
      </header>
      <section class="guide-body">
        <h2>${escape(entry.section)}<span class="accent">.</span></h2>
        <div>${entry.parts.map(([title, body], i)=>`<section class="guide-part">
          <span class="eyebrow" aria-hidden="true">0${i+1}</span>
          <div><h3>${escape(title)}</h3><p>${escape(body)}</p></div>
        </section>`).join("\n")}</div>
      </section>
      <section id="contact" class="guide-note">
        <img class="guide-stamp" src="/assets/work-liquid/odtlacok-o-640.webp" alt="" width="640" height="640" loading="lazy" decoding="async" fetchpriority="low" />
        <p class="eyebrow">${sk ? "Spolupráca" : "Working together"}</p>
        <h2>${escape(entry.note[0])}</h2>
        <p>${escape(entry.note[1])}</p>
        <div>${action}<a href="${email}">${CONTACT_EMAIL}</a></div>
      </section>
      <div class="guide-byline">
        <div><strong>Oliver Libič</strong><p>${sk ? "Webdizajnér a vývojár na voľnej nohe v Bratislave" : "Freelance web designer and developer based in Bratislava"}</p></div>
        <a href="${linkedin}" ${external}>LinkedIn ${arrow}</a>
      </div>
    </article>
    ${linkGroup(related,lang,sk ? "Ďalšie služby a projekty" : "More services and projects")}
  </main>`;
  // Share the header, language switch, footer and metadata with the home page.
  return template
    .replaceAll("assets/hero-purple/social-preview.jpg", "assets/projects/live/" + image + ".webp")
    .replace("image/jpeg", "image/webp")
    .replace('property="og:image:width" content="1200"', 'property="og:image:width" content="' + width + '"')
    .replace('property="og:image:height" content="630"', 'property="og:image:height" content="' + height + '"')
    .replace('property="og:type" content="website"', 'property="og:type" content="' + (study ? "article" : "website") + '"')
    .replace(/<main\b[^]*?<\/main>/, () => main)
    .replace(/(?:    <link rel="preload" as="image".*\n)+/, `    <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-medium.woff2" crossorigin />
    <link rel="preload" as="image" href="/assets/work-liquid/liquid-aura-960.webp" fetchpriority="high" />
`)
    .replace('<script src="/app.js"', '<link rel="stylesheet" href="/guide.css" />\n    <script src="/menu.js"')
    .replace("<body>", '<body class="guide-page" id="top">')
    .replace('class="wordmark brand" href="#top"', 'class="wordmark brand" href="'+home+'"')
    .replace(/href="#(work|services)"/g, 'href="'+home+'#$1"');
}
