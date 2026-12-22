import fs from 'node:fs';
import path from 'node:path';
import { serveBlogSitemap } from '../lib/live-blog.mjs';
import hosting from '../../vercel.json';

const config = JSON.parse(fs.readFileSync(path.join(process.cwd(), '.ssr/public-cms.json'), 'utf8'));
const baseXml = fs.readFileSync(path.join(process.cwd(), 'public/sitemap-blog.xml'), 'utf8');
const redirected = new Set(hosting.redirects.map(rule => rule.source));
export const GET = request => serveBlogSitemap(request, { config, baseXml, redirected });
export const HEAD = GET;
