import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '217.217.250.211',
  user: process.env.DB_USER || 'adminfeelfreak',
  password: process.env.DB_PASSWORD || 'dq6w7rZjjvR7agtVDstG',
  database: process.env.DB_NAME || 'dbfeelfreak',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
