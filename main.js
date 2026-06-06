export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Claude API proxy — uses CLAUDE_API_KEY secret or user-supplied key
    if (url.pathname === '/api/claude' && request.method === 'POST') {
      const { payload, apiKey } = await request.json();
      const key = env.CLAUDE_API_KEY || apiKey;

      if (!key) {
        return Response.json(
          { error: { message: 'API 키가 필요합니다. 오른쪽 패널에서 Claude API 키를 입력하세요.' } },
          { status: 401 }
        );
      }

      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          'x-api-key': key,
        },
        body: JSON.stringify(payload),
      });

      const text = await resp.text();
      return new Response(text, {
        status: resp.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Redirect root to main app
    if (url.pathname === '/') {
      return Response.redirect(url.origin + '/concept-map-ai.html', 302);
    }

    return env.ASSETS.fetch(request);
  },
};
