/**
 * Pages of this site that moved to fotz.pl.
 *
 * vercel.json is the only list. The hosting redirects answer direct visits and
 * crawlers, but a click inside the app never reaches the server, so the app needs
 * the same list. vite.config.ts builds it into the bundle from vercel.json.
 */
const FOTZ_PL = 'https://fotz.pl';

/** Exact, unconditional redirects to fotz.pl as { '/kontakt': '/kontakt/' }. */
export function consolidatedRoutes(redirects) {
  return Object.fromEntries(redirects
    .filter(rule => rule.destination.startsWith(`${FOTZ_PL}/`) && !rule.has && !rule.missing && !/[:*(]/.test(rule.source))
    .map(rule => [rule.source, rule.destination.slice(FOTZ_PL.length)]));
}

/** Address on fotz.pl for a location in the app, or null when the page stays here. */
export function consolidatedTarget(routes, { pathname, search = '', hash = '' }) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return Object.prototype.hasOwnProperty.call(routes, path) ? `${FOTZ_PL}${routes[path]}${search}${hash}` : null;
}

/**
 * Opens links to moved pages directly on fotz.pl. Without it the router would show
 * the old page, because a click inside the app does not reach the hosting redirects.
 * Runs in the capture phase, before the router; it ignores links it has prevented.
 */
export function followConsolidatedLinks(routes, document, location) {
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || link.origin !== location.origin || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const target = consolidatedTarget(routes, link);
    if (!target) return;
    event.preventDefault();
    location.assign(target);
  }, true);
}
