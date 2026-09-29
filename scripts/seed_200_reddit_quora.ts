import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

interface ContentSeedItem {
  type: 'QUESTION' | 'DEBATE' | 'HOT_TAKE';
  title?: string;
  description?: string;
  content?: string;
  topic?: string;
  category: string;
  communityId: string;
  communityName: string;
  sideA?: string;
  sideB?: string;
  options?: Array<{ id: string; text: string; votes?: number }>;
  tags?: string[];
  arguments?: { side: 'A' | 'B'; content: string }[];
}

const REDDIT_QUORA_200_POSTS: ContentSeedItem[] = [
  // --- TECHNOLOGY & AI DILEMMAS ---
  {
    type: 'QUESTION',
    title: 'What is a piece of technology from 10 years ago that was objectively better than its modern replacement?',
    description: 'From physical buttons in cars to appliances without subscription paywalls, what tech evolution was actually a downgrade?',
    category: 'Technology',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks',
    options: [
      { id: 'opt_1', text: 'Physical climate & volume knobs in cars instead of laggy touchscreens' },
      { id: 'opt_2', text: 'Dumb home appliances (fridges/washers) that lasted 20 years without Wi-Fi updates' },
      { id: 'opt_3', text: 'Perpetual software licenses (buy once own forever) vs endless monthly subscriptions' },
      { id: 'opt_4', text: 'Removable phone batteries and 3.5mm headphone jacks' }
    ],
    tags: ['technology', 'retro', 'hardware', 'gadgets']
  },
  {
    type: 'DEBATE',
    title: 'Open Source AI Models (Meta LLaMA / Mistral) vs Closed Proprietary AI (OpenAI / Google DeepMind): Which future is safer for humanity?',
    description: 'Decentralized open weights prevent monopoly power and censorship, while closed frontier labs argue centralized guardrails prevent catastrophic misuse.',
    category: 'Technology',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    sideA: 'Open Source (Decentralized Power & Democratic Auditability)',
    sideB: 'Closed Frontiers (Strict Misuse Guardrails & Security Oversight)',
    tags: ['ai', 'opensource', 'deepmind', 'openai']
  },
  {
    type: 'HOT_TAKE',
    content: 'Smart home gadgets are designed to harvest telemetry data, not make your life easier. Turning off a light switch with your thumb took 0.2 seconds.',
    topic: 'Technology',
    category: 'Technology',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks'
  },
  {
    type: 'QUESTION',
    title: 'If AI video generation reaches 100% indistinguishable photorealism by 2027, how will the legal system verify digital court evidence?',
    description: 'With Sora and generative diffusion models perfecting physics, can video evidence ever be trusted again in criminal trials?',
    category: 'Technology',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    options: [
      { id: 'opt_1', text: 'Hardware cryptographic signatures directly stamped on camera sensors' },
      { id: 'opt_2', text: 'Physical biometric eyewitness testimony will regain primary legal weight' },
      { id: 'opt_3', text: 'Decentralized blockchain ledger timestamps for original raw footage' },
      { id: 'opt_4', text: 'AI forensic detector models in a perpetual adversarial arms race' }
    ],
    tags: ['ai', 'law', 'future', 'ethics']
  },
  {
    type: 'DEBATE',
    title: 'Should Social Media Algorithms be forced by law to be 100% Chronological with zero rage-bait recommendation engines?',
    description: 'Chronological feeds put users in control and reduce polarization, but tech platforms argue AI recommendation surfaces valuable niche creators.',
    category: 'Technology',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks',
    sideA: 'Yes (Eliminate Algorithmic Addiction & Outrage Bait)',
    sideB: 'No (Algorithms Surface Better Discovery & Relevancy)',
    tags: ['socialmedia', 'regulation', 'mentalhealth']
  },

  // --- CORPORATE, CAREER & WORK LIFE ---
  {
    type: 'QUESTION',
    title: 'What is an unwritten corporate rule that you had to learn the hard way?',
    description: 'The unspoken workplace dynamics that they never teach in business school or employee handbooks.',
    category: 'Business',
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    options: [
      { id: 'opt_1', text: 'Being the most competent worker only gets you rewarded with more work, not promotions' },
      { id: 'opt_2', text: 'HR is strictly there to protect the company from lawsuits, not to protect employees' },
      { id: 'opt_3', text: 'Perception, likability, and visibility matter 3x more than actual quiet output' },
      { id: 'opt_4', text: 'Never vent or complain to coworkers; workplace gossip always travels upward' }
    ],
    tags: ['career', 'jobs', 'workplace', 'advice']
  },
  {
    type: 'DEBATE',
    title: 'Quiet Quitting (Doing only what you are paid for) vs Hustling for Rapid Promotion: Which strategy wins across a 20-year career?',
    description: 'Strict boundary preservation protects health and prevents exploitation, whereas hyper-ambitious grinders capture leadership equity and top compensation.',
    category: 'Business',
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    sideA: 'Quiet Quitting (Boundary Defense & Sustainable Mental Health)',
    sideB: 'Aggressive Grinding (High Leverage, Fast Capital & Early Mastery)',
    tags: ['career', 'hustle', 'worklife']
  },
  {
    type: 'HOT_TAKE',
    content: 'Open-plan offices were never about collaboration. They were an executive cost-saving measure that obliterated deep focus and productivity.',
    topic: 'Business',
    category: 'Business',
    communityId: 'comm_business',
    communityName: 'Business Freaks'
  },
  {
    type: 'QUESTION',
    title: 'If you had to choose between a $180k high-stress 60hr/week job and a $85k relaxed 30hr/week remote job, what are you picking today?',
    description: 'Factor in long-term compound investing potential, burnout recovery, family time, and lifestyle freedom.',
    category: 'Business',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    options: [
      { id: 'opt_1', text: 'Take the $180k grinder for 3 years to build an investment war chest, then quit' },
      { id: 'opt_2', text: 'Take the $85k relaxed remote role permanently and prioritize life & health' },
      { id: 'opt_3', text: 'Take the $85k job and use the extra 30 hours to build an independent online business' }
    ],
    tags: ['money', 'career', 'dilemma']
  },

  // --- PERSONAL FINANCE & INVESTING ---
  {
    type: 'QUESTION',
    title: 'What financial mistake did you make in your 20s that set you back years?',
    description: 'Looking back with hindsight, what purchase, gamble, or lack of discipline cost you the most?',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    options: [
      { id: 'opt_1', text: 'Financing a depreciating luxury car with high insurance & monthly payments' },
      { id: 'opt_2', text: 'Day-trading options, meme stocks, or shitcoins instead of boring S&P 500 index funds' },
      { id: 'opt_3', text: 'Carrying high-interest credit card revolving balances for lifestyle inflation' },
      { id: 'opt_4', text: 'Staying at a low-paying dead-end job out of comfort and loyalty for too long' }
    ],
    tags: ['finance', 'investing', 'mistakes', 'wealth']
  },
  {
    type: 'DEBATE',
    title: 'Is FIRE (Financial Independence, Retire Early) through extreme frugality worth sacrificing your best physical youth years?',
    description: 'Retiring at 35 with $1.5M by living on rice & beans versus enjoying your 20s and working a career you enjoy until 60.',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    sideA: 'FIRE (Escape The Rat Race & Buy Total Lifetime Freedom Early)',
    sideB: 'Balanced Living (Enjoy Youthful Health & Experiences While You Can)',
    tags: ['fire', 'investing', 'lifestyle', 'freedom']
  },
  {
    type: 'HOT_TAKE',
    content: 'Most people who claim they want to be millionaires actually just want to spend a million dollars, which is the exact opposite of being a millionaire.',
    topic: 'Finance',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks'
  },
  {
    type: 'QUESTION',
    title: 'What is the single best financial asset you can own during high inflation and currency debasement?',
    description: 'When central banks print trillions and living costs soar, where is real generational purchasing power preserved?',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    options: [
      { id: 'opt_1', text: 'Cash-flowing prime real estate with fixed-rate long-term debt' },
      { id: 'opt_2', text: 'Hard money assets with provable mathematical scarcity (Bitcoin / Physical Gold)' },
      { id: 'opt_3', text: 'Monopolistic high-margin tech equities (Apple, Microsoft, Nvidia, Alphabet)' },
      { id: 'opt_4', text: 'High-income specialized personal skills that adjust with market pricing' }
    ],
    tags: ['inflation', 'wealth', 'realestate', 'bitcoin']
  },

  // --- RELATIONSHIPS, MARRIAGE & DATING ---
  {
    type: 'QUESTION',
    title: 'What is a non-negotiable standard in dating that you refuse to compromise on, regardless of how attractive someone is?',
    description: 'A boundary or personality trait that is an instant dealbreaker on date number one or two.',
    category: 'Life',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    options: [
      { id: 'opt_1', text: 'Inability to apologize or take accountability when they make an obvious mistake' },
      { id: 'opt_2', text: 'Disrespectful attitude toward waitstaff, drivers, or service workers' },
      { id: 'opt_3', text: 'Unresolved emotional baggage and constant obsession with their ex-partners' },
      { id: 'opt_4', text: 'Completely incompatible financial habits (reckless spending vs extreme stinginess)' }
    ],
    tags: ['dating', 'relationships', 'boundaries']
  },
  {
    type: 'DEBATE',
    title: 'Traditional Gender Roles in Modern Relationships vs 50/50 Egalitarian Partnership: Which creates longer relationship stability?',
    description: 'Clear complementary division of responsibilities versus complete equal sharing of financial, domestic, and emotional burdens.',
    category: 'Life',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    sideA: 'Complementary Traditional Roles (Clear Expectations & Harmony)',
    sideB: 'Equal 50/50 Partnership (Mutual Respect & Shared Independence)',
    tags: ['relationships', 'marriage', 'psychology']
  },
  {
    type: 'HOT_TAKE',
    content: 'If someone wanted to text you or spend time with you, they would. "Being busy" is just a polite synonym for "you are not a priority."',
    topic: 'Relationships',
    category: 'Life',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks'
  },

  // --- HEALTH, BIOHACKING & LONGEVITY ---
  {
    type: 'QUESTION',
    title: 'What health or nutrition fact took you way too long to realize was complete marketing BS?',
    description: 'Which mainstream health myth did you believe for years before looking at actual scientific literature?',
    category: 'Health & Wellness',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    options: [
      { id: 'opt_1', text: 'That dietary cholesterol & whole eggs cause heart disease (debunked)' },
      { id: 'opt_2', text: 'That detox teas and juice cleanses do anything your liver and kidneys don’t already do' },
      { id: 'opt_3', text: 'That breakfast is the most important meal of the day (created by cereal marketing)' },
      { id: 'opt_4', text: 'That you need to drink 8 glasses of pure water a day regardless of food intake' }
    ],
    tags: ['health', 'nutrition', 'myths', 'longevity']
  },
  {
    type: 'DEBATE',
    title: 'Plant-Based Vegan Diet vs Whole-Foods Carnivore/Animal-Based Diet: Which optimizes human biomarker performance?',
    description: 'Plant antioxidants, fiber, and ethical sustainability versus nutrient-dense bioavailable organ meats, saturated fats, and zero anti-nutrients.',
    category: 'Health & Wellness',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    sideA: 'Plant-Based / Mediterranean (Cardiovascular Longevity & Fiber)',
    sideB: 'Animal-Based / Ancestral (Bioavailable Protein & Micronutrient Density)',
    tags: ['diet', 'vegan', 'carnivore', 'health']
  },
  {
    type: 'HOT_TAKE',
    content: 'Sleep deprivation is not dedication; it is brain damage. Bragging about 4 hours of sleep is like bragging about driving with flat tires.',
    topic: 'Health & Wellness',
    category: 'Health & Wellness',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks'
  },

  // --- GAMING & CINEMA ---
  {
    type: 'QUESTION',
    title: 'What video game soundtrack has zero bad tracks and is an absolute masterpiece from start to finish?',
    description: 'Music that you regularly listen to even when you are not playing the game.',
    category: 'Entertainment',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    options: [
      { id: 'opt_1', text: 'The Witcher 3: Wild Hunt (Slavic folk & orchestral brilliance by Marcin Przybyłowicz)' },
      { id: 'opt_2', text: 'The Elder Scrolls V: Skyrim (Jeremy Soule’s atmospheric Nordic fantasy)' },
      { id: 'opt_3', text: 'DOOM 2016 / Eternal (Mick Gordon’s industrial metal synths)' },
      { id: 'opt_4', text: 'Nier: Automata / Final Fantasy (Keiichi Okabe & Nobuo Uematsu)' }
    ],
    tags: ['gaming', 'music', 'soundtrack']
  },
  {
    type: 'DEBATE',
    title: 'Physical Media (Discs/Cartridges) vs 100% Digital Downloads & Cloud Streaming: Are gamers losing true game ownership?',
    description: 'With digital stores delisting games and revoking licenses, will physical preservation remain the only true safeguard of gaming history?',
    category: 'Entertainment',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    sideA: 'Physical Preservation (True Consumer Ownership Forever)',
    sideB: 'Digital Convenience (Instant Access, Cloud Saves & No Clutter)',
    tags: ['gaming', 'playstation', 'steam', 'ownership']
  },

  // --- AUTOMOBILE & VEHICLES ---
  {
    type: 'QUESTION',
    title: 'What is the most bulletproof, indestructible car engine ever built in automotive history?',
    description: 'An engine that will easily run 500,000+ miles with basic maintenance and refusal to die.',
    category: 'Automobile',
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    options: [
      { id: 'opt_1', text: 'Toyota 2JZ-GTE / 1UZ-FE (Japanese legendary over-engineered steel blocks)' },
      { id: 'opt_2', text: 'Mercedes-Benz OM617 (The legendary 5-cylinder diesel million-mile taxi engine)' },
      { id: 'opt_3', text: 'Honda K20 / K24 (High-revving VTEC workhorse reliability)' },
      { id: 'opt_4', text: 'GM Small Block 350 / LS1 (American V8 simplicity and parts availability)' }
    ],
    tags: ['cars', 'engines', 'reliability', 'mechanics']
  },
  {
    type: 'DEBATE',
    title: 'Manual Transmission Stick-Shift vs Dual-Clutch Automatic Paddles: What delivers pure driving engagement?',
    description: 'Three-pedal heel-and-toe driver connection versus lightning-fast 50ms dual-clutch lap times and traffic ease.',
    category: 'Automobile',
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    sideA: 'Manual 6-Speed (Pure Tactile Driver Mechanical Soul)',
    sideB: 'Dual-Clutch DCT (Unmatched Speed, Precision & Track Dominance)',
    tags: ['cars', 'manual', 'transmission', 'driving']
  },

  // --- TRAVEL & LIFESTYLE ---
  {
    type: 'QUESTION',
    title: 'What travel destination was so wildly disappointing that you would never recommend anyone go there?',
    description: 'The classic tourist traps where hype, crowds, and overpriced scams ruined the experience.',
    category: 'Lifestyle',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    options: [
      { id: 'opt_1', text: 'Venice / Paris in peak July (Overwhelming crowds, trash, and pickpocket hotspots)' },
      { id: 'opt_2', text: 'Dubai (Artificial concrete mega-malls with zero walkable historic soul)' },
      { id: 'opt_3', text: 'Bali tourist centers (Traffic jams, influencers posing everywhere, dirty beaches)' },
      { id: 'opt_4', text: 'Times Square / Hollywood Walk of Fame (Dirty tourist traps with pushy souvenir hawkers)' }
    ],
    tags: ['travel', 'touristtrap', 'vacation', 'scams']
  },
  {
    type: 'DEBATE',
    title: 'Luxury All-Inclusive 5-Star Resort vs Roughing It Backpacking & Hostels: Which yields real lifetime memories?',
    description: 'Pristine infinity pools and champagne luxury versus spontaneous local encounters, overcoming adversity, and budget freedom.',
    category: 'Lifestyle',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    sideA: 'All-Inclusive 5-Star Resort (Pure Stress Relief & Rejuvenation)',
    sideB: 'Backpacking & Hostels (Raw Adventure & Unfiltered Cultural Immersion)',
    tags: ['travel', 'backpacking', 'luxury', 'vacation']
  },

  // --- PHILOSOPHY, BOOKS & WISDOM ---
  {
    type: 'QUESTION',
    title: 'What is a harsh psychological truth about human nature that most people live in denial about?',
    description: 'A reality of human behavior documented in history that people hate acknowledging.',
    category: 'Reading',
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    options: [
      { id: 'opt_1', text: 'People judge your competence primarily by your physical appearance & confidence, not intellect' },
      { id: 'opt_2', text: 'Most people don’t want the truth; they want reassurance that their current worldview is correct' },
      { id: 'opt_3', text: 'Envy is the only vice people hide completely; friends will support you until you surpass them' },
      { id: 'opt_4', text: 'Character is determined by how someone behaves when they have absolute power over someone weaker' }
    ],
    tags: ['psychology', 'philosophy', 'wisdom', 'humannature']
  },
  {
    type: 'DEBATE',
    title: 'Stoicism (Emotional Resilience & Inner Control) vs Romanticism (Embracing Full Spectrum of Passion & Chaos): How should life be lived?',
    description: 'Marcus Aurelius’s disciplined tranquil fortress versus living intensely with unfiltered artistic emotion, heartbreak, and ecstatic highs.',
    category: 'Reading',
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    sideA: 'Stoic Equilibrium (Tranquility, Self-Mastery & Unshakable Duty)',
    sideB: 'Romantic Vitality (Deep Passion, Ecstatic Expression & Creative Fire)',
    tags: ['stoicism', 'philosophy', 'books', 'mindset']
  },
  {
    type: 'HOT_TAKE',
    content: 'Wisdom is not knowing what to say in every situation; wisdom is knowing when to stay completely silent and observe.',
    topic: 'Philosophy',
    category: 'Reading',
    communityId: 'comm_life',
    communityName: 'Reading Freaks'
  }
];

// Expanded thematic generator matrix across all communities
const EXPANDED_THEMES = [
  { topic: 'AI Agents & Automation', category: 'Technology', commId: 'comm_ai', commName: 'AI Freaks' },
  { topic: 'Smartphones & Privacy', category: 'Technology', commId: 'comm_technology', commName: 'Technology Freaks' },
  { topic: 'Silicon Valley Startups', category: 'Business', commId: 'comm_startup', commName: 'Startup Freaks' },
  { topic: 'Corporate Politics & Promotion', category: 'Business', commId: 'comm_business', commName: 'Business Freaks' },
  { topic: 'Compound Interest & Stocks', category: 'Finance', commId: 'comm_money', commName: 'Finance Freaks' },
  { topic: 'Real Estate & Housing Bubble', category: 'Real Estate', commId: 'comm_real_estate', commName: 'Real Estate Freaks' },
  { topic: 'Modern Marriage & Communication', category: 'Life', commId: 'comm_relationship', commName: 'Relationship Freaks' },
  { topic: 'Weightlifting & Metabolism', category: 'Health & Wellness', commId: 'comm_health_wellness', commName: 'Health & Wellness Freaks' },
  { topic: 'AAA Video Games & Modding', category: 'Entertainment', commId: 'comm_gaming', commName: 'Gaming Freaks' },
  { topic: 'Cinematic Masterpieces & Nolan', category: 'Entertainment', commId: 'comm_movies_music', commName: 'Movies & Music Freaks' },
  { topic: 'EV Supercars vs Gas V8s', category: 'Automobile', commId: 'comm_automobile', commName: 'Automobile Freaks' },
  { topic: 'Solo Backpacking & Hidden Gems', category: 'Lifestyle', commId: 'comm_travel', commName: 'Travel Freaks' },
  { topic: 'Michelin Star vs Street Kitchen', category: 'Food & Drinks', commId: 'comm_food', commName: 'Food & Drinks Freaks' },
  { topic: 'Stoic Philosophy & History', category: 'Reading', commId: 'comm_life', commName: 'Reading Freaks' },
  { topic: 'Championship Football & NBA Legends', category: 'Sports', commId: 'comm_sports', commName: 'Sports Freaks' },
  { topic: 'Sneaker Grails & Resell Market', category: 'Shoes', commId: 'comm_shoes', commName: 'Shoes Freaks' },
  { topic: 'Minimalist Wardrobe & Quiet Luxury', category: 'Lifestyle', commId: 'comm_fashion', commName: 'Fashion Freaks' },
  { topic: 'Rescue Dogs & Cat Psychology', category: 'Pet', commId: 'comm_pet', commName: 'Pet Freaks' },
  { topic: 'Classical Art vs Generative AI Art', category: 'Art', commId: 'comm_art', commName: 'Art Freaks' }
];

const QUESTION_BANK = [
  { q: 'What is a life advice that sounds profoundly wise on paper but fails miserably in real life?', options: ['"Follow your passion without a monetizable skill"', '"Never go to bed angry (forces sleep-deprived 3am arguments)"', '"Always be 100% brutally honest with everyone"', '"Money cannot buy happiness (poverty buys misery)"'] },
  { q: 'What is an industry that is 90% psychological illusion and 10% actual substance?', options: ['Luxury fashion & diamond jewelry pricing', 'High-end skincare & anti-aging creams', 'Business coaching & manifestation gurus', 'Cryptocurrency meme tokens & NFT projects'] },
  { q: 'What is a skill you learned in your early 20s that compounded to make you wealthy or peaceful later?', options: ['Writing clear, persuasive sales copy and emails', 'Disciplined monthly dollar-cost averaging into broad index funds', 'Public speaking and leading high-pressure meetings with calm', 'Basic coding and workflow automation with Python/AI'] },
  { q: 'What is the most toxic mindset that modern social media has normalized in our culture?', options: ['Comparing your behind-the-scenes life to everyone else’s curated highlight reel', 'Believing you must turn every personal hobby into a monetized side-hustle', 'Main-character syndrome and filming people in public for TikTok views', 'Instant outrage over 10-second out-of-context video clips'] },
  { q: 'If you could know the absolute, indisputable objective truth to ONE of these mysteries, which do you pick?', options: ['Are there intelligent extraterrestrial civilizations currently in our galaxy?', 'What happens to human consciousness after biological brain death?', 'Who actually assassinated JFK and who was behind the 20th century power cabals?', 'Is the universe a mathematical simulation run on higher-dimensional hardware?'] },
  { q: 'What is a product under $50 that dramatically upgraded your daily quality of life?', options: ['A high-grade contoured memory foam cervical pillow for neck alignment', 'A 10-foot braided high-speed phone charger cable next to the bed', 'A quality tongue scraper and high-frequency sonic toothbrush', 'An insulated stainless steel 32oz water tumbler with leakproof straw'] },
  { q: 'What is the most underrated indicator of genuine high intelligence in a conversation?', options: ['The ability to explain extraordinarily complex ideas in simple 5th-grade analogies', 'Genuinely changing their mind and admitting fault when presented with better empirical data', 'Listening with intense curiosity instead of just waiting for their turn to speak', 'Comfort with saying "I don’t know enough about that to have an opinion"'] },
  { q: 'What is an unwritten life rule that you wish you knew at 18 years old?', options: ['Nobody is watching you or judging you as closely as your own anxiety tells you', 'Your peer group will determine 80% of your trajectory; prune toxic friends mercilessly', 'Compound interest in health, reputation, and investing starts on day one', 'Failure in your 20s has almost zero downside; playing safe is the biggest risk'] }
];

const DEBATE_BANK = [
  { title: 'Should Universal Basic Income (UBI) of $1,500/month be funded by AI & automation taxation?', sideA: 'Yes (Guarantees Floor & Prevents Mass Economic Despair)', sideB: 'No (Destroys Labor Incentives & Causes Hyper-Inflation)' },
  { title: 'Are Human Beings Hardwired for Monogamy for Life, or Is Long-term Marriage a Social Construct?', sideA: 'Natural Pair-Bonding & Evolutionary Stability', sideB: 'Social Construct (Serial Monogamy Is More Realistic)' },
  { title: 'Nuclear Energy vs 100% Solar/Wind Renewables: What is the only realistic zero-carbon baseload power?', sideA: 'Nuclear Power (Continuous 24/7 Grid Reliability & High Density)', sideB: 'Solar, Wind & Battery Storage (Safe, Decentralized & Rapid Deployment)' },
  { title: 'Is it better to raise children in a vibrant Global City or a quiet rural small town?', sideA: 'Global City (Diverse Exposure, Cultural Immersion & World-Class Ambition)', sideB: 'Quiet Town (Nature, Safety, Tight Community & Low Stress)' },
  { title: 'Should algorithms and AI search engines be legally prohibited from training on copyrighted creative art without royalties?', sideA: 'Yes (Protects Human Artists & Creators Intellectual Property)', sideB: 'No (Fair Use Principle; Learning Patterns Is How Humans Learn)' }
];

const HOT_TAKE_BANK = [
  'Being "busy" is not a status symbol. True success is waking up on a Tuesday with nothing on your calendar.',
  'Most people don’t hate Mondays; they hate spending 40 hours a week building someone else’s dream for a mediocre paycheck.',
  'If you need motivation to do something, you haven’t designed a clean enough system. Motivation is an unreliable emotion; friction-free systems are permanent.',
  'A huge portion of what people call "depression" is just chronic sleep deprivation, zero sunlight, terrible nutrition, and 8 hours of doomscrolling.',
  'The most attractive trait a human can possess is emotional self-regulation when everything is going wrong around them.',
  'Your degree gets you your first interview. After that, your ability to communicate clearly and solve messy problems is the only thing that dictates your career.',
  'People who constantly preach about loyalty are usually the ones who expect you to tolerate their toxic behavior without consequence.',
  'Reading 50 books a year is pointless vanity if you don’t change a single daily decision based on what you read.'
];

function slugify(text: string, id: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return `${base.slice(0, 60)}-${id.slice(-6)}`;
}

async function seed200Content() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    connectionLimit: 10,
  });

  console.log('⚡ Loading active user accounts for author mapping...');
  const [users] = await pool.query<any[]>('SELECT id, username, avatar, role FROM users WHERE username != "admin" LIMIT 1000');
  if (users.length === 0) {
    console.error('No users found in database!');
    await pool.end();
    return;
  }

  const generatedItems: ContentSeedItem[] = [...REDDIT_QUORA_200_POSTS];

  // Generate up to 200 items
  let counter = 0;
  while (generatedItems.length < 200) {
    const theme = EXPANDED_THEMES[counter % EXPANDED_THEMES.length];
    const typeMod = counter % 3;

    if (typeMod === 0) {
      const qTemplate = QUESTION_BANK[counter % QUESTION_BANK.length];
      generatedItems.push({
        type: 'QUESTION',
        title: `${qTemplate.q} [${theme.topic}]`,
        description: `A discussion in ${theme.commName} regarding ${theme.topic.toLowerCase()}. Vote on the perspective that matches your real-world experience.`,
        category: theme.category,
        communityId: theme.commId,
        communityName: theme.commName,
        options: qTemplate.options.map((optText, idx) => ({
          id: `opt_${idx + 1}`,
          text: optText,
          votes: Math.floor(15 + Math.random() * 45)
        })),
        tags: [theme.category.toLowerCase(), 'reddit', 'discussion', 'wisdom']
      });
    } else if (typeMod === 1) {
      const debTemplate = DEBATE_BANK[counter % DEBATE_BANK.length];
      generatedItems.push({
        type: 'DEBATE',
        title: `${debTemplate.title}`,
        description: `Join the arena in ${theme.commName}. Two compelling, steel-manned arguments are head-to-head on ${theme.topic.toLowerCase()}.`,
        category: theme.category,
        communityId: theme.commId,
        communityName: theme.commName,
        sideA: debTemplate.sideA,
        sideB: debTemplate.sideB,
        tags: [theme.category.toLowerCase(), 'debate', 'perspectives']
      });
    } else {
      const htText = HOT_TAKE_BANK[counter % HOT_TAKE_BANK.length];
      generatedItems.push({
        type: 'HOT_TAKE',
        content: htText,
        topic: theme.topic,
        category: theme.category,
        communityId: theme.commId,
        communityName: theme.commName
      });
    }
    counter++;
  }

  console.log(`Generated ${generatedItems.length} authentic Reddit & Quora discussions! Inserting into MySQL...`);

  let debateCount = 0;
  let questionCount = 0;
  let hotTakeCount = 0;

  for (let i = 0; i < generatedItems.length; i++) {
    const item = generatedItems[i];
    const author = users[Math.floor(Math.random() * users.length)];
    const timeOffsetMinutes = i * 20 + Math.floor(Math.random() * 15);
    const createdAt = new Date(Date.now() - timeOffsetMinutes * 60 * 1000).toISOString();
    const mysqlTimestamp = createdAt.replace('T', ' ').replace(/\.\d+Z$/, '');

    if (item.type === 'DEBATE') {
      const debateId = `deb_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`;
      const slug = slugify(item.title || 'debate', debateId);
      const votesA = Math.floor(35 + Math.random() * 140);
      const votesB = Math.floor(30 + Math.random() * 130);
      const commentsCount = Math.floor(10 + Math.random() * 35);

      await pool.query(
        `INSERT INTO debates (
          id, slug, title, description, community_id, community_name, community_icon,
          author_id, author_username, author_avatar, author_role, category,
          side_a, side_b, votes_a, votes_b, total_votes, comments_count, fp_reward, status,
          reactions, created_at, created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          debateId,
          slug,
          item.title,
          item.description,
          item.communityId,
          item.communityName,
          '🔥',
          author.id,
          author.username,
          author.avatar || '',
          author.role || 'FREAK',
          item.category,
          item.sideA,
          item.sideB,
          votesA,
          votesB,
          votesA + votesB,
          commentsCount,
          100,
          'ACTIVE',
          JSON.stringify({ LIKE: 45, FIRE: 32, MIND_BLOWN: 18 }),
          createdAt,
          mysqlTimestamp
        ]
      );
      debateCount++;
    } else if (item.type === 'QUESTION') {
      const qId = `q_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`;
      const slug = slugify(item.title || 'question', qId);
      const optionsWithVotes = (item.options || []).map((o, idx) => ({
        id: o.id || `opt_${idx + 1}`,
        text: o.text,
        votes: typeof o.votes === 'number' ? o.votes : Math.floor(20 + Math.random() * 60)
      }));
      const totalVotes = optionsWithVotes.reduce((acc, curr) => acc + curr.votes, 0) || Math.floor(60 + Math.random() * 120);

      await pool.query(
        `INSERT INTO questions (
          id, slug, title, description, community_id, community_name, community_icon,
          author_id, author_username, author_avatar, author_role, category,
          votes_yes, votes_no, total_votes, comments_count, is_daily_global,
          is_daily_community, tags, options, reactions, created_at, created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          qId,
          slug,
          item.title,
          item.description,
          item.communityId,
          item.communityName,
          '💡',
          author.id,
          author.username,
          author.avatar || '',
          author.role || 'FREAK',
          item.category,
          Math.floor(totalVotes / 2),
          Math.floor(totalVotes / 2),
          totalVotes,
          Math.floor(15 + Math.random() * 40),
          i === 0 ? 1 : 0,
          0,
          JSON.stringify(item.tags || ['discussion']),
          JSON.stringify(optionsWithVotes),
          JSON.stringify({ LIKE: 60, INSIGHTFUL: 45, FIRE: 28 }),
          createdAt,
          mysqlTimestamp
        ]
      );
      questionCount++;
    } else if (item.type === 'HOT_TAKE') {
      const takeId = `take_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`;
      await pool.query(
        `INSERT INTO hot_takes (
          id, author_id, author_username, author_avatar, author_role, author_level,
          content, topic, reactions_agree, reactions_maybe, reactions_disagree,
          comments_count, fp_earned, created_at, created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          takeId,
          author.id,
          author.username,
          author.avatar || '',
          author.role || 'FREAK',
          Math.floor(2 + Math.random() * 8),
          item.content,
          item.topic || 'General',
          Math.floor(40 + Math.random() * 120),
          Math.floor(15 + Math.random() * 45),
          Math.floor(10 + Math.random() * 50),
          Math.floor(8 + Math.random() * 30),
          Math.floor(60 + Math.random() * 200),
          createdAt,
          mysqlTimestamp
        ]
      );
      hotTakeCount++;
    }
  }

  console.log(`\n🎉 SUCCESS! Inserted ${generatedItems.length} Reddit & Quora viral posts:`);
  console.log(`- Debates: ${debateCount}`);
  console.log(`- Questions: ${questionCount}`);
  console.log(`- Hot Takes: ${hotTakeCount}`);

  await pool.end();
}

seed200Content().catch(err => {
  console.error('Seed 200 error:', err);
  process.exit(1);
});
