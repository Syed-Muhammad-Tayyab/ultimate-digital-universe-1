import { ZodError } from 'zod';
import { config } from '../config.js';

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) fields[issue.path.join('.') || '_'] = issue.message;
    return res.status(400).json({ error: 'Please check the highlighted fields.', fields });
  }
  if (err?.code === '23505') return res.status(409).json({ error: 'That value already exists (must be unique).' });
  if (err?.code === '23503') return res.status(409).json({ error: 'This item is still referenced by other records.' });
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File is too large (max 3 MB).' });
  const status = err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({
    error: status >= 500 && config.isProd && !err.expose ? 'Something went wrong. Please try again.' : err.message,
    ...(err.details?.fields ? { fields: err.details.fields } : {}),
  });
}
