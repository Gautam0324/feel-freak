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

  // 6. Freak Battles table (user_a and user_b JSON columns)
  const [battleRows]: any = await pool.query('SELECT id, user_a, user_b FROM freak_battles');
  let battlesUpdated = 0;
  for (const b of battleRows) {
    let userA = typeof b.user_a === 'string' ? JSON.parse(b.user_a) : b.user_a;
    let userB = typeof b.user_b === 'string' ? JSON.parse(b.user_b) : b.user_b;
    let changed = false;

    if (userA?.avatar && String(userA.avatar).includes('unsplash.com')) {
      userA.avatar = null;
      changed = true;
    }
    if (userB?.avatar && String(userB.avatar).includes('unsplash.com')) {
      userB.avatar = null;
      changed = true;
    }

    if (changed) {
      await pool.query(
        'UPDATE freak_battles SET user_a = ?, user_b = ? WHERE id = ?',
        [JSON.stringify(userA), JSON.stringify(userB), b.id]
      );
      battlesUpdated++;
    }
  }
  console.log(`✅ Cleared Unsplash avatars from ${battlesUpdated} freak battles.`);

  console.log('\n🎉 Unsplash purge completed successfully across all database records!');
  process.exit(0);
}

purgeUnsplashFromDb().catch((err) => {
  console.error('❌ Error purging Unsplash images:', err);
  process.exit(1);
});
