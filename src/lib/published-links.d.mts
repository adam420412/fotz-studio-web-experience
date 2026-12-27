type Redirect = { source: string; destination: string; has?: unknown; missing?: unknown };
type LinkMap = Readonly<Record<string, string>>;
export function publishedLinks(redirects: ReadonlyArray<Redirect>): Record<string, string>;
export function publishedHref<T>(links: LinkMap, href: T): T extends string ? string : T;
export function publishedAnchors(links: LinkMap, html: string): string;
