import { query } from '../db.js';

export async function logActivity(req, action, entity, entityId, summary) {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, action, entity, entity_id, summary, ip)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [req.user?.id || null, action, entity, entityId || null, summary?.slice(0, 300) || null, req.ip?.slice(0, 64) || null],
    );
  } catch (e) {
    console.error('[activity] failed to log', e.message);
  }
}
