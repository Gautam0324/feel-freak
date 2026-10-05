import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

interface DebateSeed {
  communityId: string;
  communityName: string;
  category: string;
  title: string;
  description: string;
  sideA: string;
  sideB: string;
  argsA: string[];
  argsB: string[];
}

const NEW_TRIBES_DEBATES: DebateSeed[] = [
  // 1. comm_ai - AI Freaks
  {
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    category: 'Technology',
    title: 'Open-Source AI Weights vs Closed Commercial APIs: Is Unrestricted AI Model Access a National Security Threat?',
    description: 'Should foundation models like Llama be fully open-source for global researchers, or must Frontier models be restricted behind closed enterprise APIs (OpenAI/Anthropic) to prevent bioweapons and rogue cyberattacks?',
    sideA: 'Open-Source AI (Democratizes Power & Prevents Monopolies)',
    sideB: 'Closed Regulated APIs (Prevents Catastrophic Misuse)',
    argsA: [
      'Concentrating frontier intelligence inside 3 Silicon Valley boardrooms is far more dangerous than open scientific research.',
      'Open-source models allow independent security audits and protect against censorship and corporate gatekeeping.'
    ],
    argsB: [
      'Once rogue actors download unrestricted model weights, you cannot patch or recall dangerous biological synthesis or malware exploits.',
      'Frontier models require responsible red-teaming and safety guardrails that open weights bypass completely.'
    ]
  },
  {
    communityId: 'comm_ai',
    communityName: 'AI Freaks',
    category: 'Technology',
    title: 'AI Companions & Romantic Chatbots: Are Digital Relationships a Cure for Loneliness or Mental Health Erosion?',
    description: 'Millions are forming emotional bonds with conversational AI agents. Are they healthy emotional supplements or addictive escapes from messy human relationships?',
    sideA: 'Cure for Loneliness (Safe, Empathetic & Always Available)',
    sideB: 'Social Erosion (Stunts Real Human Vulnerability & Intimacy)',
    argsA: [
      'For isolated individuals or socially anxious youth, non-judgmental AI companions provide emotional support and active listening.',
      'They offer a safe sandbox to practice conversational confidence without fear of rejection.'
    ],
    argsB: [
      'Bots provide synthetic validation without the real-world compromises and friction that build true emotional maturity.',
      'Users become addicted to compliant artificial flattery and become incapable of handling real human conflict.'
    ]
  },

  // 2. comm_sports - Sports Freaks
  {
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    title: 'Is Formula 1 All About the Car and Engineering, or Does Driver Skill Still Dictate Champions?',
    description: 'Would Max Verstappen, Lewis Hamilton, or Fernando Alonso win in a midfield Haas or Williams car, or is 85% of modern F1 decided by aerodynamic engineers at the factory?',
    sideA: 'The Machine (Aero & Engine Dominance Dictates 85% of Wins)',
    sideB: 'The Driver (Elite Tire Management, Wet Weather & Racecraft Edge)',
    argsA: [
      'Put any top-10 driver in the dominant Red Bull or Mercedes rocket ship and they will win Grand Prix after Grand Prix.',
      'Superstar champions immediately look ordinary when their team miscalculates wind-tunnel aero ground effect.'
    ],
    argsB: [
      'Extracting that final 0.2 seconds per lap on the edge of grip in Monaco or rain storms requires supernatural driver genius.',
      'Verstappen and Hamilton routinely demolished teammates who had identical machinery in the exact same garage.'
    ]
  },
  {
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    title: 'Modern Sports Analytics & "Moneyball" Have Made Watching Live Games Boring: Fact or Fiction?',
    description: 'Three-point spam in basketball, corner-kick algorithms in football, and pitch-count defensive shifts in baseball. Has hyper-efficiency killed sporting romance?',
    sideA: 'Fact — Algorithmic Efficiency Killed Flare & Individual Creativity',
    sideB: 'Fiction — The Highest Level of Execution & Strategy Ever Seen',
    argsA: [
      'NBA teams just shoot 50 threes a game and football managers forbid dribblers from taking risks in the final third.',
      'Sports are entertainment first; spreadsheet optimization turns electrifying chaos into predictable formulas.'
    ],
    argsB: [
      'Athletes today are faster, smarter, and tactical positioning is at its historical pinnacle.',
      'Analytics exposes lazy myths and rewards teams that maximize every possession objectively.'
    ]
  },

  // 3. comm_food - Food & Drinks Freaks
  {
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    title: 'Air Fryers vs Traditional Cast Iron Skillets: What Deserves the Permanent Countertop Spot in Modern Kitchens?',
    description: 'Rapid convection hot air frying with zero oil vs heavy seasoned cast iron searing with rich butter and Maillard crust.',
    sideA: 'Air Fryer (Speed, Crispy Health & Zero Cleanup Hassle)',
    sideB: 'Cast Iron (Unmatched Searing Heat, Flavor & 100-Year Durability)',
    argsA: [
      'Reheating fries, roasting vegetables, and cooking protein in 10 minutes without preheating an oven changes daily life.',
      'Uses 80% less cooking oil with zero greasy kitchen splatter.'
    ],
    argsB: [
      'You cannot get a restaurant-quality steak sear or smash burger crust in a plastic convection basket.',
      'A seasoned cast iron pan is indestructible and improves in non-stick flavor for generations.'
    ]
  },
  {
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    title: 'Plant-Based Meat Alternatives (Beyond/Impossible) vs Real Organic Grass-Fed Meat: What is Truly Healthier?',
    description: 'Ultra-processed pea protein isolates and coconut oils vs nutrient-dense, bioavailable animal protein from pasture-raised livestock.',
    sideA: 'Plant-Based Alternatives (Zero Cholesterol, Better for Planet & Ethics)',
    sideB: 'Organic Grass-Fed Meat (Pure Single-Ingredient Nutrient Density)',
    argsA: [
      'Eliminates industrial animal slaughterhouse cruelty and slashes agricultural methane emissions by 90%.',
      'Matches the texture and sizzle of ground beef without saturated animal cholesterol.'
    ],
    argsB: [
      'Fake meats are ultra-processed frankenfoods packed with sodium, seed oils, and industrial binders.',
      'Grass-fed beef provides natural zinc, iron, vitamin B12, and creatine that lab substitutes cannot match.'
    ]
  },

  // 4. comm_fashion - Fashion Freaks
  {
    communityId: 'comm_fashion',
    communityName: 'Fashion Freaks',
    category: 'Lifestyle',
    title: 'Luxury Designer Perfumes vs Boutique Indie Fragrances: Are You Just Paying for Brand Marketing?',
    description: 'Iconic designer crowd-pleasers (Bleu de Chanel, Dior Sauvage) vs artistic niche houses (Le Labo, Byredo, Maison Francis Kurkdjian).',
    sideA: 'Designer Perfumes (Mass Appeal, Projection & Compliment Magnets)',
    sideB: 'Niche Artisanal Houses (Unique Note Profiles & Raw Ingredients)',
    argsA: [
      'Designer houses spend millions testing formulas with legendary master perfumers to guarantee universal appeal.',
      'They project consistently for 8+ hours without smelling like pungent barnyard incense.'
    ],
    argsB: [
      'Designer fragrances smell generic and predictable because every second person on the subway wears Sauvage.',
      'Niche perfumery uses rare natural essences and tells complex olfactory stories.'
    ]
  },
  {
    communityId: 'comm_fashion',
    communityName: 'Fashion Freaks',
    category: 'Lifestyle',
    title: 'Oversized Boxy Fits vs Slim Tailored Silhouettes: Which Trend Will Age Better in 20 Years?',
    description: 'Baggy dropped-shoulder streetwear and wide-leg trousers vs sharp tailored cuts that contour the human physique.',
    sideA: 'Oversized Boxy (Unrivaled Comfort, Proportions & Street Swagger)',
    sideB: 'Slim Tailored (Timeless Classical Elegance That Never Ages)',
    argsA: [
      'Boxy silhouettes flatter diverse body types and allow relaxed, effortless layering.',
      'Skinny fits from 2015 already look comical and restrictive today.'
    ],
    argsB: [
      'A jacket cut precisely to your shoulders and waist will look dignified in wedding photos 50 years from now.',
      'Drowning in 3 sizes too big looks like wearing your older sibling’s hand-me-downs.'
    ]
  },

  // 5. comm_shoes - Shoes Freaks
  {
    communityId: 'comm_shoes',
    communityName: 'Shoes Freaks',
    category: 'Shoes',
    title: 'Jordan 1 Retro High OG vs Nike Dunk Low: Which Silhouette Reigns as the Ultimate Everyday Streetwear Sneaker?',
    description: 'Peter Moore’s 1985 basketball masterwork ankle collar vs the versatile, skate-friendly college Dunk low-top.',
    sideA: 'Air Jordan 1 High (Untouchable Cultural Heritage & Ankle Profile)',
    sideB: 'Nike Dunk Low (Effortless Everyday Versatility & Comfort)',
    argsA: [
      'The AJ1 High kicked off modern sneaker culture and looks incredible even when completely beat and creased.',
      'The high-top ankle collar elevates any pair of raw denim or cargo pants instantly.'
    ],
    argsB: [
      'Dunk Lows slip on and off in 2 seconds and match literally any casual summer or winter fit.',
      'No stiff ankle rubbing or tedious lace unthreading required.'
    ]
  },
  {
    communityId: 'comm_shoes',
    communityName: 'Shoes Freaks',
    category: 'Shoes',
    title: 'Slip-On Recovery Foam Slides (Yeezy Slide/Crocs Pollex) vs Classic Leather Loafers: What is modern smart-casual footwear?',
    description: 'EVA molded injected foam comfort vs classic penny loafers and horsebit leather dress shoes.',
    sideA: 'Ergonomic Foam Slides (Walking on Clouds & Futuristic Ease)',
    sideB: 'Classic Leather Loafers (Timeless Sophistication & Sharp Presence)',
    argsA: [
      'Once you feel sculpted injection foam footbeds, squeezing toes into rigid dress shoes feels medieval.',
      'Fashion forward streetwear has elevated foam slides into high runway outfits.'
    ],
    argsB: [
      'Wearing plastic garden shoes to dinners and professional meetings looks sloppy and juvenile.',
      'A polished leather loafer commands respect and elevates even simple jeans and a tee.'
    ]
  },

  // 6. comm_real_estate - Real Estate Freaks
  {
    communityId: 'comm_real_estate',
    communityName: 'Real Estate Freaks',
    category: 'Real Estate',
    title: 'Fixed-Rate Mortgage vs Variable / Adjustable-Rate: How Should Homebuyers Hedge Against Inflation?',
    description: 'Locking in predictable 30-year monthly certainty vs taking lower initial teaser rates expecting central bank cuts.',
    sideA: 'Fixed-Rate (Sleep-at-Night Predictability & Inflation Shield)',
    sideB: 'Variable Rate (Lower Starting Costs & Refinance Flexibility)',
    argsA: [
      'Inflation erodes fixed mortgage debt over time while your monthly payment remains unchanged forever.',
      'Adjustable rates caused the 2008 financial meltdown when rates spiked unexpectedly.'
    ],
    argsB: [
      'Starting with a 1.5% lower rate saves thousands in early interest that can be invested elsewhere.',
      'Historically, variable rates outperform fixed rates over typical 7-year ownership cycles.'
    ]
  },
  {
    communityId: 'comm_real_estate',
    communityName: 'Real Estate Freaks',
    category: 'Real Estate',
    title: 'Smart Home Automation: Luxurious Future or Expensive Maintenance Nightmare with Obsolescence?',
    description: 'Motorized smart blinds, app-controlled lighting circuits, and smart locks vs reliable mechanical switches and brass keys.',
    sideA: 'Smart Home Automation (Energy Savings, Security & Pure Convenience)',
    sideB: 'Mechanical Simplicity (Zero Wi-Fi Drops, Cloud Outages or Server Shutdowns)',
    argsA: [
      'Automated climate scheduling, geofencing security, and voice routines streamline daily living.',
      'Checking security cameras and locking front doors from across the world gives immense peace of mind.'
    ],
    argsB: [
      'When IoT cloud servers shut down or Wi-Fi resets, you cannot even turn on your living room lights.',
      'Physical brass keys and copper switches last 50 years with zero software updates or security vulnerabilities.'
    ]
  },

  // 7. comm_gaming - Gaming Freaks
  {
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    title: 'Gaming Subscription Passes (Xbox Game Pass) vs Buying Games Outright: Is the Subscription Model Ruining Game Quality?',
    description: 'Buffet-style $15/month access to hundreds of titles vs spending $70 to own permanent licenses for single masterpieces.',
    sideA: 'Subscription Passes (Incredible Value & Indie Discovery)',
    sideB: 'Outright Ownership (Encourages Polished, Non-Disposable Masterpieces)',
    argsA: [
      'Game Pass lets gamers explore dozens of creative indie gems they would never risk $30 buying individually.',
      'Day-one access to AAA blockbuster titles saves hundreds of dollars annually.'
    ],
    argsB: [
      'Subscription platforms incentivize rushed, engagement-farming live-service games over deep narrative single-player journeys.',
      'When games leave the subscription catalog, you lose access to all your save files and progress.'
    ]
  },
  {
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    title: 'Souls-like Difficulty: Should Hard Games (Elden Ring/Dark Souls) Include an "Easy Mode" for Accessibility?',
    description: 'Preserving punishing difficulty and the euphoric triumph of victory vs letting casual story lovers enjoy the lore without getting one-shotted.',
    sideA: 'No Easy Mode (The Struggle and Overcoming Adversity IS the Art)',
    sideB: 'Add Easy Mode (Gamers with Limited Time or Disabilities Deserve Access)',
    argsA: [
      'FromSoftware games are designed around learning boss telegraphs; removing challenge destroys the entire design philosophy.',
      'The shared global community bonding comes specifically from everyone facing the exact same brutal obstacles.'
    ],
    argsB: [
      'Adding an optional difficulty slider does not harm hardcore players who can still select Ultra Hard.',
      'Working adults with 45 minutes of free time shouldn’t spend 3 weeks stuck on one single boss.'
    ]
  },

  // 8. comm_automobile - Automobile Freaks
  {
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    category: 'Automobile',
    title: 'Giant Touchscreens vs Physical Tactile Buttons in Car Dashboards: Has Modern Car Interior Tech Gone Too Far?',
    description: 'Replacing climate knobs, volume dials, and hazard lights with multi-layer touchscreen menus.',
    sideA: 'Physical Knobs & Buttons (Safety, Muscle Memory & Zero Glitches)',
    sideB: 'Minimalist Giant Screens (OTA Upgrades, Clean Design & Rich Nav)',
    argsA: [
      'Taking your eyes off 70mph highway traffic to adjust an air conditioning sub-menu on a screen is dangerous.',
      'Physical rotary dials can be operated purely by muscle memory without glancing down.'
    ],
    argsB: [
      'Touchscreens allow cars to receive new features, custom interfaces, and full-screen satellite maps via over-the-air updates.',
      'A clean dashboard with zero cluttered plastic buttons looks sleek and futuristic.'
    ]
  },

  // 9. comm_business - Business Freaks
  {
    communityId: 'comm_business',
    communityName: 'Business Freaks',
    category: 'Business',
    title: 'Full Remote Work vs Mandatory 5-Day Office Return: Which Company Structure Wins the Next Decade?',
    description: 'Accessing global talent pools and zero commute stress vs in-person serendipity, fast whiteboard syncs, and company culture.',
    sideA: 'Full Remote (Global Top Talent & High Individual Productivity)',
    sideB: 'In-Office Collaboration (Faster Decisions & True Team Alignment)',
    argsA: [
      'Top tier engineers and executives will immediately leave companies that enforce rigid daily commutes.',
      'Asynchronous written documentation and deep work sprints outperform noisy open-office distraction.'
    ],
    argsB: [
      'Junior staff learn 5x faster by osmosis sitting next to senior mentors than over scheduled Zoom calls.',
      'Spontaneous hallway conversations spark breakthroughs that structured calendar invites never create.'
    ]
  },

  // 10. comm_money - Finance Freaks
  {
    communityId: 'comm_money',
    communityName: 'Finance Freaks',
    category: 'Finance',
    title: 'Low-Cost S&P 500 Index Funds (VOO) vs Stock Picking & Crypto: What is the Real Path to Wealth for Normal People?',
    description: 'Boring, automated monthly compounding in broad market indices vs active research, high-conviction tech equities, and Bitcoin.',
    sideA: 'Broad Index Funds (95% of Active Fund Managers Fail to Beat It)',
    sideB: 'High-Conviction Stock Picking & Crypto (Asymmetric Life-Changing Alpha)',
    argsA: [
      'Dollar-cost averaging into the top 500 companies in the world requires zero stress and historically doubles wealth every 7-8 years.',
      'Individual retail stock pickers lose to emotional panic selling and trading fees.'
    ],
    argsB: [
      'Buying index funds guarantees average returns; building generational wealth early requires concentrated bets on secular winners.',
      'Holding Bitcoin and high-growth disruptors offers asymmetric upside that broad indexes cannot deliver.'
    ]
  },

  // 11. comm_health_wellness - Health & Wellness Freaks
  {
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    title: 'Cold Plunges & Ice Baths: Scientifically Proven Longevity Habit or Overhyped Social Media Fad?',
    description: '3-minute 45°F immersion for dopamine spikes and inflammation reduction vs natural warm recovery and sleep optimization.',
    sideA: 'Legitimate Biological Tool (Dopamine Reset, Resilience & Recovery)',
    sideB: 'Overhyped Wellness Fad (Placebo Effect & Blunts Muscle Growth)',
    argsA: [
      'Cold shock protein activation and sustained 250% dopamine surges build mental toughness that carries over into everyday stress.',
      'Slashes acute soreness and accelerates recovery between grueling training sessions.'
    ],
    argsB: [
      'Taking an ice bath immediately post-workout blunts hypertrophic muscle protein synthesis and inflammation needed for growth.',
      'A consistent 8 hours of quality sleep delivers 10x more biological recovery than a $5,000 cold tub.'
    ]
  },

  // 12. comm_relationship - Relationship Freaks
  {
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    title: 'Combined Bank Accounts vs Completely Separate Finances in Long-Term Marriage: Which Fosters Better Harmony?',
    description: '"Everything is our money" joint pooled accounts vs "My money, your money, and a shared expense card".',
    sideA: 'Combined Joint Accounts (Total Transparency & One Shared Vision)',
    sideB: 'Separate Accounts (Financial Independence & Zero Petty Arguments)',
    argsA: [
      'Marriage is a single team unit; hiding money in separate silos creates distrust and mismatched life priorities.',
      'Joint accounts ensure stay-at-home partners raising children are never made to feel financially inferior.'
    ],
    argsB: [
      'Maintaining personal accounts eliminates fights over personal hobbies, guilt-free spending, and gifts.',
      'Financial autonomy protects both partners and avoids resentments when one is a natural saver and the other is a spender.'
    ]
  },

  // 13. comm_travel - Travel Freaks
  {
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    category: 'Lifestyle',
    title: 'Fast Country-Hopping (5 Countries in 10 Days) vs Slow Immersive Travel (1 Month in One Single Neighborhood)?',
    description: 'Checking off bucket-list monuments and famous landmarks vs renting an apartment, learning the local language, and living like a resident.',
    sideA: 'Slow Travel (Deep Cultural Connection & Zero Burnout)',
    sideB: 'Fast Country-Hopping (Maximize Sights, Diversity & Vacation Days)',
    argsA: [
      'Rushing through airports every 48 hours is exhausting tourism; real travel happens when the local cafe barista knows your name.',
      'Slow travel is cheaper, relaxing, and gives you meaningful lifetime friendships.'
    ],
    argsB: [
      'Most working professionals only get 10 days of vacation a year; they should see as much of the world as humanly possible.',
      'Sampling diverse cultures and capitals in one trip helps you decide where you actually want to return for a longer stay.'
    ]
  },

  // 14. comm_art - Art Freaks
  {
    communityId: 'comm_art',
    communityName: 'Art Freaks',
    category: 'Art',
    title: 'Abstract Expressionism (Jackson Pollock / Mark Rothko): Deep Emotional Genius or Pretentious Art-World Scam?',
    description: 'Multimillion-dollar colored rectangles and paint splatters vs representational figurative mastery with classical anatomy.',
    sideA: 'Emotional Genius (Pure Color Field Vibration & Unconscious Flow)',
    sideB: 'Pretentious Marketing (Anyone Could Splatter Paint on Canvas)',
    argsA: [
      'Standing in front of a giant Rothko in person evokes spiritual awe and raw emotional resonance that figurative portraits cannot match.',
      'Abstract art liberated painting from being a mere camera recorder of physical objects.'
    ],
    argsB: [
      'When a blue canvas with a white stripe sells for $40 million, it is an elite tax write-off and laundering vehicle, not artistic rigor.',
      'If an artwork requires a 5-page thesis from a gallery curator to explain why it is good, the visual art has failed.'
    ]
  },

  // 15. comm_pet - Pet Freaks
  {
    communityId: 'comm_pet',
    communityName: 'Pet Freaks',
    category: 'Pet',
    title: 'Letting Pets Sleep in Your Bed vs Strict Dog/Cat Bed Rules: Comforting Bond or Hygiene Hazard?',
    description: 'Cuddling with your furry best friend every night vs keeping the master bedroom allergen and dirt free.',
    sideA: 'Sleeping in Bed (Ultimate Comfort, Warmth & Deep Bonding)',
    sideB: 'Separate Pet Beds (Hygiene, Sleep Quality & Proper Pack Boundaries)',
    argsA: [
      'The rhythmic breathing and warmth of a dog or cat sleeping by your feet reduces nighttime anxiety and insomnia.',
      'Pets have short lifespans; giving them unconditional closeness is what true pet parenthood is about.'
    ],
    argsB: [
      'Outdoor paws track dirt, dander, and fleas onto your clean sheets, triggering asthma and waking you up at 3 AM.',
      'Establishing crate or bed boundaries teaches animals independence and prevents severe separation anxiety.'
    ]
  },

  // 16. comm_movies_music - Movies & Music Freaks
  {
    communityId: 'comm_movies_music',
    communityName: 'Movies & Music Freaks',
    category: 'Entertainment',
    title: 'Binge-Watching All Episodes on Day 1 (Netflix) vs Weekly Episode Drops (HBO/Disney+): Which TV Format Is Superior?',
    description: 'Consuming an entire 8-hour season in one weekend vs the anticipation, weekly cliffhangers, and social media watercooler theories.',
    sideA: 'Weekly Release (Sustained Hype, Community Theories & Memorability)',
    sideB: 'Binge Drop (Consumer Freedom to Watch at Your Own Pace)',
    argsA: [
      'Shows like Game of Thrones and Succession became cultural phenomena because millions debated theories online for 7 days between episodes.',
      'When an entire season drops at once, cultural buzz dies out in 72 hours and everyone forgets what happened.'
    ],
    argsB: [
      'Viewers shouldn’t have their schedules dictated by television network executives in the streaming era.',
      'Immersing yourself deeply in a multi-episode narrative arc without forgetting character subplots is the best way to watch.'
    ]
  },

  // 17. comm_entertainment - Entertainment Freaks
  {
    communityId: 'comm_entertainment',
    communityName: 'Entertainment Freaks',
    category: 'Entertainment',
    title: 'Live Stand-Up Comedy in Small Clubs vs Polished Mega-Arena Comedy Specials: Where Does Comedy Truly Thrive?',
    description: 'Intimate 150-seat comedy cellar energy with raw crowd work vs 20,000-seat stadium spectacles with massive jumbotron screens.',
    sideA: 'Intimate Comedy Cellars (Raw Danger, Eye Contact & Spontaneous Crowd Work)',
    sideB: 'Arena Specials (Mega Production, Peak Star Power & Cultural Reach)',
    argsA: [
      'Stand-up is about feeling the comic’s heartbeat and the imminent danger of heckler clashes in a tight room.',
      'Jokes land 10x harder when laughter reverberates in a packed basement ceiling.'
    ],
    argsB: [
      'A comedian filling Madison Square Garden has perfected their set to atomic timing and world-class storytelling.',
      'Arena production brings together massive global audiences for iconic cultural moments.'
    ]
  },

  // 18. comm_startup - Startup Freaks
  {
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    category: 'Business',
    title: 'Solo Founder vs Having 2-3 Co-Founders: Which Startup Team Structure Has a Higher Probability of Unicorn Success?',
    description: 'Uncompromising unilateral speed and 100% equity vs emotional support, complementary skills, and shared risk burden.',
    sideA: 'Solo Founder (Zero Co-Founder Drama & Lightning Fast Decisions)',
    sideB: 'Co-Founder Team (Complementary Tech/Sales Skills & Resilience in Crises)',
    argsA: [
      'Co-founder equity disputes and vision misalignment are the #1 cause of early-stage startup deaths.',
      'A solo founder moves with lethal speed without needing 4-hour consensus meetings for every product pivot.'
    ],
    argsB: [
      'Building a venture-scale startup is psychologically brutal; having a partner in the trenches prevents founder burnout.',
      'A technical visionary paired with a relentless sales machine is the proven formula for world-class tech companies.'
    ]
  },

  // 19. comm_technology - Technology Freaks
  {
    communityId: 'comm_technology',
    communityName: 'Technology Freaks',
    category: 'Technology',
    title: 'Augmented Reality Smart Glasses (Apple Vision / Meta Ray-Ban) vs Smartphones: Will Smart Glasses Replace Phones by 2035?',
    description: 'Lightweight AR eyewear with AI voice and heads-up displays vs holding a glass slab in your hand.',
    sideA: 'Yes — Glasses Will Make Looking Down at Phones Obsolete',
    sideB: 'No — Screen Fatigue, Battery Limits & Social Awkwardness Will Keep Phones King',
    argsA: [
      'Looking down into your palm with "text neck" is an unnatural physical posture that heads-up spatial computing will solve.',
      'Multimodal AI glasses that see what you see will make physical screens feel like clumsy relics.'
    ],
    argsB: [
      'People do not want cameras and battery heat strapped to their face all day long, causing optical eye strain.',
      'Pocket phones are private, convenient, and provide clear boundaries between your vision and digital notifications.'
    ]
  },

  // 20. comm_life - Reading Freaks
  {
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    category: 'Reading',
    title: 'Non-Fiction Productivity / Business Books vs Fiction Literature: Which Expands Human Intelligence More?',
    description: 'Actionable frameworks, biographies, and mental models vs deep fiction that exercises empathy, theory of mind, and moral complexity.',
    sideA: 'Fiction Literature (Deep Empathy, Psychology & Creative Vocabulary)',
    sideB: 'Non-Fiction & Biographies (Direct Applied Wisdom & Practical Frameworks)',
    argsA: [
      'Reading Dostoevsky or Orwell exercises neurological empathy and teaches you how complex, flawed humans actually think.',
      'Most modern business books are a 2-page blog post stretched into 250 repetitive pages.'
    ],
    argsB: [
      'Studying history, physics, and biographies lets you inherit decades of hard-won life lessons in a single weekend.',
      'Non-fiction provides actionable blueprints to build businesses, master personal finances, and optimize health.'
    ]
  }
];

function slugify(text: string, id: string): string {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${clean.slice(0, 60)}-${id.slice(-6)}`;
}

async function seedNewDebates() {
  console.log(`🚀 Seeding ${NEW_TRIBES_DEBATES.length} brand new viral debates across ALL 20 tribes...`);

  // Get users
  const [users] = await pool.query<any[]>('SELECT id, username, display_name, avatar, role FROM users LIMIT 300');
  if (users.length === 0) {
    console.error('No users found to author debates!');
    process.exit(1);
  }

  let createdCount = 0;

  for (let i = 0; i < NEW_TRIBES_DEBATES.length; i++) {
    const seed = NEW_TRIBES_DEBATES[i];
    const author = users[Math.floor(Math.random() * users.length)];
    const debateId = `deb_new_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const slug = slugify(seed.title, debateId);
    const votesA = Math.floor(75 + Math.random() * 240);
    const votesB = Math.floor(60 + Math.random() * 210);
    const totalVotes = votesA + votesB;
    const commentsCount = seed.argsA.length + seed.argsB.length + Math.floor(6 + Math.random() * 25);

    const now = new Date(Date.now() - (i * 3600 * 1000 * 2)); // Spread realistically over recent hours
    const isoDate = now.toISOString();
    const mysqlTimestamp = now.toISOString().slice(0, 19).replace('T', ' ');

    await pool.query(
      `INSERT INTO debates (
        id, slug, title, description, community_id, community_name, community_icon,
        author_id, author_username, author_avatar, author_role, category,
        side_a, side_b, votes_a, votes_b, total_votes, comments_count,
        fp_reward, status, reactions, created_at, created_timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        debateId,
        slug,
        seed.title,
        seed.description,
        seed.communityId,
        seed.communityName,
        '⚔️',
        author.id,
        author.username,
        author.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${author.username}`,
        author.role || 'FREAK',
        seed.category,
        seed.sideA,
        seed.sideB,
        votesA,
        votesB,
        totalVotes,
        commentsCount,
        100,
        'ACTIVE',
        JSON.stringify({ LIKE: 84, FIRE: 62, MIND_BLOWN: 41, INSIGHTFUL: 35 }),
        isoDate,
        mysqlTimestamp
      ]
    );

    // Side A arguments
    for (const argText of seed.argsA) {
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
          'A',
          argText,
          Math.floor(25 + Math.random() * 70),
          0,
          1,
          JSON.stringify([]),
          isoDate,
          mysqlTimestamp
        ]
      );
    }

    // Side B arguments
    for (const argText of seed.argsB) {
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
          'B',
          argText,
          Math.floor(25 + Math.random() * 70),
          0,
          1,
          JSON.stringify([]),
          isoDate,
          mysqlTimestamp
        ]
      );
    }

    createdCount++;
    console.log(`[${seed.communityName}] ⚔️ Created new debate: "${seed.title}"`);
  }

  // Sync active_debate_count on communities
  for (const seed of NEW_TRIBES_DEBATES) {
    await pool.query(
      `UPDATE communities SET active_debate_count = (SELECT count(*) FROM debates WHERE community_id = ?) WHERE id = ?`,
      [seed.communityId, seed.communityId]
    );
  }

  console.log(`\n🎉 Successfully added ${createdCount} brand new debates with arguments across ALL 20 tribes!`);
  process.exit(0);
}

seedNewDebates().catch(err => {
  console.error('Error seeding new debates:', err);
  process.exit(1);
});
