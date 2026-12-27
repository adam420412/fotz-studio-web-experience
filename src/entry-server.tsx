import { Suspense, createElement, type PropsWithChildren } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { PassThrough } from 'node:stream';
import { Routes, Route } from 'react-router-dom';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LanguageProvider } from '@/contexts/LanguageContext';
import App from './App';
import { hydratedPages } from '@/lib/hydrated-pages';
import { blogBootstrap, serializeBlogBootstrap } from '@/lib/blog-bootstrap.mjs';
import { links } from 'virtual:consolidated-routes';
import { publishedAnchors } from '@/lib/published-links.mjs';
import { decodeRenderedHtml } from '@/lib/decode-rendered-html.mjs';

const pages = import.meta.glob('./pages/**/*.tsx');
export async function renderPage(file: string, url: string, articles: Array<Record<string, unknown>> = []) {
  const load = pages[`./pages/${file}`];
  if (!load) throw new Error(`No renderer for ${file}`);
  const page = await load() as Record<string, React.ComponentType>;
  const Component = page.default || page[file.split('/').pop()!.replace(/\.tsx$/, '')];
  if (!Component) throw new Error(`No page component: ${file}`);
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  const route = file === 'BlogArticleDynamic.tsx' ? '/blog/:slug' : file === 'SocialMediaClusterHub.tsx' ? '/agencja-social-media/:clusterSlug' : url;
  client.setQueryData(['blog-articles'], articles);
  for (const article of articles) client.setQueryData(['blog-article', article.slug], article);
  if (file === 'SocialMediaClusterHub.tsx' || file === 'SocialMediaPoznan.tsx') {
    const slug = url.split('/').pop();
    client.setQueryData(['cluster-articles', slug], articles.filter(article => article.cluster_slug === slug));
  }
  const context: {helmet?: HelmetServerState} = {};
  const bootstrap = file === 'BlogArticleDynamic.tsx'
    ? blogBootstrap(articles.find(article => `/blog/${article.slug}` === url), url) : null;
  const hydrate = !!bootstrap || Object.prototype.hasOwnProperty.call(hydratedPages, url);
  const ServerRouter = ({ children }: PropsWithChildren) => <StaticRouter location={url}>{children}</StaticRouter>;
  const tree = <HelmetProvider context={context}>{hydrate
    ? <App Router={ServerRouter} client={client} initialPage={{ path: route, Component }} />
    : <QueryClientProvider client={client}><ThemeProvider attribute="class" defaultTheme="dark"><LanguageProvider><TooltipProvider><StaticRouter location={url}><Suspense fallback={null}><Routes><Route path={route} element={createElement(Component)} /></Routes></Suspense></StaticRouter></TooltipProvider></LanguageProvider></ThemeProvider></QueryClientProvider>
  }</HelmetProvider>;
  return new Promise<{body: string; scripts: string; hydrate: boolean; bootstrap: string}>((resolve, reject) => {
    const output = new PassThrough();
    const chunks: Buffer[] = [];
    const timeout = setTimeout(() => { stream.abort(); reject(new Error(`Render timeout: ${url}`)); }, 20000);
    output.on('data', chunk => { chunks.push(Buffer.from(chunk)); });
    output.on('end', () => {
      clearTimeout(timeout);
      client.clear();
      try {
        resolve({body: publishedAnchors(links, decodeRenderedHtml(chunks)), scripts: context.helmet?.script.toString() || '', hydrate, bootstrap: bootstrap ? serializeBlogBootstrap(bootstrap) : ''});
      } catch (error) {
        reject(error);
      }
    });
    output.on('error', reject);
    const stream = renderToPipeableStream(tree, {
      onAllReady() { stream.pipe(output); },
      onShellError(error) { clearTimeout(timeout); client.clear(); reject(error); },
      onError(error) { clearTimeout(timeout); client.clear(); reject(error); },
    });
  });
}
