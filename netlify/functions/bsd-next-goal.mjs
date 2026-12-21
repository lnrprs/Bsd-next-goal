const BSD_ENDPOINT =
  'https://sports.bzzoiro.com/api/v2/next-goal/';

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
        'Content-Type': upstream.headers.get('content-type') ||
          'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    });

  } catch (error) {
    return Response.json(
      { detail: 'BSD API request failed' },
      { status: error?.name === 'AbortError' ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
};

export const config = {
  path: '/api/bsd-next-goal'
};
