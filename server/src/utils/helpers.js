export function slugify(input) {
  return String(input)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'item';
}

/** Strip HTML tags and control chars from user-provided plain text. */
export function cleanText(v) {
  if (v === undefined || v === null) return v;
  return String(v)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function isHttpUrl(v) {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch { return false; }
}

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

export const asyncH = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const PLATFORMS = ['windows', 'macos', 'linux', 'android', 'ios', 'web'];
export const PRICING = ['free', 'paid', 'freemium', 'open-source'];
export const ROLE_RANK = { user: 0, editor: 1, admin: 2, superadmin: 3 };

/** Reject non-numeric :id params early (Express 5 has no inline regex params). */
export function numericIdParam(router) {
  router.param('id', (req, _res, next, v) => (/^\d+$/.test(v) ? next() : next(new HttpError(400, 'Invalid id'))));
}
