# Somerset Pickleball Coach: project guide

Website for Rich's pickleball coaching. Live at **https://www.somersetpickleballcoach.com** (www is the main address; the bare domain redirects to it).

## The business (from Rich, 1 Dec 2026)
- **Coach: Rich**, a Level 1 coach with Pickleball England. Based near Yeovil.
- **Audience:** new players, players with no DUPR rating, and players rated under 3.5 DUPR.
- **Daytime coaching only.** 1-to-1, or one court for 2 to 4 players.
- **Price: £40 an hour per court, plus court hire.** Same price for 1 to 4 players. Court hire is paid to the venue.
- **Players choose what to work on** (the `TOPICS` list in `build.js`, also the tick boxes on the booking form).
- **Area:** courts within about an hour of Yeovil (town list in `build.js`). No named venues yet: venues are agreed with each player.
- No phone number, no reviews, no photos yet. Never invent any of these, or other qualifications (DBS, insurance, first aid) until Rich confirms them.
- Rich to update: named venues, a photo of Rich coaching, a longer "About" if wanted, how players pay.

## Folder layout and build
- `build.js` writes every HTML page, plus `sitemap.xml`, into `site/` (Node 18+, no packages). **All wording lives in `build.js`**: edit it, never the built HTML.
  - It writes each page's head tags (canonical, icons, link-preview tags) and schema: WebSite, SportsActivityLocation and FAQPage on the home page, Service on sessions-and-prices, BreadcrumbList on inner pages.
- `scripts/check.js` checks the built pages. It must show **0 errors** before any commit. It checks titles, descriptions, one H1, canonicals, valid schema, broken links, form labels, sitemap pages, visible TODO / "Rich to update" text, no phone links, and the search-appearance files and tags (favicon, manifest, og:, logo, WebSite schema).
- Workflow: edit `build.js`, run `node build.js`, run `node scripts/check.js`, commit, push.
- `build.js` adds a version stamp to `style.css` and `app.js` links (`?v=<hash>`). Always rebuild after editing either.
- `site/` holds static files the build doesn't write: `style.css`, `app.js`, `fonts/` (Montserrat, self-hosted, SIL OFL), icons, `og-image.png`, `_headers`, `robots.txt`, `site.webmanifest`.
- `404.html` is the not-found page (noindex).
- Preview: `python -m http.server 8080 --directory site`.

## Pages
- `/` home, `/what-to-work-on/`, `/sessions-and-prices/`, `/areas/`, `/privacy/`, `/thank-you/` (noindex), `404.html`.
- The booking form (`#book`) is on home, what-to-work-on, sessions-and-prices and areas.

## Search results and link previews
- Colours: navy `#17324d`, green `#0b7a5a`, ball yellow `#d4f03c`.
- `favicon.svg` is a pickleball. The icons and `og-image.png` are made from it by:
  `python "D:\storage\Claude\Move Domains\tools\make_icons.py" --svg site/favicon.svg --out site --bg "#17324d" --accent "#d4f03c" --card-title "Somerset Pickleball Coach" --card-sub "Coaching for beginners and improvers near Yeovil"`
- The tags are written by `build.js`. Don't run `search_tags.py` here.
- Check live: `node "D:\storage\Claude\Check Sites\scripts\search-appearance.mjs" somersetpickleballcoach.com`.

## Working style
- Plain English, short sentences, UK spelling. First person ("I") as Rich.
- Don't change prices, wording about qualifications, or contact details without asking Rich.
- Never put Rich's personal email address on the site.

## Hosting
(Filled in at launch.)
