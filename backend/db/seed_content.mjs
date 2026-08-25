import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// 1. Diverse Creators / Freak Profiles
const CREATOR_ACCOUNTS = [
  {
    id: 'u_elena_ai',
    username: 'elena_vasquez',
    displayName: 'Elena Vasquez',
    email: 'elena@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'AI Alignment researcher & transformer architectures enthusiast. Thinking about ASI horizons.',
    role: 'FREAK',
    title: 'Silicon Oracle',
    level: 4,
    fp: 1850,
    reputation: 142
  },
  {
    id: 'u_marcus_vc',
    username: 'marcus_keller',
    displayName: 'Marcus Keller',
    email: 'marcus@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: '2x founder, angel investor. Obsessed with high gross margins & zero burn rates.',
    role: 'FREAK',
    title: 'Seed Stage Tyrant',
    level: 5,
    fp: 2420,
    reputation: 178
  },
  {
    id: 'u_kai_gamer',
    username: 'kai_zenith',
    displayName: 'Kai Zenith',
    email: 'kai@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    bio: 'Competitive esports analyst & Unreal Engine 5 tinkerer. Anti-microtransactions.',
    role: 'FREAK',
    title: 'Meta Breaker',
    level: 3,
    fp: 1280,
    reputation: 120
  },
  {
    id: 'u_sophia_nomad',
    username: 'sophia_wander',
    displayName: 'Sophia Chen',
    email: 'sophia@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    bio: '52 countries nomad. Calling out tourist traps & rating geo-arbitrage hubs honestly.',
    role: 'FREAK',
    title: 'Nomad Pioneer',
    level: 4,
    fp: 1640,
    reputation: 135
  },
  {
    id: 'u_vikram_macro',
    username: 'vikram_sharma',
    displayName: 'Vikram Sharma',
    email: 'vikram@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    bio: 'Macro investor, fixed income skeptic & hard money proponent. Real yield matters.',
    role: 'FREAK',
    title: 'Alpha Sovereign',
    level: 5,
    fp: 3100,
    reputation: 195
  },
  {
    id: 'u_maya_heart',
    username: 'maya_lin',
    displayName: 'Maya Lin',
    email: 'maya@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    bio: 'Relationship psychologist & modern dating dynamics observer. Boundaries over compromises.',
    role: 'FREAK',
    title: 'Truth Arbiter',
    level: 3,
    fp: 1450,
    reputation: 128
  },
  {
    id: 'u_zack_hacker',
    username: 'zack_overclock',
    displayName: 'Zack Thorne',
    email: 'zack@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    bio: 'Kernel engineer, local LLM runner, open source purist. Hardware over cloud rent.',
    role: 'FREAK',
    title: 'System Daemon',
    level: 4,
    fp: 1980,
    reputation: 150
  },
  {
    id: 'u_tanya_founder',
    username: 'tanya_raw',
    displayName: 'Tanya Morales',
    email: 'tanya@feelfreak.com',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    bio: 'Building profitable micro-SaaS with 0 employees. Freedom > VC status games.',
    role: 'FREAK',
    title: 'Solo Operator',
    level: 3,
    fp: 1390,
    reputation: 115
  }
];

// 2. 20 Relatable, Quora-Style Polls across ALL Tribes with Multi-Options
const POLLS = [
  // AI Freaks (comm_ai)
  {
    title: 'Is AI making people lazier or smarter in everyday life?',
    description: 'Everyone uses ChatGPT for homework, emails, and work now. Is it upgrading human brains or making us unable to think deeply for ourselves?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_elena_ai',
    options: [
      { id: 'opt_1', text: 'Smarter — It gives everyone a super-smart assistant', votes: 84 },
      { id: 'opt_2', text: 'Lazier — People stop researching & thinking deeply', votes: 102 },
      { id: 'opt_3', text: 'Neutral — It is just a tool like calculators were', votes: 47 }
    ]
  },
  {
    title: 'Would you let an AI robot doctor perform surgery on you if it has a 99% success rate?',
    description: 'Human doctors make mistakes when tired, but a machine feels zero human empathy. Would you trust it?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'YES — Based purely on cold mathematical accuracy', votes: 76 },
      { id: 'opt_2', text: 'NO — I always need a human doctor holding the scalpel', votes: 91 },
      { id: 'opt_3', text: 'Only if human surgeons supervise the robot live', votes: 62 }
    ]
  },
  {
    title: 'What is the scariest part of AI becoming smarter than humans?',
    description: 'When machine intelligence surpasses human capability, what worries you the most?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_elena_ai',
    options: [
      { id: 'opt_1', text: 'Mass job losses and people losing their purpose', votes: 115 },
      { id: 'opt_2', text: 'Unstoppable deepfakes, fake news & lost reality', votes: 82 },
      { id: 'opt_3', text: 'Autonomous military weapons and rogue systems', votes: 64 },
      { id: 'opt_4', text: 'Nothing — Humans will adapt and thrive as always', votes: 38 }
    ]
  },
  {
    title: 'Should students be allowed to use AI to write school & college essays?',
    description: 'Is using AI the modern equivalent of using Google and spellcheck, or is it pure cheating?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'YES — Teach them how to prompt and edit with AI', votes: 88 },
      { id: 'opt_2', text: 'NO — It destroys critical thinking and writing skills', votes: 124 },
      { id: 'opt_3', text: 'Only for research and brainstorming, not final text', votes: 79 }
    ]
  },

  // Startup Freaks (comm_startup)
  {
    title: 'Is going to college still worth the massive tuition debt in 2026?',
    description: 'With YouTube, online courses, and AI, do young people still need a 4-year degree to succeed?',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_marcus_vc',
    options: [
      { id: 'opt_1', text: 'YES — The campus network & degree credibility matter', votes: 58 },
      { id: 'opt_2', text: 'NO — Learn high-income skills online & build directly', votes: 132 },
      { id: 'opt_3', text: 'Only worth it for Doctors, Lawyers & Core Engineers', votes: 94 }
    ]
  },
  {
    title: 'What is the biggest mistake first-time entrepreneurs make?',
    description: 'Why do so many first-time founders fail within their first year of business?',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_tanya_founder',
    options: [
      { id: 'opt_1', text: 'Building a product nobody actually wants to buy', votes: 128 },
      { id: 'opt_2', text: 'Picking the wrong co-founder and fighting over money', votes: 67 },
      { id: 'opt_3', text: 'Spending too much on logos/office instead of selling', votes: 83 },
      { id: 'opt_4', text: 'Giving up too early after the first few rejections', votes: 49 }
    ]
  },
  {
    title: 'Would you rather earn $100k working from home or $150k commuting to an office?',
    description: 'Weighing 2 hours of daily traffic and office politics against more cash in your paycheck.',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_tanya_founder',
    options: [
      { id: 'opt_1', text: '$100k Remote — Freedom & zero traffic is priceless', votes: 145 },
      { id: 'opt_2', text: '$150k Office — The extra $50,000 cash is worth the drive', votes: 72 },
      { id: 'opt_3', text: 'Hybrid 2 days in office for $130k would be ideal', votes: 61 }
    ]
  },

  // Money Freaks (comm_money)
  {
    title: 'If you received $1,000,000 in cash today, what is the FIRST thing you do?',
    description: 'You just received a tax-free million dollars in your bank account.',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: 'Pay off all debt and mortgage immediately', votes: 130 },
      { id: 'opt_2', text: 'Invest everything into stocks & real estate to live off dividends', votes: 112 },
      { id: 'opt_3', text: 'Quit job, buy dream car & travel the world', votes: 41 },
      { id: 'opt_4', text: 'Keep it 100% secret and tell absolutely nobody', votes: 97 }
    ]
  },
  {
    title: 'Is buying a home always smarter than renting in your 20s and 30s?',
    description: 'Does homeownership guarantee wealth, or does flexibility and investing in the stock market beat real estate?',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: 'Buying is always better — Renting is throwing cash away', votes: 88 },
      { id: 'opt_2', text: 'Renting is smarter — Avoid repair costs, interest & stay mobile', votes: 104 },
      { id: 'opt_3', text: 'Only buy if you plan to stay in the same city for 7+ years', votes: 73 }
    ]
  },
  {
    title: 'What is the most dangerous financial trap that keeps middle-class people broke?',
    description: 'What lifestyle habit quietly drains bank accounts faster than anything else?',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: 'Buying expensive cars on 7-year finance loans', votes: 122 },
      { id: 'opt_2', text: 'Lifestyle inflation (spending more every time you get a raise)', votes: 95 },
      { id: 'opt_3', text: 'Credit card interest & high-interest consumer debt', votes: 87 },
      { id: 'opt_4', text: 'Eating out & food delivery every single day', votes: 54 }
    ]
  },

  // Gaming Freaks (comm_gaming)
  {
    title: 'What is the single greatest video game of all time?',
    description: 'If you could only play one game for the rest of your life, which masterpiece gets your vote?',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    options: [
      { id: 'opt_1', text: 'Red Dead Redemption 2 / GTA V', votes: 142 },
      { id: 'opt_2', text: 'The Witcher 3: Wild Hunt', votes: 88 },
      { id: 'opt_3', text: 'Elden Ring / Dark Souls', votes: 96 },
      { id: 'opt_4', text: 'Minecraft / Skyrim', votes: 105 }
    ]
  },
  {
    title: 'Are expensive in-game skins and battle passes ruining modern games?',
    description: 'Remember when you unlocked secret skins by beating bosses instead of paying $20?',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    options: [
      { id: 'opt_1', text: 'YES — Games feel like digital shopping malls now', votes: 156 },
      { id: 'opt_2', text: 'NO — Cosmetic skins keep multiplayer servers free to play', votes: 62 },
      { id: 'opt_3', text: 'Only pay-to-win items are bad; cosmetic suits are fine', votes: 79 }
    ]
  },
  {
    title: 'Will cloud gaming (streaming on phones/TVs) completely kill gaming consoles by 2030?',
    description: 'Playing top games on any screen without needing a $500 PS5 or Xbox.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'YES — Physical hardware will become obsolete like DVD players', votes: 48 },
      { id: 'opt_2', text: 'NO — Real gamers will always want zero lag and local hardware', votes: 138 },
      { id: 'opt_3', text: 'Only for casual gamers on road trips', votes: 65 }
    ]
  },

  // Travel Freaks (comm_travel)
  {
    title: 'If you could move to any country tomorrow with all expenses paid, where are you going?',
    description: 'Pick your dream destination for food, lifestyle, safety, and culture.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Japan (Clean, ultra-safe, delicious food & futuristic cities)', votes: 148 },
      { id: 'opt_2', text: 'Italy / Spain (Mediterranean food, wine & relaxed slow pace)', votes: 119 },
      { id: 'opt_3', text: 'Switzerland / Norway (Breathtaking mountains & great quality of life)', votes: 94 },
      { id: 'opt_4', text: 'Thailand / Bali (Tropical paradise, warm beaches & low cost of living)', votes: 76 }
    ]
  },
  {
    title: 'What is the biggest travel red flag that ruins a vacation?',
    description: 'What is the one thing that turns an amazing holiday into a total nightmare?',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Aggressive street scammers & feeling unsafe at night', votes: 135 },
      { id: 'opt_2', text: 'Overcrowded tourist traps where you queue 2 hours for photos', votes: 98 },
      { id: 'opt_3', text: 'Overpriced, terrible food right next to tourist landmarks', votes: 64 },
      { id: 'opt_4', text: 'Flight cancellations and lost luggage', votes: 52 }
    ]
  },
  {
    title: 'What is the most overrated tourist destination in the world?',
    description: 'Places that look incredible on Instagram but disappoint heavily in person.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Paris (Overcrowded, expensive & dirty)', votes: 118 },
      { id: 'opt_2', text: 'Dubai (Artificial, car-centric & scorching heat)', votes: 94 },
      { id: 'opt_3', text: 'Bali / Canggu (Unbearable scooter traffic & influencer cafes)', votes: 83 },
      { id: 'opt_4', text: 'Times Square, New York (Loud, scammy & dirty)', votes: 77 }
    ]
  },

  // Relationship Freaks (comm_relationship)
  {
    title: 'Should romantic partners know each other’s phone passwords?',
    description: 'Is having open access a sign of pure trust, or is everyone entitled to personal privacy?',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'YES — If you have nothing to hide, it shouldn’t be a secret', votes: 82 },
      { id: 'opt_2', text: 'NO — Healthy relationships require basic personal privacy', votes: 142 },
      { id: 'opt_3', text: 'Only for emergencies or picking music in the car', votes: 76 }
    ]
  },
  {
    title: 'Who should pay the bill on the first date in 2026?',
    description: 'Traditional dating etiquette versus modern 50/50 equality.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'Whoever asked the other person out on the date', votes: 110 },
      { id: 'opt_2', text: 'Always split 50/50 to avoid awkward expectations', votes: 92 },
      { id: 'opt_3', text: 'The man should always pay on the first date', votes: 68 },
      { id: 'opt_4', text: 'One gets dinner, the other gets drinks or dessert', votes: 55 }
    ]
  },
  {
    title: 'Can men and women ever be truly platonic best friends with zero hidden feelings?',
    description: 'Is deep opposite-gender friendship natural, or does one person almost always catch feelings?',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'YES — Mature adults can have deep friendships without dating', votes: 125 },
      { id: 'opt_2', text: 'NO — One person secretly has a crush or hopes for more', votes: 118 },
      { id: 'opt_3', text: 'Only if they have known each other since childhood', votes: 47 }
    ]
  },
  {
    title: 'What is the #1 reason long-term relationships fall apart after 3+ years?',
    description: 'What causes the spark and commitment to fade over time?',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'Lack of honest communication and holding silent grudges', votes: 134 },
      { id: 'opt_2', text: 'Financial stress and fighting over money/spending', votes: 78 },
      { id: 'opt_3', text: 'Stopping intentional dating & treating each other like roommates', votes: 96 },
      { id: 'opt_4', text: 'Infidelity or emotional betrayal on social media', votes: 53 }
    ]
  }
];

// 3. 10 Relatable, Quora-Style High-Conviction Debates
const DEBATES = [
  {
    title: 'Will Artificial Intelligence take away more jobs than it creates in the next 5 years?',
    description: 'Every major tech revolution created new careers, but AI is automating writing, art, and coding faster than humans can retrain.',
    sideA: 'Yes — Mass Job Loss & Layoffs',
    sideB: 'No — New & Better Careers Will Emerge',
    communityId: 'comm_ai',
    category: 'Technology',
    author: 'u_elena_ai',
    votesA: 94,
    votesB: 88,
    endsAt: new Date(Date.now() + 86400000 * 7).toISOString()
  },
  {
    title: 'Is Remote Work permanently better than working in a physical office?',
    description: 'Zero commute and freedom to live anywhere versus in-person mentorship, speed, and real human connection.',
    sideA: 'Remote Work Forever (Freedom & Deep Focus)',
    sideB: 'In-Office Is Essential (Teamwork & Speed)',
    communityId: 'comm_startup',
    category: 'Business',
    author: 'u_marcus_vc',
    votesA: 134,
    votesB: 62,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  },
  {
    title: 'Can money truly buy long-term happiness and peace of mind?',
    description: 'They say money solves 95% of everyday problems, but does wealth fix loneliness, purpose, and genuine love?',
    sideA: 'Yes — Financial Freedom Removes 90% of Stress',
    sideB: 'No — True Joy Comes From Health & Relationships',
    communityId: 'comm_money',
    category: 'Finance',
    author: 'u_vikram_macro',
    votesA: 112,
    votesB: 78,
    endsAt: new Date(Date.now() + 86400000 * 6).toISOString()
  },
  {
    title: 'Are Single-Player story games better than competitive Multiplayer games?',
    description: 'Masterpieces like God of War and Red Dead Redemption 2 vs adrenaline rushes playing with friends in Valorant or Warzone.',
    sideA: 'Single-Player Narrative Masterpieces',
    sideB: 'Competitive Multiplayer Thrills',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    votesA: 124,
    votesB: 79,
    endsAt: new Date(Date.now() + 86400000 * 4).toISOString()
  },
  {
    title: 'Is Solo Travel the ultimate confidence builder or is travel 10x better shared with someone you love?',
    description: 'Exploring foreign continents alone teaches radical independence, but experiencing wonders with a partner creates lifelong bonds.',
    sideA: 'Solo Travel Is The Greatest Teacher',
    sideB: 'Travel Is Best Shared With Others',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    votesA: 98,
    votesB: 106,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  },
  {
    title: 'Should couples share 100% of their money in a joint account or keep separate finances?',
    description: 'Combining everything into one team pot versus keeping financial independence and zero judgment on personal spending.',
    sideA: 'One Joint Account (We Are One Team)',
    sideB: 'Separate Accounts + Shared Expense Pool',
    communityId: 'comm_relationship',
    category: 'Life',
    author: 'u_maya_heart',
    votesA: 67,
    votesB: 121,
    endsAt: new Date(Date.now() + 86400000 * 7).toISOString()
  },
  {
    title: 'Is hustle culture and working 70-hour weeks worth it in your 20s to get rich early?',
    description: 'Sacrificing parties, health, and social life to build wealth early versus enjoying youth and balance.',
    sideA: 'Hustle Hard Early & Retire at 35',
    sideB: 'Live A Balanced Life (Youth Doesn’t Return)',
    communityId: 'comm_startup',
    category: 'Business',
    author: 'u_tanya_founder',
    votesA: 82,
    votesB: 114,
    endsAt: new Date(Date.now() + 86400000 * 6).toISOString()
  },
  {
    title: 'Is physical cash dying, and is a cashless society dangerous for privacy?',
    description: 'Apple Pay and credit cards are super convenient, but digital payments leave a permanent tracking paper trail on everything you buy.',
    sideA: 'Keep Cash Alive (Privacy & Freedom)',
    sideB: 'Go 100% Cashless (Convenient & Fast)',
    communityId: 'comm_money',
    category: 'Finance',
    author: 'u_vikram_macro',
    votesA: 108,
    votesB: 54,
    endsAt: new Date(Date.now() + 86400000 * 4).toISOString()
  },
  {
    title: 'Do graphics in modern video games even matter if the gameplay is boring?',
    description: 'Games like Minecraft and Undertale proved gameplay beats hyper-realistic graphics every single time.',
    sideA: 'Gameplay & Story Always Beats Graphics',
    sideB: 'Next-Gen Visuals & Realism Are Crucial',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    votesA: 148,
    votesB: 33,
    endsAt: new Date(Date.now() + 86400000 * 8).toISOString()
  },
  {
    title: 'Is complete open-book honesty (sharing everything, zero secrets) healthy in marriage?',
    description: 'Total radical transparency versus keeping healthy personal boundaries and thoughts to yourself.',
    sideA: 'Zero Secrets (Total Transparency)',
    sideB: 'Healthy Personal Privacy & Boundaries',
    communityId: 'comm_relationship',
    category: 'Life',
    author: 'u_maya_heart',
    votesA: 91,
    votesB: 85,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  }
];

// 4. 10 Relatable Hot Takes
const HOT_TAKES = [
  {
    author: 'u_zack_hacker',
    topic: 'Technology',
    content: 'Most people don’t actually hate AI. They just hate that it exposed how average their everyday work output was.',
    agree: 142,
    maybe: 18,
    disagree: 15
  },
  {
    author: 'u_marcus_vc',
    topic: 'Business',
    content: 'Bragging about working 80 hours a week is not a badge of honor. It usually just means you don’t know how to manage your time.',
    agree: 165,
    maybe: 12,
    disagree: 9
  },
  {
    author: 'u_vikram_macro',
    topic: 'Finance',
    content: 'Buying a brand new $60k car on finance when you make $50k a year is the #1 reason the middle class stays broke forever.',
    agree: 184,
    maybe: 10,
    disagree: 7
  },
  {
    author: 'u_kai_gamer',
    topic: 'Entertainment',
    content: 'Graphics in video games reached diminishing returns years ago. Great art style and smooth gameplay will always beat hyper-realism.',
    agree: 156,
    maybe: 14,
    disagree: 11
  },
  {
    author: 'u_sophia_nomad',
    topic: 'Lifestyle',
    content: 'Bali, Tulum, and Paris are no longer authentic travel destinations. They are giant Instagram film sets for tourists taking the exact same photo.',
    agree: 149,
    maybe: 21,
    disagree: 12
  },
  {
    author: 'u_maya_heart',
    topic: 'Life',
    content: 'If someone only wants to talk or hang out with you late at night in private, they don’t like you. They are just using you for attention.',
    agree: 198,
    maybe: 8,
    disagree: 5
  },
  {
    author: 'u_elena_ai',
    topic: 'Technology',
    content: 'Social media algorithms did more damage to human attention spans and mental health in 10 years than video games did in 40 years.',
    agree: 187,
    maybe: 12,
    disagree: 8
  },
  {
    author: 'u_tanya_founder',
    topic: 'Business',
    content: 'You don’t need an MBA or an investor to start making money. You just need a skill that saves a business owner 10 hours a week.',
    agree: 172,
    maybe: 15,
    disagree: 6
  },
  {
    author: 'u_vikram_macro',
    topic: 'Finance',
    content: 'Financial peace of mind isn’t having $10 million. It’s having zero consumer debt and sleeping at night without checking the stock market.',
    agree: 191,
    maybe: 9,
    disagree: 4
  },
  {
    author: 'u_maya_heart',
    topic: 'Life',
    content: 'Closure is a myth you tell yourself when you can’t accept that someone simply chose not to be in your life anymore.',
    agree: 205,
    maybe: 14,
    disagree: 8
  }
];

async function seedMassiveContent() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306
  });

  console.log('--- 1. Seeding Creator Accounts ---');
  for (const u of CREATOR_ACCOUNTS) {
    const freakId = `FF-${u.username.toUpperCase().slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;
    await pool.query(
      `INSERT INTO users (id, username, display_name, freak_id, email, avatar, bio, role, title, level, fp, total_fp_earned, reputation, streak_days, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE display_name=VALUES(display_name), avatar=VALUES(avatar), bio=VALUES(bio), title=VALUES(title), level=VALUES(level), fp=VALUES(fp)`,
      [u.id, u.username, u.displayName, freakId, u.email, u.avatar, u.bio, u.role, u.title, u.level, u.fp, u.fp + 500, u.reputation, 3]
    );
    console.log(`✅ User: @${u.username} (${freakId})`);
  }

  // Get mapped user lookup
  const userMap = new Map();
  for (const u of CREATOR_ACCOUNTS) {
    userMap.set(u.id, u);
  }

  console.log('\n--- 2. Seeding 20 High-Conviction Polls with Multiple Options ---');
  for (let i = 0; i < POLLS.length; i++) {
    const p = POLLS[i];
    const u = userMap.get(p.author) || CREATOR_ACCOUNTS[0];
    const pollId = `q_seed_${i + 1}_${Date.now()}`;
    const totalVotes = p.options.reduce((sum, o) => sum + o.votes, 0);

    await pool.query(
      `INSERT INTO questions (id, title, description, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, options, total_votes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        pollId,
        p.title,
        p.description,
        p.communityId,
        p.communityName,
        p.communityIcon,
        u.id,
        u.username,
        u.avatar,
        u.role,
        p.category,
        JSON.stringify([p.category, 'Poll', p.communityName]),
        JSON.stringify(p.options),
        totalVotes
      ]
    );
    console.log(`✅ Poll (${i + 1}/20): [${p.communityName}] ${p.title.slice(0, 50)}...`);
  }

  console.log('\n--- 3. Seeding 10 High-Conviction Debates ---');
  for (let i = 0; i < DEBATES.length; i++) {
    const d = DEBATES[i];
    const u = userMap.get(d.author) || CREATOR_ACCOUNTS[0];
    const debateId = `deb_seed_${i + 1}_${Date.now()}`;
    const totalVotes = d.votesA + d.votesB;

    // Get community details
    const [commRows] = await pool.query('SELECT name, icon FROM communities WHERE id = ?', [d.communityId]);
    const commName = commRows[0]?.name || 'Arena';
    const commIcon = commRows[0]?.icon || '⚔️';

    await pool.query(
      `INSERT INTO debates (id, title, description, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, side_a, side_b, votes_a, votes_b, total_votes, category, ends_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        debateId,
        d.title,
        d.description,
        d.communityId,
        commName,
        commIcon,
        u.id,
        u.username,
        u.avatar,
        u.role,
        d.sideA,
        d.sideB,
        d.votesA,
        d.votesB,
        totalVotes,
        d.category,
        d.endsAt
      ]
    );
    console.log(`✅ Debate (${i + 1}/10): ${d.title.slice(0, 50)}...`);
  }

  console.log('\n--- 4. Seeding 10 Hot Takes ---');
  for (let i = 0; i < HOT_TAKES.length; i++) {
    const ht = HOT_TAKES[i];
    const u = userMap.get(ht.author) || CREATOR_ACCOUNTS[0];
    const takeId = `take_seed_${i + 1}_${Date.now()}`;

    await pool.query(
      `INSERT INTO hot_takes (id, author_id, author_username, author_avatar, author_role, author_level, content, topic, reactions_agree, reactions_maybe, reactions_disagree, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        takeId,
        u.id,
        u.username,
        u.avatar,
        u.role,
        u.level,
        ht.content,
        ht.topic,
        ht.agree,
        ht.maybe,
        ht.disagree
      ]
    );
    console.log(`✅ Hot Take (${i + 1}/10): by @${u.username}: "${ht.content.slice(0, 45)}..."`);
  }

  // Update community member counts
  console.log('\n--- 5. Updating Community Member Counts ---');
  await pool.query('UPDATE communities SET member_count = 14 WHERE id = "comm_ai"');
  await pool.query('UPDATE communities SET member_count = 11 WHERE id = "comm_startup"');
  await pool.query('UPDATE communities SET member_count = 12 WHERE id = "comm_money"');
  await pool.query('UPDATE communities SET member_count = 9 WHERE id = "comm_gaming"');
  await pool.query('UPDATE communities SET member_count = 8 WHERE id = "comm_travel"');
  await pool.query('UPDATE communities SET member_count = 10 WHERE id = "comm_relationship"');

  await pool.end();
  console.log('\n🌟 Successfully seeded all 20 polls, 10 debates, 10 hot takes, and creator accounts into the MySQL database!');
}

seedMassiveContent().catch(console.error);
