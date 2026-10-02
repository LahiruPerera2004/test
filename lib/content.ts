import config from '../payload.config';
import { getPayload } from 'payload';

export type Homepage = { _id?: string; heroLabel?: string; heroTitle?: string; heroText?: string; heroImage?: string };
export type CmsPost = { _id: string; title: string; slug?: string; excerpt?: string; publishedAt?: string; image?: string };
export type CmsOffer = { _id: string; title: string; partner?: string; summary?: string; image?: string; url?: string; orderRank?: number };
export type CmsGalleryItem = { _id: string; title: string; category?: string; image?: string; orderRank?: number };
export type CmsNavigationItem = { _id: string; area?: 'about' | 'organisations'; group?: string; label: string; href: string; external?: boolean; orderRank?: number };
export type CmsInformationPage = { _id: string; area?: 'about' | 'organisations'; slug?: string; eyebrow?: string; title?: string; intro?: string; paragraphs?: { content?: string }[]; detailSections?: { heading?: string; description?: string; entries?: { content?: string }[] }[] };

type ContentDocument = Record<string, unknown> & { id?: string; _id?: { toString(): string } };

function serialize<T>(document: ContentDocument | null): T | null {
  if (!document) return null;
  const { _id, id, ...content } = document;
  return { ...content, _id: id || _id?.toString() || '' } as T;
}

async function readOne<T>(collection: 'homepage'): Promise<T | null> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection, limit: 1, sort: '-updatedAt', overrideAccess: true });
    return serialize<T>((result.docs[0] as unknown as ContentDocument | undefined) || null);
  } catch (error) {
    console.error(`Unable to read ${collection} with Payload`, error);
    return null;
  }
}

async function readMany<T>(collection: 'posts' | 'offers' | 'galleryItems' | 'navigationItems', sort: string): Promise<T[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection, limit: 100, sort, overrideAccess: true });
    return result.docs.map((document) => serialize<T>(document as unknown as ContentDocument)!).filter(Boolean);
  } catch (error) {
    console.error(`Unable to read ${collection} with Payload`, error);
    return [];
  }
}

export const getHomepage = () => readOne<Homepage>('homepage');
export const getPosts = () => readMany<CmsPost>('posts', '-publishedAt');
export const getOffers = () => readMany<CmsOffer>('offers', 'orderRank');
export const getGalleryItems = () => readMany<CmsGalleryItem>('galleryItems', 'orderRank');
export const getNavigationItems = () => readMany<CmsNavigationItem>('navigationItems', 'orderRank');

export async function getInformationPage(slug: string): Promise<CmsInformationPage | null> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'informationPages', limit: 1, where: { slug: { equals: slug } }, overrideAccess: true });
    return serialize<CmsInformationPage>((result.docs[0] as unknown as ContentDocument | undefined) || null);
  } catch (error) {
    console.error(`Unable to read information page ${slug} with Payload`, error);
    return null;
  }
}
