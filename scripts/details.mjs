import { details, services, projectPages } from "../content/details.mjs";
import { routes } from "../content/routes.mjs";
import { CONTACT_EMAIL } from "../inquiry.js";

export const linkedin = "https://www.linkedin.com/in/oliverlibic/";
export const github = "https://github.com/Oliso-Eu";
export const wordpress = "https://profiles.wordpress.org/oliverlibic/";
export const alternateName = "Oliver Libic";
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
    .replace("<!-- projectPages -->", linkGroup(projectPages, lang, sk ? "Vybrané projekty" : "Featured projects"))
    .replace("<!-- services -->", linkGroup(services, lang, sk ? "Podrobne o službách" : "Explore my services"))
    .replace("<!-- comparison -->", `<a href="${routes.comparison[lang]}" data-copy="faq.shop.link"></a>`)
    .replace("<!-- profile -->", `<a class="profile-link" href="${linkedin}" ${external}>Oliver Libič · LinkedIn ${arrow}</a>`);
}

function comparisonTable({caption, columns, rows}, lang) {
  return `<table class="guide-compare">
    <caption>${escape(caption)}</caption>
    <thead><tr><th scope="col">${lang === "sk" ? "Téma" : "Topic"}</th>${columns.map(name => `<th scope="col">${escape(name)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${escape(label)}</th>${cells.map(text => `<td>${escape(text)}</td>`).join("")}</tr>`).join("\n")}</tbody>
  </table>`;
}

export function detailLayout(template, key, lang) {
  const sk = lang === "sk";
  const { image, related, client, live, [lang]: entry } = details[key];
  const project = projectPages.includes(key);
  const profile = key === "profile";
  const comparison = key === "comparison";
  const kind = profile ? entry.label : comparison ? (sk ? "Porovnanie" : "Comparison")
    : project ? (sk ? "Projekt" : "Project") : (sk ? "Služba" : "Service");
  const home = routes.home[lang];
  const section = profile ? "top" : project ? "work" : "services";
  const exampleKey = related[0];
  const imageBase = "/assets/projects/live/" + image;
  const [width,height] = image === "becool-shop" ? [1085,1085] : image === "marathon" ? [960,600] : [1280,800];
  const candidates = (image === "marathon" ? [352] : [480,800]).map(w => imageBase + "-" + w + ".webp " + w + "w");
  candidates.push(imageBase + ".webp " + width + "w");
  const email = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(entry.subject);
  const action = `<a class="button" href="${email}">${escape(entry.action)}${arrow}</a>`;
  const target = live ?? routes[exampleKey][lang];
  const example = live ? (sk ? "Otvoriť " : "Visit ") + (project ? new URL(live).hostname.replace(/^www\./, "") : client)
    : (sk ? "Projekt · " : "Project · ") + details[exampleKey][lang].label;
  const heading = escape(entry.heading).replace(/e-shop/gi, '<span class="guide-word">$&</span>');
  const readMore = k => `<a class="guide-read" href="${routes[k][lang]}">${escape(details[k][lang].label)} ${arrow}</a>`;
  const more = { shoptet: "comparison", shops: "comparison", sheruns: "comparison" }[key];
  const author = `<a href="${routes.profile[lang]}" rel="author">Oliver Libič</a>`;
  const relatedLabel = profile ? (sk ? "Vybrané projekty" : "Featured projects")
    : (sk ? "Ďalšie služby a projekty" : "More services and projects");
  const main = `<main id="main" class="guide section-pad" tabindex="-1">
    <article>
      <header class="guide-cover">
        <div>
          <a class="eyebrow guide-back" href="${home}#${section}"><span aria-hidden="true">←</span> ${sk ? "Portfólio" : "Portfolio"}</a>
          <p class="eyebrow">${kind} · ${profile || project ? "" : "Oliver Libič · "}Bratislava</p>
          <h1>${heading}${entry.heading.endsWith("?") ? "" : '<span class="accent" aria-hidden="true">.</span>'}</h1>
          <p class="guide-lead">${escape(entry.intro)}</p>
          ${project ? `<p class="guide-credit">${sk ? "Autor webu" : "Website by"} · ${author}</p>` : ""}
          ${action}
          ${more ? readMore(more) : ""}
        </div>
        ${entry.table ? comparisonTable(entry.table, lang) : `<figure>
          <a href="${target}" ${live ? external : ""}>
            <span class="guide-window">
              <img src="${imageBase}.webp" srcset="${candidates.join(", ")}" sizes="(max-width: 860px) 90vw, (max-width: 1490px) 46vw, 680px" alt="${escape(entry.caption)}" width="${width}" height="${height}" fetchpriority="high" />
            </span>
            <span class="guide-view">${escape(example)}${arrow}</span>
          </a>
        </figure>`}
      </header>
      ${project ? "" : `<section class="guide-body">
        <h2>${escape(entry.section)}<span class="accent">.</span></h2>
        <div>${entry.parts.map(([title, body, link], i)=>`<section class="guide-part">
          <span class="eyebrow" aria-hidden="true">0${i+1}</span>
          <div><h3>${escape(title)}</h3><p>${escape(body)}</p>${link ? readMore(link) : ""}</div>
        </section>`).join("\n")}</div>
      </section>`}
      <section id="contact" class="guide-note">
        <img class="guide-stamp" src="/assets/work-liquid/odtlacok-o-640.webp" alt="" width="640" height="640" loading="lazy" decoding="async" fetchpriority="low" />
        <p class="eyebrow">${sk ? "Spolupráca" : "Working together"}</p>
        <h2>${escape(entry.note[0])}</h2>
        <p>${escape(entry.note[1])}</p>
        <div>${action}<a href="${email}">${CONTACT_EMAIL}</a></div>
      </section>
      <div class="guide-byline">
        <div>
          <strong>${profile ? `Oliver Libič <span>(${alternateName})</span>` : author}</strong>
          <p>${sk ? "Webdizajnér a vývojár z Bratislavy" : "Freelance web designer and developer based in Bratislava"}</p>
          ${profile ? `<p>${sk ? "V BE COOL pôsobím ako Digital Systems Manager." : "I also work as Digital Systems Manager at BE COOL."}</p>` : ""}
        </div>
        <div class="guide-profiles">
          <a href="${linkedin}" ${external}>LinkedIn ${arrow}</a>
          ${profile ? `<a href="${github}" ${external}>GitHub ${arrow}</a>
          <a href="${wordpress}" ${external}>WordPress.org ${arrow}</a>` : ""}
        </div>
      </div>
    </article>
    ${linkGroup(related,lang,relatedLabel)}
  </main>`;
  // Share the header, language switch, footer and metadata with the home page.
  if (image) template = template
    .replaceAll("assets/hero-purple/social-preview.jpg", "assets/projects/live/" + image + ".webp")
    .replace("image/jpeg", "image/webp")
    .replace('property="og:image:width" content="1200"', 'property="og:image:width" content="' + width + '"')
    .replace('property="og:image:height" content="630"', 'property="og:image:height" content="' + height + '"');
  return template
    .replace('property="og:type" content="website"', 'property="og:type" content="' + (profile ? "profile" : comparison ? "article" : "website") + '"')
    .replace(/<main\b[^]*?<\/main>/, () => main)
    .replace(/(?:    <link rel="preload" as="image".*\n)+/, `    <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-medium.woff2" crossorigin />
    <link rel="preload" as="image" href="/assets/work-liquid/liquid-aura-960.webp" fetchpriority="high" />
`)
    .replace('<script src="/app.js"', '<link rel="stylesheet" href="/guide.css" />\n    <script src="/menu.js"')
    .replace("<body>", '<body class="guide-page" id="top">')
    .replace('class="wordmark brand" href="#top"', 'class="wordmark brand" href="'+home+'"')
    .replace(/href="#(work|services)"/g, 'href="'+home+'#$1"');
}
