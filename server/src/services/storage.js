import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';

/**
 * Image storage adapter, picked by environment:
 *  1. Vercel Blob   — BLOB_READ_WRITE_TOKEN (added automatically when you connect a Blob store on Vercel)
 *  2. Cloudinary    — CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
 *  3. Local disk    — server/uploads, served at /uploads (local development / VPS)
 */
export async function saveImage(file) {
  const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' }[file.mimetype];
  if (config.blobToken) {
    const { put } = await import('@vercel/blob');
    const blob = await put(`udu/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`, file.buffer,
      { access: 'public', contentType: file.mimetype, token: config.blobToken });
    return blob.url;
  }
  if (config.cloudinaryUrl) {
    const u = new URL(config.cloudinaryUrl);
    const apiKey = decodeURIComponent(u.username);
    const secret = decodeURIComponent(u.password);
    const cloud = u.hostname;
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'udu';
    const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
    const form = new FormData();
    form.append('file', new Blob([file.buffer], { type: file.mimetype }));
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Cloud upload failed');
    return data.secure_url;
  }
  if (config.onVercel) {
    const e = new Error('Image uploads on Vercel need a Blob store: Vercel → Storage → Create Blob, connect it to this project, then redeploy. You can also paste an https image URL instead.');
    e.status = 503; e.expose = true; throw e;
  }
  await fs.mkdir(config.uploadsDir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(config.uploadsDir, name), file.buffer);
  return `/uploads/${name}`;
}
