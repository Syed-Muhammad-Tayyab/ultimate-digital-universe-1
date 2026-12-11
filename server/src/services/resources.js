import { many, one, query } from '../db.js';

export const RESOURCE_SELECT = `
  r.id, r.name, r.slug, r.short_description, r.overview, r.category_id, r.subcategory_id, r.also_in,
  r.platforms, r.pricing, r.website_url, r.download_url, r.docs_url, r.logo_url, r.brand_color, r.screenshots, r.tags,
  r.is_featured, r.is_trending, r.is_editors_choice, r.status, r.popularity_boost, r.views, r.clicks,
  r.link_status, r.link_status_detail, r.last_verified_at, r.created_at, r.updated_at,
  c.name AS category_name, c.slug AS category_slug, c.color AS category_color, c.icon AS category_icon,
  c.image_url AS category_image,
  s.name AS subcategory_name, s.slug AS subcategory_slug`;

export const POPULARITY = '(r.clicks * 3 + r.views + r.popularity_boost * 10)';

const SORTS = {
  popular: `${POPULARITY} DESC, r.name ASC`,
  recent: 'r.created_at DESC, r.id DESC',
  az: 'r.name ASC',
  za: 'r.name DESC',
  clicks: 'r.clicks DESC, r.name ASC',
  updated: 'r.updated_at DESC',
};

/**
 * Shared resource finder used by the public directory, search and the admin panel.
 * Every user value is passed as a bound parameter.
 */
export async function findResources(o = {}) {
  const params = [];
  const p = (v) => { params.push(v); return `$${params.length}`; };
  const where = [];

  if (!o.includeDrafts) where.push(`r.status = 'published'`, 'c.is_visible = TRUE');
  else if (o.status) where.push(`r.status = ${p(o.status)}`);

  if (o.q) {
    const like = p(`%${o.q}%`);
    where.push(`(r.name ILIKE ${like} OR r.short_description ILIKE ${like} OR r.overview ILIKE ${like}
      OR array_to_string(r.tags, ' ') ILIKE ${like} OR c.name ILIKE ${like} OR s.name ILIKE ${like}
      OR array_to_string(r.platforms, ' ') ILIKE ${like})`);
  }
  if (o.terms?.length) {
    // Smart discovery: any of the terms may match
    const ors = o.terms.map((t) => {
      const like = p(`%${t}%`);
      return `r.name ILIKE ${like} OR r.short_description ILIKE ${like} OR array_to_string(r.tags,' ') ILIKE ${like} OR s.name ILIKE ${like}`;
    });
    where.push(`(${ors.join(' OR ')})`);
  }
  if (o.category) {
    const cat = p(o.category);
    where.push(`(c.slug = ${cat} OR EXISTS (SELECT 1 FROM subcategories s2 JOIN categories c2 ON c2.id = s2.category_id
      WHERE s2.id = ANY(r.also_in) AND c2.slug = ${cat}))`);
  }
  if (o.categories?.length) {
    const cats = p(o.categories);
    where.push(`(c.slug = ANY(${cats}) OR EXISTS (SELECT 1 FROM subcategories s2 JOIN categories c2 ON c2.id = s2.category_id
      WHERE s2.id = ANY(r.also_in) AND c2.slug = ANY(${cats})))`);
  }
  if (o.categoryId) where.push(`r.category_id = ${p(o.categoryId)}`);
  if (o.subcategory && o.category) {
    const sub = p(o.subcategory);
    where.push(`(s.slug = ${sub} OR EXISTS (SELECT 1 FROM subcategories s3 JOIN categories c3 ON c3.id = s3.category_id
      WHERE s3.id = ANY(r.also_in) AND s3.slug = ${sub} AND c3.slug = ${p(o.category)}))`);
  }
  if (o.subcategoryId) {
    const sid = p(Number(o.subcategoryId));
    where.push(`(r.subcategory_id = ${sid} OR ${sid} = ANY(r.also_in))`);
  }
  if (o.pricing?.length) where.push(`r.pricing = ANY(${p(o.pricing)})`);
  if (o.platforms?.length) where.push(`r.platforms && ${p(o.platforms)}::text[]`);
  if (o.featured) where.push('r.is_featured = TRUE');
  if (o.trending) where.push('r.is_trending = TRUE');
  if (o.editorsChoice) where.push('r.is_editors_choice = TRUE');
  if (o.hasDownload) where.push('r.download_url IS NOT NULL');
  if (o.linkStatus) where.push(`r.link_status = ${p(o.linkStatus)}`);
  if (o.ids?.length) where.push(`r.id = ANY(${p(o.ids)}::int[])`);
  if (o.slugs?.length) where.push(`r.slug = ANY(${p(o.slugs)}::text[])`);
  if (o.excludeId) where.push(`r.id <> ${p(o.excludeId)}`);
  if (o.excludeIds?.length) where.push(`NOT (r.id = ANY(${p(o.excludeIds)}::int[]))`);
  if (o.sinceDays) where.push(`r.created_at >= now() - (${p(Number(o.sinceDays))} || ' days')::interval`);

  let order = SORTS[o.sort] || SORTS.popular;
  if (o.q && (!o.sort || o.sort === 'relevance')) {
    const exact = p(o.q.toLowerCase());
    const starts = p(`${o.q}%`);
    order = `CASE WHEN lower(r.name) = ${exact} THEN 0 WHEN r.name ILIKE ${starts} THEN 1 ELSE 2 END, ${POPULARITY} DESC`;
  }
  if (o.terms?.length && (!o.sort || o.sort === 'relevance')) {
    const score = o.terms.map((t) => {
      const like = p(`%${t}%`);
      return `(CASE WHEN r.name ILIKE ${like} THEN 3 ELSE 0 END + CASE WHEN r.short_description ILIKE ${like} THEN 2 ELSE 0 END
        + CASE WHEN array_to_string(r.tags,' ') ILIKE ${like} THEN 2 ELSE 0 END + CASE WHEN s.name ILIKE ${like} THEN 2 ELSE 0 END)`;
    }).join(' + ');
    order = `(${score}) DESC, ${POPULARITY} DESC`;
  }

  const limit = Math.min(Math.max(Number(o.limit) || 24, 1), 100);
  const page = Math.max(Number(o.page) || 1, 1);
  const sql = `
    SELECT ${RESOURCE_SELECT}, COUNT(*) OVER() AS total_count
    FROM resources r
    JOIN categories c ON c.id = r.category_id
    LEFT JOIN subcategories s ON s.id = r.subcategory_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY ${order}
    LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
  const rows = await many(sql, params);
  const total = rows[0]?.total_count || 0;
  return {
    items: rows.map(({ total_count, ...r }) => r),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    limit,
  };
}

export async function getResourceBySlug(slug, { includeDrafts = false } = {}) {
  return one(
    `SELECT ${RESOURCE_SELECT}
     FROM resources r JOIN categories c ON c.id = r.category_id
     LEFT JOIN subcategories s ON s.id = r.subcategory_id
     WHERE r.slug = $1 ${includeDrafts ? '' : `AND r.status = 'published'`}`,
    [slug],
  );
}

export async function getAlternatives(resource, limit = 6) {
  const subId = resource.subcategory_id;
  const rows = await many(
    `SELECT ${RESOURCE_SELECT}
     FROM resources r JOIN categories c ON c.id = r.category_id
     LEFT JOIN subcategories s ON s.id = r.subcategory_id
     WHERE r.status = 'published' AND r.id <> $1
       AND ( ($2::int IS NOT NULL AND (r.subcategory_id = $2 OR $2 = ANY(r.also_in)))
             OR r.category_id = $3 )
     ORDER BY CASE WHEN r.subcategory_id = $2 OR $2 = ANY(r.also_in) THEN 0 ELSE 1 END,
              ${POPULARITY} DESC
     LIMIT $4`,
    [resource.id, subId, resource.category_id, limit],
  );
  return rows;
}

export async function recordDaily(resourceId, kind) {
  const col = kind === 'click' ? 'clicks' : 'views';
  await query(
    `INSERT INTO resource_daily_stats (resource_id, day, ${col}) VALUES ($1, CURRENT_DATE, 1)
     ON CONFLICT (resource_id, day) DO UPDATE SET ${col} = resource_daily_stats.${col} + 1`,
    [resourceId],
  );
  await query(`UPDATE resources SET ${col} = ${col} + 1 WHERE id = $1`, [resourceId]);
}
