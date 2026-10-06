import 'server-only';

import config from '../payload.config';
import { getPayload } from 'payload';

export type Homepage = { _id: string; heroLabel?: string; heroTitle?: string; heroText?: string; heroImage?: string };
export type CmsPost = { _id: string; title: string; slug?: string; excerpt?: string; publishedAt?: string; image?: string };
export type CmsOffer = { _id: string; title: string; partner?: string; summary?: string; image?: string; url?: string; orderRank?: number };
export type CmsGalleryItem = { _id: string; title: string; category?: string; image?: string; orderRank?: number };
export type CmsNavigationItem = { _id: string; area?: 'about' | 'organisations'; group?: string; label: string; href: string; external?: boolean; orderRank?: number };
export type CmsInformationPage = { _id: string; area?: 'about' | 'organisations'; slug?: string; eyebrow?: string; title?: string; intro?: string; paragraphs?: { content?: string }[]; detailSections?: { heading?: string; description?: string; entries?: { content?: string }[] }[] };

type ContentDocument = Record<string, unknown> & { id?: unknown; _id?: unknown };
type ContentCollection = 'homepage' | 'posts' | 'offers' | 'galleryItems' | 'navigationItems' | 'informationPages';

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function number(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function documentID(document: ContentDocument): string {
  const value = document.id ?? document._id;
  return typeof value === 'string' ? value : value?.toString?.() || '';
}

function approvedImageURL(value: unknown): string | undefined {
  const candidate = text(value);
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' && url.hostname === 'i0.wp.com' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function safePublicLink(value: unknown): string | undefined {
  const candidate = text(value);
  if (!candidate) return undefined;
  if (candidate.startsWith('/')) return candidate.startsWith('//') ? undefined : candidate;
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function date(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  return value instanceof Date ? value.toISOString() : undefined;
}

async function find(collection: ContentCollection, options: Record<string, unknown> = {}): Promise<ContentDocument[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection, overrideAccess: true, ...options });
    return result.docs as unknown as ContentDocument[];
  } catch {
    console.error(`Unable to load ${collection} from the CMS.`);
    return [];
  }
}

function homepage(document: ContentDocument): Homepage {
  return { _id: documentID(document), heroLabel: text(document.heroLabel), heroTitle: text(document.heroTitle), heroText: text(document.heroText), heroImage: approvedImageURL(document.heroImage) };
}

function post(document: ContentDocument): CmsPost | null {
  const title = text(document.title);
  return title ? { _id: documentID(document), title, slug: text(document.slug), excerpt: text(document.excerpt), publishedAt: date(document.publishedAt), image: approvedImageURL(document.image) } : null;
}

function offer(document: ContentDocument): CmsOffer | null {
  const title = text(document.title);
  return title ? { _id: documentID(document), title, partner: text(document.partner), summary: text(document.summary), image: approvedImageURL(document.image), url: safePublicLink(document.url), orderRank: number(document.orderRank) } : null;
}

function galleryItem(document: ContentDocument): CmsGalleryItem | null {
  const title = text(document.title);
  const image = approvedImageURL(document.image);
  return title && image ? { _id: documentID(document), title, category: text(document.category), image, orderRank: number(document.orderRank) } : null;
}

function navigationItem(document: ContentDocument): CmsNavigationItem | null {
  const label = text(document.label);
  const href = safePublicLink(document.href);
  const area = text(document.area);
  if (!label || !href || (area !== 'about' && area !== 'organisations')) return null;
  return { _id: documentID(document), area, group: text(document.group), label, href, external: document.external === true, orderRank: number(document.orderRank) };
}

function informationPage(document: ContentDocument): CmsInformationPage {
  const paragraphs = Array.isArray(document.paragraphs) ? document.paragraphs.map((item) => ({ content: text((item as Record<string, unknown>).content) })).filter((item) => item.content) : undefined;
  const detailSections = Array.isArray(document.detailSections) ? document.detailSections.map((item) => {
    const section = item as Record<string, unknown>;
    const entries = Array.isArray(section.entries) ? section.entries.map((entry) => ({ content: text((entry as Record<string, unknown>).content) })).filter((entry) => entry.content) : undefined;
    return { heading: text(section.heading), description: text(section.description), entries };
  }).filter((section) => section.heading) : undefined;
  const area = text(document.area);
  return { _id: documentID(document), area: area === 'about' || area === 'organisations' ? area : undefined, slug: text(document.slug), eyebrow: text(document.eyebrow), title: text(document.title), intro: text(document.intro), paragraphs, detailSections };
}

export async function getHomepage(): Promise<Homepage | null> {
  const [document] = await find('homepage', { limit: 1, sort: '-updatedAt' });
  return document ? homepage(document) : null;
}

export async function getPosts(): Promise<CmsPost[]> {
  return (await find('posts', { limit: 100, sort: '-publishedAt' })).map(post).filter((item): item is CmsPost => Boolean(item));
}

export async function getOffers(): Promise<CmsOffer[]> {
  return (await find('offers', { limit: 100, sort: 'orderRank' })).map(offer).filter((item): item is CmsOffer => Boolean(item));
}

export async function getGalleryItems(): Promise<CmsGalleryItem[]> {
  return (await find('galleryItems', { limit: 100, sort: 'orderRank' })).map(galleryItem).filter((item): item is CmsGalleryItem => Boolean(item));
}

export async function getNavigationItems(): Promise<CmsNavigationItem[]> {
  return (await find('navigationItems', { limit: 100, sort: 'orderRank' })).map(navigationItem).filter((item): item is CmsNavigationItem => Boolean(item));
}

export async function getInformationPage(slug: string): Promise<CmsInformationPage | null> {
  const [document] = await find('informationPages', { limit: 1, where: { slug: { equals: slug } } });
  return document ? informationPage(document) : null;
}
