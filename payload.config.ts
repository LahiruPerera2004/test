import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { buildConfig, type Field, type PayloadRequest } from 'payload';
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

type CmsRole = 'admin' | 'super_admin' | 'content_editor' | 'batch_editor';
type CmsUser = { id?: string; role?: CmsRole; assignedBatches?: Array<string | { id?: string | null } | null> };

const currentUser = (req: PayloadRequest) => req.user as CmsUser | null;
const isSuperAdmin = ({ req }: { req: PayloadRequest }) => {
  const role = currentUser(req)?.role;
  return role === 'super_admin' || role === 'admin';
};
const isSiteEditor = ({ req }: { req: PayloadRequest }) => {
  const role = currentUser(req)?.role;
  return role === 'super_admin' || role === 'admin' || role === 'content_editor';
};
const canAccessAdmin = ({ req }: { req: PayloadRequest }) => Boolean(currentUser(req)?.role);
const assignedBatchIDs = (req: PayloadRequest) => (currentUser(req)?.assignedBatches || [])
  .map((batch) => typeof batch === 'string' ? batch : batch?.id)
  .filter((id): id is string => Boolean(id));
const editorialAccess = {
  create: isSiteEditor,
  delete: isSiteEditor,
  read: isSiteEditor,
  readVersions: isSiteEditor,
  update: isSiteEditor,
};
const batchAccess = ({ req }: { req: PayloadRequest }) => {
  if (isSuperAdmin({ req })) return true;
  const ids = assignedBatchIDs(req);
  return ids.length ? { id: { in: ids } } : false;
};
const projectAccess = ({ req }: { req: PayloadRequest }) => {
  if (isSuperAdmin({ req })) return true;
  const ids = assignedBatchIDs(req);
  return ids.length ? { batch: { in: ids } } : false;
};

const asID = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && typeof (value as { id?: unknown }).id === 'string') return (value as { id: string }).id;
  return undefined;
};
const batchEditorWorkflow = ({ data, req }: { data: Record<string, unknown>; req: PayloadRequest }) => {
  const role = currentUser(req)?.role;
  if (role === 'super_admin' || role === 'admin') {
    if (data.reviewStatus === 'published') data._status = 'published';
    return data;
  }
  if (data._status === 'published' || data.reviewStatus === 'published') {
    throw new Error('Batch Editors cannot publish content. Submit it for Super Admin review instead.');
  }
  if (role === 'batch_editor') {
    data._status = 'draft';
    if (data.reviewStatus !== 'pending_review') data.reviewStatus = 'draft';
  }
  return data;
};
const enforceAssignedProjectBatch = ({ data, req }: { data: Record<string, unknown>; req: PayloadRequest }) => {
  if (currentUser(req)?.role !== 'batch_editor') return data;
  const batch = asID(data.batch);
  if (!batch || !assignedBatchIDs(req).includes(batch)) throw new Error('You can only create or update projects for your assigned batches.');
  return batchEditorWorkflow({ data, req });
};
const recordEditorialAudit = async ({ collection, doc, previousDoc, operation, req }: {
  collection: { slug: string };
  doc: { id: string; reviewStatus?: string; _status?: string };
  previousDoc?: { reviewStatus?: string; _status?: string };
  operation: string;
  req: PayloadRequest;
}) => {
  if (!['batches', 'projects'].includes(collection.slug)) return doc;
  const changedStatus = previousDoc?.reviewStatus !== doc.reviewStatus || previousDoc?._status !== doc._status;
  if (operation === 'update' && !changedStatus) return doc;
  await req.payload.create({
    collection: 'auditLogs',
    overrideAccess: true,
    data: {
      entityType: collection.slug === 'batches' ? 'batch' : 'project',
      entityID: doc.id,
      action: operation === 'create' ? 'created' : doc.reviewStatus || doc._status || 'updated',
      performedBy: currentUser(req)?.id,
      previousStatus: previousDoc?.reviewStatus || previousDoc?._status,
      nextStatus: doc.reviewStatus || doc._status,
    },
  });
  return doc;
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

const councilPageFields = (): Field[] => [
  {
    name: 'paragraphs',
    type: 'array',
    label: 'Introductory paragraphs',
    labels: { singular: 'Paragraph', plural: 'Paragraphs' },
    fields: [{ name: 'text', type: 'textarea', label: 'Paragraph text', required: true }],
  },
  {
    name: 'sections',
    type: 'array',
    label: 'Member and committee groups',
    labels: { singular: 'Group', plural: 'Groups' },
    fields: [
      { name: 'heading', type: 'text', label: 'Group heading', required: true },
      { name: 'description', type: 'textarea', label: 'Optional description' },
      {
        name: 'entries',
        type: 'array',
        label: 'Members or entries',
        labels: { singular: 'Entry', plural: 'Entries' },
        fields: [{ name: 'text', type: 'text', label: 'Member name, role or entry', required: true }],
      },
    ],
  },
];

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
  maxDepth: 1,
  serverURL,
  telemetry: false,
  globals: [
    {
      slug: 'homepage',
      label: 'Homepage',
      admin: { group: 'Home', description: 'Edit the content shown in the main homepage hero.' },
      access: editorialAccess,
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
  ],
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
      admin: { useAsTitle: 'email', group: 'Administration' },
      access: { create: isSuperAdmin, delete: isSuperAdmin, read: isSuperAdmin, update: isSuperAdmin, admin: canAccessAdmin, unlock: isSuperAdmin },
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'role', type: 'select', required: true, defaultValue: 'super_admin',
          options: [
            { label: 'Super Admin', value: 'super_admin' },
            { label: 'Legacy Administrator (upgrade to Super Admin)', value: 'admin' },
            { label: 'Content Editor', value: 'content_editor' },
            { label: 'Batch Editor', value: 'batch_editor' },
          ],
        },
        {
          name: 'assignedBatches', type: 'relationship', relationTo: 'batches', hasMany: true,
          admin: { condition: (_data, siblingData) => siblingData?.role === 'batch_editor', description: 'Batch Editors can only access these batches and their projects.' },
        },
        { name: 'active', type: 'checkbox', defaultValue: true, admin: { description: 'Disable inactive editor accounts without deleting their audit history.' } },
      ],
    },
    {
      slug: 'officeBearers',
      dbName: 'officeBearers',
      labels: { singular: 'Office Bearers page', plural: 'Office Bearers' },
      admin: { group: 'About', defaultColumns: ['_status', 'updatedAt'], description: 'Edit the Office Bearers page.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: councilPageFields(),
    },
    {
      slug: 'ageGroupAndAppointedMembers',
      dbName: 'ageGroupAndAppointedMembers',
      labels: { singular: 'Age Group & Appointed Members page', plural: 'Age Group & Appointed Members' },
      admin: { group: 'About', defaultColumns: ['_status', 'updatedAt'], description: 'Edit the Age Group & Appointed Members page.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: councilPageFields(),
    },
    {
      slug: 'statutoryCommittees',
      dbName: 'statutoryCommittees',
      labels: { singular: 'Statutory Committees page', plural: 'Statutory Committees' },
      admin: { group: 'About', defaultColumns: ['_status', 'updatedAt'], description: 'Edit the Statutory Committees page.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: councilPageFields(),
    },
    {
      slug: 'advisoryManagementCommittees',
      dbName: 'advisoryManagementCommittees',
      labels: { singular: 'Advisory & Management Committees page', plural: 'Advisory & Management Committees' },
      admin: { group: 'About', defaultColumns: ['_status', 'updatedAt'], description: 'Edit the Advisory & Management Committees page.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: councilPageFields(),
    },
    {
      slug: 'posts',
      labels: { singular: 'News story', plural: 'News stories' },
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'displayOrder', 'publishedAt', 'updatedAt'], description: 'Stories displayed on the News page and homepage.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: [
        { name: 'title', type: 'text', label: 'Story headline', required: true },
        { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Public URL segment, e.g. founders-day-2026.' } },
        { name: 'excerpt', type: 'textarea', label: 'Short summary', admin: { description: 'Used on news cards.' } },
        { name: 'content', type: 'textarea', label: 'Full story' },
        { name: 'category', type: 'select', options: ['Notice', 'Achievement', 'Obituary', 'Story', 'General'] },
        { name: 'author', type: 'text', label: 'Author or source' },
        { name: 'seoDescription', type: 'textarea', label: 'SEO meta description', maxLength: 160 },
        { name: 'displayOrder', type: 'number', label: 'Homepage priority', defaultValue: 0, admin: { description: 'Lower numbers appear first on the homepage.' } },
        { name: 'publishedAt', type: 'date', label: 'Publication date' },
        { name: 'image', type: 'text', label: 'Featured image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
      ],
    },
    {
      slug: 'offers',
      labels: { singular: 'Royalty Plus offer', plural: 'Royalty Plus offers' },
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'partner', 'orderRank'], description: 'Member offers displayed in the Royalty Plus section.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: [
        { name: 'title', type: 'text', label: 'Offer title', required: true },
        { name: 'partner', type: 'text', label: 'Partner name' },
        { name: 'summary', type: 'textarea', label: 'Offer summary' },
        { name: 'terms', type: 'textarea', label: 'Offer terms' },
        { name: 'image', type: 'text', label: 'Offer image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'url', type: 'text', label: 'Offer destination URL', validate: (value: unknown) => !value || safeLinkValidation(value) },
        { name: 'expiresAt', type: 'date', label: 'Optional expiry date' },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0, admin: { description: 'Lower numbers appear first.' } },
      ],
    },
    {
      slug: 'galleryFolders',
      labels: { singular: 'Gallery folder', plural: 'Gallery folders' },
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'slug', 'orderRank', 'updatedAt'], description: 'Create a folder, then add the images that should appear inside it.' },
      access: editorialAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Used in the public gallery URL, for example founders-day-2026.' } },
        { name: 'description', type: 'textarea', label: 'Folder description' },
        {
          name: 'images',
          type: 'array',
          required: true,
          minRows: 1,
          labels: { singular: 'Image', plural: 'Images' },
          admin: { description: 'Upload or select each image, then drag rows to set the display order.' },
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', required: true },
            { name: 'alt', type: 'text', label: 'Image description', admin: { description: 'Describe the image for visitors using screen readers.' } },
          ],
        },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0, admin: { description: 'Lower numbers appear first in the Gallery.' } },
      ],
    },
    {
      slug: 'media',
      labels: { singular: 'Gallery upload', plural: 'Gallery uploads' },
      admin: { useAsTitle: 'alt', group: false, defaultColumns: ['alt', 'filename', 'updatedAt'], description: 'Managed through Gallery folders.' },
      access: editorialAccess,
      upload: {
        staticDir: path.resolve(dirname, 'media'),
        mimeTypes: ['image/*'],
        displayPreview: true,
      },
      fields: [
        { name: 'alt', type: 'text', label: 'Image description', required: true, admin: { description: 'Describe the image for visitors using screen readers.' } },
      ],
    },
    {
      slug: 'emagazines',
      labels: { singular: 'SERVE eMagazine', plural: 'SERVE eMagazines' },
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'issueDate', 'updatedAt'], description: 'Magazine editions for the homepage feature and SERVE archive.' },
      access: editorialAccess,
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
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'startDate', 'endDate', 'updatedAt'], description: 'Events are automatically separated into upcoming and past on the public Events page.' },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: [
        { name: 'title', type: 'text', label: 'Event name', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'startDate', type: 'date', required: true, label: 'Event start date' },
        { name: 'startTime', type: 'text', label: 'Start time', admin: { description: 'For example, 18:30.' } },
        { name: 'endDate', type: 'date', label: 'Event end date', admin: { description: 'Leave empty for a one-day event.' } },
        { name: 'endTime', type: 'text', label: 'End time' },
        { name: 'location', type: 'text', label: 'Venue or location', required: true },
        { name: 'organiser', type: 'text', label: 'Organiser' },
        { name: 'description', type: 'textarea', label: 'Event description', required: true },
        { name: 'image', type: 'text', label: 'Event image URL', validate: optionalHttpsUrlValidation, admin: { description: 'Paste a full HTTPS image URL.' } },
        { name: 'eventUrl', type: 'text', label: 'Registration or details URL', validate: (value: unknown) => !value || safeLinkValidation(value), admin: { description: 'Optional HTTPS URL for registration or event details.' } },
      ],
    },
    {
      slug: 'pages',
      labels: { singular: 'Content page', plural: 'Content pages' },
      admin: { useAsTitle: 'title', group: 'About', defaultColumns: ['title', 'slug', '_status', 'updatedAt'] },
      access: editorialAccess,
      versions: { drafts: true, maxPerDoc: 50 },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Public page URL segment.' } },
        { name: 'body', type: 'textarea', required: true },
        { name: 'heroImage', type: 'text', validate: optionalHeroMediaValidation },
        { name: 'seoDescription', type: 'textarea', maxLength: 160 },
        { name: 'noIndex', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      slug: 'batches',
      labels: { singular: 'Batch', plural: 'Batches' },
      admin: { useAsTitle: 'displayName', group: 'Community', defaultColumns: ['year', 'displayName', 'reviewStatus', 'updatedAt'], description: 'Batch pages are edited by their assigned Batch Editors and published by a Super Admin.' },
      access: { create: isSuperAdmin, delete: isSuperAdmin, read: batchAccess, readVersions: batchAccess, update: batchAccess, admin: canAccessAdmin },
      versions: { drafts: { autosave: { interval: 1000, showSaveDraftButton: true }, validate: true }, maxPerDoc: 100 },
      hooks: { beforeChange: [batchEditorWorkflow], afterChange: [recordEditorialAudit] },
      fields: [
        { name: 'year', type: 'number', required: true, unique: true, min: 1800, max: 2100 },
        { name: 'displayName', type: 'text', required: true, label: 'Public batch name' },
        { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Use the batch year, for example 1998.' } },
        { name: 'introduction', type: 'textarea' },
        { name: 'heroImage', type: 'text', validate: optionalHeroMediaValidation },
        {
          name: 'contacts', type: 'array', label: 'Approved public contacts', labels: { singular: 'Contact', plural: 'Contacts' },
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'role', type: 'text' },
            { name: 'email', type: 'email' },
            { name: 'telephone', type: 'text' },
            { name: 'link', type: 'text', validate: (value: unknown) => !value || safeLinkValidation(value) },
            { name: 'showEmail', type: 'checkbox', defaultValue: false },
            { name: 'showTelephone', type: 'checkbox', defaultValue: false },
            { name: 'approvedForPublicDisplay', type: 'checkbox', defaultValue: false, required: true, admin: { description: 'RCU approval is required before any contact is shown publicly.' } },
          ],
        },
        { name: 'gallery', type: 'array', labels: { singular: 'Gallery image', plural: 'Gallery images' }, fields: [{ name: 'image', type: 'text', required: true, validate: requiredHeroMediaValidation }, { name: 'alt', type: 'text', required: true }] },
        { name: 'achievements', type: 'array', labels: { singular: 'Achievement', plural: 'Achievements' }, fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea' }] },
        { name: 'reviewStatus', type: 'select', required: true, defaultValue: 'draft', options: [{ label: 'Draft', value: 'draft' }, { label: 'Pending Super Admin review', value: 'pending_review' }, { label: 'Published', value: 'published' }, { label: 'Changes requested', value: 'changes_requested' }], admin: { description: 'Batch Editors submit as Pending review. Only Super Admins may set Published.' } },
        { name: 'reviewNote', type: 'textarea', label: 'Super Admin review note', admin: { condition: (_data, siblingData) => siblingData?.reviewStatus === 'changes_requested' } },
      ],
    },
    {
      slug: 'projects',
      labels: { singular: 'Batch project', plural: 'Batch projects' },
      admin: { useAsTitle: 'title', group: 'Community', defaultColumns: ['title', 'batch', 'category', 'reviewStatus', 'updatedAt'] },
      access: { create: ({ req }: { req: PayloadRequest }) => isSuperAdmin({ req }) || currentUser(req)?.role === 'batch_editor', delete: isSuperAdmin, read: projectAccess, readVersions: projectAccess, update: projectAccess, admin: canAccessAdmin },
      versions: { drafts: { autosave: { interval: 1000, showSaveDraftButton: true }, validate: true }, maxPerDoc: 100 },
      hooks: { beforeChange: [enforceAssignedProjectBatch], afterChange: [recordEditorialAudit] },
      fields: [
        { name: 'batch', type: 'relationship', relationTo: 'batches', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'category', type: 'select', required: true, options: [{ label: 'Infrastructure Development', value: 'infrastructure' }, { label: 'Service Based', value: 'service' }, { label: 'Social Service', value: 'social' }] },
        { name: 'projectYear', type: 'number', min: 1800, max: 2100 },
        { name: 'summary', type: 'textarea', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'image', type: 'text', validate: optionalHeroMediaValidation },
        { name: 'gallery', type: 'array', labels: { singular: 'Gallery image', plural: 'Gallery images' }, fields: [{ name: 'image', type: 'text', required: true, validate: requiredHeroMediaValidation }, { name: 'alt', type: 'text', required: true }] },
        { name: 'reviewStatus', type: 'select', required: true, defaultValue: 'draft', options: [{ label: 'Draft', value: 'draft' }, { label: 'Pending Super Admin review', value: 'pending_review' }, { label: 'Published', value: 'published' }, { label: 'Changes requested', value: 'changes_requested' }] },
        { name: 'reviewNote', type: 'textarea', label: 'Super Admin review note', admin: { condition: (_data, siblingData) => siblingData?.reviewStatus === 'changes_requested' } },
      ],
    },
    {
      slug: 'organisations',
      labels: { singular: 'Organisation or facility', plural: 'Organisations and facilities' },
      admin: { useAsTitle: 'name', group: 'Organisations', defaultColumns: ['name', 'category', 'orderRank'] },
      access: editorialAccess,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'description', type: 'textarea' },
        { name: 'category', type: 'select', required: true, options: ['Organisation', 'Facility', 'Club', 'Association'] },
        { name: 'url', type: 'text', validate: safeLinkValidation },
        { name: 'image', type: 'text', validate: optionalHttpsUrlValidation },
        { name: 'orderRank', type: 'number', defaultValue: 0 },
      ],
    },
    {
      slug: 'sponsors',
      labels: { singular: 'Sponsor or partner', plural: 'Sponsors and partners' },
      admin: { useAsTitle: 'name', group: 'Home', defaultColumns: ['name', 'active', 'orderRank'] },
      access: editorialAccess,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'logo', type: 'text', required: true, validate: requiredHttpsUrlValidation },
        { name: 'url', type: 'text', validate: safeLinkValidation },
        { name: 'active', type: 'checkbox', defaultValue: true },
        { name: 'orderRank', type: 'number', defaultValue: 0 },
      ],
    },
    {
      slug: 'videos',
      labels: { singular: 'Video', plural: 'Video gallery' },
      admin: { useAsTitle: 'title', group: 'Explore', defaultColumns: ['title', 'publishedAt', 'orderRank'] },
      access: editorialAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'videoUrl', type: 'text', required: true, validate: safeLinkValidation },
        { name: 'thumbnail', type: 'text', validate: optionalHttpsUrlValidation },
        { name: 'description', type: 'textarea' },
        { name: 'publishedAt', type: 'date' },
        { name: 'orderRank', type: 'number', defaultValue: 0 },
      ],
    },
    {
      slug: 'contributions',
      labels: { singular: 'Contribution information', plural: 'Contribution information' },
      admin: { useAsTitle: 'title', group: 'Community' },
      access: editorialAccess,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'introduction', type: 'textarea', required: true },
        { name: 'contactEmail', type: 'email', required: true },
        { name: 'contactTelephone', type: 'text', required: true },
        { name: 'futureDonationUrl', type: 'text', validate: (value: unknown) => !value || safeLinkValidation(value), admin: { description: 'Reserved for the future P02 payment integration. Leave blank in P01.' } },
      ],
    },
    {
      slug: 'contactDetails',
      labels: { singular: 'Contact details', plural: 'Contact details' },
      admin: { group: 'Contact' },
      access: editorialAccess,
      fields: [
        { name: 'address', type: 'textarea' },
        {
          name: 'contacts', type: 'array', label: 'Public contact entries', labels: { singular: 'Contact entry', plural: 'Contact entries' },
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'details', type: 'textarea' },
            { name: 'telephone', type: 'text' },
            { name: 'email', type: 'email' },
            {
              name: 'visibility',
              type: 'select',
              label: 'Display on Contact page',
              defaultValue: 'show',
              options: [
                { label: 'Show on Contact page', value: 'show' },
                { label: 'Hide from Contact page', value: 'hide' },
              ],
            },
          ],
        },
        {
          name: 'enquiryDepartments', type: 'array', label: 'Enquiry form departments', labels: { singular: 'Department', plural: 'Departments' },
          fields: [{ name: 'name', type: 'text', required: true }],
        },
      ],
    },
    {
      slug: 'siteSettings',
      labels: { singular: 'Site setting', plural: 'Site settings' },
      admin: { useAsTitle: 'key', group: 'Administration' },
      access: editorialAccess,
      fields: [
        { name: 'key', type: 'select', required: true, unique: true, options: [{ label: 'Member Portal URL', value: 'memberPortalUrl' }] },
        { name: 'value', type: 'text', required: true, validate: safeLinkValidation },
      ],
    },
    {
      slug: 'auditLogs',
      labels: { singular: 'Editorial audit record', plural: 'Editorial audit log' },
      admin: { useAsTitle: 'action', group: 'Administration', defaultColumns: ['entityType', 'entityID', 'action', 'createdAt'] },
      access: { create: () => false, delete: () => false, read: isSuperAdmin, update: () => false, admin: isSuperAdmin },
      fields: [
        { name: 'entityType', type: 'select', required: true, options: ['batch', 'project'] },
        { name: 'entityID', type: 'text', required: true },
        { name: 'action', type: 'text', required: true },
        { name: 'performedBy', type: 'relationship', relationTo: 'users' },
        { name: 'previousStatus', type: 'text' },
        { name: 'nextStatus', type: 'text' },
      ],
    },
    {
      slug: 'enquiries',
      labels: { singular: 'Contact enquiry', plural: 'Contact enquiries' },
      admin: { useAsTitle: 'email', group: 'Administration', defaultColumns: ['name', 'email', 'department', 'createdAt'] },
      access: { create: () => false, delete: isSuperAdmin, read: isSiteEditor, update: isSiteEditor, admin: isSiteEditor },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'telephone', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'department', type: 'text' },
        { name: 'message', type: 'textarea', required: true },
        { name: 'status', type: 'select', defaultValue: 'new', options: ['new', 'in_progress', 'resolved'] },
      ],
    },
    {
      slug: 'schoolDevelopmentSociety',
      labels: { singular: 'School Development Society page', plural: 'School Development Society page' },
      admin: { group: 'About', description: 'Edit the committee and member content shown on the School Development Society page.' },
      access: editorialAccess,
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
