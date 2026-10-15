import type { MetadataRoute } from 'next';
import { getBatches, getEvents, getPosts, getProjects } from '../lib/content';

const baseURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'https://rcu.lk';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [batches, projects, posts, events] = await Promise.all([getBatches(), getProjects(), getPosts(), getEvents()]);
  const staticRoutes = ['', '/about', '/about/history', '/about/structure', '/about/school-development-society', '/news', '/events', '/batches', '/projects', '/services', '/media', '/gallery', '/publications', '/contributions', '/contact'];
  return [
    ...staticRoutes.map((route) => ({ url: `${baseURL}${route}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: route === '' ? 1 : 0.7 })),
    ...batches.map((batch) => ({ url: `${baseURL}/batches/${batch.year}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...projects.map((project) => ({ url: `${baseURL}/projects/${project.slug}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...posts.map((post) => ({ url: `${baseURL}/news/${post.slug}`, lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...events.map((event) => ({ url: `${baseURL}/events/${event.slug}`, lastModified: new Date(event.startDate), changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
