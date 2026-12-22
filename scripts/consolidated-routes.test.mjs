import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { consolidatedRoutes, consolidatedTarget, followConsolidatedLinks } from '../src/lib/consolidated-routes.mjs';

const { redirects } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const routes = consolidatedRoutes(redirects);

test('the app sends every page moved to fotz.pl to the same address as the hosting', () => {
  const moved = redirects.filter(rule => rule.destination.startsWith('https://fotz.pl/') && !rule.source.includes(':'));
  assert.ok(moved.length >= 103);
  assert.equal(Object.keys(routes).length, moved.length);
  for (const rule of moved) assert.equal(consolidatedTarget(routes, { pathname: rule.source }), rule.destination);
});

test('contact and consultation links keep their query and anchor', () => {
  assert.equal(consolidatedTarget(routes, { pathname: '/kontakt/', search: '?oferta=www', hash: '#formularz' }), 'https://fotz.pl/kontakt/?oferta=www#formularz');
  assert.equal(consolidatedTarget(routes, { pathname: '/konsultacja' }), 'https://fotz.pl/konsultacje-marketingowe/');
});

test('pages that stay on this site are left alone', () => {
  for (const pathname of ['/', '/uslugi', '/cennik', '/blog', '/kontakt/dziekujemy', '/constructor', '/nie-ma-takiej-strony']) {
    assert.equal(consolidatedTarget(routes, { pathname }), null, pathname);
  }
});

test('conditional and wildcard rules stay with the hosting', () => {
  const rules = [
    { source: '/a', destination: 'https://fotz.pl/a/', has: [{ type: 'host', value: 'x' }] },
    { source: '/b/:path*', destination: 'https://fotz.pl/b/' },
    { source: '/c', destination: '/d' },
    { source: '/e', destination: 'https://fotz.pl.example.com/' },
  ];
  assert.deepEqual(consolidatedRoutes(rules), {});
});

function click(href, { event = {}, link = {} } = {}) {
  let listener, assigned = null, prevented = false;
  const url = new URL(href, 'https://www.fotz-studio.pl/uslugi');
  const anchor = { origin: url.origin, pathname: url.pathname, search: url.search, hash: url.hash, target: '', hasAttribute: () => false, ...link };
  followConsolidatedLinks(routes, { addEventListener: (type, handler, capture) => { assert.equal(type, 'click'); assert.equal(capture, true); listener = handler; } },
    { origin: 'https://www.fotz-studio.pl', assign: to => { assigned = to; } });
  listener({ button: 0, defaultPrevented: false, target: { closest: () => anchor }, preventDefault: () => { prevented = true; }, ...event });
  assert.equal(prevented, assigned !== null);
  return assigned;
}

test('a plain click on a link to a moved page opens fotz.pl', () => {
  assert.equal(click('/kontakt'), 'https://fotz.pl/kontakt/');
  assert.equal(click('/kontakt?oferta=www#formularz'), 'https://fotz.pl/kontakt/?oferta=www#formularz');
  assert.equal(click('/realizacje', { link: { target: '_self' } }), 'https://fotz.pl/portfolio-fotz/');
});

test('other links and new-tab clicks keep their normal behaviour', () => {
  for (const href of ['/', '/blog', '#formularz', 'https://fotz.pl/kontakt/', 'https://example.com/kontakt']) assert.equal(click(href), null, href);
  for (const event of [{ button: 1 }, { metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }, { target: { closest: () => null } }, { target: {} }]) {
    assert.equal(click('/kontakt', { event }), null, JSON.stringify(event));
  }
  assert.equal(click('/kontakt', { link: { target: '_blank' } }), null);
  assert.equal(click('/kontakt', { link: { hasAttribute: name => name === 'download' } }), null);
});

test('the app handles both link clicks and navigation from code', () => {
  const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /<ScrollToTop \/>\s*<ConsolidatedRedirect \/>/);
  assert.match(fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8'), /followConsolidatedLinks\(routes, document, window\.location\)/);
});
