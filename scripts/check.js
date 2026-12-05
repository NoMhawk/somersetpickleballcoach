#!/usr/bin/env node
// Checks the built site in site/. Run after node build.js. Must show 0 errors before a commit.
//   node scripts/check.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'site');
const ORIGIN = 'https://www.somersetpickleballcoach.com';
let errors = 0, warnings = 0;
const err = (f, m) => { errors++; console.log(`ERROR  ${f}: ${m}`); };
const warn = (f, m) => { warnings++; console.log(`warn   ${f}: ${m}`); };

const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(ROOT);

const exists = (urlPath) => {
  const clean = decodeURI(urlPath.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return fs.existsSync(path.join(ROOT, 'index.html'));
  const p = path.join(ROOT, clean);
  return clean.endsWith('/') ? fs.existsSync(path.join(p, 'index.html')) : fs.existsSync(p);
};
const titles = {}, descs = {};

for (const file of pages) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const noindex = /<meta name="robots" content="noindex">/.test(html);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const h1s = html.match(/<h1[\s>]/g) || [];
  if (!title) err(rel, 'no <title>');
  else if (!noindex && (title.length < 30 || title.length > 70)) warn(rel, `title is ${title.length} characters`);
  if (!desc) err(rel, 'no meta description');
  else if (!noindex && (desc.length < 70 || desc.length > 170)) warn(rel, `description is ${desc.length} characters`);
  if (!noindex) { (titles[title] ||= []).push(rel); (descs[desc] ||= []).push(rel); }
  if (h1s.length !== 1) err(rel, `${h1s.length} <h1> headings (should be 1)`);
  if (!/<link rel="canonical" href="https:\/\/www\.somersetpickleballcoach\.com\//.test(html)) err(rel, 'no canonical link');
  const visible = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  if (/TODO|Rich to update|undefined|NaN|\[object Object\]/i.test(visible)) err(rel, 'visible TODO, "Rich to update" or template error text');
  if (/â€|Â|Ã|�/.test(html)) err(rel, 'garbled characters (encoding problem)');
  if (/wa\.me|tel:/i.test(html)) err(rel, 'phone number or WhatsApp link on the page');
  if (/value="WEB3FORMS_KEY"/.test(html)) warn(rel, 'booking form has no Web3Forms key yet');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(rel, 'invalid JSON-LD: ' + e.message); }
  }
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let u = m[1];
    if (u.startsWith(ORIGIN)) u = u.slice(ORIGIN.length) || '/';
    if (/^(https?:|mailto:|#)/.test(u)) continue;
    if (!u.startsWith('/')) { err(rel, `relative link "${u}" (use a root path)`); continue; }
    if (!exists(u)) err(rel, `broken link ${u}`);
  }
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\shref="#([^"]+)"/g)) if (!ids.has(m[1])) err(rel, `link to missing #${m[1]}`);
  for (const m of html.matchAll(/<label for="([^"]+)"/g)) if (!ids.has(m[1])) err(rel, `label for missing field #${m[1]}`);

  // Search-result appearance: icon, share image and site name tags on every page.
  if (!/<link rel="icon" href="\/favicon\.ico" sizes="48x48">/.test(html)) err(rel, 'no /favicon.ico icon link (Google shows this in results)');
  if (!/<link rel="apple-touch-icon" href="\/[^"]+\.png">/.test(html)) err(rel, 'no apple-touch-icon');
  if (!/<link rel="manifest" href="\/site\.webmanifest">/.test(html)) err(rel, 'no web manifest link');
  if (!noindex) {
    for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'og:site_name']) if (!html.includes(`property="${k}"`)) err(rel, `no ${k}`);
    if (!html.includes('name="twitter:card"')) err(rel, 'no twitter:card');
    const ogImg = (html.match(/property="og:image" content="([^"]+)"/) || [])[1];
    if (ogImg && (!ogImg.startsWith(ORIGIN + '/') || !exists(ogImg.slice(ORIGIN.length)))) err(rel, `og:image ${ogImg} is not a file on this site`);
  }
  if (rel === 'index.html') {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return {}; } });
    if (!ld.some((b) => b['@type'] === 'WebSite' && b.name)) err(rel, 'no WebSite schema with a name (sets the site name in Google results)');
    const logo = ld.map((b) => b.logo).find(Boolean);
    const logoUrl = logo && (logo.url || logo);
    if (!logoUrl) err(rel, 'business schema has no logo');
    else if (!/\.(png|jpe?g|webp)$/.test(logoUrl) || !exists(logoUrl.replace(ORIGIN, ''))) err(rel, `schema logo ${logoUrl} must be a PNG/JPG/WebP file on this site`);
  }
}
for (const [t, us] of Object.entries(titles)) if (us.length > 1) err('titles', `"${t}" used on ${us.join(', ')}`);
for (const [, us] of Object.entries(descs)) if (us.length > 1) err('descriptions', `same description on ${us.join(', ')}`);

// Icon files: sizes Google and browsers need.
const pngSize = (f) => { const b = fs.readFileSync(f); return b.readUInt32BE(0) === 0x89504e47 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
const needPng = (rel, ok, why) => {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) return err(rel, `missing (${why})`);
  const sz = pngSize(f);
  if (!sz) return err(rel, 'not a PNG');
  if (!ok(sz[0], sz[1])) err(rel, `${sz[0]}x${sz[1]} is the wrong size (${why})`);
};
const ico = path.join(ROOT, 'favicon.ico');
if (!fs.existsSync(ico)) err('favicon.ico', 'missing (Google and browsers ask for it)');
else {
  const b = fs.readFileSync(ico), n = b.readUInt16LE(4), sizes = [];
  for (let i = 0; i < n; i++) sizes.push(b[6 + i * 16] || 256);
  if (!sizes.some((s) => s % 48 === 0)) err('favicon.ico', `has ${sizes.join(', ')} px; Google needs a multiple of 48 px`);
}
needPng('apple-touch-icon.png', (w, h) => w === 180 && h === 180, 'should be 180x180');
needPng('icon-192.png', (w, h) => w === 192 && h === 192, 'manifest icon 192x192');
needPng('icon-512.png', (w, h) => w === 512 && h === 512, 'manifest icon 512x512');
needPng('logo-512.png', (w, h) => w === h && w >= 112, 'Google logo: square, at least 112 px');
needPng('og-image.png', (w, h) => w >= 1200 && h >= 630, 'share image: at least 1200x630');
try {
  const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.webmanifest'), 'utf8'));
  for (const i of mf.icons || []) if (!exists(i.src)) err('site.webmanifest', `icon ${i.src} missing`);
} catch (e) { err('site.webmanifest', `missing or bad JSON (${e.message})`); }

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  if (!exists(m[1].slice(ORIGIN.length) || '/')) err('sitemap.xml', `lists missing page ${m[1]}`);
}
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const file of pages) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  if (/<meta name="robots" content="noindex">/.test(fs.readFileSync(file, 'utf8'))) continue;
  const url = ORIGIN + '/' + rel.replace(/index\.html$/, '');
  if (!listed.has(url)) err('sitemap.xml', `missing indexable page ${url}`);
}
if (!fs.existsSync(path.join(ROOT, '404.html'))) err('404.html', 'missing (Cloudflare would serve the home page for unknown URLs)');

console.log(`\n${pages.length} pages checked: ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
