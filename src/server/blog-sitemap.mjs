// Both inputs are generated or checked before esbuild runs. Embed them in the
// server bundle so cold starts do not depend on process.cwd() or loose assets.
import baseXml from '../../public/sitemap-blog.xml';
import config from '../../.ssr/public-cms.json';
import hosting from '../../vercel.json';
import { serveBlogSitemap } from '../lib/live-blog.mjs';

const redirected = new Set(hosting.redirects.map(rule => rule.source));
export const GET = request => serveBlogSitemap(request, { config, baseXml, redirected });
export const HEAD = GET;
