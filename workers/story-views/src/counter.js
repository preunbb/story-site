// Daily story and caption opens. No public stats endpoint.
export default {
  async fetch(request, env) {
    const origin = 'https://preunbb.github.io';
    if (new URL(request.url).pathname !== '/v1/hit') return new Response(null, {status: 404});
    if (request.headers.get('Origin') !== origin) return new Response(null, {status: 403});
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400'
    };
    const reply = status => new Response(null, {status, headers});
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405);
    const body = await request.json().catch(() => null);
    const id = body?.storyId, slug = body?.captionSlug;
    const caption = typeof slug === 'string' && /^[a-z0-9][a-z0-9-]{0,119}$/.test(slug);
    const story = Number.isInteger(id) && id >= 1 && id <= 1000000;
    if (!(caption && id === undefined || story && slug === undefined)) return reply(400);
    const day = new Date().toISOString().slice(0, 10);
    const key = caption ? 'c:' + day + ':' + slug : 'v:' + day + ':' + id;
    const count = Number(await env.VIEWS.get(key));
    await env.VIEWS.put(key, String(count + 1));
    return reply(204);
  }
};
