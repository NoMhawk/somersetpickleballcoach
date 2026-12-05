#!/usr/bin/env node
// Builds every HTML page of somersetpickleballcoach.com into site/. No npm packages needed (Node 18+).
//   node build.js
// All wording lives in this file. Static files (style.css, app.js, fonts, icons, og-image.png,
// _headers, robots.txt, site.webmanifest) live in site/ and are not touched.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SITE = {
  url: 'https://www.somersetpickleballcoach.com',
  domain: 'somersetpickleballcoach.com',
  name: 'Somerset Pickleball Coach',
  coach: 'Rich',
  email: 'hello@somersetpickleballcoach.com',
  web3formsKey: '57fd00b8-deb5-44b0-be24-bdc0b0c5f79a', // public form key, not a secret
  price: '£40',
};
const OUT = path.join(__dirname, 'site');
// Version stamps so browsers fetch a fresh copy whenever style.css or app.js changes.
const ver = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, f))).digest('hex').slice(0, 10);
const CSS = `/style.css?v=${ver('style.css')}`;
const JS = `/app.js?v=${ver('app.js')}`;

// Towns within about an hour's drive of Yeovil.
const TOWNS = {
  Somerset: ['Yeovil', 'Martock', 'Crewkerne', 'South Petherton', 'Ilminster', 'Chard', 'Somerton', 'Langport',
    'Street', 'Glastonbury', 'Wells', 'Shepton Mallet', 'Castle Cary', 'Bruton', 'Wincanton', 'Frome', 'Taunton', 'Bridgwater'],
  Dorset: ['Sherborne', 'Gillingham', 'Shaftesbury', 'Sturminster Newton', 'Blandford Forum', 'Dorchester',
    'Beaminster', 'Bridport', 'Lyme Regis', 'Weymouth'],
  'Devon and Wiltshire': ['Axminster', 'Honiton', 'Mere', 'Warminster'],
};
const ALL_TOWNS = Object.values(TOWNS).flat();
const MAIN_TOWNS = ['Yeovil', 'Sherborne', 'Crewkerne', 'Chard', 'Ilminster', 'Somerton', 'Street', 'Glastonbury', 'Wells',
  'Castle Cary', 'Wincanton', 'Taunton', 'Dorchester', 'Bridport'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- What players can work on ----------
// Each one is a tick box on the booking form, so players choose the focus of their session.
const TOPICS = [
  ['starting', 'Getting started', 'New to the game? Grip, ready position, the basic strokes, and how a game works from the first serve.'],
  ['serve', 'Serve and return', 'A serve you can rely on when the score is close, and a deep return that gives you time to get to the kitchen line.'],
  ['third', 'Third shot drop', 'The shot that gets the serving team to the net. When to drop, when to drive, and how to stop popping it up.'],
  ['dinking', 'Dinking', 'Soft hands, patience and placement. Cross-court and straight dinks, and how to wait for the ball to attack.'],
  ['resets', 'Volleys and resets', 'Blocking hard shots back into the kitchen, punch volleys, and staying calm when the ball speeds up.'],
  ['transition', 'Getting to the kitchen line', 'Moving through the transition zone, the split step, and not getting stuck at the back while your opponents take the net.'],
  ['doubles', 'Court positioning in doubles', 'Where to stand, moving as a pair, who takes the middle, covering lobs, and the basics of stacking.'],
  ['rules', 'Rules and scoring', 'Calling the score, the kitchen rules, faults, and the questions that start arguments at club sessions.'],
  ['lobs', 'Lobs and overheads', 'When a lob is a good idea, how to hit one, and how to deal with one coming at you.'],
  ['drives', 'Drives and passing shots', 'Hitting with pace and purpose, and choosing the right moment to speed the ball up.'],
  ['footwork', 'Footwork and movement', 'Balance, getting set before you hit, and moving well without wasting energy.'],
  ['strategy', 'Match play and tactics', 'Shot choice, playing real points, and a plan for the people you play every week, including the bangers and the lobbers.'],
];

// ---------- Drawings (the small ball icon) ----------
const N = '#17324d', Y = '#d4f03c';
const ball = (cx, cy, r, fill = Y, stroke = N) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
  `<g fill="${stroke}"><circle cx="${cx - r / 3}" cy="${cy - r / 3}" r="${r / 7}"/><circle cx="${cx + r / 3}" cy="${cy - r / 4}" r="${r / 7}"/><circle cx="${cx}" cy="${cy + r / 3}" r="${r / 7}"/></g>`;
const SMALL_BALL = `<svg class="icon" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">${ball(24, 24, 18, Y, N)}</svg>`;

// Photo of Rich: WebP (full size and a smaller one for phones) with a JPEG fallback.
// Files are in site/img/: <name>.jpg, <name>.webp and <name>-<small>.webp.
const photo = (name, w, h, small, alt, sizes, eager = false) =>
  `<picture><source type="image/webp" srcset="/img/${name}-${small}.webp ${small}w, /img/${name}.webp ${w}w" sizes="${sizes}">` +
  `<img src="/img/${name}.jpg" width="${w}" height="${h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;

// ---------- Shared pieces ----------
const NAV = [
  ['/', 'Home'],
  ['/what-to-work-on/', 'What to work on'],
  ['/sessions-and-prices/', 'Sessions and prices'],
  ['/areas/', 'Areas'],
];

function header(current) {
  const items = NAV.map(([href, label]) =>
    `<li><a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n            ');
  return `  <a class="skip-link" href="#main">Skip to content</a>
  <header id="header">
    <div class="header">
      <div class="nav-bar">
        <div class="brand"><a href="/">Somerset <span>Pickleball</span> Coach</a></div>
        <nav class="nav-list" aria-label="Main">
          <button type="button" class="hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu"><span class="bar"></span></button>
          <ul id="nav-menu">
            ${items}
            <li class="nav-cta"><a href="#book">Book a session</a></li>
          </ul>
        </nav>
      </div>
    </div>
  </header>`;
}

function footer() {
  return `  <footer class="site-footer">
    <div class="wrap">
      <div class="cols">
        <div>
          <h2>${SITE.name}</h2>
          <p>Daytime pickleball coaching for regular players who want to get better, and for beginners. Within about an hour of Yeovil. ${SITE.price} an hour per court, plus court hire.</p>
          <p>Email: <a href="mailto:${SITE.email}">${SITE.email}</a></p>
        </div>
        <div>
          <h2>Coaching</h2>
          <ul>
            <li><a href="/what-to-work-on/">What to work on</a></li>
            <li><a href="/sessions-and-prices/">Sessions and prices</a></li>
            <li><a href="/areas/">Areas</a></li>
          </ul>
        </div>
        <div>
          <h2>More</h2>
          <ul>
            <li><a href="/#book">Book a session</a></li>
            <li><a href="/privacy/">Privacy notice</a></li>
          </ul>
        </div>
      </div>
      <p class="legal">© ${SITE.name}. Website by RT Web Design.</p>
    </div>
  </footer>
  <script src="${JS}" defer></script>`;
}

function bookSection(heading = 'Book a session') {
  const boxes = TOPICS.map(([k, label]) =>
    `<label class="check"><input type="checkbox" name="Work on: ${label}" value="Yes"> ${label}</label>`).join('\n            ');
  return `  <section class="section section-alt" id="book">
    <div class="wrap contact-wrap">
      <div>
        <h2>${heading}</h2>
        <p>Tell me who is playing, roughly where you are, and what you would like to work on. I'll reply by email to agree a day, a time and a court.</p>
        <p><strong>${SITE.price} an hour per court, for 1 to 4 players, plus court hire.</strong> Sessions are in the daytime.</p>
        <p>Prefer email? Write to <a href="mailto:${SITE.email}">${SITE.email}</a></p>
      </div>
      <form class="contact-form" action="https://api.web3forms.com/submit" method="post">
        <input type="hidden" name="access_key" value="${SITE.web3formsKey}">
        <input type="hidden" name="subject" value="New coaching enquiry from ${SITE.domain}">
        <input type="hidden" name="from_name" value="${SITE.name} website">
        <input type="hidden" name="redirect" value="${SITE.url}/thank-you/">
        <input type="checkbox" name="botcheck" class="hidden-field" tabindex="-1" autocomplete="off">
        <div class="form-row">
          <label for="f-name">Your name</label>
          <input id="f-name" type="text" name="name" required autocomplete="name">
        </div>
        <div class="form-row">
          <label for="f-email">Email address</label>
          <input id="f-email" type="email" name="email" required autocomplete="email">
        </div>
        <div class="form-row">
          <label for="f-players">How many players?</label>
          <select id="f-players" name="Players" required>
            <option value="">Choose</option>
            <option>Just me (1-to-1)</option>
            <option>2 players</option>
            <option>3 players</option>
            <option>4 players</option>
          </select>
        </div>
        <div class="form-row">
          <label for="f-level">Your level</label>
          <select id="f-level" name="Level" required>
            <option value="">Choose</option>
            <option>New to pickleball</option>
            <option>Playing, but no DUPR rating</option>
            <option>DUPR under 3.0</option>
            <option>DUPR 3.0 to 3.5</option>
            <option>Not sure</option>
          </select>
        </div>
        <fieldset class="form-row form-row-wide checks">
          <legend>What would you like to work on? <span class="optional">(tick any)</span></legend>
          <div class="check-grid">
            ${boxes}
          </div>
        </fieldset>
        <div class="form-row">
          <label for="f-area">Town or postcode</label>
          <input id="f-area" type="text" name="Area" required autocomplete="postal-code">
        </div>
        <div class="form-row">
          <label for="f-when">Days and times that suit you <span class="optional">(optional)</span></label>
          <input id="f-when" type="text" name="When" placeholder="For example, Tuesday or Thursday mornings">
        </div>
        <div class="form-row form-row-wide">
          <label for="f-message">Anything else? <span class="optional">(optional)</span></label>
          <textarea id="f-message" name="message" rows="4" placeholder="For example, a court you already use, or what keeps going wrong in your games"></textarea>
        </div>
        <p class="form-note form-row-wide">I only use your details to reply to you and arrange coaching. See the <a href="/privacy/">privacy notice</a>.</p>
        <button type="submit" class="btn form-row-wide">Send enquiry</button>
      </form>
    </div>
  </section>`;
}

// Head: title, description, canonical, icons, link-preview tags, optional schema.
function head({ title, description, urlPath, noindex = false, schema = [] }) {
  const url = SITE.url + urlPath;
  const preview = noindex ? '' : `
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE.url}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${SITE.name}">
  <meta property="og:locale" content="en_GB">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE.url}/og-image.png">`;
  const ld = schema.map((o) => `\n  <script type="application/ld+json">${JSON.stringify(o)}</script>`).join('');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <link rel="canonical" href="${url}">
  <link rel="preload" href="/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${CSS}">
  <!-- search-appearance -->
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#17324d">${preview}${ld}
  <!-- /search-appearance -->
</head>`;
}

const ORG_ID = SITE.url + '/#org';
const COACH_ID = SITE.url + '/#rich';
// Somerset and Dorset as counties, a rough one-hour circle around Yeovil, and each named town.
const YEOVIL_GEO = { '@type': 'GeoCoordinates', latitude: 50.9421, longitude: -2.6336 };
const county = (name) => ({ '@type': 'AdministrativeArea', name: `${name}, England` });
const townPlace = (t) => ({ '@type': 'City', name: t });
const areaServed = [county('Somerset'), county('Dorset'),
  { '@type': 'GeoCircle', geoMidpoint: YEOVIL_GEO, geoRadius: 55000 }, ...ALL_TOWNS.map(townPlace)];
// Who the coaching is for (used in Service schema).
const AUDIENCE = { '@type': 'PeopleAudience', audienceType: 'New pickleball players, players with no DUPR rating, and players rated under 3.5 DUPR' };
// Rich as a person: only facts he has confirmed (Level 1 coach with Pickleball England, plays 3.5 and 4.0 tournaments).
const coachSchema = {
  '@type': 'Person', '@id': COACH_ID, name: SITE.coach, jobTitle: 'Pickleball coach',
  image: SITE.url + '/img/rich-coaching.jpg', worksFor: { '@id': SITE.url + '/#org' },
  hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'Pickleball England Level 1 coach',
    credentialCategory: 'Coaching qualification', recognizedBy: { '@type': 'Organization', name: 'Pickleball England' } },
  knowsAbout: ['Pickleball', ...TOPICS.map(([, label]) => label)],
};
// Breadcrumb: pass [path, name] pairs after Home, e.g. breadcrumb(['/areas/', 'Areas'], ['/areas/yeovil/', 'Yeovil']).
const breadcrumb = (...trail) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['/', 'Home'], ...trail].map(([u, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + u })),
});
// Coaching service, optionally for one area.
const serviceSchema = (urlPath, served = areaServed, name = 'Pickleball coaching') => ({
  '@context': 'https://schema.org', '@type': 'Service', name, serviceType: 'Pickleball coaching',
  url: SITE.url + urlPath, provider: { '@id': ORG_ID }, areaServed: served, audience: AUDIENCE,
  offers: { '@type': 'Offer', price: '40', priceCurrency: 'GBP', description: 'Per hour per court, for 1 to 4 players. Court hire is extra.',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: '40', priceCurrency: 'GBP', unitCode: 'HUR', unitText: 'hour per court' } },
});

function page({ urlPath, title, description, body, noindex, schema }) {
  return `${head({ title, description, urlPath, noindex, schema })}
<body>
${header(urlPath)}
  <main id="main">
${body}
  </main>
${footer()}
</body>
</html>
`;
}

const ticks = (items, cols = true) => `<ul class="ticks${cols ? ' cols' : ''}">\n${items.map((i) => `          <li>${i}</li>`).join('\n')}\n        </ul>`;
const towns = (list) => `<ul class="towns">${list.map((t) => `<li>${t}</li>`).join('')}</ul>`;
const priceBoxes = () => `<div class="prices">
          <div class="price"><div class="amount">${SITE.price}</div><div class="per">an hour per court, for 1-to-1 or up to 4 players</div></div>
        </div>
        <p class="price-note">It's the same ${SITE.price} whether it's just you or 4 of you, so a group of 4 pays £10 each. Court hire is extra and is paid to the venue.</p>`;
const steps = () => `<ol class="steps">
          <li><h3>Pick what to work on</h3><p>Use the form to tell me who is playing, your level, and the parts of your game you want to improve.</p></li>
          <li><h3>Agree a time and a court</h3><p>I'll reply by email to agree a daytime slot and a court that suits you, within about an hour of Yeovil.</p></li>
          <li><h3>Play and improve</h3><p>The hour is built around what you picked, so it goes on the things that make the biggest difference. Then take it into your next game with your usual group.</p></li>
        </ol>`;
const topicCards = (list) => `<div class="grid grid-3">
${list.map(([, h, p]) => `          <div class="card">${SMALL_BALL}<h3>${h}</h3><p>${p}</p></div>`).join('\n')}
        </div>`;

const FAQ_COMMON = [
  ['Who is the coaching for?', 'Mostly adults who play regularly, often several times a week, and want to get better. Many have their weekdays free. I coach players who are new to pickleball, players without a DUPR rating, and players rated under 3.5. If you are not sure where you fit, tick "Not sure" on the form.'],
  ['I\'ve played for years without lessons. Will coaching still help?', 'Usually, yes. Most people learn from friends or at club sessions, and pick up a few habits that quietly cost them points. Tell me how you play and what keeps going wrong, and we\'ll spend the hour on what makes the biggest difference.'],
  ['Can you help me beat the people I play every week?', 'That\'s what a lot of players want, and it\'s a good goal. Sound fundamentals and good court positioning win more points at club level than anything flashy. Tell me how your usual opponents play, and we can work on a plan for them.'],
  ['What is DUPR?', 'DUPR is the rating system many pickleball players and clubs use. It gives each player a number based on their match results. You don\'t need a rating to book: plenty of the players I coach won\'t have one.'],
  ['How much does it cost?', `${SITE.price} an hour per court, plus court hire. The price is the same for 1 to 4 players.`],
  ['Can I bring friends?', 'Yes. Up to 4 players can share one court for the same price, so the cost is split between you. Your regular doubles partner is welcome too.'],
  ['When are sessions?', 'In the daytime. Tell me the days and times that suit you in the form and we\'ll find a slot.'],
  ['Where are sessions?', 'At a court within about an hour of Yeovil. We agree the venue together. If you already play somewhere, I can usually come to you.'],
  ['Are you qualified?', `Yes. I'm a Level 1 coach with Pickleball England, and I compete regularly in 3.5 and 4.0 tournaments.`],
  ['What should I bring?', 'Comfortable sportswear, court shoes, water, and your paddle if you have one. If you don\'t have a paddle yet, say so in the form.'],
];
const faq = (list) => `<div class="faq">
          ${list.map(([q, a]) => `<details><summary>${q}</summary><div><p>${a}</p></div></details>`).join('\n          ')}
        </div>`;
const faqSchema = (list) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

// ---------- Home ----------
function homePage() {
  const title = 'Pickleball Coach in Somerset | Lessons Near Yeovil';
  const description = `Daytime pickleball lessons near Yeovil with a Pickleball England Level 1 coach. Sharpen your fundamentals and court positioning, and win more games.`;
  const body = `    <section class="hero">
      <div class="wrap">
        <div>
          <h1>Pickleball coaching to help you <span class="accent">win more of your games</span></h1>
          <p class="lead">You play every week and you love it. Now you want to get better, and maybe start beating the people you play with. I'm ${SITE.coach}, a Pickleball England Level 1 coach who competes regularly in 3.5 and 4.0 tournaments. I coach in the daytime, within about an hour of Yeovil, and I focus on the fundamentals and court positioning that win most points. Book 1-to-1 or bring up to 3 friends.</p>
          <ul class="facts">
            <li>${SITE.price} an hour per court: 1-to-1 or up to 4 players</li>
            <li>Pickleball England Level 1 coach</li>
            <li>Competes at 3.5 and 4.0</li>
            <li>Daytime sessions</li>
          </ul>
          <div class="btn-row">
            <a class="btn" href="#book">Book a session</a>
            <a class="btn btn-ghost" href="/what-to-work-on/">What you can work on</a>
          </div>
        </div>
        <figure class="hero-photo">${photo('rich-coaching', 754, 849, 480, 'Rich, pickleball coach, at the net with a paddle during a coaching session', '(min-width: 900px) 420px, 90vw', true)}</figure>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Who it's for</h2>
        <p class="section-intro">Most of the people I coach play regularly and have time during the week: retired, working flexible hours, or just keeping weekdays free for the things they enjoy. They don't want to play like a professional. They want to play better than they do now.</p>
        <div class="grid grid-3">
          <div class="card">${SMALL_BALL}<h3>Regular players</h3><p>You play with the same group most weeks and the results don't change much. Find out why you lose the points you lose, and fix it.</p></div>
          <div class="card">${SMALL_BALL}<h3>No rating, or under 3.5</h3><p>You play socially, with or without a DUPR rating. Tighten up the basics before you start playing tournaments or rated games.</p></div>
          <div class="card">${SMALL_BALL}<h3>New to pickleball</h3><p>Just started, or only had a go a few times? Learn the rules, the scoring and the basic shots properly from the start.</p></div>
        </div>
        <div class="callout">
          <h2>Been playing for a while, but never had any coaching?</h2>
          <p>Maybe you learned pickleball at a taster session, or friends introduced you to it, and you've been playing ever since without anyone showing you how. That's how most people start.</p>
          <p>Whether you want to go up to the next level, or just fix the basics because nobody ever showed you, I'll tailor a lesson for you. Tell me how you play and what you want to improve, and we'll spend the hour on what makes the biggest difference.</p>
          <div class="btn-row"><a class="btn" href="#book">Tell me about your game</a></div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Win more points without hitting harder</h2>
        <p class="section-intro">At club level, most points aren't won by brilliant shots. They're lost: a ball into the net, a return that pops up, or a player standing in the wrong place. Cut those out and you win more games, with less running about.</p>
        ${ticks(['Fundamentals that hold up when the score is close', 'Court positioning: where to stand, and when to move', 'Shot choice: when to be patient and when to attack', 'Moving as a pair with your doubles partner', 'Getting to the kitchen line, and staying there', 'A plan for the players you face every week'])}
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>You choose what to work on</h2>
        <p class="section-intro">Every session is built around the things you pick. These are where most of my players start:</p>
        ${topicCards(TOPICS.filter(([k]) => ['serve', 'third', 'dinking', 'transition', 'doubles', 'strategy'].includes(k)))}
        <p style="margin-top:24px"><a href="/what-to-work-on/">See everything you can work on →</a></p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Simple prices</h2>
        ${priceBoxes()}
        <p style="margin-top:12px"><a href="/sessions-and-prices/">More about sessions and prices →</a></p>
      </div>
    </section>

    <section class="section">
      <div class="wrap about">
        <div>
          <h2>About your coach</h2>
          <p>I'm ${SITE.coach}, a Level 1 coach with Pickleball England, based near Yeovil.</p>
          <p>I also compete regularly in 3.5 and 4.0 tournaments. That means I still play the shots I coach under real match pressure, and I know what it takes to move up from where you are now.</p>
          <p>I coach in the daytime, 1-to-1 or one court at a time, so you get my full attention for the whole hour. Most of my players are adults who play several times a week and want to get better: new players, players without a rating, and players under 3.5. That's the level where sorting out the fundamentals and your court positioning makes the quickest difference.</p>
          ${ticks(['Pickleball England Level 1 coach', 'Plays 3.5 and 4.0 tournaments regularly', 'Beginners and players under 3.5', `${SITE.price} an hour, 1-to-1 or up to 4 players`, 'You choose what to work on'], false)}
        </div>
        <figure class="about-photo">${photo('rich-thumbs-up', 602, 710, 400, 'Rich giving a thumbs up on court, with his paddle held in his teeth', '(min-width: 900px) 420px, 90vw')}<figcaption>Pickleball should be fun</figcaption></figure>
      </div>
      <div class="wrap photo-row">
        <figure>${photo('rich-tournament', 1280, 724, 800, 'Rich jumping to hit a volley in a doubles match at the English Open', '(min-width: 1180px) 1100px, 94vw')}<figcaption>Competing at the English Open</figcaption></figure>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Where I coach</h2>
        <p class="section-intro">Courts within about an hour of Yeovil, across Somerset and Dorset.</p>
        ${towns(MAIN_TOWNS)}
        <p style="margin-top:18px">And the towns and villages in between. <a href="/areas/">See all the areas I cover</a>.</p>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>How it works</h2>
        ${steps()}
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Questions</h2>
        ${faq(FAQ_COMMON)}
      </div>
    </section>

${bookSection()}`;
  return page({
    urlPath: '/', title, description, body,
    schema: [
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE.url + '/#website', name: SITE.name,
        alternateName: SITE.domain, url: SITE.url + '/', inLanguage: 'en-GB', publisher: { '@id': ORG_ID } },
      { '@context': 'https://schema.org', '@type': 'SportsActivityLocation', '@id': ORG_ID, name: SITE.name,
        url: SITE.url + '/', description, sport: 'Pickleball',
        logo: { '@type': 'ImageObject', url: SITE.url + '/logo-512.png', width: 512, height: 512 },
        image: [SITE.url + '/img/rich-coaching.jpg', SITE.url + '/og-image.png'], email: SITE.email,
        priceRange: `${SITE.price} per hour per court, plus court hire`,
        address: { '@type': 'PostalAddress', addressLocality: 'Yeovil', addressRegion: 'Somerset', addressCountry: 'GB' },
        areaServed, knowsAbout: coachSchema.knowsAbout, employee: coachSchema,
        makesOffer: { '@type': 'Offer', price: '40', priceCurrency: 'GBP', description: 'Pickleball coaching, per hour per court for 1 to 4 players. Court hire is extra.',
          itemOffered: { '@type': 'Service', name: 'Pickleball coaching', url: SITE.url + '/sessions-and-prices/' } } },
      faqSchema(FAQ_COMMON),
    ],
  });
}

// ---------- What to work on ----------
function topicsPage() {
  const body = `    <section class="banner">
      <div class="wrap">
        <p class="crumbs"><a href="/">Home</a> › What to work on</p>
        <h1>What you can work on</h1>
        <p class="lead">You choose the focus of every session. Tick the things you want on the booking form, and the hour is planned around them.</p>
        <div class="btn-row"><a class="btn" href="#book">Book a session</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Shots, movement and tactics</h2>
        <p class="section-intro">Pick one thing to really nail, or two or three that go together. Not sure? Tell me what keeps going wrong in your games, or how your usual opponents beat you, and I'll suggest where to start. For most regular players, it's the fundamentals and court positioning.</p>
        ${topicCards(TOPICS)}
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Good pairings for one session</h2>
        <p class="section-intro">An hour goes quickly. These go well together:</p>
        ${ticks(['Serve and return, then getting to the kitchen line', 'Third shot drop, then the transition zone', 'Dinking, then resets when the ball speeds up',
          'Court positioning, then match play', 'Getting started, then rules and scoring', 'Drives, then lobs and overheads'])}
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Coaching as a group</h2>
        <p>With 2 to 4 players on one court, we can work on doubles the way you actually play it: positioning, moving as a pair and real points. Bring your regular partner and sort out your side of the court together. It is also the same ${SITE.price} an hour, so the cost is shared. See <a href="/sessions-and-prices/">sessions and prices</a>.</p>
      </div>
    </section>

${bookSection()}`;
  return page({
    urlPath: '/what-to-work-on/', title: 'Pickleball Fundamentals and Court Positioning | Yeovil',
    description: 'Choose what your pickleball lesson covers: serve and return, third shot drop, dinking, resets, getting to the kitchen line and doubles positioning. Near Yeovil.',
    body, schema: [breadcrumb(['/what-to-work-on/', 'What to work on'])],
  });
}

// ---------- Sessions and prices ----------
function sessionsPage() {
  const faqs = FAQ_COMMON.filter(([q]) => /cost|friends|When|Where|bring/.test(q));
  const body = `    <section class="banner">
      <div class="wrap">
        <p class="crumbs"><a href="/">Home</a> › Sessions and prices</p>
        <h1>Sessions and prices</h1>
        <p class="lead">${SITE.price} an hour per court, for 1-to-1 or up to 4 players, plus court hire. Coaching is with me, ${SITE.coach}, a Pickleball England Level 1 coach who competes regularly at 3.5 and 4.0.</p>
        <div class="btn-row"><a class="btn" href="#book">Book a session</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Prices</h2>
        ${priceBoxes()}
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap grid grid-2">
        <div class="card">
          <h3>1-to-1 coaching</h3>
          <p>The whole hour is about your game. Good for regular players who want to fix one thing properly before their next game, and for beginners who want a solid start.</p>
          ${ticks(['All the attention on you', 'Plenty of balls hit in an hour', 'Easy to see progress'], false)}
        </div>
        <div class="card">
          <h3>One court, 2 to 4 players</h3>
          <p>Bring your doubles partner or a group of friends. We work on the shots and positions you chose, then put them into real doubles play.</p>
          ${ticks(['Same price, shared between you', 'Practise doubles as you play it', 'Good for partners and club friends'], false)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Court hire</h2>
        <p>Court hire is not included in the coaching price. You pay it to the venue, and it varies from place to place. If you already have a court you play on, I can usually come to you. If not, I'll suggest a venue near you when I reply.</p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>How it works</h2>
        ${steps()}
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Questions</h2>
        ${faq(faqs)}
      </div>
    </section>

${bookSection()}`;
  return page({
    urlPath: '/sessions-and-prices/', title: 'Pickleball Lesson Prices in Somerset | £40 an Hour per Court',
    description: `Pickleball lessons at ${SITE.price} an hour per court plus court hire, 1-to-1 or 2 to 4 players for the same price. Daytime sessions within about an hour of Yeovil.`,
    body, schema: [serviceSchema('/sessions-and-prices/'), breadcrumb(['/sessions-and-prices/', 'Sessions and prices'])],
  });
}

// ---------- Areas ----------
function areasPage() {
  const body = `    <section class="banner">
      <div class="wrap">
        <p class="crumbs"><a href="/">Home</a> › Areas</p>
        <h1>Areas I cover</h1>
        <p class="lead">I coach at courts within about an hour's drive of Yeovil, across Somerset, Dorset and the edges of Devon and Wiltshire.</p>
        <div class="btn-row"><a class="btn" href="#book">Book a session</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap grid grid-3">
${Object.entries(TOWNS).map(([county, list]) => `        <div>
          <h2>${county}</h2>
          ${towns(list)}
        </div>`).join('\n')}
      </div>
      <div class="wrap">
        <p style="margin-top:30px">These are the main towns. The villages in between are covered too. If you are not sure whether you are close enough, put your town or postcode in the form and ask.</p>
        <p>More about coaching in ${LOCAL.map((a) => `<a href="/areas/${a.slug}/">${a.crumb}</a>`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}.</p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Finding a court</h2>
        <p>Sessions happen at a court that suits you. If you already play at a leisure centre, club or village hall, I can usually come there. If you don't have a court, I'll suggest one near you. Court hire is paid to the venue and is not part of the coaching price.</p>
      </div>
    </section>

${bookSection()}`;
  return page({
    urlPath: '/areas/', title: 'Pickleball Coaching Across Somerset and Dorset | Areas',
    description: 'Daytime pickleball lessons within about an hour of Yeovil: Sherborne, Crewkerne, Chard, Street, Wells, Taunton, Dorchester, Bridport and the villages between.',
    body, schema: [breadcrumb(['/areas/', 'Areas'])],
  });
}


// ---------- Local area pages ----------
// One page per area, each with its own towns and wording, so they aren't copies of each other.
// No named venues yet: courts are agreed with each player. Add venues here once Rich confirms them.
const LOCAL = [
  {
    slug: 'yeovil', name: 'Yeovil', crumb: 'Yeovil and South Somerset',
    title: 'Pickleball Lessons in Yeovil and South Somerset',
    description: `Pickleball lessons in Yeovil, Martock, Crewkerne, Ilminster, Somerton and nearby. Daytime coaching on fundamentals and court positioning. ${SITE.price} an hour per court.`,
    h1: 'Pickleball coaching in Yeovil and South Somerset',
    lead: `I'm based near Yeovil, so this is my home patch. I coach in the daytime at courts across South Somerset, 1-to-1 or one court for up to 4 players.`,
    towns: ['Yeovil', 'Martock', 'Crewkerne', 'South Petherton', 'Ilminster', 'Chard', 'Somerton', 'Langport', 'Castle Cary', 'Wincanton', 'Sherborne'],
    townsHeading: 'Towns I cover in and around Yeovil',
    near: `Most of these towns are a short drive for me, which makes it easy to fit a session around your week, and easy to book a few sessions in a row.`,
  },
  {
    slug: 'sherborne', name: 'Sherborne', crumb: 'Sherborne',
    title: 'Pickleball Lessons in Sherborne | Daytime Coaching',
    description: `Pickleball lessons in Sherborne and nearby villages, just a few miles from Yeovil. Daytime coaching on fundamentals and court positioning. ${SITE.price} an hour per court.`,
    h1: 'Pickleball coaching in Sherborne',
    lead: `Sherborne is just a few miles from where I'm based near Yeovil, so it's one of the easiest places for me to coach. Daytime sessions, 1-to-1 or one court for up to 4 players.`,
    towns: ['Sherborne', 'Milborne Port', 'Yetminster', 'Bradford Abbas', 'Stalbridge', 'Templecombe', 'Sturminster Newton', 'Yeovil'],
    townsHeading: 'Sherborne and the villages around it',
    near: `Because Sherborne is so close, a short session before lunch or a regular weekly slot is easy to arrange.`,
    extra: ['A regular slot that fits your week', `If you have weekdays free, a regular session at the same time each week is the quickest way to improve. We can work through the basics one by one, then check they hold up in your games with friends.`],
  },
  {
    slug: 'taunton', name: 'Taunton', crumb: 'Taunton',
    title: 'Pickleball Lessons in Taunton | Daytime Coaching',
    description: `Daytime pickleball lessons in Taunton, Bridgwater, Wellington and nearby. 1-to-1 or up to 4 players on one court. Sharpen your fundamentals and court positioning.`,
    h1: 'Pickleball coaching in Taunton',
    lead: `I coach in Taunton and the towns around it in the daytime, 1-to-1 or one court for up to 4 players. It's within an hour of where I'm based near Yeovil.`,
    towns: ['Taunton', 'Bridgwater', 'Wellington', 'North Petherton', 'Ilminster', 'Langport', 'Chard'],
    townsHeading: 'Taunton and the towns nearby',
    near: `Taunton is a bit further for me than South Somerset, so it works best if you book with a partner or a group and share the court.`,
    extra: ['Bring your regular four', `If you play with the same three people every week, book a court together. It's the same ${SITE.price} an hour for 1 to 4 players, so it costs each of you less, and we can work on the doubles positions you actually play.`],
  },
  {
    slug: 'dorset', name: 'Dorset', crumb: 'Dorset',
    title: 'Pickleball Coaching in Dorset | Sherborne, Dorchester, Bridport',
    description: `Daytime pickleball lessons in Dorset: Sherborne, Dorchester, Bridport, Weymouth, Blandford and nearby. Improve your fundamentals and court positioning.`,
    h1: 'Pickleball coaching in Dorset',
    lead: `I'm based just over the border near Yeovil, so West and North Dorset are close by. I coach in the daytime, 1-to-1 or one court for up to 4 players.`,
    towns: TOWNS.Dorset,
    townsHeading: 'Towns I cover in Dorset',
    near: `Sherborne is only a few miles from Yeovil. Dorchester, Bridport and Weymouth are further, but still within about an hour, so a regular session works well if you book with friends and share the court.`,
  },
];

function localPage(a) {
  const urlPath = `/areas/${a.slug}/`;
  const focus = TOPICS.filter(([k]) => ['serve', 'third', 'transition', 'doubles', 'dinking', 'strategy'].includes(k));
  const body = `    <section class="banner">
      <div class="wrap">
        <p class="crumbs"><a href="/">Home</a> › <a href="/areas/">Areas</a> › ${a.crumb}</p>
        <h1>${a.h1}</h1>
        <p class="lead">${a.lead}</p>
        <div class="btn-row"><a class="btn" href="#book">Book a session</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>${a.townsHeading}</h2>
        ${towns(a.towns)}
        <p style="margin-top:18px">${a.near} If your town isn't listed, put it in the form and ask.</p>
      </div>
    </section>
${a.extra ? `
    <section class="section">
      <div class="wrap">
        <h2>${a.extra[0]}</h2>
        <p>${a.extra[1]}</p>
      </div>
    </section>
` : ''}
    <section class="section section-alt">
      <div class="wrap">
        <h2>Get the basics right and win more games</h2>
        <p class="section-intro">Lots of players play every week with the same group. The quickest way to start winning those games is solid fundamentals and knowing where to stand. These are the things players ask for most:</p>
        ${topicCards(focus)}
        <p style="margin-top:24px"><a href="/what-to-work-on/">See everything you can work on →</a></p>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <h2>Courts and prices</h2>
        <p>We agree the court together. If you already play at a leisure centre, club or village hall in the area, I can usually come there. If not, I'll suggest a court near you when I reply.</p>
        ${priceBoxes()}
        <p style="margin-top:12px"><a href="/sessions-and-prices/">More about sessions and prices →</a></p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="wrap">
        <h2>Your coach</h2>
        <p>I'm ${SITE.coach}, a Level 1 coach with Pickleball England. I compete regularly in 3.5 and 4.0 tournaments, so I still play the shots I coach under real match pressure.</p>
        <p>I also coach in ${LOCAL.filter((o) => o !== a).map((o) => `<a href="/areas/${o.slug}/">${o.crumb}</a>`).join(', ')}, and <a href="/areas/">all these areas</a>.</p>
      </div>
    </section>

${bookSection()}`;
  const served = a.towns.map(townPlace);
  return page({
    urlPath, title: a.title, description: a.description, body,
    schema: [serviceSchema(urlPath, served, `Pickleball coaching in ${a.crumb}`), breadcrumb(['/areas/', 'Areas'], [urlPath, a.crumb])],
  });
}

// ---------- Privacy, thank-you, 404 ----------
function textPage({ urlPath, title, description, inner, noindex }) {
  return page({ urlPath, title, description, noindex, body: `    <div class="text-page">\n${inner}\n    </div>` });
}

const privacy = textPage({
  urlPath: '/privacy/', title: `Privacy notice | ${SITE.name}`,
  description: `How ${SITE.name} uses the details you send through this website.`,
  inner: `      <h1>Privacy notice</h1>
      <p>This notice explains what ${SITE.name} does with the details you give through this website.</p>
      <h2>Who I am</h2>
      <p>${SITE.name}, near Yeovil, Somerset. You can contact me about your data at <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
      <h2>What I collect and why</h2>
      <p>When you send an enquiry I receive your name, email address, and anything else you choose to add: the number of players, your level, what you want to work on, your town or postcode and the times that suit you. I use this only to reply to you and arrange coaching. I don't sell it or pass it to anyone else for marketing.</p>
      <h2>How the booking form works</h2>
      <p>The form is run by <a href="https://web3forms.com/privacy" rel="noopener">Web3Forms</a>, which passes your message to me by email. Your message is then kept in my email account.</p>
      <h2>How long I keep it</h2>
      <p>I keep enquiries only for as long as I need them to arrange and run your coaching, and for any records I must keep by law.</p>
      <h2>Website analytics and cookies</h2>
      <p>This site uses Cloudflare Web Analytics to count visits. It doesn't use cookies and doesn't identify you. The site is hosted by Cloudflare. There are no advertising or tracking cookies.</p>
      <h2>Your rights</h2>
      <p>You can ask to see the details I hold about you, ask me to correct them, or ask me to delete them, by emailing <a href="mailto:${SITE.email}">${SITE.email}</a>. If you're unhappy with how your data has been handled, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk/make-a-complaint/" rel="noopener">ico.org.uk</a>.</p>`,
});

const thankYou = textPage({
  urlPath: '/thank-you/', title: `Thank you | ${SITE.name}`, noindex: true,
  description: `Thank you for your enquiry to ${SITE.name}.`,
  inner: `      <h1>Thank you</h1>
      <p>Your enquiry has arrived. I'll get back to you by email to agree a day, a time and a court.</p>
      <p><a href="/">Back to the home page</a></p>`,
});

const notFound = textPage({
  urlPath: '/404.html', title: `Page not found | ${SITE.name}`, noindex: true,
  description: 'Page not found.',
  inner: `      <h1>Page not found</h1>
      <p>Sorry, that page doesn't exist.</p>
      <ul class="ticks" style="margin-top:18px">
        <li><a href="/">Home page</a></li>
        <li><a href="/what-to-work-on/">What to work on</a></li>
        <li><a href="/sessions-and-prices/">Sessions and prices</a></li>
        <li><a href="/areas/">Areas</a></li>
      </ul>`,
});

// ---------- Write ----------
const toHomeForm = (html) => html.replace('href="#book">Book a session', 'href="/#book">Book a session');
const files = {
  'index.html': homePage(),
  'what-to-work-on/index.html': topicsPage(),
  'sessions-and-prices/index.html': sessionsPage(),
  'areas/index.html': areasPage(),
  ...Object.fromEntries(LOCAL.map((a) => [`areas/${a.slug}/index.html`, localPage(a)])),
  // These pages have no booking form, so the menu button goes to the home page form.
  'privacy/index.html': toHomeForm(privacy),
  'thank-you/index.html': toHomeForm(thankYou),
  '404.html': toHomeForm(notFound),
};

for (const [rel, html] of Object.entries(files)) {
  const out = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

// Sitemap: every indexable page. lastmod only moves when a page's content changes
// (Google ignores lastmod if it changes on every build). Dates are kept in sitemap-dates.json.
const today = new Date().toISOString().slice(0, 10);
const DATES_FILE = path.join(__dirname, 'sitemap-dates.json');
const dates = fs.existsSync(DATES_FILE) ? JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')) : {};
const urls = Object.keys(files)
  .filter((rel) => !/<meta name="robots" content="noindex">/.test(files[rel]))
  .map((rel) => '/' + rel.replace(/index\.html$/, ''));
const newDates = {};
for (const u of urls) {
  const rel = u.slice(1) + 'index.html';
  // Ignore the CSS/JS version stamps, so a style change doesn't count as new content.
  const hash = crypto.createHash('md5').update(files[rel].replace(/\?v=[0-9a-f]+/g, '')).digest('hex').slice(0, 12);
  newDates[u] = dates[u] && dates[u].hash === hash ? dates[u] : { hash, lastmod: today };
}
fs.writeFileSync(DATES_FILE, JSON.stringify(newDates, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${SITE.url}${u}</loc><lastmod>${newDates[u].lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n');

console.log(`Built ${Object.keys(files).length} pages and sitemap.xml (${urls.length} URLs) into site/`);
