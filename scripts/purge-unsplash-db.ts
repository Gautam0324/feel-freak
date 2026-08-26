import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

async function purgeUnsplashFromDb() {
  console.log('🧹 Purging all Unsplash image URLs across database tables...');

  // 1. Users table
  const [usersRes]: any = await pool.query(`
    UPDATE users 
    SET avatar = NULL 
    WHERE avatar LIKE '%unsplash.com%'
  `);
  console.log(`✅ Cleared Unsplash avatars from ${usersRes.affectedRows} users.`);

  // 2. Communities table banners
  const [commRes]: any = await pool.query(`
    UPDATE communities 
    SET banner = NULL 
    WHERE banner LIKE '%unsplash.com%'
  `);
  console.log(`✅ Cleared Unsplash banners from ${commRes.affectedRows} communities.`);

  // 3. Debates table
  const [debRes]: any = await pool.query(`
    UPDATE debates 
    SET image_url = NULL 
    WHERE image_url LIKE '%unsplash.com%'
  `);
  console.log(`✅ Cleared Unsplash images from ${debRes.affectedRows} debates.`);

  // 4. Questions table
  const [qRes]: any = await pool.query(`
    UPDATE questions 
    SET image_url = NULL 
    WHERE image_url LIKE '%unsplash.com%'
  `);
  console.log(`✅ Cleared Unsplash images from ${qRes.affectedRows} questions.`);

  // 5. Comments table
  const [comRes]: any = await pool.query(`
    UPDATE comments 
    SET author_avatar = NULL 
    WHERE author_avatar LIKE '%unsplash.com%'
  `);
  console.log(`✅ Cleared Unsplash author avatars from ${comRes.affectedRows} comments.`);

  console.log('\n🎉 Unsplash purge completed successfully across all database records!');
  process.exit(0);
}

purgeUnsplashFromDb().catch((err) => {
  console.error('❌ Error purging Unsplash images:', err);
  process.exit(1);
});
