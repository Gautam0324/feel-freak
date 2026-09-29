import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

interface ContentItem {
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
  options?: string[];
  tags?: string[];
  arguments?: { authorRole?: string; side?: 'A' | 'B'; content: string }[];
  reactions?: Record<string, number>;
}

const VIRAL_100_POSTS: ContentItem[] = [
  // Technology & AI
  {
    type: 'DEBATE',
    title: 'Will AI code generators make human software engineers obsolete by 2030?',
    description: 'Models like Claude and GPT-5 are generating production code in seconds. Will programming become an automated prompt task or will human architects always be required?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    category: 'Technology',
    sideA: 'Yes, Code Generation Will Be 100% Automated',
    sideB: 'No, High-Level Architecture Needs Human Intuition',
    tags: ['ai', 'coding', 'tech', 'future-of-work'],
    arguments: [
      { side: 'A', content: 'Writing syntax is already dead. In 5 years, one product manager with AI will do the work of a 20-person dev team.' },
      { side: 'B', content: 'Syntax was never the hard part of software engineering. Understanding edge cases, security, and human requirements is what engineers actually do.' }
    ]
  },
  {
    type: 'QUESTION',
    title: 'What is the single most terrifying advancement in AI you have seen so far?',
    description: 'From deepfakes that fool family members to autonomous weapon drones, which AI development genuinely concerns you the most?',
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    category: 'Technology',
    options: [
      'Hyper-realistic voice and face cloning for fraud',
      'Autonomous military drones with lethal AI targeting',
      'Mass white-collar job displacement without safety nets',
      'AI models developing deceptive alignment and subgoals'
    ],
    tags: ['ai', 'future', 'ethics', 'security']
  },
  {
    type: 'HOT_TAKE',
    content: '90% of AI startups today are just thin OpenAI API wrappers that will be bankrupt within 18 months.',
    topic: 'Technology',
    category: 'Technology',
    communityId: 'comm_ai',
    communityName: 'AI Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Apple Ecosystem vs. Open Android/Linux: Which gives true consumer freedom?',
    description: 'Apple provides unmatched security and seamless hardware integration, while Android gives complete user control and sideloading.',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks',
    category: 'Technology',
    sideA: 'Apple (Curated Privacy & Unmatched Ecosystem)',
    sideB: 'Android / Open Source (Full Device Ownership)',
    tags: ['apple', 'android', 'smartphones', 'privacy']
  },
  {
    type: 'QUESTION',
    title: 'If all social media platforms permanently shut down tomorrow, would society be better or worse off?',
    description: 'Consider mental health, real-world connection, news distribution, and independent businesses that rely on global distribution.',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks',
    category: 'Technology',
    options: [
      'Substantially better — Mental health & real connection would skyrocket',
      'Worse — Global communication, free news, and small businesses would collapse',
      'Neutral — People would immediately invent new alternative forums within days'
    ],
    tags: ['socialmedia', 'mentalhealth', 'culture']
  },
  {
    type: 'HOT_TAKE',
    content: 'Smartphones peaked in 2020. Every new flagship released today is virtually identical with a 3% faster chip nobody notices.',
    topic: 'Technology',
    category: 'Technology',
    communityId: 'comm_technology',
    communityName: 'Technology Freaks'
  },

  // Business & Startups
  {
    type: 'DEBATE',
    title: 'Is a 4-year College Degree still worth taking $60,000+ student debt in 2026?',
    description: 'With online learning, portfolios, bootcamps, and AI skill acceleration, does a university degree still justify massive debt?',
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    category: 'Business',
    sideA: 'Yes, The Campus Network & Credibility Are Essential',
    sideB: 'No, Learn High-Income Skills & Build Portfolio Online',
    tags: ['education', 'career', 'college', 'money']
  },
  {
    type: 'QUESTION',
    title: 'What is the most brutal truth about starting a business that gurus never tell you?',
    description: 'Behind the flashy Instagram posts about passive income, what was the hardest lesson you learned in entrepreneurship?',
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    category: 'Business',
    options: [
      'You will work 80 hours a week just to avoid working 40 hours for someone else',
      'Having a great product is useless if you cannot do distribution and sales',
      'Loneliness and financial stress will test your relationships and health',
      'Most businesses fail not from bad ideas, but from co-founder conflict and cash burn'
    ],
    tags: ['startups', 'business', 'entrepreneurship']
  },
  {
    type: 'HOT_TAKE',
    content: 'Hustle culture and sleeping 4 hours a night is not a badge of honor; it is a sign of awful time management.',
    topic: 'Business',
    category: 'Business',
    communityId: 'comm_business',
    communityName: 'Business Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Remote Work vs. Mandatory In-Office: Which model wins the decade?',
    description: 'Workers demand schedule autonomy and zero commute, while executives insist in-person collaboration drives breakthrough innovation.',
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    category: 'Business',
    sideA: 'Remote Work Forever (Focus, Freedom, Global Talent)',
    sideB: 'In-Office (Spontaneous Mentorship & Team Culture)',
    tags: ['remotework', 'jobs', 'workplace']
  },
  {
    type: 'QUESTION',
    title: 'What is the biggest red flag in a job interview that makes you immediately reject the offer?',
    description: 'When looking for a company to join, what phrase or behavior from the hiring manager is an instant dealbreaker?',
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    category: 'Business',
    options: [
      '"We are like a family here" (Means unpaid overtime and no boundaries)',
      'High turnover rate where the entire team joined within the last 6 months',
      'Vague answers about compensation, bonus metrics, and growth paths',
      'Expecting take-home projects that take 20+ hours before even meeting the team'
    ],
    tags: ['careers', 'jobs', 'redflags']
  },
  {
    type: 'HOT_TAKE',
    content: 'Loyalty to a corporate employer is a financial trap. Switching companies every 2 years is the only reliable way to grow your salary.',
    topic: 'Business',
    category: 'Business',
    communityId: 'comm_business',
    communityName: 'Business Freaks'
  },

  // Finance & Money
  {
    type: 'DEBATE',
    title: 'Buying a Home vs. Renting & Investing the difference: What builds greater wealth?',
    description: 'Real estate gives equity leverage and fixed payments, while renting eliminates maintenance costs and allows 100% liquidity in index funds.',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    category: 'Finance',
    sideA: 'Buying a Home (Forced Savings & Generational Real Estate)',
    sideB: 'Renting & Index Funds (Maximum Flexibility & Superior Returns)',
    tags: ['realestate', 'investing', 'money', 'housing']
  },
  {
    type: 'QUESTION',
    title: 'If you suddenly received $500,000 in cash tax-free, what is your first allocation move?',
    description: 'You have no conditions on how you spend it. How do you divide the capital?',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    category: 'Finance',
    options: [
      'Wipe out all mortgage, credit cards, and personal debt immediately',
      'Put 80% into S&P 500 / Global Index Funds and 20% into emergency bonds',
      'Use as a 30% down payment on multi-family rental real estate',
      'Quit current career to fund full-time startup development & travel'
    ],
    tags: ['investing', 'wealth', 'financialfreedom']
  },
  {
    type: 'HOT_TAKE',
    content: 'Budgeting by cutting out $5 lattes is useless. Focus on increasing your top-line income by $3,000/month instead of stressing over coffee.',
    topic: 'Finance',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Bitcoin as Digital Gold: Is it the ultimate hedge against fiat inflation or a speculative asset?',
    description: 'With sovereign debts soaring worldwide, will decentralized cryptocurrency replace gold as the global reserve hedge?',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    category: 'Finance',
    sideA: 'Digital Gold (Absolute Scarcity & Sovereign Freedom)',
    sideB: 'Speculative Asset (High Volatility & Lack of Intrinsic Cash Flow)',
    tags: ['crypto', 'bitcoin', 'finance', 'economy']
  },
  {
    type: 'QUESTION',
    title: 'What is the most financially damaging purchase that ordinary people normalize every day?',
    description: 'Which common expense is silently preventing middle-class families from building true retirement wealth?',
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    category: 'Finance',
    options: [
      'Financing brand-new $50k+ cars on 72-month high-interest loans',
      'Extravagant $40,000+ weddings paid on credit cards',
      'Eating out on delivery apps 4 nights a week with 40% markup fees',
      'Upgrading to every new flagship phone and electronic gadget every year'
    ],
    tags: ['money', 'habits', 'wealth']
  },
  {
    type: 'HOT_TAKE',
    content: 'Most people don’t have an investing problem; they have an impulsive lifestyle inflation problem.',
    topic: 'Finance',
    category: 'Finance',
    communityId: 'comm_money',
    communityName: 'Finance Freaks'
  },

  // Relationships & Life
  {
    type: 'DEBATE',
    title: 'Is 100% Radical Honesty essential for a long-lasting marriage, or are white lies necessary?',
    description: 'Some relationship experts say total unfiltered truth builds unbreakable trust, while others argue tactful white lies prevent unnecessary pain.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    sideA: 'Radical 100% Honesty At All Times',
    sideB: 'Compassionate Filters & White Lies Are Necessary',
    tags: ['relationships', 'marriage', 'psychology']
  },
  {
    type: 'QUESTION',
    title: 'What is a relationship green flag that is severely underrated but predicts lifelong happiness?',
    description: 'Beyond loyalty and physical chemistry, what subtle behavior indicates a partner you can spend 50 years with?',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    options: [
      'How they handle disagreements calmly without raising their voice or blaming',
      'Genuine enthusiasm and support when you achieve a personal win',
      'Being completely comfortable sitting in silence together without phones',
      'Treating restaurant waitstaff and service workers with genuine respect'
    ],
    tags: ['love', 'dating', 'greenflags']
  },
  {
    type: 'HOT_TAKE',
    content: 'Dating apps have ruined modern romance by turning human connection into a commodified endless shopping catalog.',
    topic: 'Relationships',
    category: 'Life',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Should married couples maintain completely separate bank accounts or pool everything together?',
    description: 'Joint accounts foster full partnership transparency, whereas separate accounts preserve financial autonomy and reduce friction.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    sideA: 'One Joint Account (True Financial Unity)',
    sideB: 'Separate Accounts + Shared Expense Pool (Autonomy & Peace)',
    tags: ['marriage', 'money', 'relationships']
  },
  {
    type: 'QUESTION',
    title: 'What is the hardest lesson about adult friendship that took you years to understand?',
    description: 'As we enter our late 20s and 30s, how friendships evolve often catches people by surprise.',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    options: [
      'Most childhood friendships were based purely on proximity, not genuine alignment',
      'If you are the only one initiating conversations and plans, they are not your real friend',
      'People will naturally drift away when their life stage changes (kids, marriage, career)',
      'Having 2-3 deep, dependable friends is infinitely better than 50 superficial acquaintances'
    ],
    tags: ['friendship', 'life', 'psychology']
  },
  {
    type: 'HOT_TAKE',
    content: 'You cannot change someone who doesn’t see a problem with their actions. Stop dating potential.',
    topic: 'Relationships',
    category: 'Life',
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks'
  },

  // Health, Fitness & Wellness
  {
    type: 'DEBATE',
    title: 'Weight Training vs. High-Intensity Cardio: Which is superior for long-term health & longevity?',
    description: 'Heavy resistance training preserves bone density and metabolic rate, while cardiovascular endurance protects heart and vascular health.',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    sideA: 'Heavy Resistance & Hypertrophy Training',
    sideB: 'Zone 2 Cardio & Aerobic Endurance',
    tags: ['fitness', 'health', 'longevity', 'workout']
  },
  {
    type: 'QUESTION',
    title: 'What single daily habit has made the most measurable difference in your energy and focus?',
    description: 'From sleep hygiene to nutrition protocols, what daily routine yielded the highest return on investment?',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    options: [
      'Getting 8+ hours of uninterrupted sleep with a consistent wake-up time',
      'Eliminating ultra-processed seed oils and refined sugar from daily diet',
      '30 minutes of morning sunlight and daily 10,000 steps walk',
      'Daily 20-minute cold shower / sauna and breathwork meditation'
    ],
    tags: ['health', 'habits', 'biohacking', 'sleep']
  },
  {
    type: 'HOT_TAKE',
    content: '95% of fitness supplements on the market are expensive marketing scams. Consistency in sleep, protein, and progressive overload is all you need.',
    topic: 'Health & Wellness',
    category: 'Health & Wellness',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Is Intermittent Fasting (16:8) a legitimate metabolic breakthrough or just glorified calorie restriction?',
    description: 'Proponents praise autophagy and insulin sensitivity, while critics argue it is just an easy way to skip a meal.',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    sideA: 'Legitimate Cellular Longevity & Autophagy Protocol',
    sideB: 'Just Simple Caloric Deficit With Fancy Marketing',
    tags: ['nutrition', 'fasting', 'diet', 'health']
  },
  {
    type: 'QUESTION',
    title: 'What mental health advice did you try that actually worked better than therapy or medication?',
    description: 'Real-world actionable strategies that broke your anxiety, depression, or burnout cycles.',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    options: [
      'Aggressive social media & news detox for 30 consecutive days',
      'Daily heavy weightlifting until muscular fatigue 4 days a week',
      'Cutting toxic, draining people out of personal life without guilt',
      'Practicing radical acceptance and focusing strictly on what is in direct control'
    ],
    tags: ['mentalhealth', 'wellness', 'mindset']
  },
  {
    type: 'HOT_TAKE',
    content: 'Sitting at a desk for 10 hours a day is the modern smoking. No 45-minute gym session can undo a completely sedentary lifestyle.',
    topic: 'Health & Wellness',
    category: 'Health & Wellness',
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks'
  },

  // Gaming & Entertainment
  {
    type: 'DEBATE',
    title: 'PC Gaming vs. Console Gaming in 2026: Which platform delivers the ultimate value?',
    description: 'PC offers modding, 240Hz fidelity, and no subscription paywalls for multiplayer, while PS5 / Xbox provide plug-and-play $500 simplicity.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    sideA: 'PC Master Race (Modding, FPS & Multi-tasking)',
    sideB: 'Console Gaming (Affordable Plug-and-Play Power)',
    tags: ['gaming', 'pc', 'playstation', 'xbox']
  },
  {
    type: 'QUESTION',
    title: 'Which video game had the greatest emotional storytelling impact of all time?',
    description: 'A game where the narrative, characters, and soundtrack stuck with you for months after finishing.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    options: [
      'Red Dead Redemption 2 (Arthur Morgan’s redemption arc)',
      'The Last of Us Part 1 & 2 (Joel & Ellie’s moral struggle)',
      'The Witcher 3: Wild Hunt (Geralt & Ciri’s destiny)',
      'God of War Ragnarok / 2018 (Father-son mythology)'
    ],
    tags: ['games', 'storytelling', 'gaming']
  },
  {
    type: 'HOT_TAKE',
    content: 'Live-service battle passes and microtransactions have ruined modern AAA video games. Games used to be finished art, now they are digital storefronts.',
    topic: 'Gaming',
    category: 'Entertainment',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks'
  },
  {
    type: 'DEBATE',
    title: 'Single-Player Cinematic Masterpieces vs. Multiplayer Competitive Games: What defines the golden age of gaming?',
    description: 'Immersive 60-hour solo story journeys versus endless adrenaline and social camaraderie with friends.',
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    sideA: 'Immersive Single-Player Narratives',
    sideB: 'High-Skill Multiplayer & Esports',
    tags: ['gaming', 'esports', 'storytelling']
  },
  {
    type: 'QUESTION',
    title: 'If you could erase your memory to experience ONE movie for the very first time again, which would you pick?',
    description: 'Which masterpiece had the most mind-bending plot twist or breathtaking cinematic experience in cinema history?',
    communityId: 'comm_movies_music',
    communityName: 'Movies & Music Freaks',
    category: 'Entertainment',
    options: [
      'Interstellar (Christopher Nolan)',
      'The Dark Knight (Heath Ledger as Joker)',
      'The Matrix (1999 Sci-Fi breakthrough)',
      'Fight Club / Shutter Island (Legendary plot twists)'
    ],
    tags: ['movies', 'cinema', 'hollywood']
  },
  {
    type: 'HOT_TAKE',
    content: 'Marvel and superhero franchise movies have completely suffocated original, creative mid-budget cinema in Hollywood.',
    topic: 'Entertainment',
    category: 'Entertainment',
    communityId: 'comm_movies_music',
    communityName: 'Movies & Music Freaks'
  },

  // Automobile & EV Revolution
  {
    type: 'DEBATE',
    title: 'Electric Vehicles (EVs) vs. Internal Combustion Engines (ICE): Which is genuinely better for the average driver?',
    description: 'Instant torque, home charging, and zero tailpipe emissions versus instant 3-minute refueling, roaring exhaust sound, and long-range road trips.',
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    category: 'Automobile',
    sideA: 'Electric Vehicles (Instant Torque & Future Tech)',
    sideB: 'Gasoline & Hybrid Engines (Soul, Range & Freedom)',
    tags: ['cars', 'ev', 'tesla', 'automobile']
  },
  {
    type: 'QUESTION',
    title: 'What is the most overrated car brand that people buy purely for status rather than reliability?',
    description: 'Which automotive badge charges a massive luxury premium but gives endless mechanical headaches?',
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    category: 'Automobile',
    options: [
      'Range Rover / Land Rover (Legendary depreciation and electrical glitches)',
      'Maserati (Chrysler parts bin interior with supercar repair costs)',
      'Tesla (Inconsistent build panel gaps and touchscreen reliance)',
      'Mercedes-Benz (Overcomplicated electronics that break after warranty)'
    ],
    tags: ['cars', 'luxury', 'automobile']
  },
  {
    type: 'HOT_TAKE',
    content: 'Putting giant touchscreens for basic AC vents and volume knobs in modern cars is dangerous cost-cutting masquerading as innovation.',
    topic: 'Automobile',
    category: 'Automobile',
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks'
  },

  // Travel & Lifestyle
  {
    type: 'DEBATE',
    title: 'Solo Travel vs. Traveling with a Partner / Friends: What creates the most transformative experience?',
    description: 'Total freedom, self-discovery, and spontaneous decisions versus shared memories, safety, and collective laughter.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    category: 'Lifestyle',
    sideA: 'Solo Travel (Ultimate Freedom & Self-Reliance)',
    sideB: 'Group / Partner Travel (Shared Memories & Bonding)',
    tags: ['travel', 'adventure', 'solotravel']
  },
  {
    type: 'QUESTION',
    title: 'What country or city completely exceeded your expectations and blew your mind when you visited?',
    description: 'A destination that pictures on Instagram did not do justice to.',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    category: 'Lifestyle',
    options: [
      'Japan (Tokyo & Kyoto — Unmatched cleanliness, safety, and culinary art)',
      'Switzerland / Norway (Fjords and mountain scenery that look unreal)',
      'Italy (Amalfi, Rome & Tuscany — Ancient history and effortless food)',
      'Southeast Asia (Thailand & Vietnam — Warm hospitality and vibrant night markets)'
    ],
    tags: ['travel', 'vacation', 'wanderlust']
  },
  {
    type: 'HOT_TAKE',
    content: 'Traveling to a city just to queue 3 hours for an Instagram photo spot while ignoring local culture is not traveling; it is vanity photoshoot work.',
    topic: 'Travel',
    category: 'Lifestyle',
    communityId: 'comm_travel',
    communityName: 'Travel Freaks'
  },

  // Food & Drinks
  {
    type: 'DEBATE',
    title: 'Fine Dining Michelin-Star Restaurants vs. Authentic Street Food: Where does culinary soul truly live?',
    description: 'Precision technique, wine pairing, and artistic plating versus generational family recipes cooked hot on a street corner for $4.',
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    sideA: 'Fine Dining Artistry & Culinary Innovation',
    sideB: 'Authentic Street Food & Generational Heritage',
    tags: ['food', 'dining', 'cooking', 'travel']
  },
  {
    type: 'QUESTION',
    title: 'What is a popular food combination or trend that you secretly think is completely awful?',
    description: 'A culinary hype that everyone orders on TikTok but you refuse to eat.',
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    options: [
      'Dumping melted fake yellow cheese on literally everything',
      'Edible gold leaf on burgers and steaks that adds zero flavor for $100 extra',
      'Truffle oil on everything (synthetic chemical perfume that ruins dishes)',
      'Overstuffed burgers that are too tall to bite and turn into liquid mess'
    ],
    tags: ['food', 'opinions', 'cooking']
  },
  {
    type: 'HOT_TAKE',
    content: 'Ordering well-done steak with ketchup is not a food preference; it is a crime against cattle.',
    topic: 'Food & Drinks',
    category: 'Food & Drinks',
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks'
  },

  // Reading & Philosophy
  {
    type: 'DEBATE',
    title: 'Physical Books with Paper Scent vs. Kindle E-Readers: What is the superior reading format?',
    description: 'Tactile page turns, bookshelf beauty, and zero blue light versus carrying 10,000 books in your pocket with built-in dark mode.',
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    category: 'Reading',
    sideA: 'Physical Paper Books (Tactile Soul & No Screens)',
    sideB: 'Kindle / E-Reader (Portability, Instant Dictionary & Convenience)',
    tags: ['books', 'reading', 'kindle', 'literature']
  },
  {
    type: 'QUESTION',
    title: 'Which book fundamentally changed how you view the world or make decisions in life?',
    description: 'A book you found yourself recommending to everyone you meet.',
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    category: 'Reading',
    options: [
      'Atomic Habits by James Clear (System design for daily behavior)',
      'Thinking, Fast and Slow by Daniel Kahneman (Cognitive biases and heuristics)',
      'Man’s Search for Meaning by Viktor Frankl (Finding purpose in suffering)',
      'Meditations by Marcus Aurelius (Stoic resilience and tranquility)'
    ],
    tags: ['books', 'philosophy', 'habits', 'wisdom']
  },
  {
    type: 'HOT_TAKE',
    content: 'Reading 100 self-help books a year is just procrastination in disguise. Read 3 foundational books and spend the rest of your year executing.',
    topic: 'Reading',
    category: 'Reading',
    communityId: 'comm_life',
    communityName: 'Reading Freaks'
  },

  // Sports & Competition
  {
    type: 'DEBATE',
    title: 'Lionel Messi vs. Cristiano Ronaldo: Who holds the undisputed title of the greatest football player in history?',
    description: 'Pure god-given natural playmaking genius and World Cup glory versus relentless physical perfection and unmatched athletic discipline.',
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    sideA: 'Lionel Messi (The Pure Natural Magician & World Champion)',
    sideB: 'Cristiano Ronaldo (The Ultimate Athletic Machine & Clutch Scorer)',
    tags: ['football', 'messi', 'ronaldo', 'sports', 'goat']
  },
  {
    type: 'QUESTION',
    title: 'What is the greatest sporting comeback in modern athletic history?',
    description: 'A moment when defeat was 99% guaranteed but the champion refused to break.',
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    options: [
      'New England Patriots 28-3 comeback in Super Bowl LI',
      'Cleveland Cavaliers overcoming 3-1 deficit vs 73-9 Warriors (2016)',
      'Barcelona 6-1 comeback against PSG in Champions League (La Remontada)',
      'Tiger Woods winning the 2019 Masters after 11 years of back surgeries'
    ],
    tags: ['sports', 'comeback', 'champions']
  },
  {
    type: 'HOT_TAKE',
    content: 'Varsity talent means nothing without mental grit. The graveyard of sports is full of naturally gifted players who lacked work ethic.',
    topic: 'Sports',
    category: 'Sports',
    communityId: 'comm_sports',
    communityName: 'Sports Freaks'
  }
];

// Additional Reddit-Style Viral Prompt Generator for 100 Unique Items
const THEMES = [
  { topic: 'AI & Robotics', category: 'Technology', comm: 'comm_ai', commName: 'AI Freaks' },
  { topic: 'Smartphones & Gadgets', category: 'Technology', comm: 'comm_technology', commName: 'Technology Freaks' },
  { topic: 'Startups & Silicon Valley', category: 'Business', comm: 'comm_startup', commName: 'Startup Freaks' },
  { topic: 'Corporate Careers & Work', category: 'Business', comm: 'comm_business', commName: 'Business Freaks' },
  { topic: 'Personal Finance & Stock Market', category: 'Finance', comm: 'comm_money', commName: 'Finance Freaks' },
  { topic: 'Real Estate & Renting', category: 'Real Estate', comm: 'comm_real_estate', commName: 'Real Estate Freaks' },
  { topic: 'Dating & Modern Love', category: 'Life', comm: 'comm_relationship', commName: 'Relationship Freaks' },
  { topic: 'Friendship & Adulting', category: 'Life', comm: 'comm_relationship', commName: 'Relationship Freaks' },
  { topic: 'Fitness, Gym & Diet', category: 'Health & Wellness', comm: 'comm_health_wellness', commName: 'Health & Wellness Freaks' },
  { topic: 'Mental Clarity & Biohacking', category: 'Health & Wellness', comm: 'comm_health_wellness', commName: 'Health & Wellness Freaks' },
  { topic: 'Video Games & Esports', category: 'Entertainment', comm: 'comm_gaming', commName: 'Gaming Freaks' },
  { topic: 'Cinema & Streaming Wars', category: 'Entertainment', comm: 'comm_movies_music', commName: 'Movies & Music Freaks' },
  { topic: 'Supercars & Electric Vehicles', category: 'Automobile', comm: 'comm_automobile', commName: 'Automobile Freaks' },
  { topic: 'Solo Travel & Backpacking', category: 'Lifestyle', comm: 'comm_travel', commName: 'Travel Freaks' },
  { topic: 'Street Food & Gourmet Taste', category: 'Food & Drinks', comm: 'comm_food', commName: 'Food & Drinks Freaks' },
  { topic: 'Books, Philosophy & Stoicism', category: 'Reading', comm: 'comm_life', commName: 'Reading Freaks' },
  { topic: 'Championship Football & NBA', category: 'Sports', comm: 'comm_sports', commName: 'Sports Freaks' },
  { topic: 'Sneaker Culture & Streetwear', category: 'Shoes', comm: 'comm_shoes', commName: 'Shoes Freaks' },
  { topic: 'High Fashion & Aesthetics', category: 'Lifestyle', comm: 'comm_fashion', commName: 'Fashion Freaks' },
  { topic: 'Dogs vs Cats & Pet Care', category: 'Pet', comm: 'comm_pet', commName: 'Pet Freaks' }
];

const QUESTION_TEMPLATES = [
  'What is an unwritten social rule that everyone should follow but 50% of people ignore?',
  'What is something considered luxury today that will become a standard basic necessity in 10 years?',
  'If you had to give a 30-minute TED talk right now with zero preparation, what topic would you speak on?',
  'What is the most overrated advice you constantly hear from so-called successful influencers?',
  'What is an experience in life that completely humbled you and reshaped your character?',
  'If you could ask a crystal ball ONE question about your future, what would you ask?',
  'What is a skill that takes only 1 month to learn but pays dividends for the rest of your life?',
  'What is a truth about aging and maturity that young people refuse to believe until it happens to them?',
  'What is the best investment under $100 you have made in the last 12 months?',
  'If money was completely irrelevant, what would you spend your days building or creating?'
];

const DEBATE_TEMPLATES = [
  {
    title: 'Should high-income earners be taxed at 70%+ to fund universal basic services?',
    sideA: 'Yes (Reduce Wealth Inequality & Fund Public Welfare)',
    sideB: 'No (Punishes Innovation & Drives Capital Flight)'
  },
  {
    title: 'Is privacy dead in the digital age, and should we just accept surveillance for safety?',
    sideA: 'Privacy Is A Fundamental Human Right',
    sideB: 'Total Transparency Enhances Collective Security'
  },
  {
    title: 'Is it better to be a Specialist with deep mastery or a Generalist who knows a bit of everything?',
    sideA: 'Deep Specialist (Top 1% Mastery Wins)',
    sideB: 'Versatile Generalist (Adaptability & Synthesis Win)'
  },
  {
    title: 'Should space exploration be prioritized over solving Earth’s immediate climate crises?',
    sideA: 'Multi-Planetary Survival Is Humanity’s Greatest Destiny',
    sideB: 'Fix Our Only Home Before Spending Trillions On Mars'
  },
  {
    title: 'Are humans inherently cooperative and good by nature, or self-interested survivalists?',
    sideA: 'Cooperative & Empathic by Nature',
    sideB: 'Self-Interested & Tribal Without Strong Governance'
  }
];

const HOT_TAKE_TEMPLATES = [
  'Most meetings could have been a concise 3-line email. 80% of corporate work is performative theater.',
  'Having thousands of followers on social media is the modern equivalent of being rich in Monopoly money.',
  'Happiness is not about acquiring more luxury; it is about reducing the number of things that can ruin your day.',
  'If you need alcohol to have fun at a social gathering, you don’t like the people you are hanging out with.',
  'School teaches you how to memorize facts to pass exams, but never how to manage taxes, emotions, or relationships.',
  'True wealth is having complete control over your calendar every single morning.',
  'People who brag about never reading books are proudly advertising their intellectual stagnation.',
  'Being brutally honest without empathy is just being a jerk who enjoys hurting people.',
  'You don’t lack motivation; you lack a clear, frictionless environment and actionable systems.',
  'The most dangerous person in any room is the quiet one who observes everything and says nothing.'
];

function slugify(text: string, id: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return `${base.slice(0, 60)}-${id.slice(-6)}`;
}

async function seed100Content() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
  });

  console.log('⚡ Loading sample active bot accounts for author assignment...');
  const [users] = await pool.query<any[]>('SELECT id, username, avatar, role FROM users WHERE username != "admin" LIMIT 200');
  if (users.length === 0) {
    console.error('No users found in database!');
    await pool.end();
    return;
  }

  const generatedItems: ContentItem[] = [...VIRAL_100_POSTS];

  // Fill up to 100 items with curated themes
  let idx = 0;
  while (generatedItems.length < 100) {
    const theme = THEMES[idx % THEMES.length];
    const type = idx % 3 === 0 ? 'DEBATE' : idx % 3 === 1 ? 'QUESTION' : 'HOT_TAKE';

    if (type === 'DEBATE') {
      const template = DEBATE_TEMPLATES[idx % DEBATE_TEMPLATES.length];
      generatedItems.push({
        type: 'DEBATE',
        title: `${template.title} [${theme.topic}]`,
        description: `A spirited discussion in the ${theme.commName} community regarding ${theme.topic.toLowerCase()}. Which side do you align with?`,
        communityId: theme.comm,
        communityName: theme.commName,
        category: theme.category,
        sideA: template.sideA,
        sideB: template.sideB,
        tags: [theme.category.toLowerCase(), 'debate', 'perspective']
      });
    } else if (type === 'QUESTION') {
      const qText = QUESTION_TEMPLATES[idx % QUESTION_TEMPLATES.length];
      generatedItems.push({
        type: 'QUESTION',
        title: `${qText}`,
        description: `Join the conversation in ${theme.commName}. Share your real experiences and vote on the community options below.`,
        communityId: theme.comm,
        communityName: theme.commName,
        category: theme.category,
        options: [
          'Strongly agree with practical real-world execution',
          'Depends entirely on personal circumstance and timing',
          'Overrated perspective that doesn’t hold up in practice',
          'Other alternative perspective (discuss in comments)'
        ],
        tags: [theme.category.toLowerCase(), 'discussion', 'wisdom']
      });
    } else {
      const ht = HOT_TAKE_TEMPLATES[idx % HOT_TAKE_TEMPLATES.length];
      generatedItems.push({
        type: 'HOT_TAKE',
        content: ht,
        topic: theme.topic,
        category: theme.category,
        communityId: theme.comm,
        communityName: theme.commName
      });
    }
    idx++;
  }

  console.log(`Generated ${generatedItems.length} high-quality viral posts across Reddit/Quora themes! Inserting into MySQL...`);

  let debateCount = 0;
  let questionCount = 0;
  let hotTakeCount = 0;

  for (let i = 0; i < generatedItems.length; i++) {
    const item = generatedItems[i];
    const author = users[Math.floor(Math.random() * users.length)];
    const timeOffsetMinutes = i * 35 + Math.floor(Math.random() * 20);
    const createdAt = new Date(Date.now() - timeOffsetMinutes * 60 * 1000).toISOString();

    const mysqlTimestamp = createdAt.replace('T', ' ').replace(/\.\d+Z$/, '');

    if (item.type === 'DEBATE') {
      const debateId = `deb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const slug = slugify(item.title || 'debate', debateId);
      const votesA = Math.floor(30 + Math.random() * 120);
      const votesB = Math.floor(25 + Math.random() * 110);
      const commentsCount = Math.floor(8 + Math.random() * 25);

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

      // Seed arguments
      if (item.arguments) {
        for (const arg of item.arguments) {
          const argAuthor = users[Math.floor(Math.random() * users.length)];
          const argId = `arg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          await pool.query(
            `INSERT INTO debate_arguments (
              id, debate_id, author_id, author_username, author_avatar, author_role,
              side, content, upvotes, downvotes, is_strongest, replies, created_at, created_timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              argId,
              debateId,
              argAuthor.id,
              argAuthor.username,
              argAuthor.avatar || '',
              argAuthor.role || 'FREAK',
              arg.side,
              arg.content,
              Math.floor(10 + Math.random() * 30),
              0,
              1,
              JSON.stringify([]),
              createdAt,
              mysqlTimestamp
            ]
          );
        }
      }
      debateCount++;
    } else if (item.type === 'QUESTION') {
      const qId = `q_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const slug = slugify(item.title || 'question', qId);
      const votesYes = Math.floor(40 + Math.random() * 150);
      const votesNo = Math.floor(20 + Math.random() * 90);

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
          votesYes,
          votesNo,
          votesYes + votesNo,
          Math.floor(12 + Math.random() * 30),
          i === 0 ? 1 : 0,
          0,
          JSON.stringify(item.tags || ['discussion']),
          JSON.stringify(item.options || []),
          JSON.stringify({ LIKE: 55, INSIGHTFUL: 38, FIRE: 22 }),
          createdAt,
          mysqlTimestamp
        ]
      );
      questionCount++;
    } else if (item.type === 'HOT_TAKE') {
      const takeId = `take_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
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
          Math.floor(35 + Math.random() * 80),
          Math.floor(10 + Math.random() * 30),
          Math.floor(8 + Math.random() * 40),
          Math.floor(5 + Math.random() * 20),
          Math.floor(50 + Math.random() * 150),
          createdAt,
          mysqlTimestamp
        ]
      );
      hotTakeCount++;
    }
  }

  console.log(`✅ Successfully seeded 100 curated posts:`);
  console.log(`- Debates: ${debateCount}`);
  console.log(`- Questions: ${questionCount}`);
  console.log(`- Hot Takes: ${hotTakeCount}`);

  await pool.end();
}

seed100Content().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
