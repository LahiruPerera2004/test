import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { buildConfig } from 'payload';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const publicRead = () => true;

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname, 'app/(payload)') },
  },
  collections: [
    {
      slug: 'users',
      auth: true,
      admin: { useAsTitle: 'email' },
      fields: [],
    },
    {
      slug: 'homepage',
      admin: { useAsTitle: 'heroTitle', group: 'Website content' },
      access: { read: publicRead },
      fields: [
        { name: 'heroLabel', type: 'text', label: 'Hero label' },
        { name: 'heroTitle', type: 'text', label: 'Hero title', required: true },
        { name: 'heroText', type: 'textarea', label: 'Hero text' },
        { name: 'heroImage', type: 'text', label: 'Hero image URL', admin: { description: 'Paste an image URL.' } },
      ],
    },
    {
      slug: 'posts',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'publishedAt', 'updatedAt'] },
      access: { read: publicRead },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'excerpt', type: 'textarea', label: 'Summary' },
        { name: 'publishedAt', type: 'date', label: 'Published date' },
        { name: 'image', type: 'text', label: 'Image URL' },
      ],
    },
    {
      slug: 'offers',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'partner', 'orderRank'] },
      access: { read: publicRead },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'partner', type: 'text' },
        { name: 'summary', type: 'textarea' },
        { name: 'url', type: 'text', label: 'Offer URL' },
        { name: 'image', type: 'text', label: 'Image URL' },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'galleryItems',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'category', 'orderRank'] },
      access: { read: publicRead },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'select', options: ['RCU', 'ORGACO', 'Projects'] },
        { name: 'image', type: 'text', label: 'Image URL', required: true },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'navigationItems',
      admin: { useAsTitle: 'label', group: 'Website content', defaultColumns: ['label', 'area', 'group', 'orderRank'] },
      access: { read: publicRead },
      fields: [
        { name: 'area', type: 'select', required: true, options: ['about', 'organisations'] },
        { name: 'group', type: 'text', required: true, admin: { description: 'Menu heading, for example “Royal College Union” or “Projects”.' } },
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true, label: 'Link URL' },
        { name: 'external', type: 'checkbox', label: 'Open as an external link', defaultValue: false },
        { name: 'orderRank', type: 'number', label: 'Display order', defaultValue: 0 },
      ],
    },
    {
      slug: 'informationPages',
      admin: { useAsTitle: 'title', group: 'Website content', defaultColumns: ['title', 'slug', 'area', 'updatedAt'] },
      access: { read: publicRead },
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
    url: process.env.MONGODB_URI || '',
    autoPluralization: false,
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
});
