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

// 2. 20 High-Conviction Polls across ALL Tribes with Multi-Options
const POLLS = [
  // AI Freaks (comm_ai)
  {
    title: 'Which AI breakthrough will disrupt human labor first by 2026?',
    description: 'Looking at current model releases and autonomous agent architectures, where is the most imminent structural shift?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_elena_ai',
    options: [
      { id: 'opt_1', text: 'Autonomous Coding & Software Engineering Agents', votes: 42 },
      { id: 'opt_2', text: 'AI Customer Support & Voice Concierge', votes: 38 },
      { id: 'opt_3', text: 'Full Video Production & Hollywood CGI Workflows', votes: 29 },
      { id: 'opt_4', text: 'Legal, Compliance & Financial Auditing', votes: 25 },
      { id: 'opt_5', text: 'Robotics & Factory Physical Manipulation', votes: 14 }
    ]
  },
  {
    title: 'Will Closed-Source LLMs (OpenAI/Anthropic) retain the frontier moat over Open Weights by 2027?',
    description: 'Open source models like Llama and DeepSeek are compressing the capability gap every quarter.',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'Open Source completely overtakes closed APIs', votes: 54 },
      { id: 'opt_2', text: 'Closed frontier retains a 6-9 month compute/reasoning lead', votes: 61 },
      { id: 'opt_3', text: 'Commoditized parity — raw intelligence becomes free', votes: 33 }
    ]
  },
  {
    title: 'What is the biggest true bottleneck to Artificial General Intelligence (AGI)?',
    description: 'Beyond synthetic benchmarks, what is the hard ceiling today?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_elena_ai',
    options: [
      { id: 'opt_1', text: 'Electrical grid & Data center energy capacity', votes: 39 },
      { id: 'opt_2', text: 'High-quality human text & reasoning data exhaustion', votes: 48 },
      { id: 'opt_3', text: 'Memory bandwidth & chip manufacturing physics', votes: 22 },
      { id: 'opt_4', text: 'Algorithmic architecture (Transformers are not enough)', votes: 51 }
    ]
  },
  {
    title: 'Should AI-generated scientific discoveries be granted traditional intellectual patents?',
    description: 'Autonomous agents are increasingly discovering new protein folds and materials.',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    communityIcon: '🤖',
    category: 'Technology',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'YES — To the lab/engineer operating the model', votes: 29 },
      { id: 'opt_2', text: 'NO — All machine-generated science must enter Public Domain', votes: 77 },
      { id: 'opt_3', text: 'Hybrid shorter patent terms (3-5 years maximum)', votes: 44 }
    ]
  },

  // Startup Freaks (comm_startup)
  {
    title: 'What is the optimal path for a first-time software founder in 2026?',
    description: 'Evaluating venture dilution vs self-funded autonomy in the age of AI-leverage.',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_marcus_vc',
    options: [
      { id: 'opt_1', text: 'Bootstrap to $10k MRR with 0 headcount', votes: 68 },
      { id: 'opt_2', text: 'Raise $1M-$2M Seed to aggressively capture market share', votes: 34 },
      { id: 'opt_3', text: 'Join top accelerator (Y Combinator / Techstars) first', votes: 27 },
      { id: 'opt_4', text: 'Build multiple micro-products till one catches PMF', votes: 53 }
    ]
  },
  {
    title: 'What is the #1 killer of promising early-stage tech startups?',
    description: 'Post-mortem analysis on 500+ dead startups.',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_tanya_founder',
    options: [
      { id: 'opt_1', text: 'Building something nobody actually wants (Fake PMF)', votes: 89 },
      { id: 'opt_2', text: 'Co-founder fallout & misaligned equity splits', votes: 46 },
      { id: 'opt_3', text: 'Running out of runway before distribution works', votes: 57 },
      { id: 'opt_4', text: 'Premature scaling and bloated hiring', votes: 38 }
    ]
  },
  {
    title: 'Is Remote Work permanently superior to mandatory In-Office for early startups?',
    description: 'Balancing global talent arbitrage against spontaneous whiteboard speed.',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    communityIcon: '🚀',
    category: 'Business',
    author: 'u_tanya_founder',
    options: [
      { id: 'opt_1', text: '100% Async Remote (Global talent advantage)', votes: 62 },
      { id: 'opt_2', text: 'Co-located in one room until Series A', votes: 71 },
      { id: 'opt_3', text: 'Hybrid 3 days in-person / 2 remote', votes: 28 }
    ]
  },

  // Money Freaks (comm_money)
  {
    title: 'Where will the best risk-adjusted store of value be for the next decade?',
    description: 'Considering sovereign debt expansion, currency debasement, and technological deflation.',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: 'Bitcoin / Hard Decentralized Digital Scarcity', votes: 94 },
      { id: 'opt_2', text: 'Physical Gold & Strategic Commodities', votes: 41 },
      { id: 'opt_3', text: 'Prime Metro Real Estate & Land', votes: 53 },
      { id: 'opt_4', text: 'Productive Tech Equities & Global Monopolies', votes: 76 }
    ]
  },
  {
    title: 'Is owning your primary residential home a superior financial asset or a liability?',
    description: 'Taxes, insurance, mortgage interest, and illiquidity vs renting and compounding equities.',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: 'Asset — Invaluable psychological security & leverage', votes: 63 },
      { id: 'opt_2', text: 'Financial drag — Rent & invest the surplus in equities/crypto', votes: 82 },
      { id: 'opt_3', text: 'Only an asset if bought in full without a 30-year mortgage', votes: 35 }
    ]
  },
  {
    title: 'What percentage of personal net worth should be held in liquid cash/emergency fund?',
    description: 'Balancing inflation drag against volatility dry powder.',
    communityId: 'comm_money',
    communityName: 'Money Freaks',
    communityIcon: '💰',
    category: 'Finance',
    author: 'u_vikram_macro',
    options: [
      { id: 'opt_1', text: '3 to 6 months of living expenses (Standard)', votes: 73 },
      { id: 'opt_2', text: 'Less than 5% (Always 95%+ invested in productive assets)', votes: 49 },
      { id: 'opt_3', text: '12+ months (Max defensive sleep-at-night buffer)', votes: 37 }
    ]
  },

  // Gaming Freaks (comm_gaming)
  {
    title: 'Which gaming trend is currently causing the most damage to the industry?',
    description: 'Looking at player retention, studio closures, and game quality.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    options: [
      { id: 'opt_1', text: 'Unfinished live-service games with predatory battle passes', votes: 112 },
      { id: 'opt_2', text: '$70+ baseline price tags with day-one microtransactions', votes: 64 },
      { id: 'opt_3', text: 'Bloated $300M budgets causing risk-averse safe sequels', votes: 83 },
      { id: 'opt_4', text: 'Lack of game preservation & always-online DRM requirements', votes: 45 }
    ]
  },
  {
    title: 'What represents the golden era of storytelling in gaming?',
    description: 'Single-player narrative depth, player agency, and emotional resonance.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    options: [
      { id: 'opt_1', text: 'PS3 / Xbox 360 Era (BioShock, Mass Effect, Red Dead 1)', votes: 76 },
      { id: 'opt_2', text: 'Modern Masterpieces (Witcher 3, RDR2, Elden Ring, Baldur Gate 3)', votes: 98 },
      { id: 'opt_3', text: 'Late 90s / Early 2000s (Half-Life 2, Chrono Trigger, Deus Ex)', votes: 44 }
    ]
  },
  {
    title: 'Will Cloud Gaming (GeForce Now, Xbox Cloud) make hardware consoles obsolete by 2030?',
    description: 'Latency vs zero-hardware barriers.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    communityIcon: '🎮',
    category: 'Entertainment',
    author: 'u_zack_hacker',
    options: [
      { id: 'opt_1', text: 'YES — High-speed fiber eliminates latency hurdles', votes: 31 },
      { id: 'opt_2', text: 'NO — Hardcore players will always demand local physical hardware', votes: 104 },
      { id: 'opt_3', text: 'Only for casual mobile and couch play', votes: 47 }
    ]
  },

  // Travel Freaks (comm_travel)
  {
    title: 'What is the world’s top digital nomad hub in 2026 for value & lifestyle?',
    description: 'Factoring internet reliability, cost of living, community vibe, and safety.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Bangkok / Chiang Mai (Thailand)', votes: 68 },
      { id: 'opt_2', text: 'Lisbon / Madeira (Portugal)', votes: 42 },
      { id: 'opt_3', text: 'Medellin / Mexico City (Latin America)', votes: 53 },
      { id: 'opt_4', text: 'Bali / Canggu (Indonesia)', votes: 37 },
      { id: 'opt_5', text: 'Tokyo / Fukuoka (Japan nomad visa)', votes: 61 }
    ]
  },
  {
    title: 'Is Geo-Arbitrage (earning in USD/EUR and living in emerging markets) ethically sound?',
    description: 'Debating housing inflation for locals vs bringing direct foreign capital into local businesses.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Completely Ethical — Free movement of legal capital', votes: 71 },
      { id: 'opt_2', text: 'Ethically problematic — Displaces locals from housing', votes: 58 },
      { id: 'opt_3', text: 'Ethical ONLY IF paying local income taxes and contributing', votes: 64 }
    ]
  },
  {
    title: 'What is the biggest travel red flag when visiting a new country?',
    description: 'Spotting manufactured experiences vs genuine exploration.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    communityIcon: '✈️',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    options: [
      { id: 'opt_1', text: 'Overly curated Instagram hotspot queues', votes: 88 },
      { id: 'opt_2', text: 'Aggressive street hawkers targeting tourists outside hotels', votes: 64 },
      { id: 'opt_3', text: 'Lack of authentic local street food near city centers', votes: 41 }
    ]
  },

  // Relationship Freaks (comm_relationship)
  {
    title: 'Should couples share phone passwords and location tracking by default?',
    description: 'Total transparency vs individual privacy and autonomy in modern relationships.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'YES — Nothing to hide means no reason for secrecy', votes: 55 },
      { id: 'opt_2', text: 'NO — Healthy trust requires honoring personal boundaries', votes: 110 },
      { id: 'opt_3', text: 'Location for safety YES, phone messages NO', votes: 62 }
    ]
  },
  {
    title: 'Are Prenuptial Agreements mandatory for healthy high-conviction marriages?',
    description: 'Pragmatic legal planning vs romance and unconditional trust.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'YES — Protects both partners and removes financial resentment', votes: 96 },
      { id: 'opt_2', text: 'NO — Entering marriage expecting failure is fatal', votes: 41 },
      { id: 'opt_3', text: 'Only necessary if there is severe net worth disparity', votes: 59 }
    ]
  },
  {
    title: 'Is having close opposite-gender best friends acceptable in serious long-term relationships?',
    description: 'Navigating emotional intimacy, boundaries, and jealousy.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: '100% acceptable with mature communication', votes: 83 },
      { id: 'opt_2', text: 'Unacceptable once boundaries are crossed or secret chats occur', votes: 67 },
      { id: 'opt_3', text: 'Only if the friendship predates the romantic relationship', votes: 49 }
    ]
  },
  {
    title: 'What is the most common reason modern relationships collapse after 3+ years?',
    description: 'Looking beyond surface arguments into root psychological causes.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    communityIcon: '❤️',
    category: 'Life',
    author: 'u_maya_heart',
    options: [
      { id: 'opt_1', text: 'Silent resentment and lack of conflict resolution', votes: 105 },
      { id: 'opt_2', text: 'Financial disagreements and divergent lifestyle goals', votes: 53 },
      { id: 'opt_3', text: 'Emotional drift and loss of intentional romantic effort', votes: 78 },
      { id: 'opt_4', text: 'Infidelity or emotional betrayal', votes: 42 }
    ]
  }
];

// 3. 10 High-Conviction Debates
const DEBATES = [
  {
    title: 'Is Artificial Intelligence an existential risk or humanity’s greatest lever of abundance?',
    description: 'The debate between AI safety alignment purists and effective accelerationists (e/acc). Will rogue autonomous intelligence pose an unrecoverable risk, or will energy & compute abundance cure disease and scarcity?',
    sideA: 'Existential Threat (P(doom) > 20%)',
    sideB: 'Abundance Lever (e/acc Acceleration)',
    communityId: 'comm_ai',
    category: 'Technology',
    author: 'u_elena_ai',
    votesA: 64,
    votesB: 88,
    endsAt: new Date(Date.now() + 86400000 * 7).toISOString()
  },
  {
    title: 'Should traditional universities be replaced by proof-of-work digital portfolios for software engineering?',
    description: 'Four-year computer science degrees cost over $100k and teach legacy curriculums. With open source code, shipped products, and AI tooling, does a college degree still hold signal?',
    sideA: 'Portfolios & Shipped Code > Degrees',
    sideB: 'Foundational CS Degree Is Essential',
    communityId: 'comm_startup',
    category: 'Business',
    author: 'u_marcus_vc',
    votesA: 114,
    votesB: 42,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  },
  {
    title: 'Will Central Bank Digital Currencies (CBDCs) destroy financial freedom or streamline global commerce?',
    description: 'CBDCs allow programmatic money with expiry dates and surveillance. Proponents argue they eradicate fraud and enable instant zero-fee remittances.',
    sideA: 'Surveillance & Totalitarian Risk',
    sideB: 'Modernized Efficient Monetary System',
    communityId: 'comm_money',
    category: 'Finance',
    author: 'u_vikram_macro',
    votesA: 130,
    votesB: 22,
    endsAt: new Date(Date.now() + 86400000 * 6).toISOString()
  },
  {
    title: 'Is Unreal Engine 5 hyper-realism ruining artistic style and performance in modern games?',
    description: 'Photorealism with Nanite and Lumen often leads to 60GB day-one patches and stuttering frame rates, while stylized games like Hades and Elden Ring age gracefully.',
    sideA: 'Stylized Art & Physics > Photorealism',
    sideB: 'Photorealism Is Next-Gen Evolution',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    author: 'u_kai_gamer',
    votesA: 87,
    votesB: 53,
    endsAt: new Date(Date.now() + 86400000 * 4).toISOString()
  },
  {
    title: 'Is Digital Nomadism a sustainable long-term life philosophy or an extended escapism phase?',
    description: 'Living out of a suitcase across airports creates thrilling freedom, but often leads to shallow local relationships and fragmented community roots over 5+ years.',
    sideA: 'Sustainable High-Sovereignty Lifestyle',
    sideB: 'Temporary Escapism Without Deep Roots',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    author: 'u_sophia_nomad',
    votesA: 59,
    votesB: 78,
    endsAt: new Date(Date.now() + 86400000 * 8).toISOString()
  },
  {
    title: 'Is 50/50 financial splitting in modern relationships fair or does it ignore systemic nuances?',
    description: 'Should both partners contribute strictly half of all rent and bills, or should finances be proportioned according to percentage of earned income?',
    sideA: 'Proportional to Income (Fairness)',
    sideB: 'Exact 50/50 Split (Equality)',
    communityId: 'comm_relationship',
    category: 'Life',
    author: 'u_maya_heart',
    votesA: 95,
    votesB: 48,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  },
  {
    title: 'Should AI training on publicly accessible internet data be classified as Fair Use or Copyright Infringement?',
    description: 'Tech giants argue reading public text mimics human learning. Creators argue mass scraping without consent or revenue share destroys the creative incentive.',
    sideA: 'Fair Use (Like Human Reading)',
    sideB: 'Mass Copyright Infringement',
    communityId: 'comm_ai',
    category: 'Technology',
    author: 'u_zack_hacker',
    votesA: 72,
    votesB: 85,
    endsAt: new Date(Date.now() + 86400000 * 6).toISOString()
  },
  {
    title: 'Is Venture Capital toxic for 95% of software businesses that could be durable bootstrap companies?',
    description: 'VC incentives require billion-dollar outcomes, forcing sustainable $5M ARR companies into reckless blitzscaling and bankruptcy.',
    sideA: 'VC Is Toxic for Most Businesses',
    sideB: 'VC Is Essential for Dominant Scale',
    communityId: 'comm_startup',
    category: 'Business',
    author: 'u_tanya_founder',
    votesA: 108,
    votesB: 35,
    endsAt: new Date(Date.now() + 86400000 * 7).toISOString()
  },
  {
    title: 'Is physical cash elimination inevitable and will cashlessness harm vulnerable populations?',
    description: 'Sweden and China are nearly cashless. Without physical paper bills, privacy is gone and power outages leave populations paralyzed.',
    sideA: 'Cash Must Be Preserved as a Human Right',
    sideB: 'Digital Currency Is Safer & Inevitable',
    communityId: 'comm_money',
    category: 'Finance',
    author: 'u_vikram_macro',
    votesA: 122,
    votesB: 31,
    endsAt: new Date(Date.now() + 86400000 * 5).toISOString()
  },
  {
    title: 'Can true unconditional love exist without strict boundaries and accountability?',
    description: 'Does unconditional acceptance lead to enabling toxic traits, or is judgment the antithesis of deep love?',
    sideA: 'Love Requires Boundaries & Standards',
    sideB: 'True Love Is Unconditional Acceptance',
    communityId: 'comm_relationship',
    category: 'Life',
    author: 'u_maya_heart',
    votesA: 115,
    votesB: 29,
    endsAt: new Date(Date.now() + 86400000 * 6).toISOString()
  }
];

// 4. 10 Raw Hot Takes
const HOT_TAKES = [
  {
    author: 'u_zack_hacker',
    topic: 'Technology',
    content: 'If you write code with 5 layers of cloud microservices for an app with under 1,000 daily active users, you are not an architect. You are just addicted to complexity.',
    agree: 94,
    maybe: 12,
    disagree: 8
  },
  {
    author: 'u_marcus_vc',
    topic: 'Startups',
    content: '90% of pitch decks claiming AI moat are just a thin wrapper over OpenAI APIs with zero proprietary data and zero customer lock-in.',
    agree: 120,
    maybe: 15,
    disagree: 6
  },
  {
    author: 'u_vikram_macro',
    topic: 'Finance',
    content: 'Keeping more than 6 months of cash in a traditional bank yielding 0.5% while real inflation is 6% is not being financially responsible — it is guaranteed financial decay.',
    agree: 110,
    maybe: 18,
    disagree: 14
  },
  {
    author: 'u_kai_gamer',
    topic: 'Entertainment',
    content: 'Graphics reached diminishing returns in 2018. Games are not getting better, they are just getting bigger, buggier, and more expensive.',
    agree: 145,
    maybe: 21,
    disagree: 16
  },
  {
    author: 'u_sophia_nomad',
    topic: 'Lifestyle',
    content: 'Bali and Tulum are no longer cultural travel destinations. They are overpriced outdoor coworking spaces for people escaping their hometown problems.',
    agree: 98,
    maybe: 25,
    disagree: 22
  },
  {
    author: 'u_maya_heart',
    topic: 'Life',
    content: 'If someone only wants to date you in private and hesitates to introduce you to their friends or family after 6 months, you are a placeholder, not a partner.',
    agree: 135,
    maybe: 14,
    disagree: 9
  },
  {
    author: 'u_elena_ai',
    topic: 'Technology',
    content: 'Prompt Engineering was never a real job. Software architecture, evaluation harnesses, and domain-specific data pipelines are the only durable AI skills.',
    agree: 152,
    maybe: 11,
    disagree: 7
  },
  {
    author: 'u_tanya_founder',
    topic: 'Startups',
    content: 'Bragging about raising a $5M seed round is like celebrating taking out a massive high-interest loan. Revenue from paying customers is the only real status symbol.',
    agree: 141,
    maybe: 19,
    disagree: 12
  },
  {
    author: 'u_vikram_macro',
    topic: 'Finance',
    content: 'Buying brand-new luxury cars on finance to impress strangers at traffic lights is the single fastest way to guarantee you will work until age 70.',
    agree: 168,
    maybe: 8,
    disagree: 5
  },
  {
    author: 'u_maya_heart',
    topic: 'Life',
    content: 'Closure is a myth you tell yourself when you are not ready to accept reality. The disrespect or silence was the closure. Move on.',
    agree: 157,
    maybe: 16,
    disagree: 11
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
