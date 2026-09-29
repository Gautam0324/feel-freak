import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const pool = mysql.createPool({
  host: requireEnv('DB_HOST'),
  user: requireEnv('DB_USER'),
  password: requireEnv('DB_PASSWORD'),
  database: requireEnv('DB_NAME'),
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Auto-patch schema on startup so manual SQL migration is never needed
(async function autoPatchSchema() {
  try {
    await pool.query('ALTER TABLE debates MODIFY COLUMN side_a TEXT NOT NULL, MODIFY COLUMN side_b TEXT NOT NULL');
    console.log('[FeelFreak DB] Auto-patch: debates (side_a, side_b) set to TEXT.');
  } catch (err: any) {
    // Ignore if table doesn't exist yet or already altered
  }
})();
