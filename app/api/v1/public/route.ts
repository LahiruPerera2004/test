const headers = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

export function GET() {
  return Response.json({ message: 'Not found.' }, { status: 404, headers });
}

export function POST() {
  return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } });
}
