const balas = o => ({ statusCode: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(o) });
const gagal = err => balas({ ok: false, err });

exports.handler = async event => {
  if (event.httpMethod !== 'POST') return gagal('Method not allowed');
  // ambil pautan /exec sahaja, walaupun ada ruang atau teks lebih dalam APPS_URL
  const m = String(process.env.APPS_URL || '').match(/https:\/\/script\.google\.com\/(a\/[^/\s]+\/)?macros\/s\/[\w-]+\/exec/);
  const secret = String(process.env.APPS_SECRET || '').trim();
  if (!m) return gagal('Ralat A: APPS_URL di Netlify kosong atau bukan pautan /exec');
  if (!secret) return gagal('Ralat B: APPS_SECRET di Netlify kosong');
  let res, teks;
  try {
    const body = JSON.parse(event.body || '{}');
    body.secret = secret;
    res = await fetch(m[0], { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) });
    teks = await res.text();
  } catch (x) {
    console.log(String(x));
    return gagal('Ralat C: tidak dapat hubungi Google');
  }
  try {
    return balas(JSON.parse(teks));
  } catch (x) {
    console.log(res.status, teks.slice(0, 500));
    const t = (teks.match(/Script function not found: \w+/) || teks.match(/<title>([^<]{0,60})/) || [])[0] || '';
    return gagal('Ralat D: Google balas ' + res.status + ' ' + t.replace('<title>', ''));
  }
};
