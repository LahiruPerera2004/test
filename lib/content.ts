import 'server-only';

import config from '../payload.config';
import { getPayload } from 'payload';

export type HeroMediaType = 'image' | 'slideshow' | 'video';
export type Homepage = { _id: string; heroLabel?: string; heroTitle?: string; heroText?: string; heroMediaType?: HeroMediaType; heroImage?: string; heroImages?: string[]; heroVideo?: string };
export type CmsPost = { _id: string; title: string; excerpt?: string; content?: string; displayOrder?: number; publishedAt?: string; image?: string };
export type CmsOffer = { _id: string; title: string; partner?: string; summary?: string; image?: string; url?: string; orderRank?: number };
export type CmsGalleryItem = { _id: string; title: string; category?: string; image?: string; orderRank?: number };
export type CmsEmagazine = { _id: string; title: string; issueDate: string; summary?: string; coverImage: string; readingUrl: string };
export type CmsEvent = { _id: string; title: string; startDate: string; endDate?: string; location: string; description: string; image?: string; eventUrl?: string };
export type CmsInformationSection = { heading: string; description?: string; entries: string[] };
export type SchoolDevelopmentSociety = { _id: string; paragraphs: string[]; sections: CmsInformationSection[] };

type ContentDocument = Record<string, unknown> & { id?: unknown; _id?: unknown };
type ContentCollection = 'homepage' | 'posts' | 'offers' | 'galleryItems' | 'emagazines' | 'events' | 'schoolDevelopmentSociety';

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

function heroImages(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => safePublicLink((item as ContentDocument).image))
    .filter((image): image is string => Boolean(image));
}

function heroMediaType(value: unknown): HeroMediaType {
  return value === 'slideshow' || value === 'video' ? value : 'image';
}

function textEntries(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => text((item as ContentDocument).text)).filter((item): item is string => Boolean(item));
}

function informationSections(value: unknown): CmsInformationSection[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): CmsInformationSection | null => {
      const section = item as ContentDocument;
      const heading = text(section.heading);
      const description = text(section.description);
      return heading ? { heading, ...(description ? { description } : {}), entries: textEntries(section.entries) } : null;
    })
    .filter((section): section is CmsInformationSection => section !== null);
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
  return {
    _id: documentID(document),
    heroLabel: text(document.heroLabel),
    heroTitle: text(document.heroTitle),
    heroText: text(document.heroText),
    heroMediaType: heroMediaType(document.heroMediaType),
    heroImage: safePublicLink(document.heroImage),
    heroImages: heroImages(document.heroImages),
    heroVideo: safePublicLink(document.heroVideo),
  };
}

function post(document: ContentDocument): CmsPost | null {
  const title = text(document.title);
  return title ? { _id: documentID(document), title, excerpt: text(document.excerpt), content: text(document.content), displayOrder: number(document.displayOrder), publishedAt: date(document.publishedAt), image: text(document.image) } : null;
}

function offer(document: ContentDocument): CmsOffer | null {
  const title = text(document.title);
  return title ? { _id: documentID(document), title, partner: text(document.partner), summary: text(document.summary), image: text(document.image), url: safePublicLink(document.url), orderRank: number(document.orderRank) } : null;
}

function galleryItem(document: ContentDocument): CmsGalleryItem | null {
  const title = text(document.title);
  const image = text(document.image);
  return title && image ? { _id: documentID(document), title, category: text(document.category), image, orderRank: number(document.orderRank) } : null;
}

function emagazine(document: ContentDocument): CmsEmagazine | null {
  const title = text(document.title);
  const issueDate = date(document.issueDate);
  const coverImage = text(document.coverImage);
  const readingUrl = safePublicLink(document.readingUrl);
  return title && issueDate && coverImage && readingUrl ? { _id: documentID(document), title, issueDate, summary: text(document.summary), coverImage, readingUrl } : null;
}

function event(document: ContentDocument): CmsEvent | null {
  const title = text(document.title);
  const startDate = date(document.startDate);
  const location = text(document.location);
  const description = text(document.description);
  return title && startDate && location && description ? { _id: documentID(document), title, startDate, endDate: date(document.endDate), location, description, image: text(document.image), eventUrl: safePublicLink(document.eventUrl) } : null;
}

function schoolDevelopmentSociety(document: ContentDocument): SchoolDevelopmentSociety | null {
  const id = documentID(document);
  return id ? { _id: id, paragraphs: textEntries(document.paragraphs), sections: informationSections(document.sections) } : null;
}

export async function getHomepage(): Promise<Homepage | null> {
  const [document] = await find('homepage', { limit: 1, sort: '-updatedAt' });
  return document ? homepage(document) : null;
}

export async function getPosts(): Promise<CmsPost[]> {
  return (await find('posts', { limit: 100, sort: 'displayOrder' })).map(post).filter((item): item is CmsPost => Boolean(item));
}

export async function getOffers(): Promise<CmsOffer[]> {
  return (await find('offers', { limit: 100, sort: 'orderRank' })).map(offer).filter((item): item is CmsOffer => Boolean(item));
}

export async function getGalleryItems(): Promise<CmsGalleryItem[]> {
  return (await find('galleryItems', { limit: 100, sort: 'orderRank' })).map(galleryItem).filter((item): item is CmsGalleryItem => Boolean(item));
}

export async function getEmagazines(): Promise<CmsEmagazine[]> {
  return (await find('emagazines', { limit: 100, sort: '-issueDate' })).map(emagazine).filter((item): item is CmsEmagazine => Boolean(item));
}

export async function getEvents(): Promise<CmsEvent[]> {
  return (await find('events', { limit: 100, sort: '-startDate' })).map(event).filter((item): item is CmsEvent => Boolean(item));
}

export async function getSchoolDevelopmentSociety(): Promise<SchoolDevelopmentSociety | null> {
  const [document] = await find('schoolDevelopmentSociety', { limit: 1, sort: '-updatedAt' });
  return document ? schoolDevelopmentSociety(document) : null;
}
