import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const FIRST_NAMES = [
  'James', 'Oliver', 'Emma', 'Charlotte', 'Noah', 'Liam', 'Sophia', 'Lucas', 'Mia', 'Harper',
  'Ethan', 'Benjamin', 'Amelia', 'Alexander', 'Henry', 'Evelyn', 'Daniel', 'Matthew', 'Ava', 'Scarlett',
  'David', 'Joseph', 'Emily', 'Chloe', 'Samuel', 'Sebastian', 'Grace', 'Zoe', 'Jackson', 'Aiden',
  'Julian', 'Levi', 'Hannah', 'Ella', 'Gabriel', 'Carter', 'Lily', 'Aria', 'Luke', 'Anthony',
  'Isaac', 'Dylan', 'Aubrey', 'Maya', 'Wyatt', 'Andrew', 'Nora', 'Riley', 'Joshua', 'Christopher',
  'Leo', 'Mateo', 'Isla', 'Camila', 'Theodore', 'Caleb', 'Penelope', 'Layla', 'Ryan', 'Asher',
  'Nathan', 'Thomas', 'Victoria', 'Madison', 'Christian', 'Hunter', 'Luna', 'Eleanor', 'Aaron', 'Charles',
  'Adrian', 'Jonathan', 'Stella', 'Hazel', 'Nolan', 'Jeremiah', 'Aurora', 'Savannah', 'Easton', 'Colton',
  'Cameron', 'Carson', 'Audrey', 'Brooklyn', 'Robert', 'Angel', 'Bella', 'Claire', 'Maverick', 'Nicholas',
  'Dominic', 'Jaxson', 'Skylar', 'Lucy', 'Greyson', 'Adam', 'Paisley', 'Everly', 'Ian', 'Austin'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
  'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes',
  'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper',
  'Peterson', 'Bailey', 'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson',
  'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross', 'Foster', 'Jimenez'
];

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'United Arab Emirates'
];

const STANCES = [
  'Tech Accelerationist (e/acc)',
  'Pragmatic Capitalist',
  'Decentralization & Crypto Maxi',
  'Deep Specialist Advocate',
  'Stoic Minimalist & Health Biohacker',
  'Remote Work Nomad',
  'Free Market Enthusiast',
  'AI Realist & Futurist',
  'Value Investor & Compounding Believer',
  'Cinematic & Narrative Purist'
];

const COMMUNITIES = [
  'comm_ai', 'comm_technology', 'comm_startup', 'comm_business', 'comm_money',
  'comm_relationship', 'comm_health_wellness', 'comm_gaming', 'comm_movies_music',
  'comm_automobile', 'comm_travel', 'comm_food', 'comm_life', 'comm_sports',
  'comm_real_estate', 'comm_fashion', 'comm_shoes', 'comm_pet', 'comm_art'
];

async function seed34kUsers() {
  const TARGET_USERS = 34000;
  const BATCH_SIZE = 1000;

  console.log(`🚀 Starting bulk generation of ${TARGET_USERS.toLocaleString()} realistic bot users...`);

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    connectionLimit: 15,
  });

  const [currentCountRows] = await pool.query<any[]>('SELECT COUNT(*) as total FROM users');
  const initialTotal = currentCountRows[0].total;
  console.log(`Current existing users in database: ${initialTotal.toLocaleString()}`);

  const defaultPasswordHash = '$2b$10$hvJcNySNc69NBCfqD/6ZnexWVebtwZMCNTHUXbPHXFl/Z/oFievWS'; // pre-hashed bcrypt password

  let totalInserted = 0;
  const startTime = Date.now();

  for (let b = 0; b < TARGET_USERS; b += BATCH_SIZE) {
    const batchCount = Math.min(BATCH_SIZE, TARGET_USERS - b);
    const rowsValues: any[][] = [];

    for (let i = 0; i < batchCount; i++) {
      const idx = initialTotal + b + i + 1;
      const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const uniqueHex = Math.random().toString(36).substring(2, 7);
      const username = `${fn.toLowerCase()}_${ln.toLowerCase()}_${b + i}_${uniqueHex}`.slice(0, 45);
      const displayName = `${fn} ${ln}`;
      const userId = `u_bot_${Date.now()}_${b + i}_${uniqueHex}`;
      const freakId = `#FF${(1000000 + initialTotal + b + i)}`;
      const email = `${username}@feelfreak.com`;
      const country = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
      const stance = STANCES[Math.floor(Math.random() * STANCES.length)];
      const bio = `Debate Stance: ${stance} 🔥 Ready to debate, predict & vote.`;

      const level = Math.min(10, Math.floor(1 + Math.random() * 6));
      const fp = Math.floor(50 + Math.random() * 1200);
      const reputation = Math.floor(80 + Math.random() * 300);
      const globalRank = idx;

      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${username}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf,c5e1a5`;

      const interests = JSON.stringify({
        TECHNOLOGY: Math.floor(60 + Math.random() * 40),
        BUSINESS: Math.floor(50 + Math.random() * 50),
        FINANCE: Math.floor(50 + Math.random() * 50),
        LIFESTYLE: Math.floor(40 + Math.random() * 50),
        ENTERTAINMENT: Math.floor(40 + Math.random() * 50),
        LIFE: Math.floor(40 + Math.random() * 50),
      });

      // Sample 3 to 6 followed communities
      const shuffledComms = [...COMMUNITIES].sort(() => 0.5 - Math.random());
      const followedComms = JSON.stringify(shuffledComms.slice(0, Math.floor(3 + Math.random() * 4)));

      const stats = JSON.stringify({
        debatesWon: Math.floor(Math.random() * 5),
        debatesParticipated: Math.floor(Math.random() * 12),
        questionsCreated: Math.floor(Math.random() * 3),
        hotTakesCreated: Math.floor(Math.random() * 4),
        predictionsCorrect: Math.floor(Math.random() * 6),
        predictionsTotal: Math.floor(Math.random() * 10),
        upvotesReceived: Math.floor(Math.random() * 50),
        commentsCount: Math.floor(Math.random() * 20),
      });

      const joinedDaysAgo = Math.floor(Math.random() * 60);
      const joinedAt = new Date(Date.now() - joinedDaysAgo * 86400 * 1000).toISOString();
      const lastActiveAt = new Date(Date.now() - Math.floor(Math.random() * 48) * 3600 * 1000).toISOString();

      rowsValues.push([
        userId,
        username,
        displayName,
        freakId,
        email,
        defaultPasswordHash,
        avatar,
        country,
        bio,
        'FREAK',
        level > 5 ? 'Elite Freak' : 'Rookie Freak',
        level > 5 ? 'silver' : 'bronze',
        level,
        fp,
        fp,
        reputation,
        globalRank,
        0,
        Math.floor(1 + Math.random() * 10),
        lastActiveAt,
        joinedAt,
        interests,
        shuffledComms[0],
        stats,
        JSON.stringify(['ach_first_vote']),
        JSON.stringify([]),
        followedComms,
        JSON.stringify([]),
        stance
      ]);
    }

    const query = `
      INSERT INTO users (
        id, username, display_name, freak_id, email, password, avatar, country, bio,
        role, title, frame, level, fp, total_fp_earned, reputation, global_rank,
        rank_delta, streak_days, last_active_date, joined_at, interests,
        favorite_community_id, stats, achievements, following_user_ids,
        following_community_ids, bookmarked_ids, stance_tag
      ) VALUES ?
    `;

    await pool.query(query, [rowsValues]);
    totalInserted += batchCount;

    const progressPct = ((totalInserted / TARGET_USERS) * 100).toFixed(1);
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[${progressPct}%] Inserted ${totalInserted.toLocaleString()}/${TARGET_USERS.toLocaleString()} bots (${elapsedSec}s elapsed)...`);
  }

  const [finalCountRows] = await pool.query<any[]>('SELECT COUNT(*) as total FROM users');
  const finalTotal = finalCountRows[0].total;

  console.log(`\n🎉 SUCCESS! Inserted ${totalInserted.toLocaleString()} bot users.`);
  console.log(`Total users in database now: ${finalTotal.toLocaleString()}`);

  await pool.end();
}

seed34kUsers().catch(err => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
