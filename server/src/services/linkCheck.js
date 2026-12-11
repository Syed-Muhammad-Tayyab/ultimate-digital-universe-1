import dns from 'node:dns/promises';
import net from 'node:net';

function isPrivateIp(ip) {
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    return v === '::1' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:127.');
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

/** SSRF guard: only public http(s) hosts may be fetched by the link verifier. */
async function assertPublicUrl(url) {
  const u = new URL(url);
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http(s) links can be verified');
  const addrs = await dns.lookup(u.hostname, { all: true });
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error('Private network address refused');
}

/** Checks one URL. Returns { ok, status, detail }. */
export async function checkUrl(url, timeoutMs = 10_000) {
  try {
    await assertPublicUrl(url);
    const attempt = async (method) => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        return await fetch(url, {
          method,
          redirect: 'follow',
          signal: ctrl.signal,
          headers: { 'user-agent': 'UltimateDigitalUniverse-LinkChecker/1.0 (+directory link verification)' },
        });
      } finally { clearTimeout(t); }
    };
    let res = await attempt('HEAD');
    if (res.status === 405 || res.status === 403 || res.status === 501) res = await attempt('GET');
    // 401/403/429 usually mean "alive but protected / bot-gated" — treat as reachable.
    const ok = res.status < 400 || [401, 403, 429].includes(res.status);
    return { ok, status: res.status, detail: `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: 0, detail: (e.name === 'AbortError' ? 'Timed out' : e.message).slice(0, 190) };
  }
}

export async function verifyResourceLinks(resource) {
  const targets = [resource.website_url, resource.download_url].filter(Boolean);
  const results = await Promise.all(targets.map((u) => checkUrl(u)));
  const failed = results.find((r) => !r.ok);
  return {
    link_status: failed ? 'broken' : 'ok',
    link_status_detail: failed ? failed.detail : results.map((r) => r.detail).join(', '),
  };
}
