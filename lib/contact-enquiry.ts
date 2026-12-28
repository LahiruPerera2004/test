import "server-only";

import { isIP } from "node:net";

const MAX_BODY_BYTES = 8 * 1024;
const ALLOWED_KEYS = new Set([
  "name",
  "telephone",
  "email",
  "department",
  "message",
  "website",
]);

export type ContactEnquiry = {
  name: string;
  telephone: string;
  email: string;
  department: string;
  message: string;
};

export class ContactValidationError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

function normaliseLine(value: unknown, field: string, maxLength: number) {
  if (typeof value !== "string") {
    throw new ContactValidationError(`${field} is required.`);
  }

  const result = value.normalize("NFKC").trim();
  if (!result || result.length > maxLength || /[\u0000-\u001f\u007f]/u.test(result)) {
    throw new ContactValidationError(`Enter a valid ${field.toLowerCase()}.`);
  }
  return result;
}

function normaliseMessage(value: unknown) {
  if (typeof value !== "string") {
    throw new ContactValidationError("Message is required.");
  }

  const result = value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
  if (
    result.length < 10 ||
    result.length > 5000 ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(result)
  ) {
    throw new ContactValidationError("Enter a valid message between 10 and 5000 characters.");
  }
  return result;
}

export async function readContactBody(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new ContactValidationError("This endpoint only accepts JSON.", 415);
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new ContactValidationError("The enquiry is too large.", 413);
  }

  if (!request.body) throw new ContactValidationError("An enquiry is required.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let json = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new ContactValidationError("The enquiry is too large.", 413);
    }
    json += decoder.decode(value, { stream: true });
  }
  json += decoder.decode();

  let body: unknown;
  try {
    body = JSON.parse(json);
  } catch {
    throw new ContactValidationError("The enquiry is not valid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ContactValidationError("The enquiry is invalid.");
  }

  const record = body as Record<string, unknown>;
  if (Object.keys(record).some((key) => !ALLOWED_KEYS.has(key))) {
    throw new ContactValidationError("The enquiry contains unsupported fields.");
  }
  return record;
}

export function validateContactEnquiry(
  body: Record<string, unknown>,
  allowedDepartments: readonly string[],
): ContactEnquiry {
  if (typeof body.website !== "undefined" && body.website !== "") {
    throw new ContactValidationError("Unable to send this enquiry.");
  }

  const name = normaliseLine(body.name, "Name", 120);
  const telephone = normaliseLine(body.telephone, "Telephone number", 40);
  const email = normaliseLine(body.email, "Email address", 254).toLowerCase();
  const department =
    typeof body.department === "string" ? body.department.normalize("NFKC").trim() : "";
  const message = normaliseMessage(body.message);

  const digitCount = telephone.replace(/\D/g, "").length;
  if (!/^[+()\d .-]+$/u.test(telephone) || digitCount < 7 || digitCount > 20) {
    throw new ContactValidationError("Enter a valid telephone number.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
    throw new ContactValidationError("Enter a valid email address.");
  }
  if (department.length > 120) {
    throw new ContactValidationError("Select a valid department.");
  }
  if (allowedDepartments.length > 0 && !allowedDepartments.includes(department)) {
    throw new ContactValidationError("Select a valid department.");
  }

  return { name, telephone, email, department, message };
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const configuredOrigin = process.env.PAYLOAD_PUBLIC_SERVER_URL;
  const expectedOrigin = configuredOrigin ? new URL(configuredOrigin).origin : new URL(request.url).origin;
  if (!origin || origin !== expectedOrigin) {
    throw new ContactValidationError("Cross-site enquiries are not accepted.", 403);
  }
}

export function clientAddress(request: Request) {
  const candidates = [
    // Vercel does not set this header, so a visitor could forge it there.
    process.env.VERCEL ? null : request.headers.get("cf-connecting-ip"),
    request.headers.get("x-real-ip"),
    request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim(),
  ];
  return candidates.find((candidate) => candidate && isIP(candidate)) || "unknown";
}
