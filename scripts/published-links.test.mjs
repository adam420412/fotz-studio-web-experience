import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { publishedLinks, publishedHref, publishedAnchors } from '../src/lib/published-links.mjs';

const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const links = publishedLinks(JSON.parse(read('vercel.json')).redirects);

test('published hrefs bypass moved routes without changing query strings or fragments', () => {
  for (const [source, target] of Object.entries(links)) {
    assert.equal(publishedHref(links, source + '?utm_source=social#test'), target + '?utm_source=social#test');
  }
  assert.equal(publishedHref(links, '/'), '/');
  assert.equal(publishedHref(links, 'https://www.fotz-studio.pl/kontakt/'), 'https://fotz.pl/kontakt/');
  assert.equal(publishedHref(links, '/sitemap.xml'), '/sitemap-index.xml');
  assert.equal(publishedHref(links, '/realizacje/mechanica'), publishedHref(links, '/case-study-mechanica'));
  assert.doesNotMatch(publishedHref(links, '/realizacje/mechanica'), /dkmachines/);
  const html='<a href="/kontakt?oferta=www&amp;src=ig#formularz">Kontakt</a>';
  assert.equal(publishedAnchors(links,html),html.replace('/kontakt','https://fotz.pl/kontakt/'));
  const other='<a href="https://other.example/kontakt">Kontakt</a><a href="#kontakt">Inne</a><link href="/kontakt">';
  assert.equal(publishedAnchors(links,other),other);
});

test('maps contain no moved pages, duplicates or retired test articles', () => {
  const seen = new Set();
  for (const group of ['main','services','cities','blog','casestudies','industries']) {
    for (const [,loc] of read('public/sitemap-' + group + '.xml').matchAll(/<loc>(.*?)<\/loc>/g)) {
      const path = new URL(loc).pathname;
      assert.equal(publishedHref(links,path),path);
      assert.notEqual(path,'/blog/test-babylove-article');
      assert.ok(!seen.has(path),path);
      seen.add(path);
    }
  }
  const doc = read('public/mapa-strony-v3.html');
  assert.equal(publishedAnchors(links,doc),doc);
  assert.ok(seen.size > 900);
});

test('specific aliases precede the city and portfolio patterns and skip all redirect chains', () => {
  const {redirects} = JSON.parse(read('vercel.json'));
  const exact = redirects.filter(rule => !rule.has && !rule.missing && !rule.source.includes(':'));
  let covered = 0;
  for (const [index, rule] of redirects.entries()) {
    if (rule.has || rule.missing || !rule.source.includes(':')) continue;
    if (!rule.destination.includes(':city') && !rule.destination.includes(':path*')) {
      assert.ok(!Object.hasOwn(links, rule.destination), rule.source);
      continue;
    }
    const token = rule.destination.includes(':city') ? ':city' : ':path*';
    const prefix = rule.destination.split(token)[0];
    for (const next of exact) {
      if (!next.source.startsWith(prefix)) continue;
      const suffix = next.source.slice(prefix.length);
      if (token === ':city' && suffix.includes('/')) continue;
      const source = rule.source.replace(token, suffix);
      const override = redirects.findIndex(r => !r.has && !r.missing && r.source === source);
      assert.ok(override >= 0 && override < index, source);
      assert.equal(redirects[override].destination, next.destination, source);
      assert.equal(publishedHref(links, source + '?utm_source=campaign#opis'),
        next.destination + '?utm_source=campaign#opis');
      covered++;
    }
  }
  assert.ok(covered >= 31);
  assert.equal(links['/portfolio/mechanica'], links['/realizacje/mechanica']);
  assert.equal(links['/strony-internetowe-kielce'], '/strony-internetowe/kielce');
  assert.equal(links['/sklepy-internetowe-poznan'], links['/uslugi/sklepy-internetowe/poznan']);
});

test('direct fotz.pl moves take precedence over the apex-to-www host redirect', () => {
  const {redirects} = JSON.parse(read('vercel.json'));
  const apex = r => r.has?.some(c => c.type === 'host' && c.value === 'fotz-studio.pl');
  const root = redirects.findIndex(r => apex(r) && r.source === '/');
  const catchAll = redirects.findIndex(r => apex(r) && r.source === '/:path*');
  assert.ok(root >= 0 && root < catchAll);
  assert.equal(redirects[root].destination, 'https://www.fotz-studio.pl/');
  assert.equal(redirects[catchAll].destination, 'https://www.fotz-studio.pl/:path*');
  assert.equal(redirects[root].permanent, true);
  assert.equal(redirects[catchAll].permanent, true);
  for (const [index, rule] of redirects.entries()) {
    if (!rule.destination.startsWith('https://fotz.pl/')) continue;
    assert.ok(!rule.has && !rule.missing && index < catchAll, rule.source);
    assert.ok(rule.permanent || rule.statusCode === 301, rule.source);
    assert.notEqual(rule.source, '/');
    assert.notEqual(rule.source, '/:path*');
  }
  for (const path of ['/', '/uslugi', '/blog', '/faq']) {
    assert.equal(publishedHref(links, path), path);
  }
});

test('links with extra attributes only rewrite the real destination', () => {
  const html = `<a data-href="/kontakt" title='Zobacz href="/kontakt" >' HREF = "/kontakt?ref=wp#formularz">Kontakt</a>`;
  const result = publishedAnchors(links, html);
  assert.equal(result, html.replace('HREF = "/kontakt?', 'HREF = "https://fotz.pl/kontakt/?'));
  assert.equal(publishedAnchors(links, result), result);
  const other = '<a data-href="/kontakt">x</a><link href="/kontakt"><img src="/kontakt">';
  assert.equal(publishedAnchors(links, other), other);
});

test('seven consolidated posts move directly and both independent comparisons remain discoverable', () => {
  const map = read('public/sitemap-blog.xml');
  const index = read('public/mapa-strony-v3.html');
  for (const slug of ['wordpress-vs-strona-na-zamowienie', 'reklama-na-facebooku-poznan-4']) {
    assert.equal(links['/blog/' + slug], undefined);
    assert.ok(map.includes('/blog/' + slug + '</loc>'));
    assert.ok(index.includes('href="/blog/' + slug + '"'));
  }
  for (const slug of ['agencja-social-media-poznan', 'czym-sa-kampanie-reklamowe-i-jak-skutecznie-je-prowadzic',
    'koszt-produkcji-wideo', 'strona-www-cena-jak-obnizyc-koszty-i-zwiekszyc-zwrot', 'koszt-prowadzenia-strony-internetowej',
    'seo-dla-sklepu-internetowego', 'seo-ecommerce-poradnik']) {
    assert.ok(links['/blog/' + slug]?.startsWith('https://fotz.pl/'), slug);
    assert.ok(!map.includes('/blog/' + slug + '</loc>'));
    assert.ok(!index.includes('href="/blog/' + slug + '"'));
  }
  assert.equal(links['/realizacje/fps-poznan'], 'https://fotz.pl/project/strona-internetowa-dla-fps-fabryka-pojazdow-szynowych-poznan/');
});
