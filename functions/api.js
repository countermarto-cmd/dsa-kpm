// Cloudflare Pages Function: /api  ->  Google Apps Script (sama seperti versi Netlify)
const balas = o => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const gagal = err => balas({ ok: false, err });

export async function onRequestPost({ request, env }) {
  // ambil pautan /exec sahaja, walaupun ada ruang atau teks lebih dalam APPS_URL
  const m = String(env.APPS_URL || '').match(/https:\/\/script\.google\.com\/(a\/[^/\s]+\/)?macros\/s\/[\w-]+\/exec/);
  const secret = String(env.APPS_SECRET || '').trim();
  if (!m) return gagal('Ralat A: APPS_URL di Cloudflare kosong atau bukan pautan /exec');
  if (!secret) return gagal('Ralat B: APPS_SECRET di Cloudflare kosong');
  let res, teks;
  try {
    const body = await request.json();
    body.secret = secret;
    res = await fetch(m[0], { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) });
    teks = await res.text();
  } catch (x) {
    return gagal('Ralat C: tidak dapat hubungi Google');
  }
  try {
    return balas(JSON.parse(teks));
  } catch (x) {
    const t = (teks.match(/Script function not found: \w+/) || teks.match(/<title>([^<]{0,60})/) || [])[0] || '';
    return gagal('Ralat D: Google balas ' + res.status + ' ' + t.replace('<title>', ''));
  }
}

export const onRequest = () => gagal('Method not allowed');
