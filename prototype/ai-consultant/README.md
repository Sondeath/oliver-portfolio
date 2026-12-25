# AI consultant — isolated UX + implementation prototype

**No production changes. No hosting, live AI calls, actual lead mail, or paid services have been activated. An empty EU-jurisdiction D1 sandbox and verified recipient have been prepared separately in Cloudflare Free.** The root portfolio build and Worker remain unchanged; this folder is intentionally excluded from its explicit publication list. Do not copy it into dist or configure any Cloudflare deployment without Oliver's approval.

## Try the prototype (free, local)

From the repository root:

```sh
python3 -m http.server 8788 --bind 127.0.0.1 --directory prototype/ai-consultant/public
```

Open http://127.0.0.1:8788/. SK/EN, existing website or no website, four guided questions, scope-based estimated budget (the budget selected does not set the price), illustrative hero concept, lead confirmation and copyable brief are interactive. The demo gives clearly marked, response-driven examples; it does not fetch the entered website, invoke an AI service, store personal data or send email. The generated self-contained HTML can also be opened locally without a server.

Run `node --test prototype/ai-consultant/worker.test.mjs` for backend tests. `node prototype/ai-consultant/export-preview.mjs /tmp/oliver-ai-consultant.html` makes a self-contained HTML demo including portfolio fonts under their included SIL OFL licenses. Run the existing portfolio `npm ci && npm run build && npm test` to check regression.

## Isolated backend preparation (approved; production rollout requires separate approval)

- Independent Cloudflare Workers Free preview only. `wrangler.example.jsonc` is an example, not deployable as-is. It has live mode disabled. Verify the actual account is Workers Free, never enable Paid/credit billing, and keep the isolated sandbox inaccessible to the public; production deployment is not approved. Model `@cf/google/gemma-4-26b-a4b-it`; Workers AI free cap 10,000 neurons/day (shared at account level), no overage without a paid plan. 30 AI invocations/day via atomic D1 quota, **five maximum total per IP per UTC day across all websites**, plus five per IP and normalized target hostname. No-website uses a shared per-IP bucket. IPs are never stored raw; HMAC uses a dedicated RATE_LIMIT_SECRET and UTC-day salt. Expire old quota rows during approved maintenance. Verify trusted Cloudflare cf-connecting-ip header; fail closed if missing., max 550 output tokens, bounded input. The account-level free cap is the hard spending boundary; the 30-call local guard is not a dollar cap if the account is upgraded. No chargeable images; render a small theme-based hero with generated copy. If quota or provider unavailable, offer a clearly marked response-only fallback.
- D1 isolated database: the schema was applied to the new oliver-ai-consultant-sandbox database only; do not touch other databases. It stores a lead after explicit contact permission. The browser-provided concept snapshot is marked unverified; recompute scope pricing server-side. Native Cloudflare Email Sending (Free to verified recipients), or an explicitly configured Resend fallback, uses the existing portfolio recipient, libic.oliver@gmail.com, only after contact consent and durable D1 insert. FREE account must be verified; cap 30 leads/day, no enabled overages. Native EMAIL binding requires an onboarded sender domain and fixed verified recipient. Resend requires a configured sender and API key; neither provider is enabled. Do not retry via the second provider on ambiguous failure. D1 records a provider-accepted status or pending, not guaranteed inbox delivery. Same lead ID avoids duplicate inserts/sends; pending notifications remain available for an owner-reviewed recovery step. Before production, agree on access, privacy policy, retention/deletion, and authenticated administration. Direct email remains only a discreet fallback. Never log contacts or return another lead to a visitor.
- Turnstile Free: configure a hostname-bound site key and secret only after approval. Server verifies action and hostname per request. Contact details are not sent to the LLM. No automatic provider upgrade or paid AI Gateway. Local tests mock all external services.
- **Real URL analysis is a gated piece of the later deployment.** For the private sandbox, SANDBOX_FIXED_REVIEW=true permits bounded, redirect-disabled HTTPS GETs to only two fixed roots (example.com and oliverlibic.dev), with no credentials or subresource requests. All other URLs fall back to the brief without claiming an audit. The Worker can also accept HTML from an optional dedicated `PUBLIC_CRAWLER` service binding, then extract observable evidence (title, H1, meta description). It *does not* autonomously fetch arbitrary visitor URLs: a production crawler requires an egress design with DNS resolution pinning, public IP enforcement, redirect revalidation, no private networks, no credential forwarding, strict HTTP/size/timeout limits, and injection-resistant extraction. Without the binding, the result must say the site was not verified. Do not wire a generic fetch proxy. AI receives only selected evidence and limited business input, never direct tool access.
- Integrated production section placement (future, not changed): replace the prominent “Napíšte mi” header and final contact CTA with “Získať návrh webu”, pointing to the new consultant. Keep a discreet direct email link in the footer and direct-contact fallback for unavailable AI/accessibility. immediately after existing project exhibition, using existing palette (#0B090F, #A879FF) and self-hosted Anton/Inter; keep existing CTA and both locales. A separate review should verify existing motion/scroll behavior, CSP, security, accessibility, provider availability, and budget before any integration/merge or production deployment.

Pricing sources: https://developers.cloudflare.com/workers-ai/platform/pricing/ and https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/; D1 https://developers.cloudflare.com/d1/platform/pricing/; Turnstile https://developers.cloudflare.com/turnstile/plans/. As of 2026-12-23. Example price estimates in the demo are nonbinding proposal ranges, not client quotes.

Email: https://resend.com/pricing (verify Free account and sender before enablement).

Optional browser smoke: with Playwright available and local server running as above, `node prototype/ai-consultant/ui-smoke.cjs` exercises desktop SK and mobile EN, URL validation, completion, demo lead simulation, browser errors and overflow. Supply `CHROMIUM_PATH` if testing against an existing Chromium. Independent cloud verification used headless Chromium and also opened the standalone exported HTML. Prototype worker tests exercise quota, provider failure, consent, and fixed recipient with mock providers only.

## Integrated local portfolio preview

The approved original logo asset and compact wordmark are reused by the consultant. The preview-only integration replaces prominent generic mail CTAs across homepage and detail pages with the AI consultant, adds a ribbon after projects, and reduces the oversized contact section to a compact invitation with a discreet direct-email fallback. Merch and automation's dedicated email routes still work. SK/EN links preserve visitor language.

```sh
CONSULTANT_PREVIEW=1 SITE_ORIGIN=http://127.0.0.1:8790 node scripts/dev.mjs --port 8790
```

Open http://127.0.0.1:8790/ (or `/en/`). The preview flag rejects every non-loopback origin; ordinary builds, including automated branch builds, retain the original pages and never publish the consultant assets. `node --test prototype/ai-consultant/integration.test.mjs` verifies the gate and CTA mapping. The independent integrated browser check exercised actual CTA links, SK desktop and EN mobile, brand image load and the entry flow. No Worker deployment or actual AI request yet.


### Sandbox activation checklist

- Copy the example configuration locally as a separate ignored file, name the Worker oliver-ai-consultant-sandbox and use the exact newly created D1 database ID; keep workers_dev and preview_urls false. Never attach a production route.
- Use only an authorized deploy session and private authenticated remote test environment. Set SANDBOX_FIXED_REVIEW=true only for this sandbox and configure Turnstile and RATE_LIMIT_SECRET securely; never commit secrets.
- Email Sending dashboard verified the fixed Gmail recipient and Free plan, but no available sending zone was shown. Do not upgrade or change production DNS/MX. Onboard only a separately approved existing domain/subdomain for sending; bind EMAIL to the verified address and restrict sender. Test synthetic lead, D1 row and inbox receipt before enabling a public flow.
- Test the sixth invocation, global daily limit, consent, duplicate submission, unavailable AI/URL and failed delivery. Real arbitrary-domain review remains out of scope until secure egress is implemented and reviewed.
- Cloudflare Email Sending documentation: https://developers.cloudflare.com/email-service/platform/pricing/ and https://developers.cloudflare.com/email-service/api/send-emails/workers-api/.

### Existing-site multipage review (QA, Dec 25)

The existing-site flow asks for one priority; notes are optional. The crawler reads
a bounded homepage and up to four linked, same-origin public content pages.
It skips queries, actions, private destinations, disallowed robots rules, and
subpage redirects. It reports actual successful page count and partial HTML.
The model is called only once per approved analysis. No image/visual, performance,
or full-site claims are made. Existing-site pricing requires scope confirmation.

Cloudflare Free QA ran the multipage implementation on the private sandbox:
both languages returned real site-specific findings; some model responses needed
prompt refinement. Cloudflare analytics reported successful requests with CPU
above 10 ms (around 23–32 ms), so **do not deploy the direct multipage variant to
production**. The proposed internal `review-pages-worker.mjs` isolates the root
and each additional page into separate service-binding invocations. It has no
public hostname, previews, routes, DB, email, secrets, or AI binding. Only use
the existing `REVIEW_PAGES` service binding after deploying and measuring a
private QA Worker with strict public fetch protections; existing production
without the service remains homepage-only. No account plan upgrades.

Oliver chose to wait for Workers Paid on Dec 26. No internal service needs to
be created for that plan. Set the non-secret `PAID_MULTIPAGE_REVIEW=true` only
after verifying the Paid plan and uploading a new version with the Paid CPU
limit. Preserve all original binding values, secrets, routes, cron and security
settings. By default multipage remains disabled in production without this
flag or the optional service.
