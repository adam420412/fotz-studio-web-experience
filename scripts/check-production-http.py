#!/usr/bin/env python3
"""Read-only, credential-free post-deployment checks. Only test the two public sites."""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
import re
from collections import Counter
from time import sleep
import urllib.request
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET

BASE = "https://www.fotz-studio.pl"
WP = "https://fotz.pl"
ROOT = Path(__file__).resolve().parents[1]
rules = json.loads((ROOT / "vercel.json").read_text())["redirects"]
routes = {r["source"]: urljoin(BASE, r["destination"]) for r in rules
          if "has" not in r and "missing" not in r and not re.search(r"[:*(]", r["source"])}
wp = sorted({t for t in routes.values() if t.startswith(WP + "/")})
focus = set(["/blog/agencja-social-media-poznan","/blog/czym-sa-kampanie-reklamowe-i-jak-skutecznie-je-prowadzic","/blog/koszt-produkcji-wideo","/blog/strona-www-cena-jak-obnizyc-koszty-i-zwiekszyc-zwrot","/blog/koszt-prowadzenia-strony-internetowej","/blog/wordpress-vs-strona-na-zamowienie","/blog/reklama-na-facebooku-poznan-4","/blog/seo-dla-sklepu-internetowego","/blog/seo-ecommerce-poradnik","/realizacje/fps-poznan","/sitemap.xml","/realizacje/mechanica","/case-study-mechanica"])
issues = []


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.assets = set(), set()
        self.details = 0
        self.canonicals, self.robots, self.h1 = [], [], 0
        self.descriptions, self.schemas, self.in_schema = [], [], False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "link" and values.get("rel") == "canonical":
            self.canonicals.append(values.get("href"))
        if tag == "meta" and values.get("name") in ("robots", "googlebot"):
            self.robots.append(values.get("content") or "")
        if tag == "meta" and values.get("name") == "description":
            self.descriptions.append(values.get("content") or "")
        if tag == "script" and values.get("type") == "application/ld+json":
            self.in_schema = True
            self.schemas.append("")
        if tag == "h1":
            self.h1 += 1
        if tag == "a" and values.get("href"):
            self.links.add(values["href"])
        if tag == "script" and str(values.get("src")).startswith("/assets/"):
            self.assets.add(values["src"])
        if tag == "link" and values.get("rel") == "stylesheet" and str(values.get("href")).startswith("/assets/"):
            self.assets.add(values["href"])
        if tag == "details":
            self.details += 1

    def handle_data(self, data):
        if self.in_schema:
            self.schemas[-1] += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_schema = False


def read(url, body=False, method="GET"):
    if not url.startswith((BASE + "/", WP + "/")):
        raise ValueError("outside public origins")
    request = urllib.request.Request(urllib.parse.quote(url, safe=":/?%&=.-_~"), headers={"User-Agent":"FOTZ-Site-Audit/1.0"}, method=method)
    try:
        with urllib.request.build_opener(NoRedirect).open(request, timeout=12) as result:
            return result.status, result.headers, result.read(4_000_000) if body else b""
    except HTTPError as error:
        return error.code, error.headers, b""
    except (OSError, ValueError, HTTPException):
        return 0, {}, b""


def expect(label, condition):
    if not condition:
        issues.append(label)
        print("HTTP ERROR", label, flush=True)


def inspect_redirect(path):
    status, headers, _ = read(BASE + path)
    destination = urljoin(BASE, headers.get("location", ""))
    description = f"{path} {status} -> {destination.split('?')[0]}"
    if path in focus:
        print("HTTP redirect", description, flush=True)
    expect(description + " expected " + routes[path], status in (301, 308) and destination == routes[path])
    return status


def wp_sitemap():
    index = WP + "/sitemap_index.xml"
    status, _, data = read(index, True)
    print("HTTP WP sitemap index", status, flush=True)
    expect("WP sitemap index HTTP " + str(status), status == 200)
    if status != 200:
        return set()
    try:
        children = locations(data)
    except ET.ParseError:
        expect("WP sitemap index invalid", False)
        return set()
    urls = []
    for child in children:
        if not child.startswith(WP + "/") or not child.endswith(".xml"):
            expect("WP unrecognized sitemap " + child, False)
            continue
        code, _, xml = read(child, True)
        expect("WP sitemap HTTP " + str(code) + " " + child, code == 200)
        try:
            pages = locations(xml)
            print("HTTP WP child", child, code, len(pages), flush=True)
            urls.extend(pages)
        except ET.ParseError:
            expect("WP invalid XML " + child, False)
    expect("WP empty sitemap", bool(urls))
    expect("WP duplicate sitemap URLs", len(urls) == len(set(urls)))
    print("HTTP WP maps", len(urls), "unique", len(set(urls)), flush=True)
    return {url for url in urls if url.startswith(WP + "/")}


def inspect_target(target):
    status, headers, content = read(target, True)
    page = Page()
    page.feed(content.decode("utf-8", "replace"))
    if target in wp:
        print("HTTP destination", status, target, "h1", page.h1, flush=True)
    if status == 200:
        expect("WP H1 " + target + " count " + str(page.h1), page.h1 == 1)
        expect("WP meta description " + target + " count " + str(len(page.descriptions)),
               len(page.descriptions) == 1 and bool(page.descriptions[0].strip()))
        expect("WP JSON-LD missing " + target, bool(page.schemas))
        for schema in page.schemas:
            try:
                payload = json.loads(schema)
                expect("WP JSON-LD type " + target, isinstance(payload, (dict, list)) and bool(payload))
            except ValueError:
                expect("WP JSON-LD invalid " + target, False)
        expect("WP canonical " + target + " " + str(page.canonicals), page.canonicals == [target])
        expect("WP noindex " + target, "noindex" not in " ".join(page.robots).lower())

    expect(f"{target} {status} {headers.get('location','').split('?')[0]}", status == 200)
    expect(f"X-Robots-Tag noindex {target}", "noindex" not in headers.get("x-robots-tag", "").lower())
    return status


def locations(xml):
    return [(entry.text or '').strip() for entry in ET.fromstring(xml).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]


def inspect_map(path):
    status, headers, data = read(BASE + path, True)
    print("HTTP XML", path, status, headers.get("content-type"), headers.get("x-fotz-content"), flush=True)
    if path == "/sitemap-blog.xml":
        print("HTTP XML cache", {k:headers.get(k) for k in ("cache-control","x-vercel-cache","last-modified","x-matched-path","x-fotz-content","retry-after")}, flush=True)
    expect(path + " status or MIME", status == 200 and "xml" in headers.get("content-type", "").lower())
    try:
        actual = locations(data)
    except ET.ParseError:
        expect(path + " invalid XML", False)
        return []
    expected = set(locations((ROOT / "public" / path.lstrip("/")).read_bytes()))
    print("HTTP XML locations", path, len(actual), "missing", len(expected - set(actual)), "extra", len(set(actual) - expected), flush=True)
    expect(path + " does not contain all reviewed URLs", expected.issubset(actual))
    expect(path + " wrong origin", all(v.startswith(BASE + "/") for v in actual))
    return actual


def inspect_page(path):
    status, headers, data = read(BASE + path, True)
    page = Page()
    html = data.decode("utf-8", "replace")
    page.feed(html)
    links = {urljoin(BASE + path, s) for s in page.links}
    redirects = {unquote(urlsplit(t).path).rstrip("/") for t in links if t.startswith(BASE + "/")} & routes.keys()
    print("HTTP page", path, status, "server", headers.get("server"), "links", len(links), "redirected", len(redirects),
          "assets", len(page.assets), "details", page.details, "WP", len(set(wp) & links), flush=True)
    expect(path + " HTTP", status == 200 and "html" in headers.get("content-type", "").lower())
    expect("Studio canonical " + path + " " + str(page.canonicals), page.canonicals == [BASE + path])
    expect("Studio noindex " + path, "noindex" not in " ".join(page.robots).lower())
    expect(path + " internal redirects " + str(sorted(redirects)[:4]), not redirects)
    if path == "/faq":
        expect("FAQ content", page.details > 5 and "3 900 zł" in html)
    if path == "/":
        print("HTTP release headers", {k:headers.get(k) for k in ("date","server","etag","last-modified","x-vercel-cache","x-matched-path","x-fotz-content","content-type","age")}, flush=True)
        expect("homepage missing assets", bool(page.assets))
        for asset in sorted(page.assets)[:6]:
            code, meta, _ = read(BASE + asset)
            print("HTTP asset", asset, code, meta.get("content-type"), flush=True)
            expect(asset, code == 200 and re.search("css|javascript", meta.get("content-type", "")))
    if path == "/mapa-strony":
        expect("HTML sitemap missing links", len(links) >= 947)


print("HTTP deployment check", flush=True)
for attempt in range(3):
    status, headers, _ = read(BASE + "/sitemap.xml")
    print("HTTP release probe", status, headers.get("server"), headers.get("location"), flush=True)
    if status in (301, 308) and urljoin(BASE, headers.get("location", "")) == BASE + "/sitemap-index.xml":
        break
    if attempt < 2:
        sleep(20)

inspect_map("/sitemap-index.xml")
all_urls = []
for document in (ROOT / "public").glob("sitemap-*.xml"):
    if document.name != "sitemap-index.xml":
        all_urls.extend(inspect_map("/" + document.name))
code, head, _ = read(BASE + "/sitemap-blog.xml", method="HEAD")
print("HTTP HEAD blog sitemap", code, head.get("content-type"), head.get("x-fotz-content"), flush=True)
expect("HEAD blog sitemap HTTP " + str(code), code == 200 and "xml" in head.get("content-type","").lower())
print("HTTP maps total", len(all_urls), "unique", len(set(all_urls)), flush=True)
expect("duplicate map locations", len(all_urls) == len(set(all_urls)))
expect("redirected map locations", not any(unquote(urlsplit(url).path).rstrip("/") in routes for url in all_urls))
for page in ("/", "/faq", "/blog", "/blog/czy-warto-zatrudnic-agencje-social-media", "/mapa-strony"):
    inspect_page(page)

with ThreadPoolExecutor(max_workers=3) as pool:
    targets = list(pool.map(inspect_target, wp))
    print("HTTP direct WP targets", targets.count(200), "of", len(wp), flush=True)
    statuses = list(pool.map(inspect_redirect, sorted(routes, key=lambda p:p not in focus)))
    print("HTTP permanent redirects", statuses.count(301) + statuses.count(308), "of", len(routes), flush=True)
sitemap_targets = wp_sitemap()
additional = sorted(sitemap_targets - set(wp))
print("HTTP WP extra pages", len(additional), "excluded from sitemap", sorted(set(wp) - sitemap_targets), flush=True)
with ThreadPoolExecutor(max_workers=2) as pool:
    extra_status = list(pool.map(inspect_target, additional))
print("HTTP WP total", dict(Counter(targets + extra_status)), "issues", len([i for i in issues if i.startswith("WP")]), flush=True)
print("HTTP issues", len(issues), flush=True)
if issues:
    raise SystemExit(1)
