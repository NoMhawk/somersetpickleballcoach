# Somerset Pickleball Coach: project guide

Website for Rich's pickleball coaching. Live at **https://www.somersetpickleballcoach.com** (www is the main address; the bare domain redirects to it).

## The business (from Rich, 1 Dec 2026)
- **Coach: Rich**, a Level 1 coach with Pickleball England. Based near Yeovil. Competes regularly in 3.5 and 4.0 tournaments (from Rich, 2 Dec 2026). Rich wants both points emphasised.
- The price note says "a group of 4 pays £10 each": update it by hand if the price changes.
- **Audience:** new players, players with no DUPR rating, and players rated under 3.5 DUPR.
- **Main audience (from Rich, 4 Dec 2026):** adults aged about 35 to 60, often retired or with weekdays free, with money to spend, who play regularly and want to get better and beat the friends they play with. Coaching focus: the fundamentals and court positioning. The copy speaks to them without naming ages.
- **Daytime coaching only.** 1-to-1, or one court for 2 to 4 players.
- **Price: £40 an hour per court, plus court hire.** Same price for 1 to 4 players. Court hire is paid to the venue.
- **Players choose what to work on** (the `TOPICS` list in `build.js`, also the tick boxes on the booking form).
- **Area:** courts within about an hour of Yeovil (town list in `build.js`). No named venues yet: venues are agreed with each player.
- No phone number or reviews yet. Never invent these, or other qualifications (DBS, insurance, first aid) until Rich confirms them.
- Rich to update: named venues, a longer "About" if wanted, how players pay.
- Photos of Rich (supplied 2 Dec 2026, originals in `D:\storage\Claude\pickleball`) are in `site/img/`: rich-coaching.jpg (About section, schema image), rich-tournament.jpg (English Open) and rich-thumbs-up.jpg (hidden on phones). Resized with Pillow; the coaching photo was cropped to remove an Instagram mute icon.

## Folder layout and build
- `build.js` writes every HTML page, plus `sitemap.xml`, into `site/` (Node 18+, no packages). **All wording lives in `build.js`**: edit it, never the built HTML.
  - It writes each page's head tags (canonical, icons, link-preview tags) and schema: WebSite, SportsActivityLocation (with Rich as a Person and his Pickleball England Level 1 credential) and FAQPage on the home page, Service on sessions-and-prices and the local area pages, BreadcrumbList on inner pages.
- `scripts/check.js` checks the built pages. It must show **0 errors** before any commit. It checks titles, descriptions, one H1, canonicals, valid schema, broken links, form labels, sitemap pages, visible TODO / "Rich to update" text, no phone links, and the search-appearance files and tags (favicon, manifest, og:, logo, WebSite schema).
- Workflow: edit `build.js`, run `node build.js`, run `node scripts/check.js`, commit, push.
- `build.js` adds a version stamp to `style.css` and `app.js` links (`?v=<hash>`). Always rebuild after editing either.
- `site/` holds static files the build doesn't write: `style.css`, `app.js`, `fonts/` (Montserrat, self-hosted, SIL OFL), icons, `og-image.png`, `_headers`, `robots.txt`, `site.webmanifest`.
- `404.html` is the not-found page (noindex).
- Preview: `python -m http.server 8080 --directory site`.

## Pages
- `/` home, `/what-to-work-on/`, `/sessions-and-prices/`, `/areas/`, `/areas/yeovil/`, `/areas/sherborne/`, `/areas/taunton/`, `/areas/dorset/`, `/privacy/`, `/thank-you/` (noindex), `404.html`.
- Local area pages come from the `LOCAL` list in `build.js`. Each needs its own towns and wording (no copy-paste pages). Add named venues there once Rich confirms them.
- `sitemap.xml` lists every page without noindex. `lastmod` only changes when a page's content changes; the dates are kept in `sitemap-dates.json` (commit it).
- The booking form (`#book`) is on home, what-to-work-on, sessions-and-prices and areas.

## Search results and link previews
- Colours: navy `#17324d`, green `#0b7a5a`, ball yellow `#d4f03c`.
- `favicon.svg` is a pickleball. The icons and `og-image.png` are made from it by:
  `python "D:\Claude\Website-Manager\move-domains\tools\make_icons.py" --svg site/favicon.svg --out site --bg "#17324d" --accent "#d4f03c" --card-title "Somerset Pickleball Coach" --card-sub "Coaching for beginners and improvers near Yeovil"`
- The tags are written by `build.js`. Don't run `search_tags.py` here.
- Check live: `node "D:\Claude\Website-Manager\check-sites\scripts\search-appearance.mjs" somersetpickleballcoach.com`.

## Working style
- Plain English, short sentences, UK spelling. First person ("I") as Rich.
- Don't change prices, wording about qualifications, or contact details without asking Rich.
- Never put Rich's personal email address on the site.

## Hosting (set up 1 Dec 2026)
- Domain registered at Cloudflare Registrar on 1 Dec 2026 ($11.17 a year, auto-renews). Cloudflare nameservers.
- Code: GitHub **NoMhawk/somersetpickleballcoach** (public). Branch `main`.
- Cloudflare Pages project **somersetpickleballcoach**: Git-connected to that repo, no build command, output folder `site`. Every push to `main` goes live in about a minute. Also serves https://somersetpickleballcoach.pages.dev.
- Custom domains on the Pages project: `www.somersetpickleballcoach.com` and `somersetpickleballcoach.com` (Cloudflare made the proxied CNAMEs).
- Redirect rule "Bare domain to www": `https://somersetpickleballcoach.com/*` → `https://www.somersetpickleballcoach.com/${1}`, 301, keeps the query string.
- Always Use HTTPS: on.

## Email
- Cloudflare Email Routing: `hello@somersetpickleballcoach.com` and a catch-all both forward to Rich's Gmail. MX (route1/2/3.mx.cloudflare.net), the `cf2024-1._domainkey` TXT and the SPF TXT were added by Email Routing.
- Replying as hello@: SMTP2GO (shared account, EU) sender domain verified; SMTP user `somersetpickleballcoach`. Its DNS records must stay and be **DNS only**: CNAMEs `em1267897` → return.smtp2go.net, `s1267897._domainkey` → dkim.smtp2go.net, `link` → track.smtp2go.net. This domain used the 5th and last free SMTP2GO sender domain.
- Gmail "Send mail as" for hello@ (name "Rich Taylor", server mail-eu.smtp2go.com, port 587, TLS, user `somersetpickleballcoach`, not an alias). Tested 1 Dec 2026: delivered through SMTP2GO, DKIM and SPF align with the domain. Gmail replies from the address a message was sent to.
- DMARC: `_dmarc` TXT `v=DMARC1; p=none; rua=...@dmarc-reports.cloudflare.net`, added 1 Dec 2026 through Cloudflare DMARC Management (reports in Cloudflare > Email > DMARC Management). After a few weeks of clean reports it can move to `p=quarantine`, but only if Rich agrees.

## Booking form
- Posts straight to Web3Forms (no script). Account `hello@somersetpickleballcoach.com` (made 2 Dec 2026, so Gmail replies come from hello@somersetpickleballcoach.com; old account somersetpickleballcoach@richietaylor.net no longer used), Free plan (250 a month). Form "Somerset Pickleball Coach booking form", access key in `build.js` (public, not a secret).
- Each enquiry is emailed to that account address, which reaches Rich's Gmail. Visitors then go to `/thank-you/`. Hidden `botcheck` box catches spam bots. The privacy notice names Web3Forms.

## Analytics and search
- Cloudflare Web Analytics, automatic setup ("Enable"). No script in the code, no cookies.
- Google Search Console: domain property `somersetpickleballcoach.com`, verified by a `google-site-verification` TXT record in Cloudflare DNS. **Do not delete it.** Sitemap `https://www.somersetpickleballcoach.com/sitemap.xml` submitted 1 Dec 2026.
- Daily checks: `D:\Claude\Website-Manager\check-sites\sites\somersetpickleballcoach.com.md`.
