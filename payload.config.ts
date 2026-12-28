import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import path from "path";
import {
  buildConfig,
  type Field,
  type PayloadRequest,
  APIError,
  type Where,
} from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const mongoURL = process.env.MONGODB_URI;
const payloadSecret = process.env.PAYLOAD_SECRET;
const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL;

if (!mongoURL) throw new Error("MONGODB_URI must be configured.");
if (!payloadSecret) throw new Error("PAYLOAD_SECRET must be configured.");
if (!/^mongodb(?:\+srv)?:\/\//u.test(mongoURL)) {
  throw new Error("MONGODB_URI must use the mongodb or mongodb+srv protocol.");
}
if (process.env.NODE_ENV === "production" && payloadSecret.length < 32) {
  throw new Error(
    "PAYLOAD_SECRET must be at least 32 characters long in production.",
  );
}

if (serverURL) {
  const parsedServerURL = new URL(serverURL);
  if (
    parsedServerURL.username ||
    parsedServerURL.password ||
    parsedServerURL.pathname !== "/" ||
    parsedServerURL.search ||
    parsedServerURL.hash
  ) {
    throw new Error(
      "PAYLOAD_PUBLIC_SERVER_URL must be an origin without a path, query, or fragment.",
    );
  }
  if (process.env.NODE_ENV === "production" && parsedServerURL.protocol !== "https:") {
    throw new Error("PAYLOAD_PUBLIC_SERVER_URL must use HTTPS in production.");
  }
}

type CmsRole = "admin" | "super_admin" | "content_editor" | "batch_editor";
type CmsUser = {
  id?: string;
  role?: CmsRole;
  active?: boolean;
  assignedBatches?: Array<
    string | { id?: string | null; _id?: string | null } | null
  >;
};
type WorkflowStatus =
  "draft" | "pending_review" | "approved" | "published" | "changes_requested";

const currentUser = (req: PayloadRequest) => {
  const user = req.user as CmsUser | null;
  return user?.active === false ? null : user;
};
const isAdministrator = ({ req }: { req: PayloadRequest }) => {
  const role = currentUser(req)?.role;
  return role === "super_admin" || role === "admin";
};
const isSiteEditor = ({ req }: { req: PayloadRequest }) => {
  const role = currentUser(req)?.role;
  return (
    role === "super_admin" || role === "admin" || role === "content_editor"
  );
};
const canAccessAdmin = ({ req }: { req: PayloadRequest }) =>
  Boolean(currentUser(req)?.role);
const assignedBatchIDs = (req: PayloadRequest) =>
  (currentUser(req)?.assignedBatches || [])
    .map((batch) =>
      typeof batch === "string" ? batch : (batch?.id ?? batch?._id),
    )
    .filter((id): id is string => Boolean(id));
const editorialAccess = {
  create: isSiteEditor,
  delete: isSiteEditor,
  read: isSiteEditor,
  readVersions: isSiteEditor,
  update: isSiteEditor,
};
const batchAccess = ({ req }: { req: PayloadRequest }) => {
  if (isAdministrator({ req })) return true;
  const ids = assignedBatchIDs(req);
  return ids.length ? { id: { in: ids } } : false;
};
const projectAccess = ({ req }: { req: PayloadRequest }) => {
  if (isAdministrator({ req })) return true;
  const user = currentUser(req);
  const conditions: Where[] = [];
  const batchIDs = assignedBatchIDs(req);

  if (batchIDs.length) conditions.push({ batch: { in: batchIDs } });
  if (user?.role === "batch_editor" && user.id) {
    conditions.push({ workflowOwner: { equals: user.id } });
  }

  if (!conditions.length) return false;
  return conditions.length === 1 ? conditions[0] : { or: conditions };
};

const asID = (value: unknown): string | undefined => {
  if (typeof value === "string") return value;
  if (
    value &&
    typeof value === "object" &&
    typeof (value as { id?: unknown }).id === "string"
  )
    return (value as { id: string }).id;
  return undefined;
};
const isWorkflowStatus = (value: unknown): value is WorkflowStatus =>
  [
    "draft",
    "pending_review",
    "approved",
    "published",
    "changes_requested",
  ].includes(value as WorkflowStatus);
const workflowStatus = (value: unknown): WorkflowStatus =>
  isWorkflowStatus(value) ? value : "draft";
const workflowFields = (): Field[] => [
  {
    name: "reviewStatus",
    type: "select",
    required: true,
    defaultValue: "draft",
    label: "Editorial status",
    options: [
      { label: "Draft", value: "draft" },
      { label: "Pending review", value: "pending_review" },
      { label: "Approved for publishing", value: "approved" },
      { label: "Published", value: "published" },
      { label: "Changes requested", value: "changes_requested" },
    ],
    admin: {
      position: "sidebar",
      readOnly: true,
      description:
        "Use the editorial actions above to save, submit, review, or publish this content.",
    },
  },
  {
    name: "reviewNote",
    type: "textarea",
    label: "Reviewer remark",
    admin: {
      position: "sidebar",
      readOnly: true,
      description: "Shown when changes are requested.",
    },
  },
  {
    name: "workflowOwner",
    type: "relationship",
    relationTo: "users",
    admin: { hidden: true, readOnly: true },
  },
];
const workflowAdmin = {
  components: {
    edit: {
      SaveDraftButton: "./components/WorkflowActions#WorkflowSaveDraftButton",
      PublishButton: "./components/WorkflowActions#WorkflowPublishButton",
      UnpublishButton: "./components/WorkflowActions#WorkflowHiddenControl",
      beforeDocumentControls: [
        "./components/WorkflowActions#WorkflowReviewActions",
      ],
    },
  },
};
const globalWorkflowAdmin = {
  components: {
    elements: {
      SaveDraftButton: "./components/WorkflowActions#WorkflowSaveDraftButton",
      PublishButton: "./components/WorkflowActions#WorkflowPublishButton",
      UnpublishButton: "./components/WorkflowActions#WorkflowHiddenControl",
      beforeDocumentControls: [
        "./components/WorkflowActions#WorkflowReviewActions",
      ],
    },
  },
};
const workflowVersions = {
  drafts: { autosave: false, validate: true },
  maxPerDoc: 100,
};
const workflowOwner = (value: unknown) => asID(value);
const enforceEditorialWorkflow = ({
  data,
  originalDoc,
  req,
}: {
  data: Record<string, unknown>;
  originalDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  const role = currentUser(req)?.role;
  const nextStatus = workflowStatus(
    data.reviewStatus ?? originalDoc?.reviewStatus,
  );
  const previousStatus = workflowStatus(originalDoc?.reviewStatus);
  const note =
    typeof data.reviewNote === "string" ? data.reviewNote.trim() : "";

  if (role === "super_admin") {
    if (nextStatus === "changes_requested" && !note)
      throw new Error("Add a remark before requesting changes.");
    data.reviewStatus = nextStatus;
    data._status = nextStatus === "published" ? "published" : "draft";
    return data;
  }

  if (role === "admin") {
    if (nextStatus === "published" || data._status === "published")
      throw new Error("Only Super Admins can publish content to the website.");
    if (
      (nextStatus === "approved" || nextStatus === "changes_requested") &&
      previousStatus !== "pending_review"
    ) {
      throw new Error("Only submitted content can be reviewed.");
    }
    if (nextStatus === "changes_requested" && !note)
      throw new Error("Add a remark before requesting changes.");
    if (nextStatus === "pending_review") {
      data.workflowOwner = currentUser(req)?.id;
      data.reviewNote = undefined;
    }
    data.reviewStatus = nextStatus;
    data._status = "draft";
    return data;
  }

  if (role === "content_editor" || role === "batch_editor") {
    if (nextStatus !== "draft" && nextStatus !== "pending_review")
      throw new Error(
        "Save a draft or submit it for review. Editors cannot approve, decline, or publish content.",
      );
    if (nextStatus === "pending_review") {
      data.workflowOwner = currentUser(req)?.id;
      data.reviewNote = undefined;
    } else if (
      !workflowOwner(data.workflowOwner) &&
      !workflowOwner(originalDoc?.workflowOwner)
    ) {
      data.workflowOwner = currentUser(req)?.id;
    }
    data.reviewStatus = nextStatus;
    data._status = "draft";
  }
  return data;
};
const enforceAssignedProjectBatch = ({
  data,
  originalDoc,
  req,
}: {
  data: Record<string, unknown>;
  originalDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  if (currentUser(req)?.role === "batch_editor") {
    const batch = asID(data.batch ?? originalDoc?.batch);
    if (!batch || !assignedBatchIDs(req).includes(batch))
      throw new Error(
        "You can only create or update projects for your assigned batches.",
      );
    data.workflowOwner = currentUser(req)?.id;
  }
  return enforceEditorialWorkflow({ data, originalDoc, req });
};
const recordEditorialAudit = async ({
  collection,
  doc,
  previousDoc,
  operation,
  req,
}: {
  collection: { slug: string };
  doc: { id: string; reviewStatus?: string; _status?: string };
  previousDoc?: { reviewStatus?: string; _status?: string };
  operation: string;
  req: PayloadRequest;
}) => {
  if (!["batches", "projects"].includes(collection.slug)) return doc;
  const changedStatus =
    previousDoc?.reviewStatus !== doc.reviewStatus ||
    previousDoc?._status !== doc._status;
  if (operation === "update" && !changedStatus) return doc;
  await req.payload.create({
    collection: "auditLogs",
    overrideAccess: true,
    data: {
      entityType: collection.slug === "batches" ? "batch" : "project",
      entityID: doc.id,
      action:
        operation === "create"
          ? "created"
          : doc.reviewStatus || doc._status || "updated",
      performedBy: currentUser(req)?.id,
      previousStatus: previousDoc?.reviewStatus || previousDoc?._status,
      nextStatus: doc.reviewStatus || doc._status,
    },
  });
  return doc;
};
const enforceUserRoleBoundary = ({
  data,
  originalDoc,
  req,
}: {
  data: Record<string, unknown>;
  originalDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  if (currentUser(req)?.role !== "admin") return data;
  const nextRole = data.role;
  const existingRole = originalDoc?.role;
  if (existingRole === "super_admin" || existingRole === "admin") {
    throw new Error("Admins cannot modify Super Admin or Admin accounts.");
  }
  if (nextRole === "super_admin" || nextRole === "admin") {
    throw new Error(
      "Admins can only create or assign Content Editor and Batch Editor accounts.",
    );
  }
  return data;
};
const preventInactiveLogin = ({ user }: { user: CmsUser }) => {
  if (user.active === false) throw new Error("Unable to log in.");
};
const protectPrivilegedDelete = async ({
  id,
  req,
}: {
  id: number | string;
  req: PayloadRequest;
}) => {
  const target = (await req.payload.findByID({
    collection: "users",
    id,
    overrideAccess: true,
    req,
  })) as unknown as CmsUser;
  if (target.role !== "super_admin" && target.role !== "admin") return;
  if (currentUser(req)?.role !== "super_admin") {
    throw new APIError("Only a Super Admin can delete this account.", 403);
  }
  if (target.role !== "super_admin") return;
  const { totalDocs } = await req.payload.count({
    collection: "users",
    overrideAccess: true,
    req,
    where: {
      and: [
        { role: { equals: "super_admin" } },
        { active: { not_equals: false } },
        { id: { not_equals: id } },
      ],
    },
  });
  if (totalDocs === 0) {
    throw new APIError("You cannot delete the last active Super Admin.", 403);
  }
};
const documentTitle = (doc: Record<string, unknown>) => {
  for (const key of ["title", "displayName", "name", "slug"]) {
    if (typeof doc[key] === "string" && doc[key].trim())
      return doc[key] as string;
  }
  return "content item";
};
const notifyUsers = async ({
  req,
  recipients,
  event,
  title,
  message,
  href,
}: {
  req: PayloadRequest;
  recipients: string[];
  event: "submitted" | "approved" | "changes_requested" | "published";
  title: string;
  message: string;
  href: string;
}) => {
  await Promise.all(
    [...new Set(recipients)].map((recipient) =>
      req.payload.create({
        collection: "notifications" as never,
        overrideAccess: true,
        data: { recipient, event, title, message, href } as never,
      }),
    ),
  );
};
const reviewerIDs = async (req: PayloadRequest) => {
  const users = await req.payload.find({
    collection: "users",
    overrideAccess: true,
    limit: 100,
    where: { role: { in: ["super_admin", "admin"] } },
  });
  return users.docs
    .filter((user) => (user as CmsUser & { active?: boolean }).active !== false)
    .map((user) => String(user.id));
};
const recordWorkflowNotifications = async ({
  collection,
  doc,
  previousDoc,
  req,
}: {
  collection: { slug: string };
  doc: Record<string, unknown> & { id: string };
  previousDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  const nextStatus = workflowStatus(doc.reviewStatus);
  if (workflowStatus(previousDoc?.reviewStatus) === nextStatus) return doc;
  const title = documentTitle(doc);
  const href = `/admin/collections/${collection.slug}/${doc.id}`;
  const owner = workflowOwner(doc.workflowOwner);
  if (nextStatus === "pending_review") {
    await notifyUsers({
      req,
      recipients: await reviewerIDs(req),
      event: "submitted",
      title: "Content submitted for review",
      message: `${title} is ready for review.`,
      href,
    });
  } else if (owner && nextStatus === "approved") {
    await notifyUsers({
      req,
      recipients: [owner],
      event: "approved",
      title: "Content approved",
      message: `${title} has been approved and is ready to be published.`,
      href,
    });
  } else if (owner && nextStatus === "changes_requested") {
    const note =
      typeof doc.reviewNote === "string" && doc.reviewNote.trim()
        ? ` Remark: ${doc.reviewNote.trim()}`
        : "";
    await notifyUsers({
      req,
      recipients: [owner],
      event: "changes_requested",
      title: "Changes requested",
      message: `${title} needs updates before it can be approved.${note}`,
      href,
    });
  } else if (owner && nextStatus === "published") {
    await notifyUsers({
      req,
      recipients: [owner],
      event: "published",
      title: "Content published",
      message: `${title} is now live on the website.`,
      href,
    });
  }
  return doc;
};
const enforceGlobalWorkflow = ({
  data,
  originalDoc,
  req,
}: {
  data: Record<string, unknown>;
  originalDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => enforceEditorialWorkflow({ data, originalDoc, req });
const recordGlobalWorkflowNotifications = async ({
  global,
  doc,
  previousDoc,
  req,
}: {
  global: { slug: string; label?: unknown };
  doc: Record<string, unknown>;
  previousDoc?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  const nextStatus = workflowStatus(doc.reviewStatus);
  if (workflowStatus(previousDoc?.reviewStatus) === nextStatus) return doc;
  const owner = workflowOwner(doc.workflowOwner);
  const title = typeof global.label === "string" ? global.label : global.slug;
  const href = `/admin/globals/${global.slug}`;
  if (nextStatus === "pending_review") {
    await notifyUsers({
      req,
      recipients: await reviewerIDs(req),
      event: "submitted",
      title: "Content submitted for review",
      message: `${title} is ready for review.`,
      href,
    });
  } else if (owner && nextStatus === "approved") {
    await notifyUsers({
      req,
      recipients: [owner],
      event: "approved",
      title: "Content approved",
      message: `${title} has been approved and is ready to be published.`,
      href,
    });
  } else if (owner && nextStatus === "changes_requested") {
    const note =
      typeof doc.reviewNote === "string" && doc.reviewNote.trim()
        ? ` Remark: ${doc.reviewNote.trim()}`
        : "";
    await notifyUsers({
      req,
      recipients: [owner],
      event: "changes_requested",
      title: "Changes requested",
      message: `${title} needs updates before it can be approved.${note}`,
      href,
    });
  } else if (owner && nextStatus === "published") {
    await notifyUsers({
      req,
      recipients: [owner],
      event: "published",
      title: "Content published",
      message: `${title} is now live on the website.`,
      href,
    });
  }
  return doc;
};

function isSafePublicLink(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;
  const link = value.trim();
  if (link.length > 2048 || /[\u0000-\u001f\u007f\\]/u.test(link)) return false;
  if (link.startsWith("/")) return !link.startsWith("//");
  try {
    const url = new URL(link);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

const slugValidation = (value: unknown) =>
  (typeof value === "string" &&
    value.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(value)) ||
  "Use lowercase letters, numbers, and single hyphens only (maximum 100 characters).";
const optionalTimeValidation = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(value)) ||
  "Enter a 24-hour time in HH:MM format.";
const optionalTelephoneValidation = (value: unknown) => {
  if (value === undefined || value === null || value === "") return true;
  if (typeof value !== "string" || value.length > 40 || !/^[+()\d .-]+$/u.test(value)) {
    return "Enter a valid telephone number.";
  }
  const digits = value.replace(/\D/g, "").length;
  return (digits >= 7 && digits <= 20) || "Enter a valid telephone number.";
};
const requiredTelephoneValidation = (value: unknown) =>
  (typeof value === "string" && value.trim() && optionalTelephoneValidation(value)) ||
  "Enter a valid telephone number.";

const validateMediaUpload = async ({
  data,
  req,
}: {
  data?: Record<string, unknown>;
  req: PayloadRequest;
}) => {
  const file = req.file;
  if (!file) return data;
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Images must be 10 MB or smaller.");
  }

  const source = file.tempFilePath || file.data;
  const metadata = await sharp(source, { limitInputPixels: 40_000_000 }).metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error("The uploaded file is not a valid image.");
  }
  if (metadata.width > 12_000 || metadata.height > 12_000) {
    throw new Error("Images cannot exceed 12,000 pixels on either side.");
  }
  return data;
};

const safeLinkValidation = (value: unknown) =>
  isSafePublicLink(value) || "Enter a site-relative path or HTTPS URL.";
const optionalHttpsUrlValidation = (value: unknown) => {
  if (value === undefined || value === null || value === "") return true;
  if (
    typeof value !== "string" ||
    !/^https:\/\//i.test(value.trim()) ||
    !isSafePublicLink(value)
  )
    return "Enter a valid HTTPS URL.";
  return true;
};
const optionalVideoUrlValidation = (value: unknown) => {
  if (value === undefined || value === null || value === "") return true;
  return (
    isSafePublicLink(value) || "Enter a site-relative MP4 path or HTTPS URL."
  );
};
const optionalHeroMediaValidation = (value: unknown) => {
  if (value === undefined || value === null || value === "") return true;
  return (
    isSafePublicLink(value) ||
    "Enter a site-relative path (starting with /) or HTTPS URL."
  );
};
const requiredHeroMediaValidation = (value: unknown) => {
  if (typeof value !== "string" || !value.trim())
    return "Enter a site-relative path (starting with /) or HTTPS URL.";
  return optionalHeroMediaValidation(value);
};
const requiredHttpsUrlValidation = (value: unknown) => {
  if (typeof value !== "string" || !value.trim())
    return "Enter a valid HTTPS URL.";
  return optionalHttpsUrlValidation(value);
};

const councilPageFields = (): Field[] => [
  {
    name: "paragraphs",
    type: "array",
    label: "Introductory paragraphs",
    labels: { singular: "Paragraph", plural: "Paragraphs" },
    fields: [
      {
        name: "text",
        type: "textarea",
        label: "Paragraph text",
        required: true,
      },
    ],
  },
  {
    name: "sections",
    type: "array",
    label: "Member and committee groups",
    labels: { singular: "Group", plural: "Groups" },
    fields: [
      { name: "heading", type: "text", label: "Group heading", required: true },
      { name: "description", type: "textarea", label: "Optional description" },
      {
        name: "entries",
        type: "array",
        label: "Members or entries",
        labels: { singular: "Entry", plural: "Entries" },
        fields: [
          {
            name: "text",
            type: "text",
            label: "Member name, role or entry",
            required: true,
          },
        ],
      },
    ],
  },
];

export default buildConfig({
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      clientUploads: true,
    }),
  ],
  auth: { jwtOrder: ["cookie"] },
  cookiePrefix: "rcu",
  cors: serverURL ? [serverURL] : [],
  csrf: serverURL ? [serverURL] : [],
  defaultDepth: 0,
  defaultMaxTextLength: 10000,
  email: () => ({
    defaultFromAddress: "no-reply@localhost",
    defaultFromName: "RCU CMS",
    name: "disabled-email",
    sendEmail: async () => {
      throw new Error("Email delivery is not configured.");
    },
  }),
  maxDepth: 1,
  serverURL,
  telemetry: false,
  admin: {
    user: "users",
    importMap: { baseDir: path.resolve(dirname, "app/(payload)") },
    components: {
      header: ["./components/WorkflowNotifications#WorkflowNotifications"],
    },
  },
  globals: [
    {
      slug: "homepage",
      label: "Homepage",
      admin: {
        ...globalWorkflowAdmin,
        group: "Home",
        description: "Edit the content shown in the main homepage hero.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceGlobalWorkflow],
        afterChange: [recordGlobalWorkflowNotifications],
      },
      fields: [
        {
          name: "heroLabel",
          type: "text",
          label: "Hero eyebrow",
          admin: { description: "Short text above the main heading." },
        },
        {
          name: "heroTitle",
          type: "text",
          label: "Hero heading",
          required: true,
        },
        { name: "heroText", type: "textarea", label: "Hero introduction" },
        {
          name: "heroMediaType",
          type: "select",
          label: "Hero media type",
          required: true,
          defaultValue: "image",
          options: [
            { label: "Image", value: "image" },
            { label: "Image slideshow", value: "slideshow" },
            { label: "Video", value: "video" },
          ],
          admin: {
            description:
              "Choose the media that appears behind the homepage hero content.",
          },
        },
        {
          name: "heroImage",
          type: "text",
          label: "Hero image / video fallback URL or path",
          validate: optionalHeroMediaValidation,
          admin: {
            description:
              "Enter an HTTPS URL or a site path such as /images/hero.jpg. Used for the static image choice and as the video fallback poster.",
          },
        },
        {
          name: "heroImages",
          type: "array",
          label: "Hero slideshow images",
          minRows: 2,
          labels: { singular: "Hero image", plural: "Hero images" },
          admin: {
            condition: (_data, siblingData) =>
              siblingData?.heroMediaType === "slideshow",
            description:
              "Add at least two HTTPS image URLs or site paths such as /images/hero-1.jpg. They crossfade automatically on the homepage.",
          },
          fields: [
            {
              name: "image",
              type: "text",
              label: "Image URL or site path",
              required: true,
              validate: requiredHeroMediaValidation,
            },
          ],
        },
        {
          name: "heroVideo",
          type: "text",
          label: "Hero background video URL or path",
          validate: optionalVideoUrlValidation,
          admin: {
            condition: (_data, siblingData) =>
              siblingData?.heroMediaType === "video",
            description:
              "Enter an HTTPS MP4 URL or a site path such as /videos/hero.mp4. Playback is disabled when reduced motion is preferred.",
          },
        },
        ...workflowFields(),
      ],
    },
  ],
  collections: [
    {
      slug: "users",
      auth: {
        cookies: {
          sameSite: "Strict",
          secure: process.env.NODE_ENV === "production",
        },
        lockTime: 30 * 60 * 1000,
        maxLoginAttempts: 5,
        removeTokenFromResponses: true,
        tokenExpiration: 60 * 60,
        useAPIKey: false,
      },
      admin: { useAsTitle: "email", group: "Administration" },
      access: {
        create: isAdministrator,
        delete: isAdministrator,
        read: isAdministrator,
        update: isAdministrator,
        admin: canAccessAdmin,
        unlock: isAdministrator,
      },
      hooks: {
        beforeChange: [enforceUserRoleBoundary],
        beforeLogin: [preventInactiveLogin],
        beforeDelete: [protectPrivilegedDelete],
      },
      fields: [
        { name: "name", type: "text", required: true, maxLength: 120 },
        {
          name: "role",
          type: "select",
          required: true,
          defaultValue: "super_admin",
          options: [
            { label: "Super Admin", value: "super_admin" },
            {
              label: "Legacy Administrator (upgrade to Super Admin)",
              value: "admin",
            },
            { label: "Content Editor", value: "content_editor" },
            { label: "Batch Editor", value: "batch_editor" },
          ],
        },
        {
          name: "assignedBatches",
          type: "relationship",
          relationTo: "batches",
          hasMany: true,
          admin: {
            condition: (_data, siblingData) =>
              siblingData?.role === "batch_editor",
            description:
              "Batch Editors can only access these batches and their projects.",
          },
        },
        {
          name: "active",
          type: "checkbox",
          defaultValue: true,
          admin: {
            description:
              "Disable inactive editor accounts without deleting their audit history.",
          },
        },
      ],
    },
    {
      slug: "officeBearers",
      dbName: "officeBearers",
      labels: { singular: "Office Bearers page", plural: "Office Bearers" },
      admin: {
        ...workflowAdmin,
        group: "About",
        defaultColumns: ["_status", "reviewStatus", "updatedAt"],
        description: "Edit the Office Bearers page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [...councilPageFields(), ...workflowFields()],
    },
    {
      slug: "ageGroupAndAppointedMembers",
      dbName: "ageGroupAndAppointedMembers",
      labels: {
        singular: "Age Group & Appointed Members page",
        plural: "Age Group & Appointed Members",
      },
      admin: {
        ...workflowAdmin,
        group: "About",
        defaultColumns: ["_status", "reviewStatus", "updatedAt"],
        description: "Edit the Age Group & Appointed Members page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [...councilPageFields(), ...workflowFields()],
    },
    {
      slug: "statutoryCommittees",
      dbName: "statutoryCommittees",
      labels: {
        singular: "Statutory Committees page",
        plural: "Statutory Committees",
      },
      admin: {
        ...workflowAdmin,
        group: "About",
        defaultColumns: ["_status", "reviewStatus", "updatedAt"],
        description: "Edit the Statutory Committees page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [...councilPageFields(), ...workflowFields()],
    },
    {
      slug: "advisoryManagementCommittees",
      dbName: "advisoryManagementCommittees",
      labels: {
        singular: "Advisory & Management Committees page",
        plural: "Advisory & Management Committees",
      },
      admin: {
        ...workflowAdmin,
        group: "About",
        defaultColumns: ["_status", "reviewStatus", "updatedAt"],
        description: "Edit the Advisory & Management Committees page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [...councilPageFields(), ...workflowFields()],
    },
    {
      slug: "posts",
      labels: { singular: "News story", plural: "News stories" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: [
          "title",
          "reviewStatus",
          "displayOrder",
          "publishedAt",
          "updatedAt",
        ],
        description: "Stories displayed on the News page and homepage.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        {
          name: "title",
          type: "text",
          label: "Story headline",
          required: true,
          maxLength: 200,
        },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          maxLength: 100,
          validate: slugValidation,
          admin: { description: "Public URL segment, e.g. founders-day-2026." },
        },
        {
          name: "excerpt",
          type: "textarea",
          label: "Short summary",
          maxLength: 500,
          admin: { description: "Used on news cards." },
        },
        { name: "content", type: "textarea", label: "Full story" },
        {
          name: "category",
          type: "select",
          options: ["Notice", "Achievement", "Obituary", "Story", "General"],
        },
        { name: "author", type: "text", label: "Author or source", maxLength: 160 },
        {
          name: "seoDescription",
          type: "textarea",
          label: "SEO meta description",
          maxLength: 160,
        },
        {
          name: "displayOrder",
          type: "number",
          label: "Homepage priority",
          defaultValue: 0,
          admin: { description: "Lower numbers appear first on the homepage." },
        },
        { name: "publishedAt", type: "date", label: "Publication date" },
        {
          name: "image",
          type: "text",
          label: "Featured image URL",
          validate: optionalHttpsUrlValidation,
          admin: { description: "Paste a full HTTPS image URL." },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "offers",
      labels: { singular: "Royalty Plus offer", plural: "Royalty Plus offers" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: ["title", "reviewStatus", "partner", "orderRank"],
        description: "Member offers displayed in the Royalty Plus section.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", label: "Offer title", required: true, maxLength: 200 },
        { name: "partner", type: "text", label: "Partner name", maxLength: 160 },
        { name: "summary", type: "textarea", label: "Offer summary", maxLength: 1000 },
        { name: "terms", type: "textarea", label: "Offer terms" },
        {
          name: "image",
          type: "text",
          label: "Offer image URL",
          validate: optionalHttpsUrlValidation,
          admin: { description: "Paste a full HTTPS image URL." },
        },
        {
          name: "url",
          type: "text",
          label: "Offer destination URL",
          validate: (value: unknown) => !value || safeLinkValidation(value),
        },
        { name: "expiresAt", type: "date", label: "Optional expiry date" },
        {
          name: "orderRank",
          type: "number",
          label: "Display order",
          defaultValue: 0,
          admin: { description: "Lower numbers appear first." },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "galleryFolders",
      labels: { singular: "Gallery folder", plural: "Gallery folders" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: [
          "title",
          "reviewStatus",
          "slug",
          "orderRank",
          "updatedAt",
        ],
        description:
          "Create a folder, then add the images that should appear inside it.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", required: true, maxLength: 200 },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          maxLength: 100,
          validate: slugValidation,
          admin: {
            description:
              "Used in the public gallery URL, for example founders-day-2026.",
          },
        },
        { name: "description", type: "textarea", label: "Folder description" },
        {
          name: "images",
          type: "array",
          required: true,
          minRows: 1,
          labels: { singular: "Image", plural: "Images" },
          admin: {
            description:
              "Upload or select each image, then drag rows to set the display order.",
          },
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              required: true,
            },
            {
              name: "alt",
              type: "text",
              label: "Image description",
              admin: {
                description:
                  "Describe the image for visitors using screen readers.",
              },
            },
          ],
        },
        {
          name: "orderRank",
          type: "number",
          label: "Display order",
          defaultValue: 0,
          admin: { description: "Lower numbers appear first in the Gallery." },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "media",
      labels: { singular: "Gallery upload", plural: "Gallery uploads" },
      admin: {
        useAsTitle: "alt",
        group: false,
        defaultColumns: ["alt", "filename", "updatedAt"],
        description: "Managed through Gallery folders.",
      },
      access: { ...editorialAccess, read: () => true },
      hooks: { beforeValidate: [validateMediaUpload] },
      upload: {
        staticDir: path.resolve(dirname, "media"),
        mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
        displayPreview: true,
        pasteURL: false,
        withMetadata: false,
      },
      fields: [
        {
          name: "alt",
          type: "text",
          label: "Image description",
          required: true,
          maxLength: 300,
          admin: {
            description:
              "Describe the image for visitors using screen readers.",
          },
        },
      ],
    },
    {
      slug: "emagazines",
      labels: { singular: "SERVE eMagazine", plural: "SERVE eMagazines" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: ["title", "reviewStatus", "issueDate", "updatedAt"],
        description:
          "Magazine editions for the homepage feature and SERVE archive.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        {
          name: "title",
          type: "text",
          label: "Edition title",
          required: true,
          maxLength: 200,
          admin: { description: "For example, “SERVE June 2026 Edition”." },
        },
        {
          name: "issueDate",
          type: "date",
          required: true,
          label: "Edition date",
          admin: {
            description:
              "The archive uses this to show the newest edition first.",
          },
        },
        {
          name: "summary",
          type: "textarea",
          label: "Edition summary",
          admin: {
            description: "Shown beside the latest edition on the homepage.",
          },
        },
        {
          name: "coverImage",
          type: "text",
          required: true,
          label: "Magazine cover image URL",
          validate: requiredHttpsUrlValidation,
          admin: { description: "Paste a full HTTPS image URL." },
        },
        {
          name: "readingUrl",
          type: "text",
          required: true,
          label: "Read magazine URL",
          validate: safeLinkValidation,
          admin: { description: "Paste the PDF or FlipHTML5 HTTPS URL." },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "events",
      labels: { singular: "Event", plural: "Events" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: [
          "title",
          "reviewStatus",
          "startDate",
          "endDate",
          "updatedAt",
        ],
        description:
          "Events are automatically separated into upcoming and past on the public Events page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", label: "Event name", required: true, maxLength: 200 },
        { name: "slug", type: "text", required: true, unique: true, maxLength: 100, validate: slugValidation },
        {
          name: "startDate",
          type: "date",
          required: true,
          label: "Event start date",
        },
        {
          name: "startTime",
          type: "text",
          label: "Start time",
          maxLength: 5,
          validate: optionalTimeValidation,
          admin: { description: "For example, 18:30." },
        },
        {
          name: "endDate",
          type: "date",
          label: "Event end date",
          admin: { description: "Leave empty for a one-day event." },
        },
        { name: "endTime", type: "text", label: "End time", maxLength: 5, validate: optionalTimeValidation },
        {
          name: "location",
          type: "text",
          label: "Venue or location",
          required: true,
          maxLength: 300,
        },
        { name: "organiser", type: "text", label: "Organiser", maxLength: 200 },
        {
          name: "description",
          type: "textarea",
          label: "Event description",
          required: true,
        },
        {
          name: "image",
          type: "text",
          label: "Event image URL",
          validate: optionalHttpsUrlValidation,
          admin: { description: "Paste a full HTTPS image URL." },
        },
        {
          name: "eventUrl",
          type: "text",
          label: "Registration or details URL",
          validate: (value: unknown) => !value || safeLinkValidation(value),
          admin: {
            description:
              "Optional HTTPS URL for registration or event details.",
          },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "pages",
      labels: { singular: "Content page", plural: "Content pages" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "About",
        defaultColumns: [
          "title",
          "reviewStatus",
          "slug",
          "_status",
          "updatedAt",
        ],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", required: true, maxLength: 200 },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          maxLength: 100,
          validate: slugValidation,
          admin: { description: "Public page URL segment." },
        },
        { name: "body", type: "textarea", required: true },
        {
          name: "heroImage",
          type: "text",
          validate: optionalHeroMediaValidation,
        },
        { name: "seoDescription", type: "textarea", maxLength: 160 },
        { name: "noIndex", type: "checkbox", defaultValue: false },
        ...workflowFields(),
      ],
    },
    {
      slug: "batches",
      labels: { singular: "Batch", plural: "Batches" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "displayName",
        group: "Community",
        defaultColumns: ["year", "displayName", "reviewStatus", "updatedAt"],
        description:
          "Batch pages are edited by their assigned Batch Editors and published by a Super Admin.",
      },
      access: {
        create: isAdministrator,
        delete: isAdministrator,
        read: batchAccess,
        readVersions: batchAccess,
        update: batchAccess,
        admin: canAccessAdmin,
      },
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordEditorialAudit, recordWorkflowNotifications],
      },
      fields: [
        {
          name: "year",
          type: "number",
          required: true,
          unique: true,
          min: 1800,
          max: 2100,
        },
        {
          name: "displayName",
          type: "text",
          required: true,
          label: "Public batch name",
          maxLength: 120,
        },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          maxLength: 100,
          validate: slugValidation,
          admin: { description: "Use the batch year, for example 1998." },
        },
        { name: "introduction", type: "textarea" },
        {
          name: "heroImage",
          type: "text",
          validate: optionalHeroMediaValidation,
        },
        {
          name: "contacts",
          type: "array",
          label: "Approved public contacts",
          labels: { singular: "Contact", plural: "Contacts" },
          fields: [
            { name: "name", type: "text", required: true, maxLength: 120 },
            { name: "role", type: "text", maxLength: 120 },
            { name: "email", type: "email" },
            { name: "telephone", type: "text", maxLength: 40, validate: optionalTelephoneValidation },
            {
              name: "link",
              type: "text",
              validate: (value: unknown) => !value || safeLinkValidation(value),
            },
            { name: "showEmail", type: "checkbox", defaultValue: false },
            { name: "showTelephone", type: "checkbox", defaultValue: false },
            {
              name: "approvedForPublicDisplay",
              type: "checkbox",
              defaultValue: false,
              required: true,
              admin: {
                description:
                  "RCU approval is required before any contact is shown publicly.",
              },
            },
          ],
        },
        {
          name: "gallery",
          type: "array",
          labels: { singular: "Gallery image", plural: "Gallery images" },
          fields: [
            {
              name: "image",
              type: "text",
              required: true,
              validate: requiredHeroMediaValidation,
            },
            { name: "alt", type: "text", required: true, maxLength: 300 },
          ],
        },
        {
          name: "achievements",
          type: "array",
          labels: { singular: "Achievement", plural: "Achievements" },
          fields: [
            { name: "title", type: "text", required: true },
            { name: "description", type: "textarea" },
          ],
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "projects",
      labels: { singular: "Batch project", plural: "Batch projects" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Community",
        defaultColumns: [
          "title",
          "batch",
          "category",
          "reviewStatus",
          "updatedAt",
        ],
      },
      access: {
        create: ({ req }: { req: PayloadRequest }) =>
          isAdministrator({ req }) || currentUser(req)?.role === "batch_editor",
        delete: isAdministrator,
        read: projectAccess,
        readVersions: projectAccess,
        update: projectAccess,
        admin: canAccessAdmin,
      },
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceAssignedProjectBatch],
        afterChange: [recordEditorialAudit, recordWorkflowNotifications],
      },
      fields: [
        {
          name: "batch",
          type: "relationship",
          relationTo: "batches",
          required: true,
        },
        { name: "title", type: "text", required: true, maxLength: 200 },
        { name: "slug", type: "text", required: true, unique: true, maxLength: 100, validate: slugValidation },
        {
          name: "category",
          type: "select",
          required: true,
          options: [
            { label: "Infrastructure Development", value: "infrastructure" },
            { label: "Service Based", value: "service" },
            { label: "Social Service", value: "social" },
          ],
        },
        { name: "projectYear", type: "number", min: 1800, max: 2100 },
        { name: "summary", type: "textarea", required: true, maxLength: 1000 },
        { name: "description", type: "textarea" },
        { name: "image", type: "text", validate: optionalHeroMediaValidation },
        {
          name: "gallery",
          type: "array",
          labels: { singular: "Gallery image", plural: "Gallery images" },
          fields: [
            {
              name: "image",
              type: "text",
              required: true,
              validate: requiredHeroMediaValidation,
            },
            { name: "alt", type: "text", required: true, maxLength: 300 },
          ],
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "organisations",
      labels: {
        singular: "Organisation or facility",
        plural: "Organisations and facilities",
      },
      admin: {
        ...workflowAdmin,
        useAsTitle: "name",
        group: "Organisations",
        defaultColumns: ["name", "reviewStatus", "category", "orderRank"],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "name", type: "text", required: true, maxLength: 200 },
        { name: "slug", type: "text", required: true, unique: true, maxLength: 100, validate: slugValidation },
        { name: "description", type: "textarea" },
        {
          name: "category",
          type: "select",
          required: true,
          options: ["Organisation", "Facility", "Club", "Association"],
        },
        { name: "url", type: "text", validate: safeLinkValidation },
        { name: "image", type: "text", validate: optionalHttpsUrlValidation },
        { name: "orderRank", type: "number", defaultValue: 0 },
        ...workflowFields(),
      ],
    },
    {
      slug: "sponsors",
      labels: {
        singular: "Sponsor or partner",
        plural: "Sponsors and partners",
      },
      admin: {
        ...workflowAdmin,
        useAsTitle: "name",
        group: "Home",
        defaultColumns: ["name", "reviewStatus", "active", "orderRank"],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "name", type: "text", required: true, maxLength: 200 },
        {
          name: "logo",
          type: "text",
          required: true,
          validate: requiredHttpsUrlValidation,
        },
        { name: "url", type: "text", validate: safeLinkValidation },
        { name: "active", type: "checkbox", defaultValue: true },
        { name: "orderRank", type: "number", defaultValue: 0 },
        ...workflowFields(),
      ],
    },
    {
      slug: "videos",
      labels: { singular: "Video", plural: "Video gallery" },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Explore",
        defaultColumns: ["title", "reviewStatus", "publishedAt", "orderRank"],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", required: true, maxLength: 200 },
        {
          name: "videoUrl",
          type: "text",
          required: true,
          validate: safeLinkValidation,
        },
        {
          name: "thumbnail",
          type: "text",
          validate: optionalHttpsUrlValidation,
        },
        { name: "description", type: "textarea" },
        { name: "publishedAt", type: "date" },
        { name: "orderRank", type: "number", defaultValue: 0 },
        ...workflowFields(),
      ],
    },
    {
      slug: "contributions",
      labels: {
        singular: "Contribution information",
        plural: "Contribution information",
      },
      admin: {
        ...workflowAdmin,
        useAsTitle: "title",
        group: "Community",
        defaultColumns: ["title", "reviewStatus", "updatedAt"],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "title", type: "text", required: true, maxLength: 200 },
        { name: "introduction", type: "textarea", required: true, maxLength: 3000 },
        { name: "contactEmail", type: "email", required: true },
        { name: "contactTelephone", type: "text", required: true, maxLength: 40, validate: requiredTelephoneValidation },
        {
          name: "futureDonationUrl",
          type: "text",
          validate: (value: unknown) => !value || safeLinkValidation(value),
          admin: {
            description:
              "Reserved for the future P02 payment integration. Leave blank in P01.",
          },
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "contactDetails",
      labels: { singular: "Contact details", plural: "Contact details" },
      admin: {
        ...workflowAdmin,
        group: "Contact",
        defaultColumns: ["reviewStatus", "updatedAt"],
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        { name: "address", type: "textarea", maxLength: 1000 },
        {
          name: "contacts",
          type: "array",
          label: "Public contact entries",
          labels: { singular: "Contact entry", plural: "Contact entries" },
          fields: [
            { name: "title", type: "text", required: true, maxLength: 160 },
            { name: "details", type: "textarea", maxLength: 1000 },
            { name: "telephone", type: "text", maxLength: 40, validate: optionalTelephoneValidation },
            { name: "email", type: "email" },
            {
              name: "visibility",
              type: "select",
              label: "Display on Contact page",
              defaultValue: "show",
              options: [
                { label: "Show on Contact page", value: "show" },
                { label: "Hide from Contact page", value: "hide" },
              ],
            },
          ],
        },
        {
          name: "enquiryDepartments",
          type: "array",
          label: "Enquiry form departments",
          labels: { singular: "Department", plural: "Departments" },
          fields: [{ name: "name", type: "text", required: true, maxLength: 120 }],
        },
        ...workflowFields(),
      ],
    },
    {
      slug: "siteSettings",
      labels: { singular: "Site setting", plural: "Site settings" },
      admin: { useAsTitle: "key", group: "Administration" },
      access: editorialAccess,
      fields: [
        {
          name: "key",
          type: "select",
          required: true,
          unique: true,
          options: [{ label: "Member Portal URL", value: "memberPortalUrl" }],
        },
        {
          name: "value",
          type: "text",
          required: true,
          validate: safeLinkValidation,
        },
      ],
    },
    {
      slug: "auditLogs",
      labels: {
        singular: "Editorial audit record",
        plural: "Editorial audit log",
      },
      admin: {
        useAsTitle: "action",
        group: "Administration",
        defaultColumns: ["entityType", "entityID", "action", "createdAt"],
      },
      access: {
        create: () => false,
        delete: () => false,
        read: isAdministrator,
        update: () => false,
        admin: isAdministrator,
      },
      fields: [
        {
          name: "entityType",
          type: "select",
          required: true,
          options: ["batch", "project"],
        },
        { name: "entityID", type: "text", required: true, maxLength: 120 },
        { name: "action", type: "text", required: true, maxLength: 80 },
        { name: "performedBy", type: "relationship", relationTo: "users" },
        { name: "previousStatus", type: "text" },
        { name: "nextStatus", type: "text" },
      ],
    },
    {
      slug: "enquiries",
      labels: { singular: "Contact enquiry", plural: "Contact enquiries" },
      admin: {
        useAsTitle: "email",
        group: "Administration",
        defaultColumns: ["name", "email", "department", "createdAt"],
      },
      access: {
        create: () => false,
        delete: isAdministrator,
        read: isSiteEditor,
        update: isSiteEditor,
        admin: isSiteEditor,
      },
      fields: [
        { name: "name", type: "text", required: true, maxLength: 120 },
        { name: "telephone", type: "text", required: true, maxLength: 40, validate: requiredTelephoneValidation },
        { name: "email", type: "email", required: true },
        { name: "department", type: "text", maxLength: 120 },
        { name: "message", type: "textarea", required: true, minLength: 10, maxLength: 5000 },
        {
          name: "status",
          type: "select",
          required: true,
          defaultValue: "new",
          options: ["new", "in_progress", "resolved"],
        },
      ],
    },
    {
      slug: "notifications",
      labels: { singular: "Notification", plural: "Notifications" },
      admin: {
        useAsTitle: "title",
        group: false,
        defaultColumns: ["title", "event", "createdAt"],
      },
      access: {
        create: () => false,
        delete: ({ req }: { req: PayloadRequest }) =>
          Boolean(currentUser(req)?.id),
        read: ({ req }: { req: PayloadRequest }) =>
          currentUser(req)?.id
            ? { recipient: { equals: currentUser(req)?.id } }
            : false,
        update: ({ req }: { req: PayloadRequest }) =>
          currentUser(req)?.id
            ? { recipient: { equals: currentUser(req)?.id } }
            : false,
        admin: canAccessAdmin,
      },
      fields: [
        {
          name: "recipient",
          type: "relationship",
          relationTo: "users",
          required: true,
          access: { update: () => false },
          admin: { readOnly: true },
        },
        {
          name: "event",
          type: "select",
          required: true,
          options: ["submitted", "approved", "changes_requested", "published"],
          access: { update: () => false },
          admin: { readOnly: true },
        },
        {
          name: "title",
          type: "text",
          required: true,
          access: { update: () => false },
          admin: { readOnly: true },
        },
        {
          name: "message",
          type: "textarea",
          required: true,
          access: { update: () => false },
          admin: { readOnly: true },
        },
        {
          name: "href",
          type: "text",
          required: true,
          access: { update: () => false },
          admin: { readOnly: true },
        },
        {
          name: "readAt",
          type: "date",
          admin: { date: { pickerAppearance: "dayAndTime" } },
        },
      ],
    },
    {
      slug: "schoolDevelopmentSociety",
      labels: {
        singular: "School Development Society page",
        plural: "School Development Society page",
      },
      admin: {
        ...workflowAdmin,
        group: "About",
        defaultColumns: ["reviewStatus", "updatedAt"],
        description:
          "Edit the committee and member content shown on the School Development Society page.",
      },
      access: editorialAccess,
      versions: workflowVersions,
      hooks: {
        beforeChange: [enforceEditorialWorkflow],
        afterChange: [recordWorkflowNotifications],
      },
      fields: [
        {
          name: "paragraphs",
          type: "array",
          label: "Body paragraphs",
          labels: { singular: "Paragraph", plural: "Paragraphs" },
          fields: [
            {
              name: "text",
              type: "textarea",
              label: "Paragraph text",
              required: true,
            },
          ],
        },
        {
          name: "sections",
          type: "array",
          label: "Committee and member groups",
          labels: { singular: "Group", plural: "Groups" },
          fields: [
            {
              name: "heading",
              type: "text",
              label: "Group heading",
              required: true,
            },
            {
              name: "description",
              type: "textarea",
              label: "Optional description",
            },
            {
              name: "entries",
              type: "array",
              label: "Members",
              labels: { singular: "Member", plural: "Members" },
              fields: [
                {
                  name: "text",
                  type: "text",
                  label: "Member name or role",
                  required: true,
                },
              ],
            },
          ],
        },
        ...workflowFields(),
      ],
    },
  ],
  db: mongooseAdapter({
    url: mongoURL,
    autoPluralization: false,
  }),
  secret: payloadSecret,
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
