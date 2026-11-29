exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ ok: false, err: 'Method not allowed' }) };
  }
  try {
    const body = JSON.parse(event.body || '{}');
    body.secret = process.env.APPS_SECRET;
    const res = await fetch(process.env.APPS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await res.text();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: text
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok: false, err: String(err.message || err) }) };
  }
};
