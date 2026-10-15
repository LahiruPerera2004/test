import { getPayload } from 'payload';
import config from '../../../payload.config';

const attempts = new Map<string, number[]>();
const windowMilliseconds = 10 * 60 * 1000;
const limit = 5;

function allowed(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < windowMilliseconds);
  if (recent.length >= limit) return false;
  recent.push(now);
  attempts.set(ip, recent);
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allowed(ip)) return Response.json({ message: 'Too many enquiries. Please try again later.' }, { status: 429 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || body.website) return Response.json({ message: 'Unable to send this enquiry.' }, { status: 400 });
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const telephone = typeof body.telephone === 'string' ? body.telephone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || !telephone || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length > 120 || telephone.length > 40 || message.length > 5000) return Response.json({ message: 'Please provide a valid name, telephone number, email address, and message.' }, { status: 400 });
  const payload = await getPayload({ config });
  await payload.create({ collection: 'enquiries' as never, overrideAccess: true, data: { name, telephone, email, department, message, status: 'new' } as never });
  return Response.json({ message: 'Thank you. Your enquiry has been received.' }, { status: 201 });
}
