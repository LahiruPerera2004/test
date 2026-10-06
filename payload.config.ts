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
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function isApprovedImageURL(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'i0.wp.com';
  } catch {
    return false;
  }
}

const safeLinkValidation = (value: unknown) => isSafePublicLink(value) || 'Enter a site-relative path or HTTPS URL.';
const approvedImageValidation = (value: unknown) => isApprovedImageURL(value) || 'Enter an HTTPS image URL hosted on i0.wp.com.';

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
      admin: { useAsTitle: 'heroTitle', group: 'Website content' },
      access: adminOnlyAccess,
      fields: [
        { name: 'heroLabel', type: 'text', label: 'Hero label' },
        { name: 'heroTitle', type: 'text', label: 'Hero title', required: true },
        { name: 'heroText', type: 'textarea', label: 'Hero text' },
        { name: 'heroImage', type: 'text', label: 'Hero image URL', validate: approvedImageValidation, admin: { description: 'Use an HTTPS image URL hosted on i0.wp.com.' } },
      ],
    },
    {
      slug: 'posts',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'publishedAt', 'updatedAt'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'excerpt', type: 'textarea', label: 'Summary' },
        { name: 'publishedAt', type: 'date', label: 'Published date' },
        { name: 'image', type: 'text', label: 'Image URL', validate: approvedImageValidation },
      ],
    },
    {
      slug: 'offers',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'partner', 'orderRank'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'partner', type: 'text' },
        { name: 'summary', type: 'textarea' },
        { name: 'url', type: 'text', label: 'Offer URL', validate: safeLinkValidation },
        { name: 'image', type: 'text', label: 'Image URL', validate: approvedImageValidation },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'galleryItems',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'category', 'orderRank'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'select', options: ['RCU', 'ORGACO', 'Projects'] },
        { name: 'image', type: 'text', label: 'Image URL', required: true, validate: approvedImageValidation },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'navigationItems',
      admin: { useAsTitle: 'label', group: 'Website content', defaultColumns: ['label', 'area', 'group', 'orderRank'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'area', type: 'select', required: true, options: ['about', 'organisations'] },
        { name: 'group', type: 'text', required: true, admin: { description: 'Menu heading, for example “Royal College Union” or “Projects”.' } },
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true, label: 'Link URL', validate: safeLinkValidation },
        { name: 'external', type: 'checkbox', label: 'Open as an external link', defaultValue: false },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'informationPages',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'slug', 'area', 'updatedAt'] },
      access: adminOnlyAccess,
      fields: [
        { name: 'area', type: 'select', required: true, options: ['about', 'organisations'] },
        { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Route without the leading slash, e.g. about/history.' } },
        { name: 'eyebrow', type: 'text' },
        { name: 'title', type: 'text', required: true },
        { name: 'intro', type: 'textarea' },
        { name: 'paragraphs', type: 'array', fields: [{ name: 'content', type: 'textarea', required: true }] },
        {
          name: 'detailSections', type: 'array', label: 'Detail sections', fields: [
            { name: 'heading', type: 'text', required: true },
            { name: 'description', type: 'textarea' },
            { name: 'entries', type: 'array', fields: [{ name: 'content', type: 'text', required: true }] },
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
