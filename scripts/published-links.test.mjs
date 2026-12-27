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
