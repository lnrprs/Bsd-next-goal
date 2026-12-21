const BSD_BASE = 'https://sports.bzzoiro.com/api/v2/';

export default async (request) => {
  if (request.method !== 'GET') {
    return Response.json(
      { detail: 'Method not allowed' },
      { status: 405 }
    );
  }

  const token = process.env.BSD_API_TOKEN;

  if (!token) {
    return Response.json(
      { detail: 'BSD_API_TOKEN is not configured' },
      { status: 500 }
    );
  }

  const incoming = new URL(request.url);
  const dateFrom = incoming.searchParams.get('date_from') || '';
  const limit = Number(incoming.searchParams.get('limit') || 200);
  const offset = Number(incoming.searchParams.get('offset') || 0);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ||
      Number.isNaN(Date.parse(dateFrom))) {
    return Response.json(
      { detail: 'Invalid date_from' },
      { status: 400 }
    );
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 200 ||
      !Number.isInteger(offset) || offset < 0 || offset > 200000) {
    return Response.json(
      { detail: 'Invalid pagination' },
      { status: 400 }
    );
  }

  const upstream = new URL('next-goal/calls/', BSD_BASE);

  upstream.searchParams.set('date_from', dateFrom);
  upstream.searchParams.set('limit', String(limit));
  upstream.searchParams.set('offset', String(offset));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(upstream, {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    const body = await response.text();

    return new Response(body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') ||
          'application/json',
        'Cache-Control': 'no-store'
      }
    });

  } catch (error) {
    return Response.json(
      { detail: 'BSD request failed' },
      { status: error?.name === 'AbortError' ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
};

export const config = {
  path: '/api/bsd-next-goal-calls'
};
