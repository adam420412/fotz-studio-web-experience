import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const app = ts.createSourceFile('App.tsx', fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const { redirects } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const routes = new Set();
const clientRedirects = [];
const attribute = (node, name) => node.attributes.properties.find(prop => ts.isJsxAttribute(prop) && prop.name.text === name)?.initializer;

function visit(node) {
  if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(app) === 'Route') {
    const path = attribute(node, 'path');
    const element = attribute(node, 'element');
    if (path && ts.isStringLiteral(path)) {
      routes.add(path.text);
      const component = element && ts.isJsxExpression(element) ? element.expression : undefined;
      if (component && ts.isJsxSelfClosingElement(component) && component.tagName.getText(app) === 'Redirect301') {
        const to = attribute(component, 'to');
        if (to && ts.isStringLiteral(to)) clientRedirects.push({ source: path.text, destination: to.text });
      }
    }
  }
  ts.forEachChild(node, visit);
}
visit(app);

// Pages consolidated into fotz.pl. An alias of such a page goes straight to the
// final address, so visitors and crawlers never pass through two redirects.
const FOTZ_PL = 'https://fotz.pl/';
const consolidated = new Map(redirects.filter(rule => rule.destination.startsWith(FOTZ_PL)).map(rule => [rule.source, rule.destination]));

// Wildcard routes can have more-specific auth/admin exceptions. Exact aliases
// must redirect before the SPA fallback can return the homepage with HTTP 200.
for (const client of clientRedirects.filter(route => !/[:*]/.test(route.source))) {
  test(`server and client agree on permanent alias ${client.source}`, () => {
    const matches = redirects.filter(rule => rule.source === client.source && !rule.has && !rule.missing);
    assert.equal(matches.length, 1, 'exactly one unconditional hosting redirect is required');
    assert.equal(matches[0].destination, consolidated.get(client.destination) ?? client.destination);
    assert.ok(matches[0].permanent === true || [301, 308].includes(matches[0].statusCode));
    assert.ok(routes.has(client.destination), `destination route must exist: ${client.destination}`);
    assert.ok(!clientRedirects.some(route => route.source === client.destination), 'alias should target the final page');
  });
}

test('route extraction finds redirects as well as public destinations', () => {
  assert.ok(clientRedirects.length > 0);
  assert.ok(routes.size > clientRedirects.length);
});

// These rules live in the repository on purpose. In November 2026 they existed only
// in the hosting project's settings and disappeared when the site changed accounts.
test('consolidated pages redirect once, permanently, to fotz.pl', () => {
  assert.ok(consolidated.size >= 103, 'redirects to fotz.pl are missing from vercel.json');
  for (const rule of redirects.filter(rule => rule.destination.startsWith(FOTZ_PL))) {
    assert.ok(rule.permanent === true || [301, 308].includes(rule.statusCode), rule.source);
  }
  for (const rule of redirects.filter(rule => rule.destination.startsWith('/'))) {
    assert.ok(!consolidated.has(rule.destination.replace(/\/$/, '')), `${rule.source} would need two redirects`);
  }
});

test('sitemaps do not list pages that redirect to fotz.pl', () => {
  for (const name of ['main', 'services', 'cities', 'blog', 'casestudies', 'industries']) {
    const xml = fs.readFileSync(new URL(`../public/sitemap-${name}.xml`, import.meta.url), 'utf8');
    for (const [, loc] of xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)) {
      assert.ok(!consolidated.has(new URL(loc).pathname.replace(/\/$/, '')), `${name}: ${loc}`);
    }
  }
});
