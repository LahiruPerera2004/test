import { getEvent } from '../../../../../lib/content';

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

function icsDate(date: string, time?: string) {
  const day = date.slice(0, 10).replace(/-/g, '');
  const clock = time?.replace(':', '').padEnd(4, '0');
  return clock ? `${day}T${clock}00` : `${day}`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug);
  if (!event) return new Response('Event not found', { status: 404 });
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Royal College Union//Events//EN', 'BEGIN:VEVENT', `UID:${event._id}@rcu.lk`, `DTSTAMP:${now}`, `DTSTART:${icsDate(event.startDate, event.startTime)}`, `DTEND:${icsDate(event.endDate || event.startDate, event.endTime)}`, `SUMMARY:${escapeIcs(event.title)}`, `LOCATION:${escapeIcs(event.location)}`, `DESCRIPTION:${escapeIcs(event.description)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${event.slug}.ics"` } });
}
