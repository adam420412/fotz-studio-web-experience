export interface HostingRedirect {
  source: string;
  destination: string;
  has?: unknown;
  missing?: unknown;
}
export function consolidatedRoutes(redirects: HostingRedirect[]): Record<string, string>;
export function consolidatedTarget(
  routes: Record<string, string>,
  location: { pathname: string; search?: string; hash?: string },
): string | null;
export function followConsolidatedLinks(routes: Record<string, string>, document: Document, location: Location): void;
