import type { MetadataRoute } from 'next';

const origin = 'https://wood-forger.netlify.app';
const routes = ['', '/inventory', '/projects', '/dashboard', '/orders'];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(route => ({ url: `${origin}${route}` }));
}
