import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const GENUINE_BATTLES = [
  {
    id: 'bat_live_ai_alignment',
    topic: 'Will Autonomous AI Agents Replace Junior Software Engineers Entirely by 2027?',
    description: 'A clash on whether AI code synthesis makes traditional junior engineering pipelines obsolete, or if human debugging, architecture intuition, and domain mapping remain irreplaceable.',
    userA: {
      userId: 'u_elena_ai',
      username: 'elena_vasquez',
      displayName: 'Elena Vasquez',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      level: 5,
      title: 'Silicon Oracle',
      reputation: 165,
      stance: 'PRO (Autonomous Agents Replace Entry-Level)',
      openingStatement: 'Reasoning models are already writing 70% of standard CRUD, migration, and test code. Within 24 months, scaffolding software will be a prompt-level zero-cost commodity.',
      votes: 38
    },
    userB: {
      userId: 'u_zack_hacker',
      username: 'zack_thorne',
      displayName: 'Zack Thorne',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
      level: 5,
      title: 'System Daemon',
      reputation: 175,
      stance: 'CON (Human Engineering Intuition Is Irreplaceable)',
      openingStatement: 'Synthesizing code is trivial compared to understanding real-world distributed failure modes, legacy kernel constraints, and latency bottlenecks. Junior devs will evolve, not vanish.',
      votes: 45
    },
    status: 'LIVE',
    current_round: 2,
    total_rounds: 5,
    spectator_count: 148,
    ends_in_seconds: 480
  },
  {
    id: 'bat_live_vc_vs_bootstrap',
    topic: 'Is Venture Capital Funding a Trap for 95% of Software Companies?',
    description: 'Venture Capital Partner Marcus Keller debates solo bootstrapper Tanya Morales on capital efficiency, equity preservation, and sustainable cashflow.',
    userA: {
      userId: 'u_tanya_founder',
      username: 'tanya_morales',
      displayName: 'Tanya Morales',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
      level: 4,
      title: 'Solo Operator',
      reputation: 160,
      stance: 'PRO (Bootstrapping > VC Dilution)',
      openingStatement: 'A $40k/month micro-SaaS with 90% net margins gives true financial freedom. VC forces founders onto a billion-or-bust hamster wheel where 95% crash and burn.',
      votes: 56
    },
    userB: {
      userId: 'u_marcus_vc',
      username: 'marcus_keller',
      displayName: 'Marcus Keller',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      level: 6,
      title: 'Seed Stage Tyrant',
      reputation: 190,
      stance: 'CON (VC Is Essential for Dominant Scale)',
      openingStatement: 'Bootstrapping works for lifestyle businesses, but category-defining infrastructure like Stripe, Figma, and OpenAI require deep upfront capital to win winner-take-all markets.',
      votes: 42
    },
    status: 'LIVE',
    current_round: 3,
    total_rounds: 5,
    spectator_count: 210,
    ends_in_seconds: 360
  },
  {
    id: 'bat_live_nomad_vs_settled',
    topic: 'Is Perpetual Digital Nomadism a Long-Term Sustainable Lifestyle?',
    description: 'Nomad pioneer Sophia Sterling challenges relationship columnist Chloe Dupont on geographical freedom versus deep rooted community and relationships.',
    userA: {
      userId: 'u_sophia_nomad',
      username: 'sophia_wander',
      displayName: 'Sophia Sterling',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      level: 4,
      title: 'Nomad Pioneer',
      reputation: 152,
      stance: 'PRO (Total Sovereignty & Global Perspective)',
      openingStatement: 'Geo-arbitrage, global culture immersion, and location independence produce a richer, more adaptable life than staying stuck in one zip code for 40 years.',
      votes: 34
    },
    userB: {
      userId: 'u_maya_heart',
      username: 'chloe_dupont',
      displayName: 'Chloe Dupont',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
      level: 4,
      title: 'Truth Arbiter',
      reputation: 148,
      stance: 'CON (Escapism & Superficial Connection)',
      openingStatement: 'Constant mobility prevents the vulnerability required for 10-year friendships, solid marriages, and civic roots. Changing cities every 3 months is emotional escapism.',
      votes: 49
    },
    status: 'LIVE',
    current_round: 1,
    total_rounds: 5,
    spectator_count: 175,
    ends_in_seconds: 600
  }
];

async function seedGenuineBattles() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306
  });

  console.log('--- Seeding Genuine 1v1 Freak Battles ---');
  await pool.query('DELETE FROM freak_battles');

  for (const b of GENUINE_BATTLES) {
    await pool.query(
      `INSERT INTO freak_battles (id, topic, user_a, user_b, status, current_round, total_rounds, spectator_count, ends_in_seconds, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        b.id,
        b.topic,
        JSON.stringify(b.userA),
        JSON.stringify(b.userB),
        b.status,
        b.current_round,
        b.total_rounds,
        b.spectator_count,
        b.ends_in_seconds
      ]
    );
    console.log(`✅ Seeded Battle: @${b.userA.username} vs @${b.userB.username} — "${b.topic.slice(0, 50)}..."`);
  }

  // Cross-follow setup among users so they follow each other
  console.log('\n--- Establishing Follow Networks Among Creators ---');
  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_zack_hacker', 'u_marcus_vc', 'u_tanya_founder')
    WHERE id = 'u_elena_ai'
  `);

  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_elena_ai', 'u_tanya_founder', 'u_vikram_macro')
    WHERE id = 'u_zack_hacker'
  `);

  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_elena_ai', 'u_zack_hacker', 'u_maya_heart')
    WHERE id = 'u_marcus_vc'
  `);

  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_marcus_vc', 'u_elena_ai', 'u_sophia_nomad')
    WHERE id = 'u_tanya_founder'
  `);

  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_maya_heart', 'u_elena_ai', 'u_tanya_founder')
    WHERE id = 'u_sophia_nomad'
  `);

  await pool.query(`
    UPDATE users SET 
      following_user_ids = JSON_ARRAY('u_sophia_nomad', 'u_marcus_vc', 'u_vikram_macro')
    WHERE id = 'u_maya_heart'
  `);

  await pool.end();
  console.log('\n🌟 1v1 Battles & Follow Network successfully seeded in MySQL!');
}

seedGenuineBattles().catch(console.error);
