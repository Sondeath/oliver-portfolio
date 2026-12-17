import { detailLayout, escape, homeLinks } from "./details.mjs";
import { details } from "../content/details.mjs";
import { copy, richCopyKeys } from "../content/site-copy.mjs";
import { archive } from "../content/archive.mjs";
import { productionOrigin, structuredData } from "./seo.mjs";
import { routes } from "../content/routes.mjs";

export function renderPage(template, language, origin, { page = "home", overrides = {} } = {}) {
  if (!copy[language]) throw new Error(`Unknown language: ${language}`);
  if (!routes[page]) throw new Error(`Unknown page: ${page}`);
  const strings = { ...copy[language], ...overrides };
  template = template.replaceAll("<!-- about -->",
    `<a href="${routes.profile[language]}"${page === "profile" ? ' aria-current="page"' : ""}><span>${details.profile[language].label}</span></a>`);
  if (page === "home") {
    template = homeLinks(template, language);
  } else {
    const entry = details[page][language];
    template = detailLayout(template, page, language);
    strings["meta.title"] = entry.title;
    strings["meta.imageAlt"] = entry.caption ?? strings["meta.imageAlt"];
    strings["meta.description"] = strings["meta.socialDescription"] = entry.description;
  }
  const text = (key) => {
    if (!Object.hasOwn(strings, key)) throw new Error(`Missing ${language} copy: ${key}`);
    return strings[key];
  };
  let html = template.replace('<html lang="sk">', `<html lang="${language}">`);
  html = html.replace("<!-- archive rows -->", () => archive.map(({ id, name, url }) =>
    `<a class="archive-row" href="${escape(url)}" target="_blank" rel="noopener noreferrer">
              <img class="archive-preview" src="/assets/projects/live/${id}.webp"
                srcset="/assets/projects/live/${id}-352.webp 352w, /assets/projects/live/${id}.webp 960w"
                sizes="(max-width: 760px) 84px, (max-width: 1100px) 116px, 144px"
                alt="" width="960" height="600" loading="lazy" decoding="async" />
              <span class="archive-name">${escape(name)}</span>
              <span class="archive-type">${escape(text(`archive.${id}.type`))}</span>
              <img class="icon" width="24" height="24" src="/assets/icons/arrow-up-right.svg" alt="" />
              <span class="sr-only">${escape(text("archive.external"))}</span>
            </a>`
  ).join("\n            "));
  html = html.replace(/(<([a-z][\w-]*)\b[^>]*\sdata-copy="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_, opening, tag, key, previous, closing) =>
    opening.replace(/\sdata-copy="[^"]+"/, "") + (richCopyKeys.has(key) ? text(key) : escape(text(key))) + closing);
  html = html.replace(/<([a-z][\w-]*)\b([^>]*?)\sdata-copy-attr="([^"]+)"([^>]*)>/gi, (_, tag, before, mappings, after) => {
    let attributes = before + after;
    for (const pair of mappings.split(";")) {
      const [attribute, key] = pair.split(":");
      if (!/^(aria-label|alt|href|content|data-pause-label|data-resume-label)$/.test(attribute)) throw new Error(`Unsupported copy attribute: ${attribute}`);
      const value = `${attribute}="${escape(text(key))}"`;
      const existing = new RegExp(`\\b${attribute}="[^"]*"`);
      attributes = existing.test(attributes) ? attributes.replace(existing, () => value) : attributes + " " + value;
    }
    return `<${tag}${attributes}>`;
  });
  html = html.replace(/(<a\b[^>]*data-language="(sk|en)"[^>]*)(>)/g, (_, opening, code, end) => opening.replace(/href="[^"]*"/, `href="${routes[page][code]}"`) + (code === language ? ' aria-current="page"' : "") + end);
  const path = routes[page][language];
  html = html.replace(/(<link rel="alternate" hreflang="(sk|en|x-default)" href=")[^"]+"/g, (_, opening, code) => `${opening}${origin}${routes[page][code === "x-default" ? "sk" : code]}"`);
  html = html.replaceAll("https://oliverlibic.dev", origin);
  html = html.replace(/(<link rel="canonical" href=")[^"]+"/, `$1${origin}${path}"`);
  html = html.replace(/(<meta property="og:url" content=")[^"]+"/, `$1${origin}${path}"`);
  const production = origin === productionOrigin;
  const schema = JSON.stringify(structuredData(language, origin, strings, page)).replaceAll("<", "\\u003c");
  const metadata = [
    `<meta property="og:locale" content="${language === "en" ? "en_GB" : "sk_SK"}" />`,
    `<meta property="og:locale:alternate" content="${language === "en" ? "sk_SK" : "en_GB"}" />`,
    `<meta name="robots" content="${production ? "index, follow, max-image-preview:large" : "noindex, nofollow"}" />`,
    production && path === "/" && '<meta name="google-site-verification" content="BAG_I8oVbSxNxRdM1_LutvjtcDl22j3icIFbgOSZZis" />',
    `<script type="application/ld+json">${schema}</script>`,
  ];
  html = html.replace("</head>", () => "  " + metadata.filter(Boolean).join("\n    ") + "\n  </head>");
  if (/\bdata-copy(?:-attr)?=/.test(html)) throw new Error("Unrendered copy marker");
  return html;
}
