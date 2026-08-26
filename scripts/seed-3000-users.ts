import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// Realistic US & UK first names, surnames, bios, and avatars
const FIRST_NAMES_US = [
  'James', 'Olivia', 'Liam', 'Emma', 'Noah', 'Amelia', 'Oliver', 'Ava', 'Elijah', 'Sophia',
  'Lucas', 'Isabella', 'Mason', 'Mia', 'Ethan', 'Harper', 'Alexander', 'Evelyn', 'Henry', 'Abigail',
  'Sebastian', 'Emily', 'Jack', 'Elizabeth', 'Jackson', 'Mila', 'Logan', 'Ella', 'Owen', 'Avery',
  'Samuel', 'Sofia', 'Wyatt', 'Camila', 'David', 'Aria', 'Carter', 'Scarlett', 'Julian', 'Victoria',
  'Luke', 'Madison', 'Anthony', 'Luna', 'Dylan', 'Grace', 'John', 'Chloe', 'Caleb', 'Penelope',
  'Nathan', 'Layla', 'Isaac', 'Riley', 'Andrew', 'Zoey', 'Joshua', 'Nora', 'Christopher', 'Lily',
  'Mateo', 'Eleanor', 'Leo', 'Hannah', 'Theodore', 'Lillian', 'Ezra', 'Addison', 'Hunter', 'Aubrey',
  'Christian', 'Ellie', 'Ryan', 'Stella', 'Adrian', 'Natalie', 'Thomas', 'Zoe', 'Aaron', 'Leah',
  'Eli', 'Hazel', 'Landon', 'Violet', 'Jonathan', 'Aurora', 'Nolan', 'Savannah', 'Nicholas', 'Audrey',
  'Austin', 'Brooklyn', 'Greyson', 'Bella', 'Easton', 'Claire', 'Jordan', 'Skylar', 'Colton', 'Lucy'
];

const FIRST_NAMES_UK = [
  'Oliver', 'Amelia', 'George', 'Olivia', 'Arthur', 'Isla', 'Noah', 'Ava', 'Muhammad', 'Mia',
  'Leo', 'Ivy', 'Harry', 'Lily', 'Oscar', 'Isabella', 'Archie', 'Rosie', 'Henry', 'Sophia',
  'Charlie', 'Grace', 'Freddie', 'Freya', 'Jack', 'Florence', 'Alfie', 'Emily', 'Theo', 'Ella',
  'Thomas', 'Poppy', 'Finley', 'Evie', 'Edward', 'Phoebe', 'William', 'Daisy', 'Lucas', 'Charlotte',
  'Albie', 'Alice', 'Alexander', 'Sienna', 'Jacob', 'Evelyn', 'Roman', 'Ruby', 'Tommy', 'Sofia',
  'Isaac', 'Chloe', 'Teddy', 'Harper', 'Frankie', 'Willow', 'Louis', 'Millie', 'Max', 'Matilda',
  'Jude', 'Maya', 'Mason', 'Layla', 'Ethan', 'Jessica', 'Harrison', 'Maisie', 'Elijah', 'Hallie',
  'Arlo', 'Eleanor', 'Reuben', 'Esme', 'Sebastian', 'Imogen', 'Toby', 'Penny', 'Rory', 'Eliza',
  'Callum', 'Lola', 'Elliot', 'Thea', 'Hugo', 'Harriet', 'Gabriel', 'Nancy', 'Rupert', 'Bonnie'
];

const LAST_NAMES_US = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
  'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes',
  'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper',
  'Peterson', 'Bailey', 'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson',
  'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes'
];

const LAST_NAMES_UK = [
  'Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Johnson', 'Davies', 'Robinson', 'Wright',
  'Thompson', 'Evans', 'Walker', 'White', 'Roberts', 'Green', 'Hall', 'Thomas', 'Clarke', 'Jackson',
  'Wood', 'Harris', 'Edwards', 'Turner', 'Martin', 'Cooper', 'Hill', 'Ward', 'Hughes', 'Moore',
  'Clark', 'King', 'Harrison', 'Lewis', 'Baker', 'Patel', 'Young', 'Allen', 'Anderson', 'Phillips',
  'Watson', 'Davis', 'Parker', 'Miller', 'Shaw', 'Bennett', 'Price', 'Bell', 'Lee', 'Griffiths',
  'Carter', 'Richardson', 'Marshall', 'Collins', 'Bailey', 'Kelly', 'Morgan', 'Cox', 'Howard', 'Wardle',
  'Simpson', 'Ellis', 'Graham', 'Reid', 'Fisher', 'Mason', 'Russell', 'Owen', 'Murray', 'Fletcher',
  'Gibson', 'Hussain', 'McDonald', 'Pearson', 'Hunt', 'Stevens', 'Reynolds', 'Palmer', 'Robertson', 'Holmes'
];

const REGIONS_US = ['United States'];
const REGIONS_UK = ['United Kingdom'];

const BIOS = [
  'Debate enthusiast & critical thinker. 🎯',
  'Philosophy nerd, tech geek, and espresso lover. ☕',
  'Always ready for a lively argument. Pro vs Con! ⚖️',
  'Fintech fanatic, startup builder, and crypto observer. 🚀',
  'Passionate about AI ethics and human potential. 🤖',
  'Level-headed analyst. Stats & logic over raw emotion. 📊',
  'Curious mind exploring deep life questions. 🧠',
  'Here for high-conviction debates and spicy hot takes. 🌶️',
  'Night owl reading science papers and geopolitics. 🌌',
  'Freak tribe member! Question everything. 💡',
  'Sports fanatic, bookworm, and community debate regular. 🏆',
  'Tech builder & product strategist in the making. 💻'
];

const TITLES = ['Rookie Freak', 'Debate Contender', 'Truth Seeker', 'Opinion Forge', 'Tribal Voice', 'Tactical Thinker', 'Elite Debater'];
const FRAMES = ['bronze', 'silver', 'gold', 'neon', 'cyber', 'crimson'];
const INTERESTS_POOL = ['Technology', 'AI', 'Finance', 'Startups', 'Gaming', 'Debates', 'Fitness', 'Science', 'Culture', 'Philosophy'];
const COMMUNITIES_POOL = ['comm_ai', 'comm_startup', 'comm_money', 'comm_gaming', 'comm_fitness', 'comm_relationships'];

// Unsplash high-quality, verified human portraits
const AVATAR_SEEDS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80'
];

async function seedUsers() {
  console.log('🚀 Starting generation and insertion of 3,000 unique US & UK users...');
  
  // Ensure country column exists in users table
  try {
    const [cols] = await pool.query<any[]>("SHOW COLUMNS FROM users LIKE 'country'");
    if (!cols || cols.length === 0) {
      console.log('Adding country column to users table...');
      await pool.query("ALTER TABLE users ADD COLUMN country VARCHAR(100) DEFAULT 'United States' AFTER avatar");
      console.log('✅ Country column added to users table.');
    }
  } catch (err: any) {
    console.warn('Country column check warning:', err.message);
  }

  const existingUsernames = new Set<string>();
  const existingFreakIds = new Set<string>();
  const [rows] = await pool.query<any[]>('SELECT username, freak_id FROM users');
  for (const r of rows) {
    if (r.username) existingUsernames.add(r.username.toLowerCase());
    if (r.freak_id) existingFreakIds.add(r.freak_id);
  }
  console.log(`ℹ️ Existing users in database: ${existingUsernames.size}`);

  const targetUsersCount = 3000;
  const batchSize = 100;
  let insertedCount = 0;
  let batch: any[] = [];

  for (let i = 1; i <= targetUsersCount; i++) {
    // 55% US, 45% UK distribution
    const isUS = Math.random() < 0.55;
    const country = isUS ? 'United States' : 'United Kingdom';
    const firstNames = isUS ? FIRST_NAMES_US : FIRST_NAMES_UK;
    const lastNames = isUS ? LAST_NAMES_US : LAST_NAMES_UK;

    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const displayName = `${firstName} ${lastName}`;

    // Create a clean, unique username
    let baseUsername = `${firstName.toLowerCase()}_${lastName.toLowerCase()}`.replace(/[^a-z0-9_]/g, '');
    let uniqueNum = Math.floor(1000 + Math.random() * 9000);
    let username = `${baseUsername}_${uniqueNum}`;

    while (existingUsernames.has(username.toLowerCase())) {
      uniqueNum = Math.floor(1000 + Math.random() * 9000);
      username = `${baseUsername}_${uniqueNum}`;
    }
    existingUsernames.add(username.toLowerCase());

    const userId = `u_us_uk_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`;
    
    // Create guaranteed unique freakId
    let freakCode = `${country === 'United States' ? 'US' : 'UK'}-${Math.floor(100000 + Math.random() * 900000)}`;
    let freakId = `FRK-${freakCode}`;
    while (existingFreakIds.has(freakId)) {
      freakCode = `${country === 'United States' ? 'US' : 'UK'}-${Math.floor(100000 + Math.random() * 900000)}`;
      freakId = `FRK-${freakCode}`;
    }
    existingFreakIds.add(freakId);

    const email = `${username}@feelfreak.com`;

    // Pick avatar with Dicebear / Unsplash mix for 100% uniqueness
    const avatar = Math.random() > 0.4
      ? `https://api.dicebear.com/7.x/bottts/svg?seed=${username}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`
      : AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)];

    const bio = BIOS[Math.floor(Math.random() * BIOS.length)];
    const title = TITLES[Math.floor(Math.random() * TITLES.length)];
    const frame = FRAMES[Math.floor(Math.random() * FRAMES.length)];
    const level = Math.floor(1 + Math.random() * 18);
    const fp = level * 120 + Math.floor(Math.random() * 80);
    const totalFp = fp + Math.floor(Math.random() * 300);
    const reputation = Math.floor(100 + Math.random() * 400);
    const streakDays = Math.floor(1 + Math.random() * 25);
    const favCommunity = COMMUNITIES_POOL[Math.floor(Math.random() * COMMUNITIES_POOL.length)];
    const interests = [INTERESTS_POOL[Math.floor(Math.random() * INTERESTS_POOL.length)], INTERESTS_POOL[Math.floor(Math.random() * INTERESTS_POOL.length)]];

    const stats = {
      debatesWon: Math.floor(Math.random() * 15),
      debatesParticipated: Math.floor(2 + Math.random() * 25),
      hotTakesPosted: Math.floor(Math.random() * 10),
      predictionsWon: Math.floor(Math.random() * 8),
      battlesWon: Math.floor(Math.random() * 6),
      accuracyRate: Math.floor(60 + Math.random() * 35)
    };

    const achievements = [
      { id: 'ach_first_vote', name: 'First Vote', icon: '🗳️', unlockedAt: new Date().toISOString() }
    ];

    batch.push([
      userId,
      username,
      displayName,
      freakId,
      email,
      avatar,
      country,
      bio,
      'FREAK',
      title,
      frame,
      level,
      fp,
      totalFp,
      reputation,
      0, // global rank
      0, // rank delta
      streakDays,
      new Date().toISOString().split('T')[0],
      new Date(Date.now() - Math.floor(Math.random() * 60 * 86400000)).toISOString().split('T')[0],
      JSON.stringify(interests),
      favCommunity,
      JSON.stringify(stats),
      JSON.stringify(achievements),
      JSON.stringify([]),
      JSON.stringify([favCommunity]),
      JSON.stringify([])
    ]);

    if (batch.length >= batchSize || i === targetUsersCount) {
      const sql = `
        INSERT INTO users (
          id, username, display_name, freak_id, email, avatar, country, bio, role,
          title, frame, level, fp, total_fp_earned, reputation, global_rank, rank_delta,
          streak_days, last_active_date, joined_at, interests, favorite_community_id,
          stats, achievements, following_user_ids, following_community_ids, bookmarked_ids
        ) VALUES ?
      `;

      await pool.query(sql, [batch]);
      insertedCount += batch.length;
      console.log(`✅ Inserted ${insertedCount} / ${targetUsersCount} US & UK users...`);
      batch = [];
    }
  }

  console.log(`\n🎉 Successfully inserted ${insertedCount} unique US & UK users into MySQL database!`);
  process.exit(0);
}

seedUsers().catch((err: any) => {
  console.error('❌ Error seeding users:');
  console.error('Message:', err.message);
  console.error('Code:', err.code);
  console.error('SQL State:', err.sqlState);
  if (err.sql) console.error('SQL:', err.sql.slice(0, 200));
  process.exit(1);
});
