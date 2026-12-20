import { routes } from "../content/routes.mjs";
import { projectPages, services, details } from "../content/details.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { crawlerFiles, productionOrigin } from "../scripts/seo.mjs";
import { renderPage } from "../scripts/render-page.mjs";
import { files } from "../scripts/build.mjs";
import { copy } from "../content/site-copy.mjs";
import { notification } from "../scripts/indexnow.mjs";

const template = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("the author profile, buying guide and published examples are linked in both languages", () => {
  for (const lang of ["sk", "en"]) {
    const authorPath = routes.profile[lang], comparisonPath = routes.comparison[lang];
    for (const page of Object.keys(routes)) {
      const html = renderPage(template, lang, productionOrigin, { page });
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
      const author = graph.find(n => n["@type"] === "Person");
      assert.equal(author.url, productionOrigin + authorPath);
      assert.equal(author["@id"], productionOrigin + "/#oliver");
      assert.equal(author.name, "Oliver Libič");
      assert.equal(author.alternateName, "Oliver Libic");
      assert.equal(author.workLocation.name, "Bratislava");
      if (lang === "sk") {
        assert.match(author.description, /Ako freelancer\b/);
        assert.doesNotMatch(html, /na voľnej nohe/iu);
      }
      assert.ok(author.knowsAbout.includes(details.apps[lang].label));
      assert.ok(author.sameAs.includes("https://github.com/Oliso-Eu"));
      assert.ok(author.sameAs.includes("https://profiles.wordpress.org/oliverlibic/"));
      assert.ok(html.includes('href="' + authorPath + '"'));
      const body = html.split("</head>")[1];
      assert.doesNotMatch(body, /<!-- (?:about|comparison) -->|undefined|NaN/);
      for (const [_, href] of body.matchAll(/href="(\/[^"#]*)/g)) {
        assert.ok(Object.values(routes).some(pair => Object.values(pair).includes(href)), "Missing local page " + href);
      }
      if (page === "profile") {
        const profile = graph.find(n => n["@type"] === "ProfilePage");
        assert.equal(profile.mainEntity["@id"], author["@id"]);
        assert.equal(profile.url, author.url);
        assert.ok(body.includes(author.description));
        assert.ok(body.includes(author.alternateName));
        for (const url of author.sameAs) assert.ok(body.includes('href="' + url + '"'));
        assert.ok(crawlerFiles(productionOrigin).llms.includes("](https://profiles.wordpress.org/oliverlibic/)"));
        for (const key of ["marathon", "becool", "sheruns", "apps", "comparison"]) assert.ok(body.includes('href="' + routes[key][lang] + '"'));
      } else if (page !== "home") {
        assert.ok(body.includes('href="' + authorPath + '" rel="author"'));
      }
      if (["home", "profile", "shops", "shoptet"].includes(page)) {
        assert.ok(body.includes('href="' + comparisonPath + '"'));
      }
      if (page === "comparison") {
        assert.match(body, /<table class="guide-compare">/);
        const article = graph.find(n => n["@type"] === "Article");
        assert.equal(article.author["@id"], author["@id"]);
        assert.equal(article.url, productionOrigin + comparisonPath);
        assert.equal(article.about.length, 2);
      }
      const pageUrl = productionOrigin + routes[page][lang];
      assert.ok(html.includes('rel="canonical" href="' + pageUrl + '"'));
      assert.ok(crawlerFiles(productionOrigin).sitemap.includes("<loc>" + pageUrl + "</loc>"));
      assert.ok(crawlerFiles(productionOrigin).llms.includes("](" + pageUrl + ")"));
      const preview = renderPage(template, lang, "https://preview.example", {page});
      assert.ok(preview.includes("noindex, nofollow") && !preview.includes(productionOrigin));
    }
  }
});

test("public project summaries stay separate from service advice in both languages", () => {
  const internalDetails = /tréner|vyzdvih|poukážk|miest[ao] odberu|výdaj|na tréningu|kuriér|odbern[éýá]|uhraden\S* objednáv|osobn\S* odber|training session|voucher|collection point|pick[ -]?up|fulfil[l]?ment|paid orders|courier|coach(?:es)?\b/iu;
  const clients = /sheruns|be\s?cool|marathon|\b(?:azb|saz)\b|nedelka|zakopane|vibeclub|ph sport horses|jump studio/i;
  const platforms = /shoptet|wordpress|woocommerce|n8n|make\.com/i;
  assert.doesNotMatch(crawlerFiles(productionOrigin).llms, internalDetails);
  for (const lang of ["sk", "en"]) {
    for (const page of Object.keys(routes)) {
      const html = renderPage(template, lang, productionOrigin, { page });
      assert.doesNotMatch(html, internalDetails, routes[page][lang]);
      if (projectPages.includes(page)) {
        assert.doesNotMatch(html, /guide-body|guide-part|case study|prípadová štúdia/i);
        assert.doesNotMatch(JSON.stringify(details[page][lang]), platforms);
        assert.doesNotMatch(html.split('<main')[1].split('</main>')[0], platforms);
        assert.ok(html.includes('href="' + details[page].live + '"'));
      } else if (page === "comparison" || page === "shoptet") {
        assert.doesNotMatch(html, clients);
        assert.doesNotMatch(html, /assets\/projects\//);
      } else if (page === "home") {
        assert.doesNotMatch(html.split('id="faq"')[1].split('</section>')[0], clients);
        assert.doesNotMatch(html.split('id="work"')[1].split('</section>')[0], platforms);
        const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
        const projects = schema["@graph"].find(item => item["@type"] === "ItemList");
        for (const project of projects.itemListElement) assert.doesNotMatch(project.description, platforms);
        for (const [key, value] of Object.entries(copy[lang])) {
          if (/^(services|automation|process|faq|contact)\./.test(key)) assert.doesNotMatch(value, clients, key);
        }
        assert.doesNotMatch(html, /work-story|work-stories/);
      } else {
        const { caption, ...copy } = details[page][lang];
        assert.doesNotMatch(JSON.stringify(copy), clients);
      }
    }
  }
});

test("IndexNow only accepts explicit canonical portfolio routes", () => {
  const body = notification(["/o-mne/", "/o-mne/", "/en/about/"]);
  assert.equal(body.host, new URL(productionOrigin).hostname);
  assert.deepEqual(body.urlList, [productionOrigin + "/o-mne/", productionOrigin + "/en/about/"]);
  assert.match(body.key, /^[a-zA-Z0-9-]{8,128}$/);
  for (const paths of [[], ["/api/"], ["//example.com"], ["/#work"], ["https://preview.example/"], ["/o-mne/?q=1"]]) {
    assert.throws(() => notification(paths), /canonical/);
  }
});

test("only production advertises indexable SK and EN URLs to crawlers", () => {
  for (const origin of [productionOrigin, "https://preview.example"]) {
    const { robots, sitemap, llms } = crawlerFiles(origin);
    assert.match(robots, /Disallow: \/api\//);
    assert.doesNotMatch(robots, /Disallow: \/\s*$/m);
    const production = origin === productionOrigin;
    assert.equal((sitemap.match(/<loc>/g) || []).length, production ? Object.keys(routes).length * 2 : 0);
    assert.equal(robots.includes("Sitemap:"), production);
    assert.equal(Boolean(llms), production);
    if (production) assert.ok(llms.includes("Oliver Libič (Oliver Libic)"));
    assert.doesNotMatch(sitemap, /<lastmod>/); // Never invent content modification dates.
    for (const language of ["sk", "en"]) {
      const html = renderPage(template, language, origin);
      assert.equal(html.includes("noindex"), !production);
      assert.equal(html.includes("max-image-preview:large"), production);
      assert.equal(html.includes('name="google-site-verification"'), production && language === "sk");
      const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      const page = schema["@graph"].find(item => item["@type"] === "WebPage");
      const url = origin + (language === "en" ? "/en/" : "/");
      assert.equal(page.url, url);
      assert.equal(page.inLanguage, language);
      assert.ok(html.includes(`rel="canonical" href="${url}"`));
      assert.doesNotMatch(html, /href="\/(?:weby-a-eshopy|textil-a-predmety|en\/(?:websites-and-shops|clothing-and-merch))\//);
      if (production) assert.ok(sitemap.includes(`<loc>${url}</loc>`));
      assert.doesNotMatch(JSON.stringify(schema), /"(?:aggregateRating|review|telephone)":/);
    }
  }
});

test("the public directory, image sitemap and structured data match the static portfolio", () => {
  const { sitemap, llms } = crawlerFiles(productionOrigin);
  assert.ok(files.includes("llms.txt"));
  for (const language of ["sk", "en"]) {
    const html = renderPage(template, language, productionOrigin);
    const head = html.split("</head>")[0];
    const body = html.split("</head>")[1];
    const graph = JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
    const person = graph.find(item => item["@type"] === "Person");
    const page = graph.find(item => item["@type"] === "WebPage");
    assert.equal(page.mainEntity["@id"], person["@id"]);
    assert.equal(person.workLocation.name, "Bratislava");
    assert.ok(body.includes(person.email));
    assert.equal((body.match(/<h1\b/g) || []).length, 1);
    for (const question of ["price", "shop", "update", "manage"]) {
      assert.ok(body.includes(copy[language][`faq.${question}.q`]));
      assert.ok(body.includes(copy[language][`faq.${question}.a`]));
    }
    const services = graph.filter(item => item["@type"] === "Service");
    assert.equal(services.length, 3);
    for (const service of services) {
      assert.equal(service.provider["@id"], person["@id"]);
      assert.ok(body.includes(`id="${new URL(service["@id"]).hash.slice(1)}"`));
      assert.ok(body.includes(service.description));
    }
    const list = graph.find(item => item["@type"] === "ItemList");
    const block = sitemap.split(`<loc>${page.url}</loc>`)[1].split("</url>")[0];
    assert.equal(list.numberOfItems, (body.match(/src="\/assets\/projects\/live\//g) || []).length);
    assert.equal(list.numberOfItems, list.itemListElement.length);
    assert.equal((block.match(/<image:loc>/g) || []).length, list.numberOfItems);
    for (const project of list.itemListElement) {
      assert.ok(body.includes(`href="${project.url}"`));
      assert.ok(body.includes(`src="${new URL(project.image).pathname}"`));
      assert.ok(block.includes(`<image:loc>${project.image}</image:loc>`));
      assert.ok(llms.includes(project.name));
      assert.ok(llms.includes("](" + project.url + ")"));
      if (projectPages.some(key => details[key].live === project.url)) {
        assert.equal(project.item.creator["@id"], person["@id"]);
        assert.equal(project.item.url, project.url);
      } else {
        assert.equal(project.item?.creator, undefined);
      }
      if (/^(AZB|SAZ)/.test(project.name)) {
        assert.ok(project.description.includes(language === "sk" ? "Vo vývoji" : "Work in progress"));
      }
    }
    for (const [, target] of llms.matchAll(/\]\((https:[^)]+)\)/g)) {
      if (target.startsWith(page.url + "#")) assert.ok(body.includes(`id="${new URL(target).hash.slice(1)}"`));
    }
  }
});

test("every image candidate and font is publishable, while QA/source files stay private", async () => {
  const publicFiles = new Set(files);
  assert.deepEqual(files.filter(file => file.endsWith(".html")).sort(), Object.values(routes).flatMap(page => Object.values(page)).map(path => path.slice(1) + "index.html").sort());
  assert.ok(publicFiles.has("_redirects"));
  assert.ok(!publicFiles.has("service-page.js") && !publicFiles.has("service-page.css"));
  for (const name of ["robots.txt", "sitemap.xml", "site.css", "en/index.html"]) assert.ok(publicFiles.has(name));
  assert.ok(files.every(file => !/^(qa-|design-|content\/|tests\/|scripts\/)|\.(ttf|prompt\.txt)$/.test(file)));
  const html = renderPage(template, "sk", productionOrigin);
  for (const icon of ["favicon.svg", "favicon.ico"]) {
    assert.ok(publicFiles.has(icon));
    assert.ok(html.includes(`href="/${icon}"`));
    await access(new URL("../" + icon, import.meta.url));
  }
  const imagePaths = [...html.matchAll(/(?:src="|(?:srcset|imagesrcset)="|, )(\/assets\/[^\s",]+)/g)].map(match => match[1].slice(1));
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  const fontPaths = [...css.matchAll(/url\("\/(assets\/fonts\/[^\"]+)"\)/g)].map(match => match[1]);
  assert.equal(fontPaths.length, 3);
  for (const path of [...imagePaths, ...fontPaths]) {
    assert.ok(publicFiles.has(path), `Unpublished asset: ${path}`);
    await access(new URL("../" + path, import.meta.url));
  }
});

test("service guides and project pages are distinct, bilingual, reachable and correctly attributed", () => {
  const { sitemap, llms } = crawlerFiles(productionOrigin);
  const titles = new Set(), descriptions = new Set();
  for (const lang of ["sk", "en"]) {
    const home = renderPage(template, lang, productionOrigin);
    for (const page of [...projectPages, ...services]) {
      const url = productionOrigin + routes[page][lang];
      const entry = details[page][lang];
      const html = renderPage(template, lang, productionOrigin, { page });
      assert.ok(home.includes('href="' + routes[page][lang] + '"'));
      assert.ok(llms.includes('](' + url + ')'));
      assert.ok(sitemap.includes('<loc>' + url + '</loc>'));
      const block = sitemap.split('<loc>' + url + '</loc>')[1].split('</url>')[0];
      if (page === "apps" || page === "shoptet") {
        assert.doesNotMatch(block, /<image:loc>/);
        assert.doesNotMatch(html, /assets\/projects\//);
        assert.match(html, /<table class="guide-compare">/);
        assert.match(html, /assets\/hero-purple\/social-preview\.jpg/);
      } else {
        assert.equal((block.match(/<image:loc>/g) ?? []).length, 1);
        assert.ok(block.includes('/' + details[page].image + '.webp'));
      }
      assert.ok(html.includes('rel="canonical" href="' + url + '"'));
      assert.ok(html.includes('property="og:url" content="' + url + '"'));
      assert.ok(html.includes('href="/guide.css"') && html.includes('src="/menu.js"'));
      assert.equal((html.match(/rel="preload" as="image"/g) ?? []).length, 1);
      assert.match(html, /rel="preload" as="image" href="\/assets\/work-liquid\/liquid-aura-960\.webp"/);
      assert.match(html, /class="guide-stamp"[^>]+loading="lazy"/);
      assert.doesNotMatch(html, /noindex|google-site-verification|src="\/app.js"|undefined|data-copy|aggregateRating/);
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      const body = html.split('<main')[1].split('</main>')[0];
      for (const [title, bodyText] of entry.parts ?? []) {
        assert.ok(body.includes(title) && body.includes(bodyText));
      }
      for (const [language, path] of Object.entries(routes[page])) {
        assert.ok(html.includes('hreflang="' + language + '" href="' + productionOrigin + path + '"'));
        assert.ok(html.includes('href="' + path + '" lang="' + language + '"'));
      }
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
      const type = projectPages.includes(page) ? "CreativeWork" : "Service";
      const entity = graph.find(node => node["@type"] === type);
      assert.equal(entity.url, url);
      if (projectPages.includes(page)) {
        assert.equal(entity.about.url, details[page].live);
        assert.equal(entity.about.creator["@id"], productionOrigin + "/#oliver");
        assert.ok(body.includes(lang === "sk" ? "Autor webu" : "Website by"));
        assert.ok(body.includes(new URL(details[page].live).hostname.replace(/^www\./, "")));
      }
      assert.equal((entity.author ?? entity.provider)["@id"],productionOrigin + "/#oliver");
      assert.ok(graph.find(n => n["@type"] === 'Person').sameAs.some(link => link.includes('linkedin.com/in/oliverlibic')));
      const preview = renderPage(template, lang, "https://preview.example", {page});
      assert.ok(preview.includes("noindex, nofollow"));
      assert.ok(!preview.includes(productionOrigin));
      assert.ok(!titles.has(entry.title) && !descriptions.has(entry.description));
      titles.add(entry.title);
      descriptions.add(entry.description);
    }
  }
});
