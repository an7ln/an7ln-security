export default {
  async fetch(request, env) {
    const ip = request.headers.get('CF-Connecting-IP');
    const { pathname } = new URL(request.url);

    console.log('scanner_probe', pathname.startsWith('/internal-api-debug') ? 'canary' : 'common-path');

    // Cloudflare sets this header at the edge. Limit only traffic routed here.
    const result = ip ? await env.SCANNER_RATE_LIMIT.limit({ key: ip }) : { success: true };
    const headers = {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    };

    if (!result.success) {
      return new Response(null, { status: 429, headers: { ...headers, 'Retry-After': '60' } });
    }

    return new Response(null, { status: 403, headers });
  },
};
