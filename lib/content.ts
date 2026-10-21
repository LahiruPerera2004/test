import "server-only";

import { createHmac } from "node:crypto";
import config from "../payload.config";
import { getPayload } from "payload";

export type HeroMediaType = "image" | "slideshow" | "video";
export type Homepage = {
  _id: string;
  heroLabel?: string;
  heroTitle?: string;
  heroText?: string;
  heroMediaType?: HeroMediaType;
  heroImage?: string;
  heroImages?: string[];
  heroVideo?: string;
};
export type CmsPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  category?: string;
  author?: string;
  seoDescription?: string;
  displayOrder?: number;
  publishedAt?: string;
  image?: string;
};
export type CmsOffer = {
  _id: string;
  title: string;
  partner?: string;
  summary?: string;
  terms?: string;
  image?: string;
  url?: string;
  expiresAt?: string;
  orderRank?: number;
};
export type CmsGalleryFolder = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  coverImage?: string;
  images: { image: string; alt: string }[];
  orderRank?: number;
};
export type CmsEmagazine = {
  _id: string;
  title: string;
  issueDate: string;
  summary?: string;
  coverImage: string;
  readingUrl: string;
};
export type CmsEvent = {
  _id: string;
  title: string;
  slug: string;
  startDate: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  location: string;
  organiser?: string;
  description: string;
  image?: string;
  eventUrl?: string;
};
export type CmsInformationSection = {
  heading: string;
  description?: string;
  entries: string[];
};
export type SchoolDevelopmentSociety = {
  _id: string;
  paragraphs: string[];
  sections: CmsInformationSection[];
};
export type CouncilPageKey =
  | "office-bearers"
  | "age-group-and-appointed-members"
  | "statutory-committees"
  | "advisory-management-committees";
export type CmsCouncilPage = {
  _id: string;
  paragraphs: string[];
  sections: CmsInformationSection[];
};
export type CmsBatchContact = {
  name: string;
  role?: string;
  email?: string;
  telephone?: string;
  link?: string;
  showEmail?: boolean;
  showTelephone?: boolean;
};
export type CmsBatch = {
  _id: string;
  year: number;
  displayName: string;
  slug: string;
  introduction?: string;
  heroImage?: string;
  contacts: CmsBatchContact[];
  gallery: { image: string; alt: string }[];
  achievements: { title: string; description?: string }[];
};
export type CmsProject = {
  _id: string;
  batch: string;
  title: string;
  slug: string;
  category: "infrastructure" | "service" | "social";
  projectYear?: number;
  summary: string;
  description?: string;
  image?: string;
  gallery: { image: string; alt: string }[];
};
export type CmsVideo = {
  _id: string;
  title: string;
  videoUrl: string;
  thumbnail?: string;
  description?: string;
  publishedAt?: string;
  orderRank?: number;
};
export type CmsOrganisation = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category: string;
  url: string;
  image?: string;
  orderRank?: number;
};
export type CmsSponsor = {
  _id: string;
  name: string;
  logo: string;
  url: string;
  orderRank?: number;
};
export type CmsContribution = {
  _id: string;
  title: string;
  introduction: string;
  contactEmail: string;
  contactTelephone: string;
};
export type CmsContactDetails = {
  _id: string;
  address?: string;
  contacts: {
    title: string;
    details?: string;
    telephone?: string;
    email?: string;
    visibility: "show" | "hide";
  }[];
  enquiryDepartments: string[];
};
export type CmsContentPage = {
  _id: string;
  title: string;
  slug: string;
  body: string;
  heroImage?: string;
  seoDescription?: string;
  noIndex?: boolean;
};

type ContentDocument = Record<string, unknown> & {
  id?: unknown;
  _id?: unknown;
};
type CouncilPageCollection =
  | "officeBearers"
  | "ageGroupAndAppointedMembers"
  | "statutoryCommittees"
  | "advisoryManagementCommittees";
type ContentCollection =
  | "posts"
  | "offers"
  | "galleryFolders"
  | "media"
  | "emagazines"
  | "events"
  | "schoolDevelopmentSociety"
  | "pages"
  | "batches"
  | "projects"
  | "videos"
  | "organisations"
  | "sponsors"
  | "contributions"
  | "contactDetails"
  | "siteSettings"
  | CouncilPageCollection;
type ContentGlobal = "homepage";

const councilPageCollections: Record<CouncilPageKey, CouncilPageCollection> = {
  "office-bearers": "officeBearers",
  "age-group-and-appointed-members": "ageGroupAndAppointedMembers",
  "statutory-committees": "statutoryCommittees",
  "advisory-management-committees": "advisoryManagementCommittees",
};

const workflowCollections = new Set<ContentCollection>([
  "posts",
  "offers",
  "galleryFolders",
  "emagazines",
  "events",
  "schoolDevelopmentSociety",
  "pages",
  "batches",
  "projects",
  "videos",
  "organisations",
  "sponsors",
  "contributions",
  "contactDetails",
  ...Object.values(councilPageCollections),
]);

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function legacySlug(title: string, id: string): string {
  const readableTitle =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "news";
  const stableID = publicID(id).slice(0, 12) || "legacy";
  return `${readableTitle}-${stableID.toLocaleLowerCase()}`;
}

function number(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function documentID(document: ContentDocument): string {
  const value = document.id ?? document._id;
  return typeof value === "string" ? value : value?.toString?.() || "";
}

function publicID(value: string): string {
  const secret = process.env.PAYLOAD_SECRET;
  if (!secret || !value) return "";
  return createHmac("sha256", secret).update(value).digest("base64url").slice(0, 20);
}

function documentPublicID(document: ContentDocument, preferred?: string): string {
  return preferred || publicID(documentID(document));
}

function relationPublicID(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const document = value as ContentDocument;
  return text(document.slug) || String(number(document.year) || "");
}

function safePublicLink(value: unknown): string | undefined {
  const candidate = text(value);
  if (!candidate) return undefined;
  if (
    candidate.length > 2048 ||
    /[\u0000-\u001f\u007f\\]/u.test(candidate)
  )
    return undefined;
  if (candidate.startsWith("/"))
    return candidate.startsWith("//") ? undefined : candidate;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.toString()
      : undefined;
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
  return value === "slideshow" || value === "video" ? value : "image";
}

function textEntries(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => text((item as ContentDocument).text))
    .filter((item): item is string => Boolean(item));
}

function informationSections(value: unknown): CmsInformationSection[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): CmsInformationSection | null => {
      const section = item as ContentDocument;
      const heading = text(section.heading);
      const description = text(section.description);
      return heading
        ? {
            heading,
            ...(description ? { description } : {}),
            entries: textEntries(section.entries),
          }
        : null;
    })
    .filter((section): section is CmsInformationSection => section !== null);
}

function date(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  return value instanceof Date ? value.toISOString() : undefined;
}

async function find(
  collection: ContentCollection,
  options: Record<string, unknown> = {},
): Promise<ContentDocument[]> {
  try {
    const payload = await getPayload({ config });
    const suppliedWhere =
      options.where && typeof options.where === "object"
        ? (options.where as Record<string, unknown>)
        : {};
    const where = workflowCollections.has(collection)
      ? publishedWhere(suppliedWhere)
      : suppliedWhere;
    const result = await payload.find({
      collection: collection as never,
      overrideAccess: true,
      draft: false,
      ...options,
      ...(Object.keys(where).length ? { where: where as never } : {}),
    });
    return result.docs as unknown as ContentDocument[];
  } catch {
    console.error(`Unable to load ${collection} from the CMS.`);
    return [];
  }
}

async function findGlobal(
  global: ContentGlobal,
): Promise<ContentDocument | null> {
  try {
    const payload = await getPayload({ config });
    const document = (await payload.findGlobal({
      slug: global as never,
      overrideAccess: true,
      draft: false,
    })) as unknown as ContentDocument;
    return document.reviewStatus === "published" ? document : null;
  } catch {
    console.error(`Unable to load ${global} from the CMS.`);
    return null;
  }
}

function homepage(document: ContentDocument): Homepage {
  return {
    _id: "homepage",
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
  const id = documentID(document);
  const slug =
    text(document.slug) || (title ? legacySlug(title, id) : undefined);
  return title && id && slug
    ? {
        _id: slug,
        title,
        slug,
        excerpt: text(document.excerpt),
        content: text(document.content),
        category: text(document.category),
        author: text(document.author),
        seoDescription: text(document.seoDescription),
        displayOrder: number(document.displayOrder),
        publishedAt: date(document.publishedAt),
        image: safePublicLink(document.image),
      }
    : null;
}

function offer(document: ContentDocument): CmsOffer | null {
  const title = text(document.title);
  return title
    ? {
        _id: documentPublicID(document),
        title,
        partner: text(document.partner),
        summary: text(document.summary),
        terms: text(document.terms),
        image: safePublicLink(document.image),
        url: safePublicLink(document.url),
        expiresAt: date(document.expiresAt),
        orderRank: number(document.orderRank),
      }
    : null;
}

function emagazine(document: ContentDocument): CmsEmagazine | null {
  const title = text(document.title);
  const issueDate = date(document.issueDate);
  const coverImage = safePublicLink(document.coverImage);
  const readingUrl = safePublicLink(document.readingUrl);
  return title && issueDate && coverImage && readingUrl
    ? {
        _id: documentPublicID(document, `${issueDate}:${title}`),
        title,
        issueDate,
        summary: text(document.summary),
        coverImage,
        readingUrl,
      }
    : null;
}

function event(document: ContentDocument): CmsEvent | null {
  const title = text(document.title);
  const slug = text(document.slug);
  const startDate = date(document.startDate);
  const location = text(document.location);
  const description = text(document.description);
  return title && slug && startDate && location && description
    ? {
        _id: slug,
        title,
        slug,
        startDate,
        startTime: text(document.startTime),
        endDate: date(document.endDate),
        endTime: text(document.endTime),
        location,
        organiser: text(document.organiser),
        description,
        image: safePublicLink(document.image),
        eventUrl: safePublicLink(document.eventUrl),
      }
    : null;
}

function arrayDocuments(value: unknown): ContentDocument[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is ContentDocument =>
          typeof item === "object" && item !== null,
      )
    : [];
}

function galleryFolder(document: ContentDocument): CmsGalleryFolder | null {
  const id = documentID(document);
  const title = text(document.title);
  const slug = text(document.slug);
  if (!id || !title || !slug) return null;
  const images = arrayDocuments(document.images)
    .map((entry) => {
      const upload = entry.image as ContentDocument | undefined;
      const image = upload ? safePublicLink(upload.url) : undefined;
      const alt =
        text(entry.alt) || (upload ? text(upload.alt) : undefined) || title;
      return image ? { image, alt } : null;
    })
    .filter((image): image is { image: string; alt: string } => Boolean(image));
  return {
    _id: slug,
    title,
    slug,
    description: text(document.description),
    coverImage: images[0]?.image,
    images,
    orderRank: number(document.orderRank),
  };
}

function batch(document: ContentDocument): CmsBatch | null {
  const year = number(document.year);
  const displayName = text(document.displayName);
  const slug = text(document.slug);
  if (!year || !displayName || !slug) return null;
  const contacts: CmsBatchContact[] = [];
  arrayDocuments(document.contacts)
    .filter((contact) => contact.approvedForPublicDisplay === true)
    .forEach((contact) => {
      const name = text(contact.name);
      if (!name) return;
      const role = text(contact.role);
      const email = text(contact.email);
      const telephone = text(contact.telephone);
      const link = safePublicLink(contact.link);
      contacts.push({
        name,
        ...(role ? { role } : {}),
        ...(email ? { email } : {}),
        ...(telephone ? { telephone } : {}),
        ...(link ? { link } : {}),
        showEmail: contact.showEmail === true,
        showTelephone: contact.showTelephone === true,
      });
    });
  const gallery = arrayDocuments(document.gallery)
    .map((item) => ({ image: safePublicLink(item.image), alt: text(item.alt) }))
    .filter((item): item is { image: string; alt: string } =>
      Boolean(item.image && item.alt),
    );
  const achievements: { title: string; description?: string }[] = [];
  arrayDocuments(document.achievements).forEach((item) => {
    const title = text(item.title);
    const description = text(item.description);
    if (title)
      achievements.push({ title, ...(description ? { description } : {}) });
  });
  return {
    _id: slug,
    year,
    displayName,
    slug,
    introduction: text(document.introduction),
    heroImage: safePublicLink(document.heroImage),
    contacts,
    gallery,
    achievements,
  };
}

function project(document: ContentDocument): CmsProject | null {
  const title = text(document.title);
  const storedSlug = text(document.slug);
  const slug = storedSlug ? projectSlug(storedSlug) : null;
  const summary = text(document.summary);
  const batchID = relationPublicID(document.batch);
  const category = text(document.category);
  if (
    !title ||
    !slug ||
    !summary ||
    !batchID ||
    !["infrastructure", "service", "social"].includes(category || "")
  )
    return null;
  const gallery = arrayDocuments(document.gallery)
    .map((item) => ({ image: safePublicLink(item.image), alt: text(item.alt) }))
    .filter((item): item is { image: string; alt: string } =>
      Boolean(item.image && item.alt),
    );
  return {
    _id: slug,
    batch: batchID,
    title,
    slug,
    summary,
    category: category as CmsProject["category"],
    projectYear: number(document.projectYear),
    description: text(document.description),
    image: safePublicLink(document.image),
    gallery,
  };
}

function video(document: ContentDocument): CmsVideo | null {
  const title = text(document.title);
  const videoUrl = safePublicLink(document.videoUrl);
  return title && videoUrl
    ? {
        _id: documentPublicID(document, title),
        title,
        videoUrl,
        thumbnail: safePublicLink(document.thumbnail),
        description: text(document.description),
        publishedAt: date(document.publishedAt),
        orderRank: number(document.orderRank),
      }
    : null;
}

function organisation(document: ContentDocument): CmsOrganisation | null {
  const name = text(document.name);
  const slug = text(document.slug);
  const category = text(document.category);
  const url = safePublicLink(document.url);
  return name && slug && category && url
    ? {
        _id: slug,
        name,
        slug,
        category,
        url,
        description: text(document.description),
        image: safePublicLink(document.image),
        orderRank: number(document.orderRank),
      }
    : null;
}

function sponsor(document: ContentDocument): CmsSponsor | null {
  const name = text(document.name);
  const logo = safePublicLink(document.logo);
  const url = safePublicLink(document.url);
  return name && logo && url
    ? {
        _id: documentPublicID(document),
        name,
        logo,
        url,
        orderRank: number(document.orderRank),
      }
    : null;
}

function contribution(document: ContentDocument): CmsContribution | null {
  const title = text(document.title);
  const introduction = text(document.introduction);
  const contactEmail = text(document.contactEmail);
  const contactTelephone = text(document.contactTelephone);
  return title && introduction && contactEmail && contactTelephone
    ? {
        _id: "contributions",
        title,
        introduction,
        contactEmail,
        contactTelephone,
      }
    : null;
}

function contactDetails(document: ContentDocument): CmsContactDetails | null {
  const contacts = arrayDocuments(document.contacts)
    .map((contact) => {
      const title = text(contact.title);
      const visibility: "show" | "hide" =
        contact.visibility === "hide" ? "hide" : "show";
      return title
        ? {
            title,
            details: text(contact.details),
            telephone: text(contact.telephone),
            email: text(contact.email),
            visibility,
          }
        : null;
    })
    .filter((contact): contact is NonNullable<typeof contact> =>
      Boolean(contact),
    );
  const enquiryDepartments = arrayDocuments(document.enquiryDepartments)
    .map((department) => text(department.name))
    .filter((department): department is string => Boolean(department));
  return {
    _id: "contact-details",
    address: text(document.address),
    contacts,
    enquiryDepartments,
  };
}

function contentPage(document: ContentDocument): CmsContentPage | null {
  const title = text(document.title);
  const slug = text(document.slug);
  const body = text(document.body);
  return title && slug && body
    ? {
        _id: slug,
        title,
        slug,
        body,
        heroImage: safePublicLink(document.heroImage),
        seoDescription: text(document.seoDescription),
        noIndex: document.noIndex === true,
      }
    : null;
}

function publishedWhere(
  where: Record<string, unknown>,
): Record<string, unknown> {
  const publicationStatus = { reviewStatus: { equals: "published" } };
  if (!Object.keys(where).length) return publicationStatus;

  return {
    and: [publicationStatus, where],
  };
}

function decodedRouteSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function publicSlug(value: string): string | null {
  const decoded = decodedRouteSegment(value).normalize("NFKC").toLowerCase();
  return decoded.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(decoded)
    ? decoded
    : null;
}

function projectSlug(value: string): string | null {
  const normalized = decodedRouteSegment(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");

  return normalized ? publicSlug(normalized) : null;
}

function schoolDevelopmentSociety(
  document: ContentDocument,
): SchoolDevelopmentSociety | null {
  const id = documentID(document);
  return id
    ? {
        _id: "school-development-society",
        paragraphs: textEntries(document.paragraphs),
        sections: informationSections(document.sections),
      }
    : null;
}

function councilPage(document: ContentDocument): CmsCouncilPage | null {
  const id = documentID(document);
  const paragraphs = textEntries(document.paragraphs);
  const sections = informationSections(document.sections);
  return id && (paragraphs.length > 0 || sections.length > 0)
    ? { _id: documentPublicID(document), paragraphs, sections }
    : null;
}

export async function getHomepage(): Promise<Homepage | null> {
  const document = await findGlobal("homepage");
  return document ? homepage(document) : null;
}

export async function getPosts(): Promise<CmsPost[]> {
  return (await find("posts", { limit: 100, sort: "displayOrder" }))
    .map(post)
    .filter((item): item is CmsPost => Boolean(item));
}

export async function getOffers(): Promise<CmsOffer[]> {
  return (await find("offers", { limit: 100, sort: "orderRank" }))
    .map(offer)
    .filter((item): item is CmsOffer => Boolean(item));
}

export async function getEmagazines(): Promise<CmsEmagazine[]> {
  return (await find("emagazines", { limit: 100, sort: "-issueDate" }))
    .map(emagazine)
    .filter((item): item is CmsEmagazine => Boolean(item));
}

export async function getEvents(): Promise<CmsEvent[]> {
  return (await find("events", { limit: 100, sort: "-startDate" }))
    .map(event)
    .filter((item): item is CmsEvent => Boolean(item));
}

export async function getSchoolDevelopmentSociety(): Promise<SchoolDevelopmentSociety | null> {
  const [document] = await find("schoolDevelopmentSociety", {
    limit: 1,
    sort: "-updatedAt",
  });
  return document ? schoolDevelopmentSociety(document) : null;
}

export async function getCouncilPage(
  screen: CouncilPageKey,
): Promise<CmsCouncilPage | null> {
  const [document] = await find(councilPageCollections[screen], {
    limit: 1,
    sort: "-updatedAt",
  });
  return document ? councilPage(document) : null;
}

export async function getPost(slug: string): Promise<CmsPost | null> {
  const validatedSlug = publicSlug(slug);
  if (!validatedSlug) return null;
  const [document] = await find("posts", {
    where: { slug: { equals: validatedSlug } },
    limit: 1,
  });
  if (document) return post(document);
  return (
    (await find("posts", { limit: 100 }))
      .map(post)
      .filter((item): item is CmsPost => item !== null)
      .find((item) => item.slug === validatedSlug) || null
  );
}

export async function getEvent(slug: string): Promise<CmsEvent | null> {
  const validatedSlug = publicSlug(slug);
  if (!validatedSlug) return null;
  const [document] = await find("events", {
    where: { slug: { equals: validatedSlug } },
    limit: 1,
  });
  return document ? event(document) : null;
}

export async function getBatches(): Promise<CmsBatch[]> {
  return (await find("batches", { limit: 200, sort: "year" }))
    .map(batch)
    .filter((item): item is CmsBatch => Boolean(item));
}

export async function getBatch(year: number): Promise<CmsBatch | null> {
  if (!Number.isInteger(year) || year < 1800 || year > 2100) return null;
  const [document] = await find("batches", {
    where: { year: { equals: year } },
    limit: 1,
  });
  return document ? batch(document) : null;
}

export async function getProjects(
  options: { batch?: string; category?: CmsProject["category"] } = {},
): Promise<CmsProject[]> {
  const where: Record<string, unknown> = {};
  if (options.category) where.category = { equals: options.category };
  const projects = (
    await find("projects", {
      where,
      limit: 200,
      sort: "-projectYear",
      depth: 1,
    })
  )
    .map(project)
    .filter((item): item is CmsProject => Boolean(item));
  return options.batch
    ? projects.filter((item) => item.batch === options.batch)
    : projects;
}

export async function getProject(slug: string): Promise<CmsProject | null> {
  const validatedSlug = projectSlug(slug);
  if (!validatedSlug) return null;
  const [document] = await find("projects", {
    where: {
      slug: { equals: validatedSlug },
    },
    limit: 1,
    depth: 1,
  });
  if (document) return project(document);

  return (
    (await find("projects", { limit: 200, depth: 1 }))
      .map(project)
      .filter((item): item is CmsProject => item !== null)
      .find((item) => item.slug === validatedSlug) || null
  );
}

export async function getVideos(): Promise<CmsVideo[]> {
  return (await find("videos", { limit: 100, sort: "orderRank" }))
    .map(video)
    .filter((item): item is CmsVideo => Boolean(item));
}

export async function getGalleryFolders(): Promise<CmsGalleryFolder[]> {
  return (
    await find("galleryFolders", { limit: 100, sort: "orderRank", depth: 1 })
  )
    .map(galleryFolder)
    .filter((folder): folder is CmsGalleryFolder => Boolean(folder));
}

export async function getGalleryFolder(
  slug: string,
): Promise<CmsGalleryFolder | null> {
  const validatedSlug = publicSlug(slug);
  if (!validatedSlug) return null;
  const [document] = await find("galleryFolders", {
    where: { slug: { equals: validatedSlug } },
    limit: 1,
    depth: 1,
  });
  return document ? galleryFolder(document) : null;
}

export async function getOrganisations(): Promise<CmsOrganisation[]> {
  return (await find("organisations", { limit: 100, sort: "orderRank" }))
    .map(organisation)
    .filter((item): item is CmsOrganisation => Boolean(item));
}

export async function getSponsors(): Promise<CmsSponsor[]> {
  return (
    await find("sponsors", {
      where: { active: { equals: true } },
      limit: 100,
      sort: "orderRank",
    })
  )
    .map(sponsor)
    .filter((item): item is CmsSponsor => Boolean(item));
}

export async function getContribution(): Promise<CmsContribution | null> {
  const [document] = await find("contributions", {
    limit: 1,
    sort: "-updatedAt",
  });
  return document ? contribution(document) : null;
}

export async function getContactDetails(): Promise<CmsContactDetails | null> {
  const [document] = await find("contactDetails", {
    limit: 1,
    sort: "-updatedAt",
  });
  return document ? contactDetails(document) : null;
}

export async function getMemberPortalURL(): Promise<string | undefined> {
  const [document] = await find("siteSettings", {
    where: { key: { equals: "memberPortalUrl" } },
    limit: 1,
  });
  return document ? safePublicLink(document.value) : undefined;
}

export async function getContentPage(
  slug: string,
): Promise<CmsContentPage | null> {
  const validatedSlug = publicSlug(slug);
  if (!validatedSlug) return null;
  const [document] = await find("pages", {
    where: { slug: { equals: validatedSlug } },
    limit: 1,
  });
  return document ? contentPage(document) : null;
}
