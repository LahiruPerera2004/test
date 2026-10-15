import { getBatches, getEvents, getProjects } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [batches, projects, events] = await Promise.all([getBatches(), getProjects(), getEvents()]);
  return Response.json({
    version: 'v1',
    generatedAt: new Date().toISOString(),
    data: {
      batches: batches.map(({ _id, year, displayName, slug }) => ({ id: _id, year, displayName, slug, url: `/batches/${year}` })),
      projects: projects.map(({ _id, batch, title, slug, category, projectYear, summary }) => ({ id: _id, batchId: batch, title, slug, category, projectYear, summary, url: `/projects/${slug}` })),
      events: events.map(({ _id, title, slug, startDate, endDate, location }) => ({ id: _id, title, slug, startDate, endDate, location, url: `/events/${slug}` })),
    },
  }, { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=300' } });
}
