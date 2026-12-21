
const BSD_ENDPOINT = 'https://sports.bzzoiro.com/api/v2/next-goal/';

export default async (request) => {
  if (request.method !== 'GET') {
    return Response.json(
      { detail: 'Method not allowed' },
      { status: 405, headers: { Allow: 'GET' } }
    );
  }

  const token = process.env.BSD_API_TOKEN;

  if (!token) {
    return Response.json(
      { detail: 'Netlify environment variable BSD_API_TOKEN is not configured.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const upstream = await fetch(BSD_ENDPOINT, {
      method: 'GET',
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    const body = await upstream.text();

    return new Response(body, {
      status: upstream.status,
      headers: {
        'Content-Type':
          upstream.headers.get('content-type') ||
          'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    const timedOut = error?.name === 'AbortError';

    return Response.json(
      {
        detail: timedOut
          ? 'BSD request timed out after 20 seconds.'
          : 'Netlify function could not reach BSD API.',
        error: String(error?.message || error)
      },
      {
        status: timedOut ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  } finally {
    clearTimeout(timeout);
  }
};

export const config = { path: '/api/bsd-next-goal' };
