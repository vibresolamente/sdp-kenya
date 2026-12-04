import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sdpkenya.org';
  const now = new Date();

  const routes = [
    '',
    '/about-sdp',
    '/leadership',
    '/manifesto',
    '/our-plan',
    '/policies-manifesto',
    '/membership',
    '/join-us',
    '/volunteer',
    '/documents',
    '/forms',
    '/media',
    '/pictures',
    '/contact',
    '/search',
    '/privacy',
    '/member/login',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : route === '/join-us' || route === '/membership' ? 0.9 : 0.7,
  }));
}
