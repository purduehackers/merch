import { STORE_ORIGIN } from '../scripts/product-structured-data';
import type { APIRoute } from 'astro';

export const prerender = false;

// /preorder stays crawlable so search engines can read its noindex tag.
export const GET: APIRoute = () =>
  new Response(
    ['User-agent: *', 'Disallow: /api/', 'Disallow: /preorder-lab', 'Disallow: /preorder-items', '', `Sitemap: ${STORE_ORIGIN}/sitemap.xml`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
