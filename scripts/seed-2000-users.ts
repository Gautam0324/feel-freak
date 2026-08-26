import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// Realistic US & UK first names, surnames, and bios (Avatars are strictly NULL)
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
  'Oliver', 'Amelia', 'George', 'Olivia', 'Arthur', 'Isla', 'Noah', 'Ava', 'Leo', 'Ivy',
  'Harry', 'Lily', 'Oscar', 'Isabella', 'Archie', 'Rosie', 'Henry', 'Sophia', 'Charlie', 'Grace',
  'Freddie', 'Freya', 'Jack', 'Florence', 'Alfie', 'Emily', 'Theo', 'Ella', 'Thomas', 'Poppy',
  'Finley', 'Evie', 'Edward', 'Phoebe', 'William', 'Daisy', 'Lucas', 'Charlotte', 'Albie', 'Alice',
  'Alexander', 'Sienna', 'Jacob', 'Evelyn', 'Roman', 'Ruby', 'Tommy', 'Sofia', 'Isaac', 'Chloe',
  'Teddy', 'Harper', 'Frankie', 'Willow', 'Louis', 'Millie', 'Max', 'Matilda', 'Jude', 'Maya',
  'Mason', 'Layla', 'Ethan', 'Jessica', 'Harrison', 'Maisie', 'Elijah', 'Hallie', 'Arlo', 'Eleanor',
  'Reuben', 'Esme', 'Sebastian', 'Imogen', 'Toby', 'Penny', 'Rory', 'Eliza', 'Callum', 'Lola',
  'Elliot', 'Thea', 'Hugo', 'Harriet', 'Gabriel', 'Nancy', 'Rupert', 'Bonnie', 'Jasper', 'Beatrice'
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
  'Clark', 'King', 'Harrison', 'Lewis', 'Baker', 'Young', 'Allen', 'Anderson', 'Phillips', 'Watson',
  'Davis', 'Parker', 'Miller', 'Shaw', 'Bennett', 'Price', 'Bell', 'Lee', 'Griffiths', 'Carter',
  'Richardson', 'Marshall', 'Collins', 'Bailey', 'Kelly', 'Morgan', 'Cox', 'Howard', 'Wardle', 'Simpson',
  'Ellis', 'Graham', 'Reid', 'Fisher', 'Mason', 'Russell', 'Owen', 'Murray', 'Fletcher', 'Gibson',
  'McDonald', 'Pearson', 'Hunt', 'Stevens', 'Reynolds', 'Palmer', 'Robertson', 'Holmes', 'Barnes', 'Knight'
];

const BIOS = [
  'Debate enthusiast & critical thinker. 🎯',
  'Philosophy nerd, tech geek, and espresso lover. ☕',
  'Always ready for a lively argument. Pro vs Con! ⚖️',
  'AI researcher & startup follower. 🚀',
  'Macroeconomics, finance, and global markets enthusiast. 📈',
  'Questioning everything with logic and first principles. 🧠',
  'Full-time builder, part-time debater. 💻',
  'Curious mind exploring ethics, science, and the future. 🌌',
  'Sports fanatic, data analyst, and avid reader. 📊',
  'Here for the spicy hot takes and high conviction polls. 🔥',
  'Deep thinker with high conviction and respectful disagreement. 🏛️',
  'Culture critic and essayist. Keeping it authentic. ✍️',
  'Passionate about truth, reason, and structured discourse. 🎙️',
  'Consensus challenger. I love steel-manning both sides. 🛡️',
  'Living at the intersection of psychology and technology. 🌐'
];

const TITLES = [
  'Master Debater', 'Conviction Knight', 'Grand Orator', 'Tribal Elder',
  'Logic Strategist', 'Rhetoric Sage', 'Freak Prodigy', 'Arena Champion',
  'Truth Seeker', 'Dialectic Master', 'Consensus Breaker', 'Apex Thinker'
];

const COMMUNITIES = ['comm_ai', 'comm_money', 'comm_startup', 'comm_relationship', 'comm_gaming', 'comm_travel'];

async function seed2000Users() {
  console.log('🚀 Seeding 2,000 unique realistic US and UK users into FeelFreak MySQL database...');

  const usedUsernames = new Set<string>();
  const usedFreakIds = new Set<string>();
  const [existingUserRows]: any = await pool.query('SELECT username, freak_id FROM users');
  for (const r of existingUserRows) {
    if (r.username) usedUsernames.add(r.username.toLowerCase());
    if (r.freak_id) usedFreakIds.add(r.freak_id);
  }

  const USERS_TO_CREATE = 2000;
  const usersBatch: any[] = [];
  const timestamp = Date.now();

  for (let i = 0; i < USERS_TO_CREATE; i++) {
    const isUS = i % 2 === 0;
    const country = isUS ? 'United States' : 'United Kingdom';
    const firstList = isUS ? FIRST_NAMES_US : FIRST_NAMES_UK;
    const lastList = isUS ? LAST_NAMES_US : LAST_NAMES_UK;

    const firstName = firstList[Math.floor(Math.random() * firstList.length)];
    const lastName = lastList[Math.floor(Math.random() * lastList.length)];
    const displayName = `${firstName} ${lastName}`;

    let username = '';
    let suffix = Math.floor(1000 + Math.random() * 9000);
    do {
      username = `${firstName.toLowerCase()}_${lastName.toLowerCase()}_${suffix}`;
      suffix++;
    } while (usedUsernames.has(username.toLowerCase()));

    usedUsernames.add(username.toLowerCase());

    let freakId = '';
    let fNum = Math.floor(100000 + Math.random() * 900000);
    do {
      freakId = `FRK-${isUS ? 'US' : 'UK'}-${fNum}`;
      fNum++;
    } while (usedFreakIds.has(freakId));

    usedFreakIds.add(freakId);

    const id = `u_us_uk_${i + 1}_${timestamp}`;
    const email = `${username}@feelfreak.com`;
    const passwordHash = '$2b$10$eWkZ0B5w2y5k5P6sQ5y5k.gZ0B5w2y5k5P6sQ5y5k.gZ0B5w2y5k5'; // Standard bcrypt placeholder
    const bio = BIOS[Math.floor(Math.random() * BIOS.length)];
    const fp = Math.floor(150 + Math.random() * 3200);
    const level = Math.min(12, Math.max(1, Math.floor(fp / 250) + 1));
    const title = TITLES[Math.floor(Math.random() * TITLES.length)];
    const winStreak = Math.floor(Math.random() * 9);
    const streakDays = Math.floor(1 + Math.random() * 45);

    const totalFp = fp + Math.floor(Math.random() * 500);
    const reputation = Math.floor(fp * 0.85);
    const interests = ['Technology', 'Philosophy', 'Business', 'Finance'];
    const favCommunity = COMMUNITIES[Math.floor(Math.random() * COMMUNITIES.length)];
    const stats = {
      debatesWon: winStreak + Math.floor(Math.random() * 15),
      debatesLost: Math.floor(Math.random() * 8),
      winRate: Math.floor(55 + Math.random() * 35),
      argumentsSubmitted: Math.floor(10 + Math.random() * 80),
      takesCreated: Math.floor(5 + Math.random() * 30),
      predictionsWon: Math.floor(2 + Math.random() * 15),
      tribalInfluenceScore: Math.floor(100 + Math.random() * 900)
    };
    const achievements = [
      { id: 'first_conviction', title: 'First Blood', description: 'Cast your first conviction vote', icon: '🎯', unlockedAt: new Date().toISOString() }
    ];

    usersBatch.push([
      id,
      username,
      displayName,
      freakId,
      email,
      null, // avatar strictly NULL
      country,
      bio,
      'FREAK',
      title,
      'DEFAULT',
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
  }

  // Insert in efficient multi-row chunks
  const CHUNK_SIZE = 250;
  let inserted = 0;

  for (let i = 0; i < usersBatch.length; i += CHUNK_SIZE) {
    const chunk = usersBatch.slice(i, i + CHUNK_SIZE);
    await pool.query(
      `INSERT INTO users (
        id, username, display_name, freak_id, email, avatar, country, bio, role,
        title, frame, level, fp, total_fp_earned, reputation, global_rank, rank_delta,
        streak_days, last_active_date, joined_at, interests, favorite_community_id,
        stats, achievements, following_user_ids, following_community_ids, bookmarked_ids
      ) VALUES ?`,
      [chunk]
    );
    inserted += chunk.length;
    console.log(`✅ Seeded ${inserted} / ${USERS_TO_CREATE} US & UK users...`);
  }

  const [countRes]: any = await pool.query('SELECT COUNT(*) as total FROM users');
  console.log(`\n🎉 Success! Total registered users in database is now: ${countRes[0].total}`);
  process.exit(0);
}

seed2000Users().catch((err: any) => {
  console.error('❌ Error seeding 2000 users:');
  console.error('Message:', err.message);
  console.error('Code:', err.code);
  console.error('SQL State:', err.sqlState);
  if (err.sql) console.error('SQL:', err.sql.slice(0, 300));
  process.exit(1);
});
