import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// ==========================================
// 1. CULTURALLY RICH NAME POOLS
// ==========================================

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
  'Austin', 'Brooklyn', 'Greyson', 'Bella', 'Easton', 'Claire', 'Jordan', 'Skylar', 'Colton', 'Lucy',
  'Marcus', 'Elena', 'Miles', 'Maya', 'Jamal', 'Elena', 'Xavier', 'Kinsley', 'Damian', 'Naomi',
  'Dominic', 'Aaliyah', 'Kayden', 'Delilah', 'Micah', 'Genesis', 'Vincent', 'Madelyn', 'Weston', 'Autumn'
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
  'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross', 'Foster', 'Jimenez'
];

const FIRST_NAMES_UK = [
  'Oliver', 'Amelia', 'George', 'Isla', 'Arthur', 'Ava', 'Noah', 'Mia', 'Leo', 'Ivy',
  'Harry', 'Lily', 'Oscar', 'Isabella', 'Archie', 'Rosie', 'Henry', 'Sophia', 'Charlie', 'Grace',
  'Freddie', 'Freya', 'Jack', 'Florence', 'Alfie', 'Emily', 'Theo', 'Ella', 'Thomas', 'Poppy',
  'Finley', 'Evie', 'Edward', 'Phoebe', 'William', 'Daisy', 'Lucas', 'Charlotte', 'Albie', 'Alice',
  'Alexander', 'Sienna', 'Jacob', 'Evelyn', 'Roman', 'Ruby', 'Tommy', 'Sofia', 'Isaac', 'Chloe',
  'Teddy', 'Harper', 'Frankie', 'Willow', 'Louis', 'Millie', 'Max', 'Matilda', 'Jude', 'Maya',
  'Mason', 'Layla', 'Ethan', 'Jessica', 'Harrison', 'Maisie', 'Elijah', 'Hallie', 'Arlo', 'Eleanor',
  'Reuben', 'Esme', 'Sebastian', 'Imogen', 'Toby', 'Penny', 'Rory', 'Eliza', 'Callum', 'Lola',
  'Elliot', 'Thea', 'Hugo', 'Harriet', 'Gabriel', 'Nancy', 'Rupert', 'Bonnie', 'Jasper', 'Zara',
  'Finn', 'Clara', 'Rowan', 'Ottilie', 'Felix', 'Beatrice', 'Dexter', 'Margot', 'Soren', 'Penelope'
];

const LAST_NAMES_UK = [
  'Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Johnson', 'Davies', 'Robinson', 'Wright',
  'Thompson', 'Evans', 'Walker', 'White', 'Roberts', 'Green', 'Hall', 'Thomas', 'Clarke', 'Jackson',
  'Wood', 'Harris', 'Edwards', 'Turner', 'Martin', 'Cooper', 'Hill', 'Ward', 'Hughes', 'Moore',
  'Clark', 'King', 'Harrison', 'Lewis', 'Baker', 'Patel', 'Young', 'Allen', 'Anderson', 'Phillips',
  'Watson', 'Davis', 'Parker', 'Miller', 'Shaw', 'Bennett', 'Price', 'Bell', 'Lee', 'Griffiths',
  'Carter', 'Richardson', 'Marshall', 'Collins', 'Bailey', 'Kelly', 'Morgan', 'Cox', 'Howard', 'Wardle',
  'Simpson', 'Ellis', 'Graham', 'Reid', 'Fisher', 'Mason', 'Russell', 'Owen', 'Murray', 'Fletcher',
  'Gibson', 'Hussain', 'McDonald', 'Pearson', 'Hunt', 'Stevens', 'Reynolds', 'Palmer', 'Robertson', 'Holmes',
  'Barker', 'Chambers', 'Barrett', 'Elliott', 'Higgins', 'Knight', 'Walsh', 'Sinclair', 'Fowler', 'Holloway'
];

const FIRST_NAMES_UAE = [
  'Rashid', 'Fatima', 'Zayed', 'Mariam', 'Tariq', 'Noura', 'Hamdan', 'Aisha', 'Mansoor', 'Reem',
  'Khalid', 'Sara', 'Sultan', 'Hessa', 'Omar', 'Layla', 'Saeed', 'Salama', 'Ali', 'Dana',
  'Mohammed', 'Shaikha', 'Abdullah', 'Maryam', 'Ahmed', 'Latifa', 'Fahad', 'Mahra', 'Yousef', 'Hind',
  'Nasser', 'Moza', 'Salem', 'Alia', 'Butti', 'Meera', 'Majid', 'Jawaher', 'Obaid', 'Shamma',
  'Hamad', 'Afra', 'Bader', 'Mira', 'Saif', 'Ghalia', 'Mubarak', 'Rawda', 'Faisal', 'Zahra',
  'Khalfan', 'Lamya', 'Marwan', 'Badriya', 'Adel', 'Shurooq', 'Humaid', 'Noor', 'Jassim', 'Abeer',
  'Ibrahim', 'Munira', 'Taimur', 'Farida', 'Hazza', 'Rowan', 'Bilal', 'Maytha', 'Zubair', 'Rawan',
  'Kareem', 'Suhaila', 'Harib', 'Ghaya', 'Tamim', 'Lulwa', 'Bassam', 'Lubna', 'Farooq', 'Mona'
];

const LAST_NAMES_UAE = [
  'Al Nuaimi', 'Al Mazrouei', 'Al Mansoori', 'Al Zaabi', 'Al Shamsi', 'Al Marzouqi', 'Al Falasi', 'Al Maktoum',
  'Al Kaabi', 'Al Qasimi', 'Al Suwaidi', 'Al Blooshi', 'Al Dhaheri', 'Al Ketbi', 'Al Ameri', 'Al Mehairi',
  'Al Rumaithi', 'Al Muhairi', 'Al Shehhi', 'Al Hosani', 'Al Qubaisi', 'Al Ali', 'Al Hashimi', 'Al Hammadi',
  'Al Ghafli', 'Al Awadhi', 'Al Zarooni', 'Al Matrooshi', 'Al Tayer', 'Al Naboodah', 'Al Ghurair', 'Al Rostamani',
  'Al Fardan', 'Al Majid', 'Al Habtoor', 'Al Futtaim', 'Al Yousuf', 'Al Balooshi', 'Al Murr', 'Al Serkal',
  'Al Kutbi', 'Al Romaithi', 'Al Darmaki', 'Al Hameli', 'Al Neyadi', 'Al Shams', 'Al Badwawi', 'Al Sharhan',
  'Al Tunaiji', 'Al Khaili', 'Al Menhali', 'Al Ahbabi', 'Al Badi', 'Al Falasi', 'Al Qassimi', 'Al Mualla'
];

const FIRST_NAMES_ZA = [
  'Thabo', 'Sipho', 'Lerato', 'Nandi', 'Johan', 'Anika', 'Pieter', 'Zola', 'Kabelo', 'Nomvula',
  'Charl', 'Thandi', 'Sibusiso', 'Mpho', 'Bongani', 'Liam', 'Tshepo', 'Willem', 'Keisha', 'Lungile',
  'Neo', 'Ayanda', 'Jannie', 'Busisiwe', 'Kagiso', 'Mandla', 'Francois', 'Zanele', 'Bheki', 'Refilwe',
  'Simphiwe', 'Chantal', 'Lwazi', 'Sindi', 'Andile', 'Hendrik', 'Gugulethu', 'Danie', 'Lindelani', 'Mia',
  'Khanyisile', 'Jaco', 'Lindiwe', 'Morné', 'Sizwe', 'Danielle', 'Themba', 'Palesa', 'Riaan', 'Zinhle',
  'Bandile', 'Karabo', 'Stefan', 'Dudu', 'Vusi', 'Naledi', 'Wessel', 'Lebo', 'Teboho', 'Bianca',
  'Unathi', 'Herman', 'Nosipho', 'Muzi', 'Zandile', 'Schalk', 'Siyabonga', 'Elize', 'Kgotso', 'Marilize'
];

const LAST_NAMES_ZA = [
  'Ndlovu', 'Dlamini', 'Van der Merwe', 'Khumalo', 'Botha', 'Sithole', 'Van Niekerk', 'Mokoena', 'Du Plessis', 'Zuma',
  'Venter', 'Mabaso', 'Coetzee', 'Nkosi', 'Nel', 'Buthelezi', 'Fourie', 'Mthembu', 'Pretorius', 'Cele',
  'Steyn', 'Mkhize', 'Louw', 'Khoza', 'Smit', 'Ngcobo', 'Joubert', 'Mahlangu', 'Marais', 'Bhengu',
  'Meyer', 'Chauke', 'Kruger', 'Radebe', 'De Villiers', 'Maseko', 'Le Roux', 'Baloyi', 'Van Zyl', 'Sibiya',
  'Du Toit', 'Mabunda', 'Swanepoel', 'Zungu', 'Snyman', 'Nxumalo', 'Oosthuizen', 'Mhlongo', 'Prinsloo', 'Shabalala',
  'Erasmus', 'Gumede', 'Van Wyk', 'Mbatha', 'Scholtz', 'Kekana', 'Malan', 'Hlongwane', 'Grobler', 'Makhanya'
];

// ==========================================
// 2. BIOS & REGIONAL TOUCHES
// ==========================================

const BIOS_GLOBAL = [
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
  'Tech builder & product strategist in the making. 💻',
  'Always looking for new perspectives and unconventional angles. 🔮',
  'Macroeconomics, venture capital, and deep futurism. 📈',
  'Civic tech advocate & public discourse enthusiast. 🏛️',
  'Believer in decentralized thought and fearless exploration. 🌐',
  'Data science nerd, gamer, and weekend chess strategist. ♟️',
  'Bridging innovation, human culture, and tech debates. ⚡',
  'Voice of reason in an era of noise. Convince me otherwise. 🎙️',
  'Zero tolerance for echo chambers. Give me genuine pushback! 🔥'
];

const TITLES = [
  'Rookie Freak', 'Debate Contender', 'Truth Seeker', 'Opinion Forge',
  'Tribal Voice', 'Tactical Thinker', 'Elite Debater', 'Grand Strategist',
  'Logic Warden', 'Arena Champion'
];

const FRAMES = ['bronze', 'silver', 'gold', 'neon', 'cyber', 'crimson', 'emerald', 'obsidian'];
const INTERESTS_POOL = ['Technology', 'AI', 'Finance', 'Startups', 'Gaming', 'Debates', 'Fitness', 'Science', 'Culture', 'Philosophy', 'Geopolitics', 'Crypto', 'Space'];
const COMMUNITIES_POOL = ['comm_ai', 'comm_startup', 'comm_money', 'comm_gaming', 'comm_fitness', 'comm_relationships'];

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
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&h=256&q=80'
];

interface TargetRegion {
  name: string;
  code: string;
  count: number;
  firstNames: string[];
  lastNames: string[];
}

async function seed10kUsers() {
  console.log('🌟 ======================================================================');
  console.log('🚀 SEEDING 10,000 REALISTIC USERS (UK, UAE, SOUTH AFRICA, AND US)');
  console.log('🌟 ======================================================================\n');

  // Ensure country column exists
  try {
    const [cols] = await pool.query<any[]>("SHOW COLUMNS FROM users LIKE 'country'");
    if (!cols || cols.length === 0) {
      console.log('Adding country column to users table...');
      await pool.query("ALTER TABLE users ADD COLUMN country VARCHAR(100) DEFAULT 'United States' AFTER avatar");
      console.log('✅ Country column added.');
    }
  } catch (err: any) {
    console.warn('Country column check:', err.message);
  }

  // Preload existing usernames and freak IDs to ensure zero duplicate collisions
  console.log('🔍 Reading existing usernames & freak IDs from database...');
  const existingUsernames = new Set<string>();
  const existingFreakIds = new Set<string>();
  const [existingRows] = await pool.query<any[]>('SELECT username, freak_id FROM users');
  for (const r of existingRows) {
    if (r.username) existingUsernames.add(r.username.toLowerCase());
    if (r.freak_id) existingFreakIds.add(r.freak_id);
  }
  console.log(`ℹ️ Existing users in database: ${existingUsernames.size.toLocaleString()}\n`);

  const regions: TargetRegion[] = [
    {
      name: 'United Kingdom',
      code: 'UK',
      count: 2500,
      firstNames: FIRST_NAMES_UK,
      lastNames: LAST_NAMES_UK
    },
    {
      name: 'United Arab Emirates',
      code: 'AE',
      count: 2500,
      firstNames: FIRST_NAMES_UAE,
      lastNames: LAST_NAMES_UAE
    },
    {
      name: 'South Africa',
      code: 'ZA',
      count: 2500,
      firstNames: FIRST_NAMES_ZA,
      lastNames: LAST_NAMES_ZA
    },
    {
      name: 'United States',
      code: 'US',
      count: 2500,
      firstNames: FIRST_NAMES_US,
      lastNames: LAST_NAMES_US
    }
  ];

  const totalTarget = regions.reduce((sum, r) => sum + r.count, 0);
  console.log(`🎯 Target total new users: ${totalTarget.toLocaleString()}`);
  regions.forEach(r => console.log(`   - ${r.name} (${r.code}): ${r.count.toLocaleString()} users`));
  console.log('\n⏳ Generating users and inserting in optimized database batches...');

  const batchSize = 250;
  let totalInserted = 0;

  for (const region of regions) {
    console.log(`\n📦 Processing region: ${region.name} (${region.count.toLocaleString()} users)...`);
    let regionBatch: any[] = [];
    let regionInserted = 0;

    for (let i = 1; i <= region.count; i++) {
      const firstName = region.firstNames[Math.floor(Math.random() * region.firstNames.length)];
      const lastName = region.lastNames[Math.floor(Math.random() * region.lastNames.length)];
      const displayName = `${firstName} ${lastName}`;

      // Generate a clean, unique username
      let sanitizedFirst = firstName.toLowerCase().replace(/[^a-z0-9]/g, '');
      let sanitizedLast = lastName.toLowerCase().replace(/[^a-z0-9]/g, '');
      let uniqueNum = Math.floor(1000 + Math.random() * 90000);
      let username = `${sanitizedFirst}_${sanitizedLast}_${uniqueNum}`;

      while (existingUsernames.has(username.toLowerCase())) {
        uniqueNum = Math.floor(1000 + Math.random() * 90000);
        username = `${sanitizedFirst}_${sanitizedLast}_${uniqueNum}`;
      }
      existingUsernames.add(username.toLowerCase());

      const userId = `u_${region.code.toLowerCase()}_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`;

      // Generate unique Freak ID (e.g. FRK-UK-102938, FRK-AE-492019, FRK-ZA-849201, FRK-US-294019)
      let freakCode = `${region.code}-${Math.floor(100000 + Math.random() * 900000)}`;
      let freakId = `FRK-${freakCode}`;
      while (existingFreakIds.has(freakId)) {
        freakCode = `${region.code}-${Math.floor(100000 + Math.random() * 900000)}`;
        freakId = `FRK-${freakCode}`;
      }
      existingFreakIds.add(freakId);

      const email = `${username}@feelfreak.com`;

      // Unique Avatar with Dicebear + Unsplash mix
      const avatarStyle = Math.random();
      let avatar: string;
      if (avatarStyle > 0.4) {
        avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf,c5e1a5`;
      } else if (avatarStyle > 0.15) {
        avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
      } else {
        avatar = AVATAR_SEEDS[Math.floor(Math.random() * AVATAR_SEEDS.length)];
      }

      const bio = BIOS_GLOBAL[Math.floor(Math.random() * BIOS_GLOBAL.length)];
      const title = TITLES[Math.floor(Math.random() * TITLES.length)];
      const frame = FRAMES[Math.floor(Math.random() * FRAMES.length)];
      const level = Math.floor(1 + Math.random() * 25);
      const fp = level * 140 + Math.floor(Math.random() * 120);
      const totalFp = fp + Math.floor(Math.random() * 450);
      const reputation = Math.floor(100 + Math.random() * 600);
      const streakDays = Math.floor(1 + Math.random() * 30);
      const favCommunity = COMMUNITIES_POOL[Math.floor(Math.random() * COMMUNITIES_POOL.length)];
      
      const interest1 = INTERESTS_POOL[Math.floor(Math.random() * INTERESTS_POOL.length)];
      let interest2 = INTERESTS_POOL[Math.floor(Math.random() * INTERESTS_POOL.length)];
      if (interest1 === interest2) {
        interest2 = INTERESTS_POOL[(INTERESTS_POOL.indexOf(interest1) + 1) % INTERESTS_POOL.length];
      }
      const interests = [interest1, interest2];

      const stats = {
        debatesWon: Math.floor(Math.random() * 20),
        debatesParticipated: Math.floor(3 + Math.random() * 35),
        hotTakesPosted: Math.floor(Math.random() * 15),
        predictionsWon: Math.floor(Math.random() * 12),
        battlesWon: Math.floor(Math.random() * 10),
        accuracyRate: Math.floor(62 + Math.random() * 34)
      };

      const achievements = [
        { id: 'ach_first_vote', name: 'First Vote', icon: '🗳️', unlockedAt: new Date().toISOString() },
        ...(level > 5 ? [{ id: 'ach_level_5', name: 'Debate Contender', icon: '🔥', unlockedAt: new Date().toISOString() }] : []),
        ...(stats.debatesWon > 5 ? [{ id: 'ach_top_gun', name: 'High Conviction', icon: '⚡', unlockedAt: new Date().toISOString() }] : [])
      ];

      const daysAgoJoined = Math.floor(Math.random() * 90);
      const joinedDate = new Date(Date.now() - daysAgoJoined * 86400000).toISOString().split('T')[0];
      const lastActiveDaysAgo = Math.floor(Math.random() * 7);
      const lastActiveDate = new Date(Date.now() - lastActiveDaysAgo * 86400000).toISOString().split('T')[0];

      regionBatch.push([
        userId,
        username,
        displayName,
        freakId,
        email,
        avatar,
        region.name,
        bio,
        'FREAK',
        title,
        frame,
        level,
        fp,
        totalFp,
        reputation,
        0, // global rank (recomputed after all inserts)
        0, // rank delta
        streakDays,
        lastActiveDate,
        joinedDate,
        JSON.stringify(interests),
        favCommunity,
        JSON.stringify(stats),
        JSON.stringify(achievements),
        JSON.stringify([]),
        JSON.stringify([favCommunity]),
        JSON.stringify([])
      ]);

      if (regionBatch.length >= batchSize || i === region.count) {
        const sql = `
          INSERT INTO users (
            id, username, display_name, freak_id, email, avatar, country, bio, role,
            title, frame, level, fp, total_fp_earned, reputation, global_rank, rank_delta,
            streak_days, last_active_date, joined_at, interests, favorite_community_id,
            stats, achievements, following_user_ids, following_community_ids, bookmarked_ids
          ) VALUES ?
        `;

        await pool.query(sql, [regionBatch]);
        regionInserted += regionBatch.length;
        totalInserted += regionBatch.length;
        console.log(`   ⚡ [${region.code}] Inserted ${regionInserted.toLocaleString()} / ${region.count.toLocaleString()} users (Total: ${totalInserted.toLocaleString()} / ${totalTarget.toLocaleString()})...`);
        regionBatch = [];
      }
    }
  }

  // Update global_rank across all users in the system
  console.log('\n🏆 Recomputing and updating global leaderboard ranks for all users...');
  await pool.query(`
    UPDATE users u
    JOIN (
      SELECT id, ROW_NUMBER() OVER (ORDER BY reputation DESC, total_fp_earned DESC) as new_rank
      FROM users
    ) ranked ON u.id = ranked.id
    SET u.global_rank = ranked.new_rank
  `);
  console.log('✅ Global ranks recomputed successfully.');

  // Fetch breakdown of total users by country
  const [countryStats] = await pool.query<any[]>(`
    SELECT country, COUNT(*) as count 
    FROM users 
    GROUP BY country 
    ORDER BY count DESC
  `);
  const [totalRows] = await pool.query<any[]>('SELECT COUNT(*) as total FROM users');

  console.log('\n📊 ======================================================================');
  console.log(`🎉 COMPLETED: ${totalInserted.toLocaleString()} USERS SUCCESSFULLY SEEDED!`);
  console.log('======================================================================');
  console.log(`🌍 Total Platform Users in Database: ${totalRows[0].total.toLocaleString()}\n`);
  console.log('📈 Breakdown by Country:');
  for (const row of countryStats) {
    console.log(`   - ${row.country || 'Global'}: ${row.count.toLocaleString()} users`);
  }
  console.log('======================================================================\n');

  process.exit(0);
}

seed10kUsers().catch((err: any) => {
  console.error('❌ Error executing 10k user seed:');
  console.error(err);
  process.exit(1);
});
