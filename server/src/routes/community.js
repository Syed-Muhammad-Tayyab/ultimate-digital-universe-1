import { Router } from 'express';
import { z } from 'zod';
import { one } from '../db.js';
import { asyncH, cleanText, isHttpUrl, PLATFORMS, PRICING } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { writeLimiter } from '../middleware/security.js';

/** Public write endpoints: reports, submissions, newsletter, contact. All rate-limited. */
const r = Router();
r.use(writeLimiter);

const email = z.string().trim().toLowerCase().email('Enter a valid email').max(160);
const optEmail = z.union([email, z.literal(''), z.null()]).optional();
// Honeypot: bots fill hidden "website" fields; humans never see it.
const honeypot = { company_site: z.string().max(0, 'Spam detected').optional() };

r.post('/reports', validate(z.object({
  resource_id: z.number().int().positive(),
  reason: z.enum(['broken-link', 'wrong-info', 'malware', 'other']),
  details: z.string().trim().max(1000).optional().nullable(),
  email: optEmail,
  ...honeypot,
})), asyncH(async (req, res) => {
  const b = req.body;
  const row = await one(`INSERT INTO reports (resource_id, user_id, reason, details, email) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [b.resource_id, req.user?.id || null, b.reason, cleanText(b.details) || null, b.email || req.user?.email || null]);
  res.status(201).json({ ok: true, id: row.id });
}));

r.post('/submissions', validate(z.object({
  name: z.string().trim().min(2).max(120),
  website_url: z.string().trim().max(600).refine(isHttpUrl, 'Enter the official http(s) website'),
  download_url: z.union([z.string().trim().max(600).refine(isHttpUrl, 'Must be an http(s) URL'), z.literal(''), z.null()]).optional(),
  category_id: z.coerce.number().int().positive().optional().nullable(),
  pricing: z.enum(PRICING).optional().nullable(),
  platforms: z.array(z.enum(PLATFORMS)).max(6).default([]),
  description: z.string().trim().min(20, 'Tell us a bit more (20+ characters)').max(1000),
  email: optEmail,
  ...honeypot,
})), asyncH(async (req, res) => {
  const b = req.body;
  const row = await one(`INSERT INTO submissions (user_id, name, website_url, download_url, category_id, pricing, platforms, description, email)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
  [req.user?.id || null, cleanText(b.name), b.website_url, b.download_url || null, b.category_id || null, b.pricing || null,
    b.platforms, cleanText(b.description), b.email || req.user?.email || null]);
  res.status(201).json({ ok: true, id: row.id });
}));

r.post('/newsletter', validate(z.object({ email, ...honeypot })), asyncH(async (req, res) => {
  await one(`INSERT INTO newsletter_subscribers (email) VALUES ($1)
    ON CONFLICT (email) DO UPDATE SET status='subscribed' RETURNING id`, [req.body.email]);
  res.status(201).json({ ok: true });
}));

r.post('/newsletter/unsubscribe', validate(z.object({ email })), asyncH(async (req, res) => {
  await one(`UPDATE newsletter_subscribers SET status='unsubscribed' WHERE email=$1 RETURNING id`, [req.body.email]);
  res.json({ ok: true });
}));

r.post('/contact', validate(z.object({
  name: z.string().trim().min(2).max(80),
  email,
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10, 'Message is too short').max(4000),
  ...honeypot,
})), asyncH(async (req, res) => {
  const b = req.body;
  await one(`INSERT INTO contact_messages (name, email, subject, message) VALUES ($1,$2,$3,$4) RETURNING id`,
    [cleanText(b.name), b.email, cleanText(b.subject), cleanText(b.message)]);
  res.status(201).json({ ok: true });
}));

export default r;
