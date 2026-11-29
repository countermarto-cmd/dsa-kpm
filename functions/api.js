export async function onRequestPost(context) {
  try {
    const env = (context && context.env) || {};
    const rawUrl = String(env.APPS_URL || process.env.APPS_URL || '').trim();
    const match = rawUrl.match(/https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/);
    const appUrl = match ? match[0] : rawUrl;
    const secret = String(env.APPS_SECRET || process.env.APPS_SECRET || '').trim();

    const body = await context.request.json();
    body.secret = secret;

    const res = await fetch(appUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const text = await res.text();
    return new Response(text, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, err: String(err.message || err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
