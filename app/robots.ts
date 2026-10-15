import type { MetadataRoute } from 'next';

const baseURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'https://rcu.lk';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/graphql', '/graphql-playground'] }, sitemap: `${baseURL}/sitemap.xml` };
}
