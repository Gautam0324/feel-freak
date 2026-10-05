import mysql from 'mysql2/promise';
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

const TRIBES_DEBATES: DebateSeed[] = [
  // 1. comm_sports - Sports Freaks
  {
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    title: 'VAR in Football: Has Technology Ruined the Emotional Drama and Flow of the Game?',
    description: 'Video Assistant Refereeing was supposed to end controversial referee blunders forever. Instead, we have 5-minute offside line drawing and killed celebrations.',
    sideA: 'Yes — It Stole the Raw Emotion & Spontaneity',
    sideB: 'No — Fairness & Objective Truth Trump Mistakes',
    argsA: [
      'You cannot even celebrate a goal with full throat anymore because you have to wait for a 4-minute pixel check.',
      'Referees still make subjective blunders even with 10 HD camera angles.'
    ],
    argsB: [
      'No team should lose a World Cup or Champions League final because of an offside goal or missed handball.',
      'Every major sport uses video review successfully; football just needs to refine the execution.'
    ]
  },
  {
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    title: 'NBA GOAT Debate: LeBron James Longevity vs Michael Jordan 6-0 Peak Perfection?',
    description: 'Michael Jordan won 6 Finals MVPs and never allowed a Game 7 in the Finals. LeBron James has maintained elite top-5 player status for over 21 consecutive seasons.',
    sideA: 'Michael Jordan (Unmatched Peak & 6-0 Finals Legacy)',
    sideB: 'LeBron James (21+ Years Sustained Greatness & Complete Game)',
    argsA: [
      'Jordan was 6 for 6 in the Finals with 2 three-peats and zero blemishes on the ultimate stage.',
      'Jordan never had to team up with rival superstars in their primes to win rings.'
    ],
    argsB: [
      'LeBron has led 3 different franchises to championships and holds the all-time scoring crown.',
      'His durability and basketball IQ across two decades will never be duplicated.'
    ]
  },
  {
    communityId: 'comm_sports',
    communityName: 'Sports Freaks',
    category: 'Sports',
    title: 'IPL & Franchise Leagues vs International Test Cricket: Is Traditional Cricket Dying?',
    description: 'T20 franchise money is enticing superstar players to reject national team contracts. Will traditional 5-day Test cricket survive the next decade?',
    sideA: 'T20 Franchises are Suffocating Pure Test Cricket',
    sideB: 'T20 Leagues Fund & Subsidize the Entire Sport Ecosystem',
    argsA: [
      'Bilateral ODI and Test series have lost audience viewership because calendar schedules are crammed with leagues.',
      'Young athletes prioritize 4-over bowling skills over the patience needed for Test mastery.'
    ],
    argsB: [
      'Franchise cricket democratized player earnings and made cricket a truly global high-tempo sport.',
      'Test cricket will always remain the purest format for purists, while T20 pays the bills.'
    ]
  },

  // 2. comm_food - Food & Drinks Freaks
  {
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    title: 'Filter Coffee vs Espresso: Which Brew Holds the True Soul of Coffee Culture?',
    description: 'South Indian brass-filter decoction with frothed milk versus high-pressure Italian espresso crema. Which delivers superior caffeine perfection?',
    sideA: 'South Indian Filter Coffee (Decoction & Froth)',
    sideB: 'Italian Espresso (Pure Extraction & Crema)',
    argsA: [
      'The slow drip through chicory-infused grounds gives an unmatched velvety aroma and soul.',
      'Pouring it back and forth in a dabarah set creates natural micro-foam without machines.'
    ],
    argsB: [
      '9 bars of pressure extracts the subtle floral and chocolate notes of single-origin beans.',
      'Espresso is the foundation of modern third-wave coffee across the globe.'
    ]
  },
  {
    communityId: 'comm_food',
    communityName: 'Food & Drinks Freaks',
    category: 'Food & Drinks',
    title: 'Authentic Street Food vs Michelin-Star Fine Dining: Which Is the Truer Culinary Experience?',
    description: 'Is real gastronomic culture discovered on smoky night-market streets or in 12-course molecular tasting menus?',
    sideA: 'Street Food (Raw Flavor, Soul & Generational Heritage)',
    sideB: 'Fine Dining (Culinary Artistry, Precision & Innovation)',
    argsA: [
      'A street vendor making one dish for 40 years has more flavor depth than any foam or tweezers plate.',
      'Food is meant to feed the community, not just high-net-worth aesthetic photos.'
    ],
    argsB: [
      'Fine dining pushes the frontiers of gastronomy, temperature control, and flavor science.',
      'The storytelling and sensory curation of a world-class chef cannot be experienced in an alley.'
    ]
  },

  // 3. comm_fashion - Fashion Freaks
  {
    communityId: 'comm_fashion',
    communityName: 'Fashion Freaks',
    category: 'Lifestyle',
    title: 'Fast Fashion Brands (Zara/Shein) vs Capsule Wardrobe: Can Trendy Fashion Ever Be Ethical?',
    description: 'Ultra-fast fashion enables anyone on a budget to look trendy, but at huge environmental and labor costs. Should consumers shift strictly to durable capsule wardrobes?',
    sideA: 'Capsule Wardrobe (Quality, Sustainability & Timeless Style)',
    sideB: 'Fast Fashion (Affordability & Democratic Trend Access)',
    argsA: [
      'Fast fashion garments fall apart after 4 washes and fill landfills with non-biodegradable synthetic fibers.',
      'Buying 10 high-quality timeless pieces saves more money and looks far more elegant long-term.'
    ],
    argsB: [
      'High-end sustainable clothing is heavily gatekept and unaffordable for working-class youth.',
      'Style is self-expression; people should not be shamed for enjoying seasonal trends.'
    ]
  },
  {
    communityId: 'comm_fashion',
    communityName: 'Fashion Freaks',
    category: 'Lifestyle',
    title: 'Streetwear Luxury (Supreme/Off-White) vs Old-Money Quiet Luxury (Loro Piana/Brunello): What defines modern status?',
    description: 'Loud graphics, oversized hoodies, and sneaker collabs vs unbranded cashmere, tailored neutral palettes, and subtle craftsmanship.',
    sideA: 'Quiet Luxury (Understated Quality & Timeless Elegance)',
    sideB: 'Streetwear (Bold Youth Culture & Disruptive Energy)',
    argsA: [
      'True wealth whispers while insecure wealth screams with giant chest logos.',
      'A perfectly tailored neutral blazer looks stunning today and will look stunning in 2040.'
    ],
    argsB: [
      'Streetwear democratized high fashion and shifted the balance from stuffy aristocratic heritage to youth culture.',
      'Virgil Abloh proved that hoodies and sneakers belong in Paris museums just as much as formal tuxedos.'
    ]
  },

  // 4. comm_shoes - Shoes Freaks
  {
    communityId: 'comm_shoes',
    communityName: 'Shoes Freaks',
    category: 'Shoes',
    title: 'Sneaker Culture is Dead: Has Resale Hype and Bot Flipping Destroyed Real Sneaker Passion?',
    description: 'Remember waiting in line at stores to rock fresh kicks? Now bots sweep drops within 0.1 seconds to flip on StockX and GOAT for 5x markup.',
    sideA: 'Yes — Resale Greed Completely Killed the Community',
    sideB: 'No — Digital Secondary Markets Opened Global Access',
    argsA: [
      'True sneakerheads who want to wear their shoes cannot hit a single retail drop because of scalper bots.',
      'Sneakers turned from subculture footwear into speculative financial asset tokens.'
    ],
    argsB: [
      'Before online resale platforms, if you lived outside NYC or Tokyo you had zero chance of ever owning grails.',
      'Authentication guarantees ensure buyers never get burned by counterfeit pairs.'
    ]
  },
  {
    communityId: 'comm_shoes',
    communityName: 'Shoes Freaks',
    category: 'Shoes',
    title: 'Barefoot Zero-Drop Running Shoes vs Max-Cushion Foam Super-Shoes: What is better for human feet?',
    description: 'Minimalist barefoot shoes that strengthen natural foot arches versus carbon-plated super-foams like Nike Alphafly and Hoka.',
    sideA: 'Barefoot & Zero-Drop (Natural Foot Strength & Posture)',
    sideB: 'Max Cushion & Carbon Foam (Impact Protection & Speed)',
    argsA: [
      'Thick cushioned shoes weaken foot arch muscles and encourage heel-striking injuries.',
      'Humans evolved to run barefoot for thousands of years without thick EVA foam wedges.'
    ],
    argsB: [
      'Pounding modern asphalt roads is not running on soft dirt savannahs; joints need shock absorption.',
      'Every single marathon world record in human history has been shattered in modern super-shoes.'
    ]
  },

  // 5. comm_real_estate - Real Estate Freaks
  {
    communityId: 'comm_real_estate',
    communityName: 'Real Estate Freaks',
    category: 'Real Estate',
    title: 'Suburban Villa with Private Garden vs Prime Downtown High-Rise Penthouse: Which is the superior lifestyle?',
    description: 'Peace, tranquility, and green acreage in the outskirts vs walkability, skyline views, and instant nightlife access in the city center.',
    sideA: 'Suburban Villa (Space, Privacy & Nature)',
    sideB: 'Downtown Penthouse (Zero Commute, Energy & Convenience)',
    argsA: [
      'Having a private backyard, clean air, and room for kids and pets is unmatched for mental wellbeing.',
      'You get 3x the square footage for the same capital outlay.'
    ],
    argsB: [
      'Commuting 2 hours daily in traffic destroys your lifespan; living steps away from work and top dining is true luxury.',
      'High-rise amenities like 24/7 concierge, infinity pools, and valet remove all property maintenance headaches.'
    ]
  },
  {
    communityId: 'comm_real_estate',
    communityName: 'Real Estate Freaks',
    category: 'Real Estate',
    title: 'Short-Term Airbnb Vacation Rentals vs Long-Term Tenant Leases: Which real estate strategy wins in 2026?',
    description: 'Higher gross nightly cashflow with fluctuating cleaning costs and city regulations vs steady, passive monthly rent with zero operational stress.',
    sideA: 'Short-Term Vacation Rentals (Higher ROI & Dynamic Yield)',
    sideB: 'Long-Term Leases (Guaranteed Cashflow & Truly Passive)',
    argsA: [
      'In high-demand tourist hubs, Airbnb can easily generate 2x to 3x the revenue of standard annual leases.',
      'You retain the flexibility to use your own property for personal vacations whenever you want.'
    ],
    argsB: [
      'Municipal crackdowns, HOA bans, and sudden platform algorithm shifts make short-term rental income volatile.',
      'A reliable 2-year tenant who pays on the 1st of every month is the holy grail of stress-free wealth building.'
    ]
  },

  // 6. comm_art - Art Freaks
  {
    communityId: 'comm_art',
    communityName: 'Art Freaks',
    category: 'Art',
    title: 'Can Generative AI Ever Create "True Art", or Does Art Strictly Require Human Consciousness and Suffering?',
    description: 'Midjourney and DALL-E can render photorealistic masterpieces in seconds. But without lived human trauma, joy, and intention, can it ever be considered genuine art?',
    sideA: 'Art Requires Human Consciousness, Soul & Intent',
    sideB: 'Art is Defined by the Viewer’s Emotional Response',
    argsA: [
      'Art is a vessel for human vulnerability and lived mortality. A neural network predicting pixel distributions has no soul.',
      'Craft and discipline honed over decades give physical artworks irreplaceable emotional weight.'
    ],
    argsB: [
      'If an image evokes tears, wonder, or philosophical reflection, it has fulfilled the fundamental purpose of art.',
      'Camera photography was also called "mechanical blasphemy" when it was invented; AI is simply a new brush.'
    ]
  },
  {
    communityId: 'comm_art',
    communityName: 'Art Freaks',
    category: 'Art',
    title: 'Physical Canvas & Oils vs Digital Procreate Art: Does Medium Dictate Artistic Worth?',
    description: 'Traditional artists claim digital art with Cmd+Z undo and layer blends removes the high-stakes permanence of physical paint.',
    sideA: 'Physical Traditional Medium (Irreplaceable Texture & Irreversible Stakes)',
    sideB: 'Digital Medium (Infinite Creative Scope & Modern Mastery)',
    argsA: [
      'The tactile smell of oil paint, the texture of linen canvas, and the danger of an unfixable stroke make physical art magical.',
      'Original physical paintings are one-of-one artifacts that can be preserved across centuries.'
    ],
    argsB: [
      'Digital artists manipulate lighting, brush physics, and animation with unmatched speed and boundless imagination.',
      'Tools evolve; great draftsmanship and color theory remain equally rigorous regardless of screen or canvas.'
    ]
  },

  // 7. comm_pet - Pet Freaks
  {
    communityId: 'comm_pet',
    communityName: 'Pet Freaks',
    category: 'Pet',
    title: 'Dogs vs Cats: Which Companion Animal Truly Enhances Human Happiness More?',
    description: 'The age-old debate: Unconditional loyal energy and outdoor adventures with dogs vs quiet, low-maintenance, independent affection from cats.',
    sideA: 'Dogs (Unconditional Loyalty, Playfulness & Companionship)',
    sideB: 'Cats (Independent, Calming & Low-Stress Affection)',
    argsA: [
      'A dog greets you like a hero every single day and forces you to stay active and social outdoors.',
      'Canine empathy and emotional tuning to human distress is scientifically proven.'
    ],
    argsB: [
      'Cats respect your personal boundaries, require no 6 AM rain walks, and their purring reduces blood pressure.',
      'When a cat chooses to trust and cuddle with you, you know you genuinely earned it.'
    ]
  },
  {
    communityId: 'comm_pet',
    communityName: 'Pet Freaks',
    category: 'Pet',
    title: 'Commercial Dry Kibble vs Raw Meat & Whole Food Diets for Pets: Is Kibble Making Pets Sick?',
    description: 'Veterinary prescription dry kibble formulated for balanced micronutrients vs raw evolutionary biologics (BARF diet).',
    sideA: 'Raw & Whole Food (Species-Appropriate Vitality & Longevity)',
    sideB: 'Quality Kibble (Scientifically Balanced & Free of Pathogens)',
    argsA: [
      'Ultra-processed high-carb kibble cooked at extreme heat is loaded with fillers that cause pet allergies and obesity.',
      'Animals on raw diets have cleaner teeth, shinier coats, and vastly improved energy.'
    ],
    argsB: [
      'Raw meat carries dangerous Salmonella, E. coli, and severe calcium/phosphorus imbalances if homemade incorrectly.',
      'Modern veterinary-certified kibble provides decades of peer-reviewed nutritional research in every bowl.'
    ]
  },

  // 8. comm_movies_music - Movies & Music Freaks
  {
    communityId: 'comm_movies_music',
    communityName: 'Movies & Music Freaks',
    category: 'Entertainment',
    title: 'Theatrical Cinema Experience (IMAX) vs Premium Home OLED Theaters: Is Moviegoing Obsolete?',
    description: 'Sticky cinema floors, overpriced popcorn, and noisy crowds vs 4K HDR OLED screens and Dolby Atmos soundbars from the comfort of your bed.',
    sideA: 'Theatrical Cinema (Shared Energy, Giant Scale & Immersion)',
    sideB: 'Home Theater (Comfort, Pause Button & Zero Distractions)',
    argsA: [
      'Dune 2 and Oppenheimer cannot be replicated on a living room TV; the collective gasp of 400 people is unmatched.',
      'Cinemas force you to lock away your phone and dedicate 2 uninterrupted hours to cinematic storytelling.'
    ],
    argsB: [
      'No screaming babies, pause for bathroom breaks, comfortable seating, and no $25 ticket gouging.',
      'Modern 77-inch OLEDs and headphones deliver superior black levels and personalized acoustics.'
    ]
  },
  {
    communityId: 'comm_movies_music',
    communityName: 'Movies & Music Freaks',
    category: 'Entertainment',
    title: 'Autotune & Modern Pop Production vs Raw Unfiltered Vocals: Has Technology Ruined Music Authenticity?',
    description: 'Flawless digital pitch correction and vocal layering vs the raw vocal imperfections and emotional grit of classic legends.',
    sideA: 'Raw Vocals (Emotional Soul, Imperfection & True Talent)',
    sideB: 'Modern Production & Autotune (Futuristic Creative Expression)',
    argsA: [
      'When every singer is tuned to mathematical pitch perfection, vocal uniqueness and emotional vulnerability vanish.',
      'Great singers like Freddie Mercury and Adele are beloved specifically because of their authentic imperfections.'
    ],
    argsB: [
      'Autotune when used creatively by artists like Travis Scott and Daft Punk is an instrument, not a crutch.',
      'Modern digital audio workstations allow independent bedroom creators to produce Grammy-quality songs with zero studio budget.'
    ]
  },

  // 9. comm_automobile - Automobile Freaks
  {
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    category: 'Automobile',
    title: 'Electric Vehicles vs Synthetic Bio-Fuels (E-Fuels): Should Internal Combustion Engines Be Saved?',
    description: 'Will heavy lithium battery packs dominate all future transportation, or can carbon-neutral synthetic fuels preserve roaring V8/V12 engines?',
    sideA: 'Pure Electric Vehicles (Zero Tailpipe Emissions & Instant Torque)',
    sideB: 'Carbon-Neutral E-Fuels (Save Lightweight ICE & Racing Heritage)',
    argsA: [
      'EVs are 3x more energy efficient than combustion engines and eliminate urban smog and tailpipe noise.',
      'Instant electric torque destroys gas cars in acceleration and requires minimal maintenance.'
    ],
    argsB: [
      'Porsche and F1 have proven e-fuels can run in existing engines with near-zero net emissions without battery mining waste.',
      'The emotional rumble, mechanical gear shifts, and lightweight chassis of sports cars cannot be replaced by iPad cockpits.'
    ]
  },
  {
    communityId: 'comm_automobile',
    communityName: 'Automobile Freaks',
    category: 'Automobile',
    title: 'Manual Transmission vs Dual-Clutch Automatic (PDK): Is Driving a Stick Shift Still Relevant in 2026?',
    description: 'Modern automatic and DCT gearboxes shift gears in 8 milliseconds faster than any human. Does the 3-pedal manual still hold any purpose?',
    sideA: 'Manual Gearbox (Pure Mechanical Connection & Driver Soul)',
    sideB: 'Dual-Clutch Automatic (Superior Lap Times, Speed & Daily Ease)',
    argsA: [
      'Driving is about the engagement and rhythm of heel-and-toe downshifts, not chasing 0.1 second stat sheet numbers.',
      'A manual transmission makes a 150hp car feel exhilarating at legal road speeds.'
    ],
    argsB: [
      'Dual-clutch paddle shifters let you keep both hands on the wheel while delivering relentless, unbroken acceleration.',
      'Sitting in 1 hour of rush-hour stop-and-go traffic with a heavy clutch pedal is miserable torture.'
    ]
  },

  // 10. comm_health_wellness - Health & Wellness Freaks
  {
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    title: 'Strength Training with Heavy Barbell Weights vs Bodyweight Calisthenics & Mobility: What is better for long-term health?',
    description: 'Heavy squats, deadlifts, and bench presses for bone density vs gymnastics rings, handstands, and functional mobility.',
    sideA: 'Heavy Barbell Lifting (Maximum Hypertrophy & Bone Density)',
    sideB: 'Calisthenics & Mobility (Joint Longevity & Functional Mastery)',
    argsA: [
      'Progressive overload with barbells is the fastest, most scalable way to build muscle mass and prevent osteoporosis as you age.',
      'Tracking numbered iron plates on a bar provides undeniable objective progress.'
    ],
    argsB: [
      'Controlling your own body weight across gymnastics rings develops iron tendons and prevents chronic lower back wear.',
      'Calisthenics can be trained anywhere in the world without requiring expensive gym subscriptions.'
    ]
  },
  {
    communityId: 'comm_health_wellness',
    communityName: 'Health & Wellness Freaks',
    category: 'Health & Wellness',
    title: 'Intermittent Fasting (16:8) vs 5-6 Small Frequent Meals: What is the optimal protocol for fat loss and energy?',
    description: 'Skipping breakfast to trigger autophagy and insulin drops vs grazing frequent protein meals to stoke the metabolic furnace.',
    sideA: 'Intermittent Fasting (Autophagy, Simplicity & Insulin Sensitivity)',
    sideB: 'Frequent Balanced Meals (Steady Blood Sugar & Anabolic Muscle Protein)',
    argsA: [
      'Fasting simplifies life, prevents late-night binge snacking, and sharpens mental focus throughout the morning.',
      'Giving the digestive tract an 16-hour rest improves gut microbiome health.'
    ],
    argsB: [
      'Spreading protein intake across 4-5 meals optimizes muscle protein synthesis throughout the day.',
      'For heavy athletes, cramming 3,000 calories into an 8-hour window causes severe bloating and sluggishness.'
    ]
  },

  // 11. comm_relationship - Relationship Freaks
  {
    communityId: 'comm_relationship',
    communityName: 'Relationship Freaks',
    category: 'Life',
    title: 'Dating Apps (Tinder/Hinge) Have Ruined Modern Romance: Fact or Fiction?',
    description: 'Has the illusion of infinite swiping choices created a culture of disposability and ghosting, or made finding compatible partners easier than ever?',
    sideA: 'Fact — Swipe Culture Created Infinite Choice Paralysis',
    sideB: 'Fiction — Apps Expanded Horizons Beyond Small Social Circles',
    argsA: [
      'People treat human beings like catalog items and abandon relationships at the first minor flaw hoping for a better swipe.',
      'Algorithms are designed to keep users single and addicted to paid subscription boosts.'
    ],
    argsB: [
      'Introverts and busy professionals would never meet compatible partners without location-based matching.',
      'Clear upfront filters about values, religion, and family plans save years of mismatched dating.'
    ]
  },

  // 12. comm_life - Reading Freaks
  {
    communityId: 'comm_life',
    communityName: 'Reading Freaks',
    category: 'Reading',
    title: 'Physical Paperback & Hardcover Books vs Kindle E-Readers & Audiobooks: Which is the superior reading medium?',
    description: 'The smell of paper, tactile page turning, and bookshelf beauty vs carrying 2,000 books in your pocket with built-in dictionary and backlight.',
    sideA: 'Physical Paper Books (Tactile Focus & Deep Memory Retention)',
    sideB: 'Kindle & Digital Readers (Portability, Lighting & Instant Access)',
    argsA: [
      'Studies show spatial memory and retention are significantly higher when flipping through physical pages.',
      'Physical books provide a crucial digital screen detox in an era of constant phone fatigue.'
    ],
    argsB: [
      'Reading in pitch dark without disturbing your partner, instant word definitions, and zero luggage weight on flights.',
      'E-ink displays cause zero eye strain and make reading 5x more convenient.'
    ]
  },

  // 13. comm_travel - Travel Freaks
  {
    communityId: 'comm_travel',
    communityName: 'Travel Freaks',
    category: 'Lifestyle',
    title: 'Solo Travel Across Foreign Continents vs Traveling with Your Best Friends / Partner: Which is the ultimate adventure?',
    description: 'Absolute freedom and personal transformation alone vs shared laughter, collective memories, and safety with loved ones.',
    sideA: 'Solo Travel (Radical Freedom & True Self-Discovery)',
    sideB: 'Group / Partner Travel (Shared Memories & Shared Joy)',
    argsA: [
      'When you travel solo, you are never held back by anyone’s itinerary and you connect 10x more deeply with locals.',
      'Navigating a foreign country alone builds unbreakable life confidence.'
    ],
    argsB: [
      'Seeing a breathtaking sunset in the Swiss Alps or dining in Tokyo is 100x better when you can turn to someone and share the moment.',
      'Splitting hotel suites, rental cars, and safety in unfamiliar neighborhoods makes group travel far better.'
    ]
  },

  // 14. comm_gaming - Gaming Freaks
  {
    communityId: 'comm_gaming',
    communityName: 'Gaming Freaks',
    category: 'Entertainment',
    title: 'PC Master Race vs Console Gaming (PS5/Xbox/Switch): Is Building a Custom Gaming PC Still Worth the Price in 2026?',
    description: '$1,500+ graphics card rigs with 240Hz frame rates and modding vs plug-and-play $499 4K HDR couch comfort consoles.',
    sideA: 'Custom PC (Uncapped Performance, Modding & Steam Sales)',
    sideB: 'Dedicated Console (Affordability, Couch Comfort & Exclusive Hits)',
    argsA: [
      'PC gives you mouse/keyboard precision, free online multiplayer, emulation, and endless Steam discounts.',
      'A PC is also a powerful workstation for coding, video editing, and AI workflows.'
    ],
    argsB: [
      'You buy a PS5 once for $499 and play stunning AAA games for 7 years without tweaking graphics drivers or shader stutters.',
      'Physical disc sharing and gaming with friends on a 75-inch living room OLED is unbeatable.'
    ]
  },

  // 15. comm_startup - Startup Freaks
  {
    communityId: 'comm_startup',
    communityName: 'Startup Freaks',
    category: 'Business',
    title: 'Venture Capital (VC) Blitzscaling vs Bootstrapping to Profitability: Which path builds better enduring companies?',
    description: 'Raising $20M to dominate market share at all costs vs building a calm, profitable business with 100% founder ownership.',
    sideA: 'Bootstrapping (100% Freedom, Real Profit & No Board Pressure)',
    sideB: 'Venture Capital (Massive Speed, Winner-Take-All Market Domination)',
    argsA: [
      'Bootstrapped founders answer only to customers, not board members demanding 10x growth at the expense of culture.',
      'Real revenue and unit economics from Day 1 create indestructible businesses.'
    ],
    argsB: [
      'In tech markets with high network effects (like Uber or Airbnb), whoever scales fastest captures 90% of the entire market.',
      'VC capital gives you the ammunition to recruit world-class engineering talent and absorb years of R&D.'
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

async function seedDebatesForAllTribes() {
  console.log('🚀 Seeding comprehensive high-stakes debates across ALL tribes...');

  const conn = await mysql.createConnection(process.env.DATABASE_URL || {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'feelfreak'
  });

  // Get active users for authoring
  const [users] = await conn.query<any[]>('SELECT id, username, display_name, avatar, role FROM users LIMIT 300');
  if (users.length === 0) {
    console.error('No users found to author debates!');
    process.exit(1);
  }

  let createdCount = 0;

  for (let i = 0; i < TRIBES_DEBATES.length; i++) {
    const seed = TRIBES_DEBATES[i];
    const author = users[Math.floor(Math.random() * users.length)];
    const debateId = `deb_tribe_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const slug = slugify(seed.title, debateId);
    const votesA = Math.floor(65 + Math.random() * 220);
    const votesB = Math.floor(50 + Math.random() * 190);
    const totalVotes = votesA + votesB;
    const commentsCount = seed.argsA.length + seed.argsB.length + Math.floor(5 + Math.random() * 20);

    const now = new Date(Date.now() - (i * 3600 * 1000 * 4)); // Spaced out realistically over past days
    const isoDate = now.toISOString();
    const mysqlTimestamp = now.toISOString().slice(0, 19).replace('T', ' ');

    await conn.query(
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
        JSON.stringify({ LIKE: 78, FIRE: 56, MIND_BLOWN: 34, INSIGHTFUL: 29 }),
        isoDate,
        mysqlTimestamp
      ]
    );

    // Insert Side A Arguments
    for (const argText of seed.argsA) {
      const argAuthor = users[Math.floor(Math.random() * users.length)];
      const argId = `arg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      await conn.query(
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
          Math.floor(20 + Math.random() * 60),
          0,
          1,
          JSON.stringify([]),
          isoDate,
          mysqlTimestamp
        ]
      );
    }

    // Insert Side B Arguments
    for (const argText of seed.argsB) {
      const argAuthor = users[Math.floor(Math.random() * users.length)];
      const argId = `arg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      await conn.query(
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
          Math.floor(20 + Math.random() * 60),
          0,
          1,
          JSON.stringify([]),
          isoDate,
          mysqlTimestamp
        ]
      );
    }

    createdCount++;
    console.log(`[${seed.communityName}] ✅ Created debate: "${seed.title}"`);
  }

  // Also update active_debate_count on communities table
  for (const seed of TRIBES_DEBATES) {
    await conn.query(
      `UPDATE communities SET active_debate_count = (SELECT count(*) FROM debates WHERE community_id = ?) WHERE id = ?`,
      [seed.communityId, seed.communityId]
    );
  }

  console.log(`\n🎉 Successfully generated and seeded ${createdCount} viral debates with arguments across ALL tribes!`);
  await conn.end();
}

seedDebatesForAllTribes().catch(err => {
  console.error('Seed debates error:', err);
  process.exit(1);
});
