import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { buildConfig, type PayloadRequest } from 'payload';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const mongoURL = process.env.MONGODB_URI;
const payloadSecret = process.env.PAYLOAD_SECRET;
const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL;

if (!mongoURL) throw new Error('MONGODB_URI must be configured.');
if (!payloadSecret) throw new Error('PAYLOAD_SECRET must be configured.');
if (process.env.NODE_ENV === 'production' && payloadSecret.length < 32) {
  throw new Error('PAYLOAD_SECRET must be at least 32 characters long in production.');
}

if (serverURL) {
  const parsedServerURL = new URL(serverURL);
  if (parsedServerURL.pathname !== '/' || parsedServerURL.search || parsedServerURL.hash) {
    throw new Error('PAYLOAD_PUBLIC_SERVER_URL must be an origin without a path, query, or fragment.');
  }
}

const isAdministrator = ({ req }: { req: PayloadRequest }) => (req.user as { role?: unknown } | null)?.role === 'admin';
const adminOnlyAccess = {
  create: isAdministrator,
  delete: isAdministrator,
  read: isAdministrator,
  readVersions: isAdministrator,
  update: isAdministrator,
};

function isSafePublicLink(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  const link = value.trim();
  if (link.startsWith('/')) return !link.startsWith('//');
  try {
    return new URL(link).protocol === 'https:';
  } catch {
    return false;
  }
}

const safeLinkValidation = (value: unknown) => isSafePublicLink(value) || 'Enter a site-relative path or HTTPS URL.';
const optionalHttpsUrlValidation = (value: unknown) => {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string' || !/^https:\/\//i.test(value.trim()) || !isSafePublicLink(value)) return 'Enter a valid HTTPS URL.';
  return true;
};
const optionalVideoUrlValidation = (value: unknown) => {
  if (value === undefined || value === null || value === '') return true;
  return isSafePublicLink(value) || 'Enter a site-relative MP4 path or HTTPS URL.';
};
const optionalHeroMediaValidation = (value: unknown) => {
  if (value === undefined || value === null || value === '') return true;
  return isSafePublicLink(value) || 'Enter a site-relative path (starting with /) or HTTPS URL.';
};
const requiredHeroMediaValidation = (value: unknown) => {
  if (typeof value !== 'string' || !value.trim()) return 'Enter a site-relative path (starting with /) or HTTPS URL.';
  return optionalHeroMediaValidation(value);
};
const requiredHttpsUrlValidation = (value: unknown) => {
  if (typeof value !== 'string' || !value.trim()) return 'Enter a valid HTTPS URL.';
  return optionalHttpsUrlValidation(value);
};

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname, 'app/(payload)') },
  },
  auth: { jwtOrder: ['cookie'] },
  cookiePrefix: 'rcu',
  cors: serverURL ? [serverURL] : [],
  csrf: serverURL ? [serverURL] : [],
  defaultDepth: 0,
  defaultMaxTextLength: 10000,
  email: () => ({
    defaultFromAddress: 'no-reply@localhost',
    defaultFromName: 'RCU CMS',
    name: 'disabled-email',
    sendEmail: async () => {
      throw new Error('Email delivery is not configured.');
    },
  }),
  maxDepth: 0,
  serverURL,
  telemetry: false,
  collections: [
    {
      slug: 'users',
      auth: {
        cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
        lockTime: 30 * 60 * 1000,
        maxLoginAttempts: 5,
        removeTokenFromResponses: true,
        tokenExpiration: 60 * 60,
        useAPIKey: false,
      },
      admin: { useAsTitle: 'email' },
      access: { ...adminOnlyAccess, admin: isAdministrator, unlock: isAdministrator },
      fields: [{ name: 'role', type: 'select', required: true, defaultValue: 'admin', options: [{ label: 'Administrator', value: 'admin' }] }],
    },
    {
      slug: 'homepage',
      labels: { singular: 'Homepage', plural: 'Homepage' },
      admin: { useAsTitle: 'heroTitle', group: 'Website content', description: 'Edit the content shown in the main homepage hero.' },
      access: adminOnlyAccess,
      fields: [
        { name: 'heroLabel', type: 'text', label: 'Hero eyebrow', admin: { description: 'Short text above the main heading.' } },
        { name: 'heroTitle', type: 'text', label: 'Hero heading', required: true },
        { name: 'heroText', type: 'textarea', label: 'Hero introduction' },
        {
          name: 'heroMediaType',
          type: 'select',
          label: 'Hero media type',
          required: true,
          defaultValue: 'image',
          options: [
            { label: 'Image', value: 'image' },
            { label: 'Image slideshow', value: 'slideshow' },
            { label: 'Video', value: 'video' },
          ],
          admin: { description: 'Choose the media that appears behind the homepage hero content.' },
        },
        {
          name: 'heroImage',
          type: 'text',
          label: 'Hero image / video fallback URL or path',
          validate: optionalHeroMediaValidation,
          admin: { description: 'Enter an HTTPS URL or a site path such as /images/hero.jpg. Used for the static image choice and as the video fallback poster.' },
        },
        {
          name: 'heroImages',
          type: 'array',
          label: 'Hero slideshow images',
          minRows: 2,
          labels: { singular: 'Hero image', plural: 'Hero images' },
          admin: {
            condition: (_data, siblingData) => siblingData?.heroMediaType === 'slideshow',
            description: 'Add at least two HTTPS image URLs or site paths such as /images/hero-1.jpg. They crossfade automatically on the homepage.',
          },
          fields: [
            { name: 'image', type: 'text', label: 'Image URL or site path', required: true, validate: requiredHeroMediaValidation },
          ],
        },
        {
          name: 'heroVideo',
          type: 'text',
          label: 'Hero background video URL or path',
          validate: optionalVideoUrlValidation,
          admin: {
            condition: (_data, siblingData) => siblingData?.heroMediaType === 'video',
            description: 'Enter an HTTPS MP4 URL or a site path such as /videos/hero.mp4. Desktop playback is disabled when reduced motion is preferred.',
          },
        },
      ],
    },
    {
      slug: 'posts',
      labels: { singular: 'News story', plural: 'News stories' },
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'displayOrder', 'publishedAt', 'updatedAt'], description: 'Stories displayed on the News page and homepage.' },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', label: 'Story headline', required: true },
        { name: 'excerpt', type: 'textarea', label: 'Short summary', admin: { description: 'Used on news cards.' } },
        { name: 'content', type: 'textarea', label: 'Full story' },
        { name: 'displayOrder', type: 'number', label: 'Homepage priority', defaultValue: 0, admin: { description: 'Lower numbers appear first on the homepage.' } },
        { name: 'publishedAt', type: 'date', label: 'Publication date' },
        { name: 'image', type: 'text', label: 'Featured image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
      ],
    },
    {
      slug: 'offers',
      labels: { singular: 'Royalty Plus offer', plural: 'Royalty Plus offers' },
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'partner', 'orderRank'], description: 'Member offers displayed in the Royalty Plus section.' },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', label: 'Offer title', required: true },
        { name: 'partner', type: 'text', label: 'Partner name' },
        { name: 'summary', type: 'textarea', label: 'Offer summary' },
        { name: 'image', type: 'text', label: 'Offer image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0, admin: { description: 'Lower numbers appear first.' } },
      ],
    },
    {
      slug: 'galleryItems',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'category', 'orderRank'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'select', options: ['RCU', 'ORGACO', 'Projects'] },
        { name: 'image', type: 'text', label: 'Image URL', required: true, validate: requiredHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'emagazines',
      labels: { singular: 'SERVE eMagazine', plural: 'SERVE eMagazines' },
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'issueDate', 'updatedAt'], description: 'Magazine editions for the homepage feature and SERVE archive.' },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', label: 'Edition title', required: true, admin: { description: 'For example, “SERVE June 2026 Edition”.' } },
        { name: 'issueDate', type: 'date', required: true, label: 'Edition date', admin: { description: 'The archive uses this to show the newest edition first.' } },
        { name: 'summary', type: 'textarea', label: 'Edition summary', admin: { description: 'Shown beside the latest edition on the homepage.' } },
        { name: 'coverImage', type: 'text', required: true, label: 'Magazine cover image URL', validate: requiredHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'readingUrl', type: 'text', required: true, label: 'Read magazine URL', validate: safeLinkValidation, admin: { description: 'Paste the PDF or FlipHTML5 HTTPS URL.' } },
      ],
    },
    {
      slug: 'events',
      labels: { singular: 'Event', plural: 'Events' },
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'startDate', 'endDate', 'updatedAt'], description: 'Events are automatically separated into upcoming and past on the public Events page.' },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', label: 'Event name', required: true },
        { name: 'startDate', type: 'date', required: true, label: 'Event start date' },
        { name: 'endDate', type: 'date', label: 'Event end date', admin: { description: 'Leave empty for a one-day event.' } },
        { name: 'location', type: 'text', label: 'Venue or location', required: true },
        { name: 'description', type: 'textarea', label: 'Event description', required: true },
        { name: 'image', type: 'text', label: 'Event image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'eventUrl', type: 'text', label: 'Registration or details URL', validate: (value: unknown) => !value || safeLinkValidation(value), admin: { description: 'Optional HTTPS URL for registration or event details.' } },
      ],
    },
    {
      slug: 'schoolDevelopmentSociety',
      labels: { singular: 'School Development Society page', plural: 'School Development Society page' },
      admin: { group: 'Website content', description: 'Edit the committee and member content shown on the School Development Society page.' },
      access: adminOnlyAccess,
      fields: [
        {
          name: 'paragraphs',
          type: 'array',
          label: 'Body paragraphs',
          labels: { singular: 'Paragraph', plural: 'Paragraphs' },
          fields: [{ name: 'text', type: 'textarea', label: 'Paragraph text', required: true }],
        },
        {
          name: 'sections',
          type: 'array',
          label: 'Committee and member groups',
          labels: { singular: 'Group', plural: 'Groups' },
          fields: [
            { name: 'heading', type: 'text', label: 'Group heading', required: true },
            { name: 'description', type: 'textarea', label: 'Optional description' },
            {
              name: 'entries',
              type: 'array',
              label: 'Members',
              labels: { singular: 'Member', plural: 'Members' },
              fields: [{ name: 'text', type: 'text', label: 'Member name or role', required: true }],
            },
          ],
        },
      ],
    },
  ],
  db: mongooseAdapter({
    url: mongoURL,
    autoPluralization: false,
  }),
  secret: payloadSecret,
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
});
