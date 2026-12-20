# Portfolio — Odtlačok

The current website implements the selected monitor-to-textile concept in the
approved black/lilac palette. It is a static HTML/CSS/ES module site with native
scrolling, a layered scroll-driven hero, five featured projects, an expandable
project archive, a concise service section and email contact.

## Preview and checks

Requires Node 22 or newer. The only build tool is esbuild, pinned in the lockfile.

    npm ci
    npm run build
    npm test
    node scripts/dev.mjs --host 127.0.0.1 --port 8790

The dev server only serves the explicit publication list in scripts/build.mjs.
Restart it when changing the list. The build validates and clears its dist output
before copying files, so removed files cannot carry forward between builds.

## Contact

The user explicitly chose email links for this version. There is no contact form,
no client-side request collection and no call to the inquiry API or Turnstile.
Every contact link uses libic.oliver@gmail.com; service links optionally set a
subject. No email service account or payment is required.

The earlier optional Worker delivery backend and its tests remain in the
repository for a possible later decision. It is not used by this interface.
Do not configure email credentials or restore a form without the user's request.

## Motion

The hero uses two generated transparent WebP layers, not a flattened screenshot.
Its progress follows the measured sticky interval, supports reverse scrolling,
and gently damps updates independently of screen refresh rate. Pointer depth is
limited to devices with a fine mouse pointer. Animation work stops when settled.

The approved work exhibition uses separate transparent WebP artwork in
assets/work-liquid. liquid-aura.js gently displaces that texture with WebGL;
actual project screenshots, headings and links remain stable HTML. The renderer
initializes when the work scene approaches the viewport, pauses offscreen and when
the document is hidden, and provides a native pause/resume button. It respects
the system reduced-motion preference and ?motion=off, and retains a static
image when WebGL is unavailable. Tablet and mobile layouts stack the projects.
The left display shows the approved real ČSOB Bratislava Marathon page capture.

flow.css bounds the desktop hero stage to 940px rather than stretching its
empty tail in tall windows. The exhibition overlaps the hero by 140–200px;
the same liquid artwork extends upward with a transparent compositing mask.
workArrival in motion.js derives a reversible handoff from actual section
geometry and the smaller of window/stage height. That progress drives the
hero text/garment departure, project arrival and liquid texture phase. Faded
hero controls become inert until reverse scrolling brings them back.
The removed copyright/location/scroll-cue/manifesto strip stays absent; footer
copyright, primary CTA and archived projects are preserved. Reduced motion
uses separate static layouts with no overlap or hidden hero content.

services.css extends the approved type and raster material into the services
section. The two main service links retain their mailto destinations; automation
remains native details. A second lazy liquid renderer uses the already cached
artwork and shares pause preference with the exhibition. Illustrations have
subtle reversible scroll displacement. ResizeObserver remeasures services
after archive or automation expansion, and motion=off keeps a static layout.

contact.css closes the page with the approved raster imprint, a large
email invitation and the existing footer links. Its lazy liquid field shares
the same pause preference; contact entry uses the bounded workArrival helper.
The native email address remains visible, with no form or additional provider.

prefers-reduced-motion disables the scroll timeline, pointer movement, looping
cue and reveal animations, and presents the complete static composition.
For a reproducible still preview, append ?motion=off to the URL. This is also
used for browser QA. Navigation and project disclosure use native controls.

## Assets

Monitor and shirt originals, exact prompts and optimized WebP files are in
assets/hero-purple. These are illustrative product concepts, not completed
client merchandise. Project previews are browser captures documented in
`qa-bilingual/project-sources.json`. Bratislava Marathon and BeCool.sk lead the exhibition, followed by BeCool Shop,
SHEruns Shop and the AZB preview. The archive is rendered at build time from
`content/archive.mjs` with bilingual labels in `content/site-copy.mjs`.

Inter and Anton are self-hosted Google Fonts under their included SIL OFL
licenses. Existing licensed Lucide SVG icons are reused. Design exploration,
prompts, source PNG files and QA reports are excluded from publication.

The 640px monitor and 704px shirt are WebP exports from the original hero PNGs
using Sharp 0.34.5, Lanczos3 resize, quality 89, alphaQuality 100, effort 6 and
smartSubsample. The 704px stamp uses the original odtlacok-o.webp at quality 83
and alphaQuality 85. Keep each hero image's candidates and sizes in sync across
the preload, hero and services. The four backgrounds use the same responsive
source. WebGL uploads the selected image directly.

## Static response headers

The production build inlines minified CSS on both home pages and bundles the
module for each page type. Article pages share site.css and guide.css. The CSP
in dist/_headers authorizes the exact generated inline text by SHA-256. Deploy
HTML and headers together. Avoid post-build HTML rewriting or script injection.
The local server mirrors the static rule. The optional JSON API is separate.

HSTS starts with a one-day lifetime on the requested host only. It does not
enroll subdomains or request browser preload. Framing is disabled.

## Service and project pages

The home page, author profile, buying guide, three service guides and three case studies have distinct SK and EN URLs.
Edit copy, images and paired paths in content/details.mjs. The builder renders both languages
with the shared site header and footer. It generates sitemap.xml, llms.txt, canonical URLs,
reciprocal language links and structured data from those same entries. Keep the Google
verification meta tag on the production home page.

## Search engine notifications

The production build includes the public IndexNow verification file. Preview builds
omit it. After deployment, run `npm run indexnow -- /o-mne/ /en/about/` with the
canonical paths whose content changed. The command checks the public proof and
compares each live page with the local production build before notifying IndexNow.
Do not pass tracking parameters, unpublished links or unchanged pages. An accepted
notification confirms receipt only. Indexing and visibility are measured separately.

## Cloudflare

wrangler.jsonc invokes npm run build before bundling the Worker and publishes
only dist through the ASSETS binding. The branch build uses Wrangler versions
upload to produce a review preview. It does not switch the main domain.

## Preview metadata

WORKERS_CI_BRANCH selects this branch's stable review origin, so canonical and
Open Graph image URLs resolve on the preview itself. Preview builds include
noindex/nofollow. Main builds keep https://oliverlibic.dev as the canonical origin.
SITE_ORIGIN can explicitly override the origin for a future deployment; invalid
protocols, credentials and paths fail validation before output is published.

Cloudflare documents the injected branch variable in
[Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).
