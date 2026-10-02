import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const databaseName = new URL(uri || 'mongodb://127.0.0.1:27017/rcu').pathname.replace(/^\//, '') || 'rcu';

if (!uri) {
  console.error('MONGODB_URI is missing. Add it to .env.local before seeding.');
  process.exit(1);
}

const images = {
  hayman: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/Hayman.jpg?fit=1350%2C1687&ssl=1',
  cricket: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-02-at-7.05.02-PM.jpeg?fit=1448%2C2048&ssl=1',
  waterPolo: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/e9333d72-58c8-489e-9675-8bde7c8a90e6-1.jpeg?fit=1079%2C1084&ssl=1',
  regatta: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/21c15d62-c19e-4446-acfa-0f4f430ca94c-1.jpeg?fit=1024%2C1536&ssl=1',
  smartSchool: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1',
  event: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/IMG_5728.jpeg?fit=2048%2C1536&ssl=1',
  membership: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2025/04/Royalty-Plus-Offer-5.png?fit=300%2C300&ssl=1',
  hero: 'https://i0.wp.com/rcu.lk/wp-content/uploads/2024/11/RCU-Sicial-media-photo.png?w=1000&ssl=1',
};

const homepage = {
  heroLabel: 'Welcome · To the official website of the',
  heroTitle: 'Royal College Union',
  heroText: 'The Royal College Union (RCU) is the Official Alumni Association of the past pupils of Royal College and was established in 1891. The Union played its part in no small measure to make Royal College what it is today…',
  heroImage: images.hero,
};

const posts = [
  {
    title: 'Royal Takes to the Water for the 33rd Dr. R. L. Hayman Trophy',
    slug: 'royal-takes-to-the-water-for-the-33rd-dr-r-l-hayman-trophy',
    excerpt: 'It’s almost time for the Dr. R. L. Hayman Trophy Water Polo Encounter, the biggest water polo encounter in the Royal College calendar.',
    publishedAt: '2026-09-09T00:00:00.000Z', image: images.hayman,
  },
  {
    title: 'Edex Mid Year Expo 2026', slug: 'edex-mid-year-expo-2026',
    excerpt: 'The Royal College Union’s upcoming EDEX Mid Year Expo 2026 at BMICH, Colombo.',
    publishedAt: '2026-08-13T00:00:00.000Z', image: images.cricket,
  },
  {
    title: 'The Echoes of Reid Avenue | RCU Members’ Night 2026', slug: 'echoes-of-reid-avenue-rcu-members-night-2026',
    excerpt: 'The Royal College Union’s community gathering for alumni and members.',
    publishedAt: '2026-05-19T00:00:00.000Z', image: images.waterPolo,
  },
  {
    title: 'Royal College U15 Cricket Team Reaches SLSCA Division I Final', slug: 'royal-college-u15-cricket-team-reaches-slsca-division-i-final',
    excerpt: 'The Royal College Under-15 Cricket team takes on Devapathiraja College in the SLSCA Under-15 Division I Tournament 2026 Final.',
    publishedAt: '2026-09-02T00:00:00.000Z', image: images.cricket,
  },
  {
    title: 'Royal DS Waterpolo Challenge', slug: 'royal-ds-waterpolo-challenge',
    excerpt: 'Get ready for the ROYAL-DS Water Polo Challenge Shield 2026—where passion meets power, and every second in the pool matters.',
    publishedAt: '2026-08-01T00:00:00.000Z', image: images.waterPolo,
  },
  {
    title: 'RCRC Old Boys Regatta 2026', slug: 'rcrc-old-boys-regatta-2026',
    excerpt: 'The oars are ready, the crews are set, and the friendly rivalry is about to hit the water.',
    publishedAt: '2026-07-01T00:00:00.000Z', image: images.regatta,
  },
];

const offers = [
  { title: 'Join the Royal College Union', partner: 'Membership', summary: 'Join the Official Alumni Association of the past pupils of Royal College, established in 1891.', image: images.membership, url: '/member', orderRank: 1 },
  { title: 'Royalty Plus', partner: 'Offers', summary: 'Explore Royal College Union Royalty Plus offers for RCU members.', image: images.membership, url: 'https://rcu.lk/rcu-royalty-plus-offers/', orderRank: 2 },
  { title: 'Contact the RCU', partner: 'Contact', summary: 'For membership and Royalty Plus enquiries, contact the RCU Office at (011) 768 0700 or rcu@rcu.lk.', image: images.event, url: '/contact', orderRank: 3 },
];

const galleryItems = [
  { title: 'Royal College Union', category: 'RCU', image: images.hayman, orderRank: 1 },
  { title: 'Royal College U15 Cricket', category: 'ORGACO', image: images.cricket, orderRank: 2 },
  { title: 'Royal DS Waterpolo Challenge', category: 'ORGACO', image: images.waterPolo, orderRank: 3 },
  { title: 'RCRC Old Boys Regatta', category: 'Projects', image: images.regatta, orderRank: 4 },
  { title: 'RCU Smart School initiative', category: 'Projects', image: images.smartSchool, orderRank: 5 },
  { title: 'Royal College Union event', category: 'RCU', image: images.event, orderRank: 6 },
];

const navigationItems = [
  { area: 'about', group: 'Royal College Union', label: 'History', href: '/about/history', orderRank: 10 },
  { area: 'about', group: 'Royal College Union', label: 'Structure', href: '/about/structure', orderRank: 20 },
  { area: 'about', group: 'Royal College Union', label: 'Royal College', href: 'https://royalcollege.lk', external: true, orderRank: 30 },
  { area: 'about', group: 'Royal College Union', label: 'School Development Society', href: '/about/school-development-society', orderRank: 40 },
  { area: 'about', group: 'Royal College Union Council', label: 'Office Bearers', href: '/about/office-bearers', orderRank: 50 },
  { area: 'about', group: 'Royal College Union Council', label: 'Age Group & Appointed Members', href: '/about/age-group-and-appointed-members', orderRank: 60 },
  { area: 'about', group: 'Royal College Union Council', label: 'Statutory Committees', href: '/about/statutory-committees', orderRank: 70 },
  { area: 'about', group: 'Royal College Union Council', label: 'Advisory & Management Committees', href: '/about/advisory-management-committees', orderRank: 80 },
  { area: 'organisations', group: 'About Us', label: 'ORGACO Overview', href: '/organisations/orgaco', orderRank: 10 },
  { area: 'organisations', group: 'About Us', label: 'Vision and Mission', href: '/organisations/vision-mission', orderRank: 20 },
  { area: 'organisations', group: 'About Us', label: 'Executive Committee of ORGACO for 2024/25', href: '/organisations/executive-committee', orderRank: 30 },
  { area: 'organisations', group: 'About Us', label: 'Objectives', href: '/organisations/objectives', orderRank: 40 },
  { area: 'organisations', group: 'Members', label: 'Groups', href: '/organisations/groups', orderRank: 50 },
  { area: 'organisations', group: 'Members', label: 'Associations', href: '/organisations/associations', orderRank: 60 },
  { area: 'organisations', group: 'Members', label: 'Clubs', href: '/organisations/clubs', orderRank: 70 },
  { area: 'organisations', group: 'Projects', label: 'Infrastructure Development', href: '/organisations/infrastructure-development', orderRank: 80 },
  { area: 'organisations', group: 'Projects', label: 'Service based', href: '/organisations/service-based-projects', orderRank: 90 },
  { area: 'organisations', group: 'Projects', label: 'Social Service', href: '/organisations/social-service', orderRank: 100 },
  { area: 'organisations', group: 'Facilities & clubs', label: 'RC Swimming Pool', href: 'https://royalcollege.lk/locations/swimming-pool/', external: true, orderRank: 110 },
  { area: 'organisations', group: 'Facilities & clubs', label: 'JRJ Sports Complex', href: '/organisations/jrj-sports-complex', orderRank: 120 },
  { area: 'organisations', group: 'Facilities & clubs', label: 'RC Sports Complex', href: 'https://rcsc.lk/', external: true, orderRank: 130 },
  { area: 'organisations', group: 'Facilities & clubs', label: 'RC Hostel', href: 'https://royalcollege.lk/the-hostel/', external: true, orderRank: 140 },
  { area: 'organisations', group: 'Facilities & clubs', label: 'RCU Tennis Club', href: 'https://www.roco-tennis.com/', external: true, orderRank: 150 },
];

const informationPages = [
  ['about', 'about/history', 'Royal College Union', 'History'],
  ['about', 'about/structure', 'Royal College Union', 'Structure'],
  ['about', 'about/school-development-society', 'Royal College Union', 'School Development Society'],
  ['about', 'about/office-bearers', 'Royal College Union Council', 'Office Bearers'],
  ['about', 'about/age-group-and-appointed-members', 'Royal College Union Council', 'Age Group & Appointed Members'],
  ['about', 'about/statutory-committees', 'Royal College Union Council', 'Statutory Committees'],
  ['about', 'about/advisory-management-committees', 'Royal College Union Council', 'Advisory & Management Committees'],
  ['organisations', 'organisations/orgaco', 'Organisations', 'ORGACO'],
  ['organisations', 'organisations/vision-mission', 'ORGACO', 'Vision and Mission'],
  ['organisations', 'organisations/executive-committee', 'ORGACO', 'Executive Committee of ORGACO for 2024/25'],
  ['organisations', 'organisations/objectives', 'ORGACO', 'Objectives'],
  ['organisations', 'organisations/groups', 'ORGACO Members', 'Groups'],
  ['organisations', 'organisations/associations', 'ORGACO Members', 'Associations'],
  ['organisations', 'organisations/clubs', 'ORGACO Members', 'Clubs'],
  ['organisations', 'organisations/infrastructure-development', 'ORGACO Projects', 'Infrastructure Development'],
  ['organisations', 'organisations/service-based-projects', 'ORGACO Projects', 'Service based Projects'],
  ['organisations', 'organisations/social-service', 'ORGACO Projects', 'Social Service'],
  ['organisations', 'organisations/jrj-sports-complex', 'Organisations', 'JRJ Sports Complex'],
].map(([area, slug, eyebrow, title]) => ({ area, slug, eyebrow, title }));

async function upsertMany(database, collection, records, key) {
  const now = new Date();
  const operations = records.map((record) => ({
    updateOne: {
      filter: { [key]: record[key] },
      update: { $set: { ...record, updatedAt: now }, $setOnInsert: { createdAt: now } },
      upsert: true,
    },
  }));
  const result = await database.collection(collection).bulkWrite(operations);
  return result.upsertedCount + result.modifiedCount + result.matchedCount;
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

try {
  await client.connect();
  const database = client.db(databaseName);
  const now = new Date();
  await database.collection('homepage').updateOne({}, { $set: { ...homepage, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  const counts = await Promise.all([
    upsertMany(database, 'posts', posts, 'slug'),
    upsertMany(database, 'offers', offers, 'title'),
    upsertMany(database, 'galleryItems', galleryItems, 'title'),
    upsertMany(database, 'navigationItems', navigationItems, 'href'),
    upsertMany(database, 'informationPages', informationPages, 'slug'),
  ]);
  console.log(`Seed complete: 1 homepage, ${counts[0]} posts, ${counts[1]} offers, ${counts[2]} gallery items, ${counts[3]} navigation items, and ${counts[4]} information pages are available in ${databaseName}.`);
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await client.close();
}
