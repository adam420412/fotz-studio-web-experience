// Public navigation must point at the same document before and after hydration.
// Keep Vercel as the sole source of truth. Host-only rules do not move a page.
export function publishedLinks(redirects) {
  const links = {};
  for (const {source, destination, has, missing} of redirects) {
    if (has || missing || /[:*(]/.test(source)) continue;
    if (destination.startsWith('https://fotz.pl/') || /^\/(?!\/)/.test(destination)) links[source] = destination;
  }
  return links;
}

export function publishedHref(links, href) {
  if (typeof href !== 'string') return href;
  const local = href.replace(/^https?:\/\/(?:www\.)?fotz-studio\.pl(?=\/)/i, '');
  if (!/^\/(?!\/)/.test(local)) return href;
  const [, pathname, suffix] = /^([^?#]*)([\s\S]*)$/.exec(local);
  let target = pathname.replace(/\/+$/, '') || '/';
  if (!Object.hasOwn(links, target)) return href;
  const visited = new Set();
  while (Object.hasOwn(links, target)) {
    if (visited.has(target)) return href;
    visited.add(target);
    target = links[target];
  }
  return target + suffix;
}

// Native anchors (including sanitized CMS content) bypass the router. Match
// only href on anchors, never data-href, image URLs, canonical or metadata.
export function publishedAnchors(links, html) {
  // Consume quoted attribute values as a whole. A data-href before the actual
  // link, or the text "href=" inside a title, must not hide that link.
  return html.replace(/(<a(?=\s)(?:[^"'<>]|"[^"]*"|'[^']*')*?\shref\s*=\s*)(["'])([^"']*)\2/gi,
    (_, start, quote, href) => start + quote + publishedHref(links, href) + quote);
}
