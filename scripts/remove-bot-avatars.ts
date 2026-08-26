import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

async function removeBotAvatars() {
  console.log('🔄 Clearing/removing avatar image URLs for bot accounts...');

  // Identify bot users: u_gen_*, u_us_uk_*, or email @feelfreak.com (excluding admin)
  const [result]: any = await pool.query(`
    UPDATE users 
    SET avatar = NULL 
    WHERE (
      id LIKE 'u_gen_%' 
      OR id LIKE 'u_us_uk_%' 
      OR (email LIKE '%@feelfreak.com' AND username != 'admin')
      OR avatar LIKE '%dicebear.com/7.x/bottts%'
    ) AND username != 'admin'
  `);

  console.log(`✅ Cleared avatar images from ${result.affectedRows} bot user records in MySQL database.`);

  // Also clean up any bot avatars stored in posts/comments/debates
  const [commentResult]: any = await pool.query(`
    UPDATE comments
    SET author_avatar = NULL
    WHERE (
      author_id LIKE 'u_gen_%' 
      OR author_id LIKE 'u_us_uk_%' 
      OR author_avatar LIKE '%dicebear.com/7.x/bottts%'
    )
  `);
  console.log(`✅ Cleared avatar images from ${commentResult.affectedRows} bot comment records.`);

  const [debateResult]: any = await pool.query(`
    UPDATE debates
    SET author_avatar = NULL
    WHERE (
      author_id LIKE 'u_gen_%' 
      OR author_id LIKE 'u_us_uk_%' 
      OR author_avatar LIKE '%dicebear.com/7.x/bottts%'
    )
  `);
  console.log(`✅ Cleared avatar images from ${debateResult.affectedRows} bot debate records.`);

  const [questionResult]: any = await pool.query(`
    UPDATE questions
    SET author_avatar = NULL
    WHERE (
      author_id LIKE 'u_gen_%' 
      OR author_id LIKE 'u_us_uk_%' 
      OR author_avatar LIKE '%dicebear.com/7.x/bottts%'
    )
  `);
  console.log(`✅ Cleared avatar images from ${questionResult.affectedRows} bot question records.`);

  const [hotTakeResult]: any = await pool.query(`
    UPDATE hot_takes
    SET author_avatar = NULL
    WHERE (
      author_id LIKE 'u_gen_%' 
      OR author_id LIKE 'u_us_uk_%' 
      OR author_avatar LIKE '%dicebear.com/7.x/bottts%'
    )
  `);
  console.log(`✅ Cleared avatar images from ${hotTakeResult.affectedRows} bot hot take records.`);

  console.log('\n🎉 Bot avatar removal completed successfully without deleting any accounts!');
  process.exit(0);
}

removeBotAvatars().catch((err) => {
  console.error('❌ Error removing bot avatars:', err);
  process.exit(1);
});
