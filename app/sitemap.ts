import { MetadataRoute } from 'next';
import { pool } from '../backend/db/mysql';

export const dynamic = 'force-dynamic';
export const revalidate = 60; // Refresh sitemap dynamically every 60 seconds

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://feelfreak.com';

  // 1. Core static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/debates`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tribes`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/polls`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/takes`,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/battles`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/leaderboards`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tasks`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    },
  ];

  try {
    // 2. Fetch all Debates dynamically from MySQL (with SEO slugs)
    const [debateRows] = await pool.query<any[]>(`
      SELECT id, slug, created_at, updated_at 
      FROM debates 
      ORDER BY created_timestamp DESC 
      LIMIT 5000
    `);

    const debateRoutes: MetadataRoute.Sitemap = (debateRows || []).map((row) => ({
      url: `${baseUrl}/debates/${row.slug || row.id}`,
      lastModified: row.updated_at ? new Date(row.updated_at) : (row.created_at ? new Date(row.created_at) : new Date()),
      changeFrequency: 'daily',
      priority: 0.9,
    }));

    // 3. Fetch all Tribes / Communities dynamically from MySQL
    const [tribeRows] = await pool.query<any[]>(`
      SELECT slug, updated_at, created_at 
      FROM communities 
      ORDER BY member_count DESC
    `);

    const tribeRoutes: MetadataRoute.Sitemap = (tribeRows || []).map((row) => ({
      url: `${baseUrl}/tribes/${row.slug}`,
      lastModified: row.updated_at ? new Date(row.updated_at) : (row.created_at ? new Date(row.created_at) : new Date()),
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    // 4. Fetch all Questions / Polls dynamically from MySQL (with SEO slugs)
    const [questionRows] = await pool.query<any[]>(`
      SELECT id, slug, created_at 
      FROM questions 
      ORDER BY created_timestamp DESC 
      LIMIT 5000
    `);

    const questionRoutes: MetadataRoute.Sitemap = (questionRows || []).map((row) => ({
      url: `${baseUrl}/polls#${row.slug || row.id}`,
      lastModified: row.created_at ? new Date(row.created_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    // 5. Fetch all Hot Takes dynamically from MySQL
    const [takeRows] = await pool.query<any[]>(`
      SELECT id, created_at 
      FROM hot_takes 
      ORDER BY created_at DESC 
      LIMIT 5000
    `);

    const takeRoutes: MetadataRoute.Sitemap = (takeRows || []).map((row) => ({
      url: `${baseUrl}/takes#${row.id}`,
      lastModified: row.created_at ? new Date(row.created_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    }));

    return [
      ...staticRoutes,
      ...debateRoutes,
      ...tribeRoutes,
      ...questionRoutes,
      ...takeRoutes,
    ];
  } catch (error) {
    console.error('[FeelFreak Sitemap] Error fetching dynamic routes:', error);
    return staticRoutes;
  }
}
