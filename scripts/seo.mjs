import { details, projectPages, services as webServices } from "../content/details.mjs";
import { alternateName, github, linkedin, wordpress } from "./details.mjs";
import { routes } from "../content/routes.mjs";
import { archive } from "../content/archive.mjs";
import { copy } from "../content/site-copy.mjs";
import { CONTACT_EMAIL } from "../inquiry.js";

export const productionOrigin = "https://oliverlibic.dev";
// Public domain-verification token. IndexNow reads the same text from /<token>.txt.
export const indexNowKey = "b44df15d1388415aabe6f17181cd62c5";
const xml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

const featured = [
  { id: "marathon", key: "marathon", name: details.marathon.client, url: details.marathon.live },
  { id: "becool-marathon", key: "web", name: details.becool.client, url: details.becool.live },
  { id: "becool-shop", key: "shop", name: "BeCool Shop", url: "https://shop.becool.sk/" },
  { id: "sheruns", key: "sheruns", name: details.sheruns.client, url: details.sheruns.live },
  { id: "azb", key: "azb", title: "work.azbTitle", url: "https://azb-web.pages.dev/" },
];
const projects = [...featured, ...archive];
const imageUrl = (origin, id) => `${origin}/assets/projects/live/${id}.webp`;

// Only the projects with an explicit website credit get a creator attribution.
function creditedSite(page, person) {
  const { client, live } = details[page];
  return { "@type": "WebSite", "@id": live, name: client, url: live, creator: person };
}

// Optional, human-readable directory. All descriptions also appear on the pages.
function directory(origin) {
  const sections = Object.entries(routes.home).map(([lang, path]) => {
    const text = copy[lang];
    const url = origin + path;
    const highlights = featured.map(({ name, key, title, url }) =>
      `[${name ?? text[title]}](${url}) (${text[`work.${key}Type`]})`);
    const more = archive.map(({ name, id, url }) => `[${name}](${url}) (${text[`archive.${id}.type`]})`);
    return [
      `## ${lang === "sk" ? "Slovenčina" : "English"}`,
      "",
      `- [${text["hero.eyebrow"]}](${url}) — ${text["hero.description"]}`,
      `- [${text["services.eyebrow"]}](${url}#services) — ${text["services.intro"]}`,
      `- [${text["work.eyebrow"]}](${url}#work) — ${highlights.join(", ")}`,
      `- [${text["archive.title"]}](${url}#archive) — ${more.join(", ")}`,
      `- [Oliver Libič · LinkedIn](${linkedin})`,
      `- [Oliver Libič · GitHub](${github})`,
      `- [Oliver Libič · WordPress.org](${wordpress})`,
      ...Object.values(details).map(item => `- [${item[lang].heading}](${origin}${item.paths[lang]}) — ${item[lang].description}`),
      `- [${text["automation.label"]}](${url}#automation) — ${text["automation.intro"]}`,
      `- [${text["process.eyebrow"]}](${url}#process)`,
      `- [${text["faq.heading"]}](${url}#faq) — ${text["faq.price.q"]} ${text["faq.shop.q"]}`,
      `- [${text["contact.eyebrow"]}](${url}#contact) — ${CONTACT_EMAIL}`,
    ].join("\n");
  });
  return [`# Oliver Libič (${alternateName})`, "> Freelance web designer and developer · Bratislava, Slovakia", ...sections].join("\n\n") + "\n";
}

export function crawlerFiles(origin) {
  const production = origin === productionOrigin;
  // Let crawlers read the preview's noindex tag; robots.txt is not an index ban.
  const robots = "User-agent: *\nDisallow: /api/\n" +
    (production ? `\nSitemap: ${origin}/sitemap.xml\n` : "");
  const urls = production ? Object.entries(routes).flatMap(([key, page]) => {
    const ids = key === "home" ? projects.map(item => item.id) : [details[key].image].filter(Boolean);
    const images = ids.map(id =>
      `    <image:image><image:loc>${xml(imageUrl(origin, id))}</image:loc></image:image>`);

    const alternatives = [["sk", page.sk], ["en", page.en], ["x-default", page.sk]];
    return [page.sk, page.en].map(path => [
      "  <url>",
      `    <loc>${xml(origin + path)}</loc>`,
      ...alternatives.map(([language, alternate]) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${xml(origin + alternate)}" />`),
      ...images,
      "  </url>",
    ].join("\n"));
  }).join("\n") : "";
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls + '\n</urlset>\n';
  return { robots, sitemap, llms: production ? directory(origin) : "" };
}

export function structuredData(language, origin, text, page = "home") {
  const person = { "@id": `${origin}/#oliver` };
  const website = { "@id": `${origin}/#website` };
  const url = origin + routes[page][language];
  const sk = language === "sk";
  const place = { "@type": "City", name: "Bratislava",
    containedInPlace: { "@type": "Country", name: sk ? "Slovensko" : "Slovakia" } };
  const profileURL = origin + routes.profile[language];
  const identity = [
    { "@type": "Person", ...person, name: "Oliver Libič", alternateName, givenName: "Oliver", familyName: "Libič", url: profileURL,
      jobTitle: sk ? "Webdizajnér a vývojár" : "Web designer and developer",
      workLocation: place, description: details.profile[language].intro,
      knowsAbout: [sk ? "Autorský webdizajn" : "Original web design", sk ? "Vývoj na mieru" : "Custom development",
        ...webServices.map(key => details[key][language].label)],
      email: CONTACT_EMAIL, sameAs: [linkedin, github, wordpress, "https://www.instagram.com/oliver_libic_"] },
    { "@type": "WebSite", ...website, name: "Oliver Libič",
      url: origin + "/", inLanguage: ["sk", "en"], author: person, publisher: person },
  ];
  if (page !== "home") {
    const definition = details[page];
    const entry = definition[language];
    const project = projectPages.includes(page);
    const profile = page === "profile";
    const article = page === "comparison";
    const target = profile ? person : { "@id": url + (project ? "#project" : article ? "#article" : "#service") };
    const image = definition.image ? imageUrl(origin, definition.image) : origin + "/assets/hero-purple/social-preview.jpg";
    const breadcrumb = { "@id": url + "#breadcrumb" };
    const related = new Set(definition.related);
    for (const [, , link] of entry.parts ?? []) if (link) related.add(link);
    const entity = profile ? [] : [{
      ...target, url, image, name: entry.heading, description: entry.intro,
      ...(project || article ? {
        "@type": project ? "CreativeWork" : "Article", headline: entry.heading, author: person, inLanguage: language,
        mainEntityOfPage: { "@id": url + "#page" },
        about: project ? creditedSite(page, person)
          : ["shoptet", "shops"].map(k => ({ "@type": "Service", "@id": origin + routes[k][language] + "#service",
            name: details[k][language].heading, provider: person })),
      } : { "@type": "Service", serviceType: entry.heading, provider: person, areaServed: place }),
    }];
    return {
      "@context": "https://schema.org",
      "@graph": [
        ...identity,
        { "@type": profile ? "ProfilePage" : "WebPage", "@id": url + "#page", url, inLanguage: language,
          name: entry.title, description: entry.description, isPartOf: website, image,
          mainEntity: target, author: person, breadcrumb,
          relatedLink: [...related].map(k => origin + routes[k][language]) },
        ...entity,
        { "@type": "BreadcrumbList", ...breadcrumb, itemListElement: [
          { "@type": "ListItem", position: 1, name: sk ? "Portfólio" : "Portfolio", item: origin + routes.home[language] },
          { "@type": "ListItem", position: 2, name: entry.heading, item: url },
        ] },
      ],
    };
  }
  const services = [
    ["web", text["hero.eyebrow"], text["services.web.description"]],
    ["merch", sk ? "Textil a reklamné predmety" : "Clothing and branded products", text["services.merch.description"]],
    ["automation", text["automation.label"], text["automation.intro"]],
  ].map(([id, name, description]) => ({
    "@type": "Service", "@id": url + "#" + id, name, description, provider: person,
  }));
  const portfolio = {
    "@type": "ItemList", "@id": url + "#work", name: text["work.eyebrow"],
    numberOfItems: projects.length,
    itemListElement: projects.map(({ name, key, title, url, id }, index) => {
      const page = projectPages.find(k => details[k].live === url);
      return {
        "@type": "ListItem", position: index + 1, name: name ?? text[title],
        url, image: imageUrl(origin, id),
        description: key ? text[`work.${key}Type`] : text[`archive.${id}.type`],
        ...(page && { item: creditedSite(page, person) }),
      };
    }),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...identity,
      { "@type": "WebPage", "@id": url + "#page", url, inLanguage: language,
        name: text["meta.title"], description: text["meta.description"], isPartOf: website,
        mainEntity: person, author: person,
        relatedLink: Object.values(details).map(d => origin + d.paths[language]),
        mentions: [...services, portfolio].map(item => ({ "@id": item["@id"] })) },
      ...services,
      portfolio,
    ],
  };
}
