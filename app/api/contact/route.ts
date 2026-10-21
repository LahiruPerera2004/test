import { getPayload } from 'payload';
import config from '../../../payload.config';
import { getContactDetails } from '../../../lib/content';
import {
  assertSameOrigin,
  clientAddress,
  ContactValidationError,
  readContactBody,
  validateContactEnquiry,
} from '../../../lib/contact-enquiry';

const attempts = new Map<string, number[]>();
const windowMilliseconds = 10 * 60 * 1000;
const perAddressLimit = 10;
const perEmailLimit = 3;
const maxTrackedKeys = 10_000;
let lastCleanup = 0;

function allowed(key: string, limit: number) {
  const now = Date.now();
  if (now - lastCleanup >= windowMilliseconds) {
    for (const [trackedKey, timestamps] of attempts) {
      const recent = timestamps.filter((time) => now - time < windowMilliseconds);
      if (recent.length) attempts.set(trackedKey, recent);
      else attempts.delete(trackedKey);
    }
    lastCleanup = now;
  }
  if (!attempts.has(key) && attempts.size >= maxTrackedKeys) return false;
  const recent = (attempts.get(key) || []).filter((time) => now - time < windowMilliseconds);
  if (recent.length >= limit) return false;
  recent.push(now);
  attempts.set(key, recent);
  return true;
}

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    assertSameOrigin(request);
    const body = await readContactBody(request);
    validateContactEnquiry(body, []);
    const contactDetails = await getContactDetails();
    const enquiry = validateContactEnquiry(body, contactDetails?.enquiryDepartments || []);
    const address = clientAddress(request);

    if (
      !allowed(`address:${address}`, perAddressLimit) ||
      !allowed(`email:${enquiry.email}`, perEmailLimit)
    ) {
      return Response.json(
        { message: 'Too many enquiries. Please try again later.' },
        { status: 429, headers: { ...headers, 'Retry-After': '600' } },
      );
    }

    const payload = await getPayload({ config });
    await payload.create({
      collection: 'enquiries' as never,
      overrideAccess: true,
      data: { ...enquiry, status: 'new' } as never,
    });
    return Response.json(
      { message: 'Thank you. Your enquiry has been received.' },
      { status: 201, headers },
    );
  } catch (error) {
    if (error instanceof ContactValidationError) {
      return Response.json({ message: error.message }, { status: error.status, headers });
    }
    console.error('Unable to persist contact enquiry.');
    return Response.json(
      { message: 'Unable to send this enquiry. Please try again later.' },
      { status: 500, headers },
    );
  }
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
}
