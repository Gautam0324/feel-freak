import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const INITIAL_COMMUNITIES = [
  {
    id: 'comm_ai',
    name: 'AI Freaks',
    slug: 'ai-freaks',
    tagline: 'The frontiers of machine intelligence, AGI debates & synthetic culture.',
    description: 'Debating whether silicon will surpass carbon, neural architectures, AI ethics, and developer automation.',
    icon: '🤖',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    category: 'Technology',
    member_count: 1,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Cite your benchmark claims', 'Respect differing philosophical frameworks', 'No low-effort hype']),
    is_verified: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'comm_startup',
    name: 'Startup Freaks',
    slug: 'startup-freaks',
    tagline: 'Bootstrapping, VC war stories, product bets and founder realities.',
    description: 'Zero fluff discussions on PMF, churn, dilution, burn rates, and building durable software companies.',
    icon: '🚀',
    banner: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=80',
    category: 'Business',
    member_count: 1,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Disclose financial ties when discussing products', 'Constructive critique over blind praise']),
    is_verified: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'comm_gaming',
    name: 'Gaming Freaks',
    slug: 'gaming-freaks',
    tagline: 'Mechanics, esports metas, microtransactions and console tribalism.',
    description: 'Where true gamers clash over GOTY contenders, engine physics, speedruns, and anti-consumer practices.',
    icon: '🎮',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    category: 'Entertainment',
    member_count: 1,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Spoiler tags mandatory', 'Healthy banter allowed']),
    is_verified: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'comm_money',
    name: 'Money Freaks',
    slug: 'money-freaks',
    tagline: 'Macroeconomics, wealth building, crypto vs real estate, and lifestyle inflation.',
    description: 'Raw takes on asset allocation, market psychology, inflation hedges, and financial sovereignty.',
    icon: '💰',
    banner: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    category: 'Finance',
    member_count: 1,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Not financial advice', 'Back claims with evidence']),
    is_verified: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'comm_travel',
    name: 'Travel Freaks',
    slug: 'travel-freaks',
    tagline: 'Nomad hubs, authentic culture vs tourist traps, luxury vs gritty backpacking.',
    description: 'Debating the ethics of geo-arbitrage, best nomad cities, airline loyalty points, and hidden gems.',
    icon: '✈️',
    banner: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
    category: 'Lifestyle',
    member_count: 0,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Respect local cultures', 'Provide exact pricing context']),
    is_verified: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'comm_relationship',
    name: 'Relationship Freaks',
    slug: 'relationship-freaks',
    tagline: 'Modern dating dynamics, phone password sharing, prenups, and friendship boundaries.',
    description: 'Hard truths and psychological deep dives into modern love, expectations, boundaries, and communication.',
    icon: '❤️',
    banner: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80',
    category: 'Life',
    member_count: 0,
    captain_id: 'u_gautam_mt12rnku',
    monitor_ids: JSON.stringify([]),
    rules: JSON.stringify(['Empathetic dialogue', 'No misogyny or misandry']),
    is_verified: true,
    created_at: new Date().toISOString()
  }
];

const INITIAL_ACHIEVEMENTS = [
  {
    id: 'early_freak',
    name: 'Early Freak',
    description: 'Joined the platform during Genesis beta testing.',
    icon: '🏆',
    rarity: 'COMMON',
    category: 'COMMUNITY',
    fp_reward: 100,
    unlock_condition: 'Joined during Genesis phase',
    is_secret: false
  },
  {
    id: 'ach_first_vote',
    name: 'First Vote Cast',
    description: 'Voted on your first debate or question in FeelFreak.',
    icon: '🗳️',
    rarity: 'COMMON',
    category: 'DEBATE',
    fp_reward: 50,
    unlock_condition: 'Cast first vote',
    is_secret: false
  },
  {
    id: 'debate_beast',
    name: 'Debate Beast',
    description: 'Won 10 high-conviction debates.',
    icon: '⚔️',
    rarity: 'RARE',
    category: 'DEBATE',
    fp_reward: 300,
    unlock_condition: 'Win 10 debates',
    is_secret: false
  },
  {
    id: 'thought_leader',
    name: 'Thought Leader',
    description: 'Published 5 highly upvoted debates.',
    icon: '💡',
    rarity: 'EPIC',
    category: 'COMMUNITY',
    fp_reward: 500,
    unlock_condition: 'Reach 500 upvotes across debates',
    is_secret: false
  }
];

async function seedRealData() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306
  });

  console.log('Inserting tribes/communities...');
  for (const c of INITIAL_COMMUNITIES) {
    await pool.query(
      `INSERT INTO communities (id, name, slug, tagline, description, icon, banner, category, member_count, captain_id, monitor_ids, rules, is_verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), tagline=VALUES(tagline), description=VALUES(description), icon=VALUES(icon), banner=VALUES(banner), category=VALUES(category)`,
      [c.id, c.name, c.slug, c.tagline, c.description, c.icon, c.banner, c.category, c.member_count, c.captain_id, c.monitor_ids, c.rules, c.is_verified, c.created_at]
    );
  }

  console.log('Inserting achievements...');
  for (const a of INITIAL_ACHIEVEMENTS) {
    await pool.query(
      `INSERT INTO achievements (id, name, description, icon, rarity, category, fp_reward, unlock_condition, is_secret)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), icon=VALUES(icon), fp_reward=VALUES(fp_reward)`,
      [a.id, a.name, a.description, a.icon, a.rarity, a.category, a.fp_reward, a.unlock_condition, a.is_secret]
    );
  }

  console.log('Tribes and achievements seeded successfully.');
  await pool.end();
}

seedRealData().catch(console.error);
