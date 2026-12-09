import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/'],
      },
    ],
    sitemap: ['https://nuristani.info/sitemap.xml', 'https://nuristani.info/sitemap-words.xml'],
  };
}
