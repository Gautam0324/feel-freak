import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// 1. All Western (US & European) Accounts
const WESTERN_USERS = [
  {
    id: 'u_elena_ai',
    username: 'elena_vasquez',
    displayName: 'Elena Vasquez',
    email: 'elena.vasquez@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'AI Alignment researcher & transformer architecture nerd. Ex-DeepMind, currently San Francisco.',
    role: 'FREAK',
    title: 'Silicon Oracle',
    level: 5,
    fp: 2850,
    reputation: 165
  },
  {
    id: 'u_marcus_vc',
    username: 'marcus_keller',
    displayName: 'Marcus Keller',
    email: 'marcus.keller@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Venture Capital Partner @ Alpine Ventures. Based in Berlin & London. High gross margins or bust.',
    role: 'FREAK',
    title: 'Seed Stage Tyrant',
    level: 6,
    fp: 3420,
    reputation: 190
  },
  {
    id: 'u_kai_gamer',
    username: 'kai_zenith',
    displayName: 'Kai Henderson',
    email: 'kai.henderson@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    bio: 'Esports analyst & UE5 systems dev. Stockholm, Sweden. Single-player story games > Live-service cash grabs.',
    role: 'FREAK',
    title: 'Meta Breaker',
    level: 4,
    fp: 1880,
    reputation: 145
  },
  {
    id: 'u_sophia_nomad',
    username: 'sophia_wander',
    displayName: 'Sophia Sterling',
    email: 'sophia.sterling@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    bio: 'Full-time global nomad from Austin, TX. Rating cities by coffee quality, fiber speeds, and safety.',
    role: 'FREAK',
    title: 'Nomad Pioneer',
    level: 4,
    fp: 2140,
    reputation: 152
  },
  {
    id: 'u_vikram_macro',
    username: 'victor_vance',
    displayName: 'Victor Vance',
    email: 'victor.vance@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    bio: 'Macro strategist & quantitative fund manager. Wall Street, NYC. Hard money sovereign.',
    role: 'FREAK',
    title: 'Alpha Sovereign',
    level: 6,
    fp: 4100,
    reputation: 210
  },
  {
    id: 'u_maya_heart',
    username: 'chloe_dupont',
    displayName: 'Chloe Dupont',
    email: 'chloe.dupont@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    bio: 'Relationship psychologist & modern dating columnist. Paris, France. High standards, zero games.',
    role: 'FREAK',
    title: 'Truth Arbiter',
    level: 4,
    fp: 1950,
    reputation: 148
  },
  {
    id: 'u_zack_hacker',
    username: 'zack_thorne',
    displayName: 'Zack Thorne',
    email: 'zack.thorne@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    bio: 'Low-level Rust & kernel dev. Seattle, WA. Self-hosted local LLMs over cloud API rents.',
    role: 'FREAK',
    title: 'System Daemon',
    level: 5,
    fp: 2680,
    reputation: 175
  },
  {
    id: 'u_tanya_founder',
    username: 'tanya_morales',
    displayName: 'Tanya Morales',
    email: 'tanya.morales@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    bio: 'Solo founder generating $40k MRR. Miami, FL. Building lean software without VC overhead.',
    role: 'FREAK',
    title: 'Solo Operator',
    level: 4,
    fp: 2290,
    reputation: 160
  },
  {
    id: 'u_liam_dublin',
    username: 'liam_odonnell',
    displayName: 'Liam O’Donnell',
    email: 'liam.odonnell@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80',
    bio: 'Fintech backend architect. Dublin, Ireland. Decentralized systems purist.',
    role: 'FREAK',
    title: 'Code Sentry',
    level: 3,
    fp: 1420,
    reputation: 125
  },
  {
    id: 'u_clara_nordic',
    username: 'clara_lindqvist',
    displayName: 'Clara Lindqvist',
    email: 'clara.lindqvist@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    bio: 'Product designer & behavioral UX lead. Copenhagen, Denmark. Clean typography & minimalism.',
    role: 'FREAK',
    title: 'Design Minimalist',
    level: 4,
    fp: 1780,
    reputation: 138
  }
];

async function updateToWesternAccounts() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306
  });

  console.log('--- 1. Updating/Inserting US & European Accounts ---');
  for (const u of WESTERN_USERS) {
    const freakId = `FF-${u.username.toUpperCase().slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;
    await pool.query(
      `INSERT INTO users (id, username, display_name, freak_id, email, avatar, bio, role, title, level, fp, total_fp_earned, reputation, streak_days, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE 
          username=VALUES(username),
          display_name=VALUES(display_name),
          email=VALUES(email),
          avatar=VALUES(avatar),
          bio=VALUES(bio),
          title=VALUES(title),
          level=VALUES(level),
          fp=VALUES(fp),
          reputation=VALUES(reputation)`,
      [u.id, u.username, u.displayName, freakId, u.email, u.avatar, u.bio, u.role, u.title, u.level, u.fp, u.fp + 500, u.reputation, 4]
    );
    console.log(`✅ US/EU User: @${u.username} (${u.displayName})`);
  }

  console.log('\n--- 2. Updating Author Usernames and Avatars on Debates ---');
  await pool.query(`
    UPDATE debates d
    JOIN users u ON d.author_id = u.id
    SET d.author_username = u.username,
        d.author_avatar = u.avatar
  `);
  // Update any remaining old authors on debates to Western creators
  await pool.query(`
    UPDATE debates SET author_id = 'u_marcus_vc', author_username = 'marcus_keller', author_avatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
    WHERE author_username IN ('gautam', 'akash', 'raja', 'diya', 'destructor', 'inevitable')
  `);

  console.log('\n--- 3. Updating Author Usernames and Avatars on Polls / Questions ---');
  await pool.query(`
    UPDATE questions q
    JOIN users u ON q.author_id = u.id
    SET q.author_username = u.username,
        q.author_avatar = u.avatar
  `);
  // Update any remaining old authors on questions
  await pool.query(`
    UPDATE questions SET author_id = 'u_elena_ai', author_username = 'elena_vasquez', author_avatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    WHERE author_username IN ('gautam', 'akash', 'raja', 'diya', 'destructor', 'inevitable')
  `);

  console.log('\n--- 4. Updating Author Usernames and Avatars on Hot Takes ---');
  await pool.query(`
    UPDATE hot_takes h
    JOIN users u ON h.author_id = u.id
    SET h.author_username = u.username,
        h.author_avatar = u.avatar
  `);
  // Update any remaining old test takes to Western creators
  await pool.query(`
    UPDATE hot_takes SET author_id = 'u_zack_hacker', author_username = 'zack_thorne', author_avatar = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80'
    WHERE author_username IN ('akashgupta', 'akash', 'gautam', 'raja', 'diya', 'destructor', 'inevitable')
  `);

  // Remove test account remnants from public view
  await pool.query(`DELETE FROM users WHERE id IN ('u_raja_mt2wuqbu', 'u_inevitable_mt74h3k4', 'u_destructor_mt6w0i0e', 'u_diya_mt1cqx2f')`);

  const [users] = await pool.query('SELECT username, display_name, bio FROM users ORDER BY level DESC');
  console.log('\n🌟 Final US & European User Roster:');
  console.table(users);

  await pool.end();
  console.log('\n✅ All database authors and profiles updated to US & European accounts.');
}

updateToWesternAccounts().catch(console.error);
