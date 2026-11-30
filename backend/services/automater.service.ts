import fs from 'fs';
import path from 'path';
import { store } from '../db/store';
import { pool } from '../db/mysql';
import { QuestionService } from './question.service';
import { DebateService } from './debate.service';
import { HotTakeService } from './hotTake.service';
import { OpenAIService } from './openai.service';
import { slugify } from '../utils/slugify';

// Relatable, Simple, and Viral Quora-Style Content Pool across all 6 Tribes
const AUTO_CONTENT_POOL = [
  // 1. AI Freaks (Technology)
  {
    type: 'POLL',
    title: 'Is AI making people lazier or smarter in everyday life?',
    description: 'Everyone uses ChatGPT for homework, emails, and coding now. Is it upgrading human brains or making us unable to think deeply?',
    communityId: 'comm_ai',
    category: 'Technology',
    options: [
      'Smarter — It gives everyone a super-smart personal assistant',
      'Lazier — People stop thinking and researching for themselves',
      'Neutral — It is just a tool like the calculator was'
    ],
    replies: [
      'Just like calculators did not ruin math, AI will not ruin thinking.',
      'I already see junior developers unable to explain code they copied from AI.'
    ]
  },
  {
    type: 'POLL',
    title: 'Would you let an AI doctor perform surgery on you if it has a 99% success rate?',
    description: 'Human doctors make mistakes when tired, but a machine does not feel empathy. Would you trust it?',
    communityId: 'comm_ai',
    category: 'Technology',
    options: [
      'Yes, purely based on the numbers & accuracy',
      'No, I need a human doctor in the operating room',
      'Only if a human surgeon is supervising'
    ],
    replies: [
      'Give me the 99% success robot any day over a sleep-deprived human.',
      'What happens when the software crashes mid-operation?'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Will AI take away more jobs than it creates in the next 5 years?',
    description: 'History shows tech creates new industries, but AI is advancing much faster than anything before.',
    sideA: 'Yes, Mass Job Displacement',
    sideB: 'No, New & Better Careers Will Emerge',
    communityId: 'comm_ai',
    category: 'Technology',
    repliesA: [
      'Copywriters, illustrators, and basic coders are already feeling the heat right now.',
      'Companies will happily cut payroll to boost profit margins.'
    ],
    repliesB: [
      'New roles like AI operators and prompt engineers are creating whole new markets.',
      'Every major technology made humans more productive, not obsolete.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Most people who claim AI is going to destroy the world just haven’t actually built anything with it yet.',
    topic: 'Technology'
  },

  // 2. Startup Freaks (Business)
  {
    type: 'POLL',
    title: 'Is going to university still worth the debt in 2026?',
    description: 'With YouTube, online bootcamps, and AI, do high school grads still need a 4-year degree?',
    communityId: 'comm_startup',
    category: 'Business',
    options: [
      'Yes — The campus network & degree credibility are priceless',
      'No — Learn high-income skills online & start building immediately',
      'Only worth it for Doctors, Lawyers & Engineers'
    ],
    replies: [
      'For medical or law yes, for tech and business it is a huge waste of money.',
      'College is 80% about who you meet in the dorms, not the textbooks.'
    ]
  },
  {
    type: 'POLL',
    title: 'What is the biggest mistake first-time entrepreneurs make?',
    description: 'Most startups fail within year one. What is the real culprit?',
    communityId: 'comm_startup',
    category: 'Business',
    options: [
      'Building a product nobody actually wants to pay for',
      'Choosing the wrong co-founder or fighting over equity',
      'Running out of money before getting customers',
      'Spending too much time perfecting logos instead of selling'
    ],
    replies: [
      'Number 1 rule: Talk to customers before you write a single line of code.',
      'Bad co-founders kill great ideas faster than bad markets.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is Remote Work better for productivity or is In-Office essential for teamwork?',
    description: 'Zero commute and life flexibility versus spontaneous whiteboard energy and team bonding.',
    sideA: 'Remote Work Forever (Freedom & Deep Focus)',
    sideB: 'In-Office Collaboration (Speed & Culture)',
    communityId: 'comm_startup',
    category: 'Business',
    repliesA: [
      'Saving 2 hours of traffic every day gave me my life and sanity back.',
      'Companies can hire the best people on Earth, not just people within 20 miles.'
    ],
    repliesB: [
      'Junior staff learn 10x faster sitting next to senior mentors in real life.',
      'Culture and trust cannot be built solely on Slack and Zoom calls.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Working 80 hours a week is not a badge of honor. It usually just means you don’t know how to prioritize.',
    topic: 'Business'
  },

  // 3. Money Freaks (Finance)
  {
    type: 'POLL',
    title: 'If you won $1,000,000 today, what is the FIRST thing you would do?',
    description: 'You just received a tax-free million dollars in your bank account.',
    communityId: 'comm_money',
    category: 'Finance',
    options: [
      'Pay off all debts & mortgage immediately',
      'Invest everything into index funds & real estate',
      'Quit job, travel the world & buy dream items',
      'Keep it completely secret and tell no one'
    ],
    replies: [
      'Rule number 1 of lottery: Tell absolutely nobody, not even distant relatives.',
      'Pay off high-interest debt first, then invest the rest to live off dividends.'
    ]
  },
  {
    type: 'POLL',
    title: 'Is buying a home always better than renting in your 20s and 30s?',
    description: 'Does owning build generational wealth, or does flexibility and investing in the stock market beat real estate?',
    communityId: 'comm_money',
    category: 'Finance',
    options: [
      'Buying is always better — Rent is throwing money away',
      'Renting is smarter — Avoid maintenance, taxes & stay mobile',
      'Depends purely on the city and interest rates'
    ],
    replies: [
      'Rent is the maximum you will pay for housing; a mortgage is the minimum.',
      'A house is forced savings for people who would otherwise spend their cash.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Can money truly buy long-term happiness?',
    description: 'They say money solves money problems, but can it buy peace of mind and genuine relationships?',
    sideA: 'Yes — Financial Freedom Removes 90% of Stress',
    sideB: 'No — Real Peace & Love Come From Within',
    communityId: 'comm_money',
    category: 'Finance',
    repliesA: [
      'Having money means you never worry about rent, healthcare, or your parents aging.',
      'It buys back your time, which is the purest form of happiness.'
    ],
    repliesB: [
      'I know miserable multi-millionaires who cannot trust anyone around them.',
      'Hedonic adaptation means you get used to luxury in 6 months.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Buying expensive luxury brands on credit cards to impress strangers is the fastest way to stay poor forever.',
    topic: 'Finance'
  },

  // 4. Gaming Freaks (Entertainment)
  {
    type: 'POLL',
    title: 'What is the single greatest video game of all time?',
    description: 'If you could only play one game for the rest of your life, which masterpiece gets your vote?',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    options: [
      'Red Dead Redemption 2 / GTA V',
      'The Witcher 3: Wild Hunt',
      'Elden Ring / Dark Souls',
      'Minecraft',
      'The Legend of Zelda: Breath of the Wild'
    ],
    replies: [
      'Red Dead 2 ruined other games for me because the world is so alive.',
      'Minecraft has infinite replayability that no other game can match.'
    ]
  },
  {
    type: 'POLL',
    title: 'Are in-game microtransactions ruining modern gaming?',
    description: 'Full price $70 games with battle passes, paid skins, and pay-to-win mechanics.',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    options: [
      'Yes — Games used to be released complete and fun',
      'No — Cosmetic skins help keep multiplayer servers free',
      'Only pay-to-win mechanics are bad; cosmetics are fine'
    ],
    replies: [
      'Remember when you unlocked cool suits by beating secret bosses instead of pulling out a credit card?',
      'As long as it doesn’t give stat advantages, let people buy skins.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Are Single-Player story games better than competitive Multiplayer games?',
    description: 'Deep narrative journeys like God of War vs adrenaline rushes in Valorant, Warzone, and CS2.',
    sideA: 'Single-Player Story Masterpieces',
    sideB: 'Competitive Multiplayer Thrills',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    repliesA: [
      'Single-player games leave a lasting emotional impact and respect your time.',
      'Multiplayer games just turn into toxic lobbies and endless grinds.'
    ],
    repliesB: [
      'Playing with your best friends on a Friday night is the peak gaming experience.',
      'No AI enemy matches the thrill of outsmarting another human opponent.'
    ]
  },

  // 5. Travel Freaks (Lifestyle)
  {
    type: 'DEBATE',
    title: 'Should I buy a lightweight soft-shell suitcase or a hard-shell suitcase for my trips?',
    description: 'Soft-shell gives you expandable exterior front pockets, while hard-shell protects fragile souvenirs and sheds rain.',
    sideA: 'Soft-Shell (Flexible Front Pockets & Give)',
    sideB: 'Hard-Shell (Impact & Weather Protection)',
    communityId: 'comm_travel',
    category: 'Travel',
    repliesA: [
      'Front zipper pockets are crucial when you need to pull your laptop or passport out at airport security.',
      'Soft bags squeeze into tight overhead bins much more easily.'
    ],
    repliesB: [
      'Polycarbonate hard-shells protect delicate electronics, perfume bottles, and never get soaked in tarmac rain.',
      'Airport baggage handlers destroy fabric seams over time.'
    ]
  },
  {
    type: 'POLL',
    title: 'Should I travel with cabin luggage only or check a larger suitcase so I can pack more?',
    description: 'Weighing airport agility and zero baggage claim waits against outfit variety and liquids freedom.',
    communityId: 'comm_travel',
    category: 'Travel',
    options: [
      'Cabin only — Zero luggage wait, zero lost baggage risk, total mobility',
      'Checked bag — Pack full skincare bottles, winter coats & shopping souvenirs',
      'Carry-on outbound, checked bag with shopping on the return flight',
      'Depends on trip length (Carry-on under 5 days, checked bag for 1+ weeks)'
    ],
    replies: [
      'Once an airline loses your bag on day one of a dream holiday, you never check a bag again.',
      'For winter trips with heavy coats and boots, carry-on only is pure delusion.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Should I pay more for a direct flight or save money with a connecting layover flight?',
    description: 'Saving 30-40% airfare cash versus saving 6 to 10 hours of exhaustion and missed connection risks.',
    sideA: 'Direct Flight (Time & Energy Is Worth The Cash)',
    sideB: 'Connecting Flight (Pocket The Savings For Destination)',
    communityId: 'comm_travel',
    category: 'Travel',
    repliesA: [
      'Your vacation days are limited. Arriving refreshed on day one without losing a day in transit is priceless.',
      'Layovers multiply the risk of delayed flights, lost baggage, and missed connections.'
    ],
    repliesB: [
      'If the price difference is $300+, that pays for 3 nights of luxury dining and experiences in the destination.',
      'A relaxed 2-hour lounge stop lets you stretch your legs and break up a grueling flight.'
    ]
  },
  {
    type: 'POLL',
    title: 'Should I stay in a hotel with daily service or rent an apartment with a kitchen?',
    description: 'Comparing daily housekeeping and concierge assistance against private space and home-cooked breakfasts.',
    communityId: 'comm_travel',
    category: 'Travel',
    options: [
      'Hotel — 24/7 front desk, luggage hold, daily fresh towels & zero chores',
      'Apartment / Airbnb — Separate bedrooms, laundry washer & local neighborhood feel',
      'Hotel for short weekend trips, Apartment for 5+ day stays',
      'Boutique Apart-hotel (Best blend of hotel desk + kitchen amenities)'
    ],
    replies: [
      'I am on holiday; I refuse to wash dishes, take out the trash, or do laundry on vacation.',
      'Having a washing machine and a fridge for breakfast saves hundreds of dollars for families.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Should I pay more to stay in the city centre or book a cheaper hotel farther out?',
    description: 'Walking out your front door directly into attractions versus saving 40% on hotel rates near metro lines.',
    sideA: 'City Centre (Walkability & Zero Wasted Commute)',
    sideB: 'Farther Out (Better Amenities & Huge Cost Savings)',
    communityId: 'comm_travel',
    category: 'Travel',
    repliesA: [
      'The money you save staying in the suburbs gets eaten up by late-night Uber fares and train tickets.',
      'Being able to pop back into your hotel room for a 30-minute afternoon rest is pure luxury.'
    ],
    repliesB: [
      'Suburban hotels offer twice the room size, quieter sleep, and better breakfast for half the price.',
      'Modern metro systems get you into the city centre in 15 minutes anyway.'
    ]
  },
  {
    type: 'POLL',
    title: 'Should I buy a travel eSIM, get a local physical SIM, or use international roaming?',
    description: 'Instant digital connectivity vs local rates vs home carrier convenience.',
    communityId: 'comm_travel',
    category: 'Travel',
    options: [
      'Travel eSIM (Airalo / Maya) — Instant QR setup before boarding, keeps WhatsApp number',
      'Local physical SIM at airport kiosk — Cheaper rates with local phone number for calls',
      'Home carrier international roaming pack — Zero setup, seamless family coverage',
      'Rely purely on free hotel/cafe Wi-Fi (Offline maps mode)'
    ],
    replies: [
      'eSIM has made airport SIM card queues obsolete. You land, toggle cellular, and book your Uber immediately.',
      'Local SIMs give you unlimited high-speed 5G data at a third of tourist eSIM prices.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Should I explore 1 destination deeply (Slow Travel) or visit 4-5 cities in the same trip?',
    description: 'Deep cultural immersion in one region versus checking off famous bucket-list landmarks.',
    sideA: 'Slow Travel (1 City/Region Deeply)',
    sideB: 'Multi-City Tour (See As Much As Possible)',
    communityId: 'comm_travel',
    category: 'Travel',
    repliesA: [
      'Packing suitcases every 2 days and living on train platforms turns your vacation into an exhausting checklist.',
      'You only find authentic hidden gems and make local friendships when you stay somewhere for a full week.'
    ],
    repliesB: [
      'When flying halfway across the world, it makes no sense to visit only one town when 4 iconic capitals are 2 hours away.',
      'You can always come back later to the one place you loved most.'
    ]
  },

  // 6. Relationship Freaks (Life)
  {
    type: 'POLL',
    title: 'Should couples share their phone passwords with each other?',
    description: 'Is having open access a sign of pure trust, or is everyone entitled to personal privacy?',
    communityId: 'comm_relationship',
    category: 'Life',
    options: [
      'Yes — If you have nothing to hide, it shouldn’t be a secret',
      'No — Healthy relationships still need basic personal privacy',
      'Only in emergencies; you shouldn’t check it regularly'
    ],
    replies: [
      'Trust isn’t about checking their phone; it’s about never needing to look.',
      'We know each other’s codes just to pick Spotify songs or grab directions.'
    ]
  },
  {
    type: 'POLL',
    title: 'Who should pay on the first date in 2026?',
    description: 'Traditional dating customs vs modern egalitarian equality.',
    communityId: 'comm_relationship',
    category: 'Life',
    options: [
      'Whoever initiated & asked for the date',
      'Always split the bill 50/50',
      'The man should always pay on date one',
      'One person gets dinner, the other gets drinks/dessert'
    ],
    replies: [
      'Splitting 50/50 takes all the pressure and awkward expectations off the table.',
      'If I invite someone out to a restaurant I picked, I am hosting and I will pay.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Can men and women ever be truly platonic best friends without hidden feelings?',
    description: 'Is deep opposite-gender friendship completely natural, or does one person almost always develop secret feelings?',
    sideA: 'Yes, 100% Platonic Friends Can Exist',
    sideB: 'No, There Is Almost Always Hidden Attraction',
    communityId: 'comm_relationship',
    category: 'Life',
    repliesA: [
      'Mature adults can connect intellectually and emotionally without wanting to date.',
      'I have childhood friends of the opposite gender who are like siblings to me.'
    ],
    repliesB: [
      'One person usually secretly hopes for more if the opportunity presents itself.',
      'Boundary lines get blurred the moment late-night emotional venting starts.'
    ]
  },

  // 7. Sports Freaks (Sports)
  {
    type: 'POLL',
    title: 'Who is the undisputed Football GOAT of our generation: Messi or Cristiano Ronaldo?',
    description: 'World Cup glory & pure playmaking genius vs 5 Champions Leagues, unmatched goalscoring & elite mentality.',
    communityId: 'comm_sports',
    category: 'Sports',
    options: [
      'Lionel Messi — World Cup, 8 Ballon d’Ors & pure playmaking genius',
      'Cristiano Ronaldo — 5 UCLs, international goals record & unmatched clutch mentality',
      'Both are equal titans — Enjoy them both while they still play'
    ],
    replies: [
      'Messi completing football in Qatar 2022 sealed the debate permanently.',
      'Ronaldo conquered the Premier League, La Liga, and Serie A. That versatility is unreal.'
    ]
  },
  {
    type: 'POLL',
    title: 'Who is India’s greatest match-winner in modern cricket history?',
    description: 'Master of chases, greatest captain finisher, or dominant hitman opener.',
    communityId: 'comm_sports',
    category: 'Sports',
    options: [
      'Virat Kohli — Master of high-pressure chases & red-ball warrior',
      'MS Dhoni — Captain Cool, ICC treble winner & greatest finisher',
      'Rohit Sharma — 3 ODI double centuries & fearless T20 leader',
      'Sachin Tendulkar — The OG god who carried a billion hopes for 24 years'
    ],
    replies: [
      'Kohli chasing under lights with run-rate over 9 is an unmatched psychological weapon.',
      'Dhoni taking games to the final over and winning them with calm nerves will never be duplicated.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is Test Cricket the supreme purest form of sports, or is T20 the unavoidable future?',
    description: '5 days of gritty tactical stamina and bowling nuance vs 3 hours of explosive power hitting and entertainment.',
    sideA: 'Test Cricket (The Ultimate Pure Crucible)',
    sideB: 'T20 Cricket (The Fast-Paced Global Future)',
    communityId: 'comm_sports',
    category: 'Sports',
    repliesA: [
      'A tense Day 5 session where 3 wickets are needed in 10 overs has more drama than 50 T20 matches.',
      'Test cricket tests a player’s mind, technique, and courage across 15 sessions.'
    ],
    repliesB: [
      'Modern fans do not have 5 days to watch a match. T20 brought cricket to America and the Olympics.',
      'Franchise T20 leagues gave life-changing financial security to hundreds of domestic players.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Should VAR (Video Assistant Referee) in football be abolished or kept with major reforms?',
    description: 'VAR was supposed to end controversial refereeing mistakes, but millimeter offside lines and 5-minute pauses have disrupted match flow.',
    sideA: 'Abolish VAR (Bring back raw referee flow & stadium celebrations)',
    sideB: 'Keep & Reform VAR (Mathematical accuracy is essential for million-dollar decisions)',
    communityId: 'comm_sports',
    category: 'Sports',
    repliesA: [
      'You can’t even celebrate a last-minute goal anymore because you have to wait 3 minutes for lines on a screen.',
      'Mistakes were part of the human drama of the beautiful game.'
    ],
    repliesB: [
      'When trophies and $100M prize money are at stake, getting the call right is all that matters.',
      'Semi-automated offside technology makes the calls in seconds now.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Individual awards like the Ballon d’Or in team sports are 70% PR, marketing hype, and narrative rather than actual on-pitch performance.',
    topic: 'Sports'
  },
  {
    type: 'HOT_TAKE',
    content: 'The IPL and Premier League are commercially massive, but nothing in modern sport matches the raw emotional intensity of the Cricket World Cup or UEFA Champions League knockout nights.',
    topic: 'Sports'
  }
];

// High-Conviction Brand Comparison Content Pool (e.g. Booking.com vs MakeMyTrip, iPhone vs Android, etc.)
const BRAND_COMPARISON_POOL = [
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'Booking.com vs MakeMyTrip: Transparent total pricing or local app discounts?',
    description: 'Booking.com gives you upfront pricing with hassle-free cancellation, while MakeMyTrip gives domestic airline coupons with convenience fees. Where do you book your stays?',
    sideA: 'Booking.com (Zero Hidden Fees & Clean Booking)',
    sideB: 'MakeMyTrip (Higher Domestic Cashback & Deals)',
    communityId: 'comm_travel',
    category: 'Travel'
  },
  {
    type: 'POLL',
    isBrand: true,
    title: 'When planning your next vacation, where do you actually put your money?',
    description: 'Everyone has a favorite platform when booking flights, hotels, or holiday rentals.',
    communityId: 'comm_travel',
    category: 'Travel',
    options: [
      'Booking.com — Clean UI and stress-free cancellation',
      'MakeMyTrip / Agoda — Loyalty cashback and domestic discounts',
      'Airbnb — Prefer private apartments & unique stays over hotels',
      'Direct Hotel Website — Best price match & direct room upgrades'
    ]
  },
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'If you had to use one phone for the next 5 years: iPhone or Samsung Galaxy?',
    description: 'Apple ecosystem reliability and AirDrop polish versus Samsung 100x zoom cameras, multitasking, and battery freedom.',
    sideA: 'iPhone (Seamless Ecosystem & Long-Term Polish)',
    sideB: 'Samsung Galaxy (Raw Customization & Display Tech)',
    communityId: 'comm_technology',
    category: 'Technology'
  },
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'Tesla Model S Plaid or Porsche Taycan Turbo: Raw tech speed vs driving soul?',
    description: 'Tesla delivers unmatched software, Autopilot, and straight-line acceleration. Porsche delivers true sports car handling and German engineering.',
    sideA: 'Tesla (Tech Dominance & Supercharger Network)',
    sideB: 'Porsche EV (True Driving Dynamics & Luxury Build)',
    communityId: 'comm_business',
    category: 'Business'
  },
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'Who actually wins the sneaker and running game right now: Nike or Adidas?',
    description: 'Nike marathon dominance and global hype versus Adidas Ultraboost comfort and timeless retro streetwear.',
    sideA: 'Nike (Air Zoom Tech & Iconic Culture)',
    sideB: 'Adidas (Boost Comfort & Retro Streetwear)',
    communityId: 'comm_fashion',
    category: 'Fashion'
  },
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'Real Madrid vs FC Barcelona: Which football club defined the modern era?',
    description: '15 Champions League European trophies versus La Masia football philosophy and the legendary tiki-taka dominance.',
    sideA: 'Real Madrid (Champions League Dynasties)',
    sideB: 'FC Barcelona (Pure Football Art & La Masia)',
    communityId: 'comm_sports',
    category: 'Sports'
  },
  {
    type: 'DEBATE',
    isBrand: true,
    title: 'Spotify or Apple Music: Is Lossless Audio worth giving up Spotify algorithms?',
    description: 'Spotify Discover Weekly and shared playlists versus Apple Music Spatial Audio and crisp lossless sound.',
    sideA: 'Spotify (Unmatched Music Discovery Algorithms)',
    sideB: 'Apple Music (Lossless Audio Quality & Clean UI)',
    communityId: 'comm_movies_music',
    category: 'Movies & Music'
  },
  {
    type: 'POLL',
    isBrand: true,
    title: 'It is 9 PM on a rainy Friday. Which food app are you opening first?',
    description: 'Comparing delivery speed, membership discounts, and customer support when your order arrives late.',
    communityId: 'comm_food',
    category: 'Food',
    options: [
      'Zomato — Faster delivery & Gold dining perks',
      'Swiggy — Better Instamart quick commerce & support',
      'Neither — Both inflate food menu prices too much',
      'Cook at home or call the local restaurant directly'
    ]
  }
];

export class AutomaterService {
  private static timeoutTimer: NodeJS.Timeout | null = null;
  private static pulseTimer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  // Daily post counter tracking (Max 50 posts per calendar day)
  private static dailyPostDate: string = new Date().toISOString().split('T')[0];
  private static dailyPostCount: number = 0;
  private static readonly MAX_DAILY_POSTS = 50;
  private static progressFilePath = path.join(process.cwd(), 'post-progress.json');

  /**
   * Loads or synchronizes progress state from post-progress.json
   */
  private static getProgressData() {
    try {
      if (fs.existsSync(this.progressFilePath)) {
        const raw = fs.readFileSync(this.progressFilePath, 'utf8');
        return JSON.parse(raw);
      }
    } catch (e) {}

    const today = new Date().toISOString().split('T')[0];
    return {
      date: today,
      todayCount: 0,
      dailyTarget: this.MAX_DAILY_POSTS,
      lastPostedAt: null,
      totalPostsAllTime: 0,
      history: []
    };
  }

  /**
   * Persists updated progress to post-progress.json
   */
  private static recordPostProgress(postDetails: { id: string; type: string; title: string; author: string }) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const data = this.getProgressData();

      if (data.date !== today) {
        data.date = today;
        data.todayCount = 0;
      }

      data.todayCount = (data.todayCount || 0) + 1;
      this.dailyPostCount = data.todayCount;
      this.dailyPostDate = today;
      data.lastPostedAt = new Date().toISOString();
      data.totalPostsAllTime = (data.totalPostsAllTime || 0) + 1;

      if (!Array.isArray(data.history)) {
        data.history = [];
      }

      data.history.unshift({
        id: postDetails.id,
        type: postDetails.type,
        title: postDetails.title,
        author: postDetails.author,
        timestamp: new Date().toISOString(),
        countNumberToday: data.todayCount
      });

      // Keep recent 100 history entries
      if (data.history.length > 100) {
        data.history = data.history.slice(0, 100);
      }

      fs.writeFileSync(this.progressFilePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err: any) {
      console.warn('[FeelFreak Automater] Failed to save post-progress.json:', err.message);
    }
  }

  /**
   * Start the automater:
   * 1. 5-minute continuous argument & poll engagement engine
   * 2. Intelligent pacing for up to 50 posts per day
   */
  public static startAutomater(baseIntervalMinutes = 10) {
    if (process.env.PAUSE_AUTOMATED_POSTS === 'true') {
      console.log('[FeelFreak Automater] ⏸️ Automated post generator is currently paused via environment.');
      return;
    }
    if (this.isRunning) return;
    this.isRunning = true;
    const progress = this.getProgressData();
    console.log(`[FeelFreak Automater] 🚀 Post Generator ACTIVE (Text-only mode, Image Generation DISABLED)`);
    console.log(`[FeelFreak Automater] 📊 Progress today: ${progress.todayCount || 0}/${this.MAX_DAILY_POSTS} posts | 5-Min Continuous Arguments & Polls active`);

    // 1. Run first automated post cycle after 3 seconds
    setTimeout(() => {
      this.executeAutomatedCycle().catch(err => console.error('[FeelFreak Automater] Post cycle error:', err));
      this.scheduleNextCycle(baseIntervalMinutes);
    }, 3000);

    // 2. Start continuous 5-minute background pulse for new arguments, comments, rebuttals & live votes
    this.startContinuousEngagementPulse();
  }

  /**
   * Runs every 5 minutes: keeps existing debates and polls buzzing with active bot arguments, replies, and votes
   */
  private static startContinuousEngagementPulse() {
    if (this.pulseTimer) clearInterval(this.pulseTimer);
    this.pulseTimer = setInterval(async () => {
      try {
        await this.executeContinuousArgumentAndPollPulse();
      } catch (err: any) {
        console.warn('[FeelFreak Automater] Engagement pulse warning:', err.message);
      }
    }, 5 * 60 * 1000); // exactly every 5 minutes
  }

  /**
   * Continuous 5-minute engagement loop
   */
  public static async executeContinuousArgumentAndPollPulse() {
    await store.ensureLoaded();
    const botUsers = Array.from(store.users.values()).filter(u => {
      if (!u.id || u.username === 'admin') return false;
      return u.id.startsWith('u_bot_') || u.id.startsWith('u_gen_') || (u.email?.endsWith('@feelfreak.com') && !u.id.includes('_mt'));
    });
    if (botUsers.length < 5) return;

    console.log('[FeelFreak Automater] ⚡ [5-Min Pulse] Generating fresh arguments, replies & poll votes...');

    // 1. Engage on a random recent debate (add counter-argument or reply)
    try {
      const debates = Array.from(store.debates.values());
      if (debates.length > 0) {
        const targetDebate = debates[Math.floor(Math.random() * Math.min(debates.length, 10))];
        const botA = botUsers[Math.floor(Math.random() * botUsers.length)];
        const botB = botUsers[Math.floor(Math.random() * botUsers.length)];

        // Vote if not already
        const side = Math.random() > 0.5 ? 'A' : 'B';
        try { DebateService.voteDebate(targetDebate.id, botA.id, side); } catch (e) {}

        // Add argument via OpenAI
        try {
          const sideName = side === 'A' ? 'PRO' : 'CON';
          const newArg = await OpenAIService.generateSingleRebuttal({
            topic: targetDebate.title,
            parentArgument: targetDebate.description || targetDebate.title,
            parentSide: sideName
          });

          if (newArg && newArg.trim().length > 10) {
            const { argument } = await DebateService.addArgument(targetDebate.id, botA.id, sideName, newArg.trim());
            if (argument && botB.id !== botA.id) {
              const counterSide = sideName === 'PRO' ? 'CON' : 'PRO';
              const counterReply = await OpenAIService.generateSingleRebuttal({
                topic: targetDebate.title,
                parentArgument: newArg,
                parentSide: counterSide
              });
              if (counterReply && counterReply.trim().length > 10) {
                await DebateService.replyToArgument(targetDebate.id, argument.id, botB.id, counterReply.trim());
              }
            }
          }
        } catch (argAiErr: any) {}
      }
    } catch (e) {}

    // 2. Engage on a random recent question / poll (vote + add comment/perspective)
    try {
      const questions = Array.from(store.questions.values());
      if (questions.length > 0) {
        const targetQ = questions[Math.floor(Math.random() * Math.min(questions.length, 10))];
        const botVoters = botUsers.slice(0, Math.min(botUsers.length, Math.floor(5 + Math.random() * 8)));

        for (const voter of botVoters) {
          try {
            if (targetQ.options && targetQ.options.length > 0) {
              const randomOpt = targetQ.options[Math.floor(Math.random() * targetQ.options.length)];
              await QuestionService.voteQuestion(targetQ.id, voter.id, randomOpt.id);
            } else {
              await QuestionService.voteQuestion(targetQ.id, voter.id, Math.random() > 0.5 ? 'YES' : 'NO');
            }
          } catch (e) {}
        }
      }
    } catch (e) {}
  }

  /**
   * Schedule the next new post cycle (exactly every 10 minutes)
   */
  private static scheduleNextCycle(baseMinutes = 10) {
    if (!this.isRunning) return;
    const min = Math.max(8, baseMinutes - 1.5);
    const max = baseMinutes + 1.5;
    const randomMinutes = min + Math.random() * (max - min);
    const randomMs = Math.floor(randomMinutes * 60 * 1000);
    const progress = this.getProgressData();
    console.log(`[FeelFreak Automater] ⏱️ Next new post cycle scheduled in ~${randomMinutes.toFixed(1)} mins (Daily Count: ${progress.todayCount || 0}/${this.MAX_DAILY_POSTS})`);

    this.timeoutTimer = setTimeout(() => {
      this.executeAutomatedCycle().catch(err => console.error('[FeelFreak Automater] Error:', err));
      this.scheduleNextCycle(baseMinutes);
    }, randomMs);
  }

  public static stopAutomater() {
    if (this.timeoutTimer) {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = null;
    }
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    this.isRunning = false;
    console.log('[FeelFreak Automater] 🛑 Service stopped.');
  }

  /**
   * Check and enforce 50 posts per calendar day limit
   */
  private static canPostToday(): boolean {
    const today = new Date().toISOString().split('T')[0];
    const data = this.getProgressData();
    if (data.date === today) {
      this.dailyPostCount = data.todayCount || 0;
    } else {
      this.dailyPostCount = 0;
      this.dailyPostDate = today;
    }
    return this.dailyPostCount < this.MAX_DAILY_POSTS;
  }

  /**
   * Execute 1 complete cycle:
   * 1. Check daily post limit (Max 50/day)
   * 2. Post a fresh Question/Poll, Debate, or Hot Take
   * 3. Generate Ultra-HD AI Image ONLY for Brand questions
   */
  public static async executeAutomatedCycle() {
    try {
      if (process.env.PAUSE_AUTOMATED_POSTS === 'true') {
        console.log('[FeelFreak Automater] ⏸️ Automated post cycle skipped (PAUSE_AUTOMATED_POSTS=true).');
        return;
      }

      await store.ensureLoaded();

      if (!this.canPostToday()) {
        console.log(`[FeelFreak Automater] ⏸️ Daily limit reached (${this.dailyPostCount}/${this.MAX_DAILY_POSTS} posts today). Next post will resume tomorrow.`);
        return;
      }

      const botUsers = Array.from(store.users.values()).filter(u => {
        if (!u.id || u.username === 'admin') return false;
        return u.id.startsWith('u_bot_') || u.id.startsWith('u_gen_') || (u.email?.endsWith('@feelfreak.com') && !u.id.includes('_mt'));
      });

      if (botUsers.length < 5) {
        console.log('[FeelFreak Automater] Not enough bot accounts loaded to simulate activity.');
        return;
      }

      // Randomized selection: ~25% chance of Brand vs Brand comparison
      const isBrandComparison = Math.random() < 0.25;
      
      // Randomly cycle across ALL 4 platform formats
      const randFormat = Math.random();
      const postType: 'DEBATE' | 'POLL' | 'HOT_TAKE' | 'QUESTION' = 
        randFormat < 0.30 ? 'DEBATE' : 
        randFormat < 0.55 ? 'POLL' : 
        randFormat < 0.80 ? 'QUESTION' :
        'HOT_TAKE';

      // 1. Generate 100% UNIQUE topic on-the-fly via OpenAI
      let template: any = null;
      try {
        const recentTitles = Array.from(store.debates.values())
          .slice(0, 30)
          .map(d => d.title);
        
        template = await OpenAIService.generateFreshPostTopic({
          isBrand: isBrandComparison,
          type: postType,
          existingTitles: recentTitles
        });
      } catch (e) {}

      // 2. Fallback to pool if OpenAI generation is offline
      if (!template || (!template.title && !template.content)) {
        const poolToUse = isBrandComparison ? BRAND_COMPARISON_POOL : AUTO_CONTENT_POOL;
        template = poolToUse[Math.floor(Math.random() * poolToUse.length)];
      }

      // Pick random bot author
      const author = botUsers[Math.floor(Math.random() * botUsers.length)];
      const otherUsers = botUsers.filter(u => u.id !== author.id);

      const resolveCommunity = (commId?: string, cat?: string) => {
        if (commId && store.communities.has(commId)) return store.communities.get(commId)!;
        const allComms = Array.from(store.communities.values());
        if (cat) {
          const match = allComms.find(c => c.category?.toLowerCase() === cat.toLowerCase() || c.name.toLowerCase().includes(cat.toLowerCase()));
          if (match) return match;
        }
        return allComms[Math.floor(Math.random() * allComms.length)] || allComms[0];
      };

      if (template.type === 'QUESTION') {
        const comm = resolveCommunity(template.communityId, template.category);
        const questionId = `q_auto_${Date.now()}`;
        
        // Image generation explicitly disabled per user instruction
        const chosenImage: string | undefined = undefined;

        const newQuestion = {
          id: questionId,
          title: template.title!,
          description: template.description || '',
          imageUrl: chosenImage,
          communityId: comm.id,
          communityName: comm.name,
          communityIcon: comm.icon,
          authorId: author.id,
          authorUsername: author.username,
          authorAvatar: author.avatar,
          authorRole: author.role,
          category: template.category || comm.category,
          tags: [comm.name, template.category || comm.category, 'Q&A', 'Discussion'],
          options: [],
          totalVotes: 0,
          votesYes: 0,
          votesNo: 0,
          commentsCount: 0,
          isDailyGlobal: false,
          userVote: undefined,
          createdAt: new Date().toISOString()
        };

        store.questions.set(questionId, newQuestion);
        await pool.query(
          `INSERT INTO questions (id, title, description, image_url, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, options, total_votes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newQuestion.id,
            newQuestion.title,
            newQuestion.description,
            newQuestion.imageUrl,
            newQuestion.communityId,
            newQuestion.communityName,
            newQuestion.communityIcon,
            newQuestion.authorId,
            newQuestion.authorUsername,
            newQuestion.authorAvatar,
            newQuestion.authorRole,
            newQuestion.category,
            JSON.stringify(newQuestion.tags),
            JSON.stringify(newQuestion.options),
            newQuestion.totalVotes
          ]
        );

        // Generate authentic human Q&A answers & replies (Quora / Reddit style)
        try {
          const answers = await OpenAIService.generateQuestionAnswers({
            question: newQuestion.title,
            description: newQuestion.description,
            count: Math.floor(4 + Math.random() * 4) // 4 to 8 detailed answers
          });

          let responderIdx = 0;
          for (const ans of answers) {
            const responder = otherUsers[responderIdx % otherUsers.length];
            responderIdx++;
            if (!responder) continue;

            const { comment } = await QuestionService.addComment(questionId, responder.id, ans.answerText);
            if (comment && ans.replies && ans.replies.length > 0) {
              for (const replyText of ans.replies) {
                const replier = otherUsers[responderIdx % otherUsers.length];
                responderIdx++;
                if (replier && replier.id !== responder.id) {
                  await QuestionService.replyToComment(questionId, comment.id, replier.id, replyText);
                }
              }
            }
          }
          console.log(`[FeelFreak Automater] 💡 Generated & posted ${answers.length} Quora/Reddit style Q&A answers with replies for @${author.username}'s question!`);
        } catch (err: any) {
          console.warn('[FeelFreak Automater] Q&A answer generation error:', err.message);
        }

        // Record progress in post-progress.json
        this.recordPostProgress({
          id: newQuestion.id,
          type: 'QUESTION',
          title: newQuestion.title,
          author: author.username
        });

        console.log(`[FeelFreak Automater] ✅ Auto-Question (Q&A) published.`);
      } else if (template.type === 'POLL') {
        const comm = resolveCommunity(template.communityId, template.category);
        const pollId = `q_auto_${Date.now()}`;
        const optionsList = (template.options || []).map((optItem: any, idx: number) => {
          let text = typeof optItem === 'string' ? optItem : (optItem?.text || optItem?.title || String(optItem || ''));
          while (typeof text === 'object' && text !== null) {
            text = (text as any).text || (text as any).title || '';
          }
          return {
            id: `opt_${idx + 1}`,
            text: String(text || `Option ${idx + 1}`),
            votes: typeof optItem === 'object' && optItem?.votes ? Number(optItem.votes) : 0
          };
        });

        const newQuestion = {
          id: pollId,
          slug: slugify(template.title!, pollId),
          title: template.title!,
          description: template.description || '',
          communityId: comm.id,
          communityName: comm.name,
          communityIcon: comm.icon,
          authorId: author.id,
          authorUsername: author.username,
          authorAvatar: author.avatar,
          authorRole: author.role,
          category: template.category || comm.category,
          tags: [comm.name, template.category || comm.category, 'Poll'],
          options: optionsList,
          totalVotes: 0,
          votesYes: 0,
          votesNo: 0,
          commentsCount: 0,
          isDailyGlobal: false,
          userVote: undefined,
          createdAt: new Date().toISOString()
        };

        store.questions.set(pollId, newQuestion);
        await pool.query(
          `INSERT INTO questions (id, slug, title, description, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, options, total_votes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newQuestion.id,
            newQuestion.slug,
            newQuestion.title,
            newQuestion.description,
            newQuestion.communityId,
            newQuestion.communityName,
            newQuestion.communityIcon,
            newQuestion.authorId,
            newQuestion.authorUsername,
            newQuestion.authorAvatar,
            newQuestion.authorRole,
            newQuestion.category,
            JSON.stringify(newQuestion.tags),
            JSON.stringify(newQuestion.options),
            newQuestion.totalVotes
          ]
        );

        // Bot accounts cast lively votes on options (25-45 bot votes)
        const voters = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(25 + Math.random() * 20)));
        for (const voter of voters) {
          const randomOpt = optionsList[Math.floor(Math.random() * optionsList.length)];
          try {
            QuestionService.voteQuestion(pollId, voter.id, randomOpt.id);
          } catch (e) {}
        }

        // Generate Arguments & Rebuttals (50 to 200 arguments & replies for Brand Questions; 4 to 8 for normal polls)
        try {
          const optSampleA = optionsList[0]?.text || 'First Option';
          const optSampleB = optionsList[1]?.text || 'Second Option';
          const randomCount = template.isBrand
            ? Math.floor(35 + Math.random() * 45) // 35 to 80 threads (yielding 50 to 200+ total arguments/replies)
            : Math.floor(4 + Math.random() * 5);  // 4 to 8 arguments for normal polls
          const threads = await OpenAIService.generateDebateThreads({
            topic: newQuestion.title,
            description: newQuestion.description,
            sideA: optSampleA,
            sideB: optSampleB,
            count: randomCount
          });

          let debaterIdx = 0;
          for (const thread of threads) {
            const commenter = otherUsers[debaterIdx % otherUsers.length];
            debaterIdx++;
            if (!commenter) continue;

            const { comment } = await QuestionService.addComment(pollId, commenter.id, thread.argumentText);
            if (comment && thread.rebuttals && thread.rebuttals.length > 0) {
              for (const rebuttal of thread.rebuttals) {
                const replier = otherUsers[debaterIdx % otherUsers.length];
                debaterIdx++;
                if (replier) {
                  await QuestionService.replyToComment(pollId, comment.id, replier.id, rebuttal);
                }
              }
            }
          }
        } catch (err: any) {
          console.warn('[FeelFreak Automater] Poll argument generation error:', err.message);
        }

        // Record progress in post-progress.json
        this.recordPostProgress({
          id: newQuestion.id,
          type: 'POLL',
          title: newQuestion.title,
          author: author.username
        });

        console.log(`[FeelFreak Automater] ✅ Auto-Poll published with active argument threads & ${voters.length} bot votes.`);
      } else if (template.type === 'DEBATE') {
        const comm = resolveCommunity(template.communityId, template.category);
        const debateId = `deb_auto_${Date.now()}`;

        // Generate Ultra-HD AI Image for debate topic
        let debateImage: string | undefined = template.imageUrl;
        if (!debateImage) {
          try {
            debateImage = await OpenAIService.generateImageForTopic(template.title!, template.category || comm.category);
          } catch (e: any) {
            console.warn('[FeelFreak Automater] Image generation note:', e.message);
          }
        }

        const newDebate = {
          id: debateId,
          slug: slugify(template.title!, debateId),
          title: template.title!,
          description: template.description || '',
          imageUrl: debateImage || undefined,
          communityId: comm.id,
          communityName: comm.name,
          communityIcon: comm.icon,
          authorId: author.id,
          authorUsername: author.username,
          authorAvatar: author.avatar,
          authorRole: author.role,
          sideA: template.sideA!,
          sideB: template.sideB!,
          votesA: 0,
          votesB: 0,
          totalVotes: 0,
          commentsCount: 0,
          fpReward: 40,
          status: 'ACTIVE' as const,
          category: template.category || comm.category,
          endsAt: new Date(Date.now() + 86400000 * 7).toISOString(),
          createdAt: new Date().toISOString()
        };

        store.debates.set(debateId, newDebate);
        const mysqlTimestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
        await pool.query(
          `INSERT INTO debates (id, slug, title, description, image_url, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, side_a, side_b, votes_a, votes_b, total_votes, category, ends_at, created_at, created_timestamp)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
          [
            newDebate.id,
            newDebate.slug,
            newDebate.title,
            newDebate.description,
            newDebate.imageUrl || null,
            newDebate.communityId,
            newDebate.communityName,
            newDebate.communityIcon,
            newDebate.authorId,
            newDebate.authorUsername,
            newDebate.authorAvatar,
            newDebate.authorRole,
            newDebate.sideA,
            newDebate.sideB,
            0,
            0,
            0,
            newDebate.category,
            newDebate.endsAt,
            mysqlTimestamp
          ]
        );

        // Bot accounts cast lively votes on side A or side B (30-60 bot votes)
        const voters = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(30 + Math.random() * 30)));
        for (const voter of voters) {
          const side = Math.random() > 0.5 ? 'A' : 'B';
          try {
            DebateService.voteDebate(debateId, voter.id, side);
          } catch (e) {}
        }

        // Generate Arguments: 50 to 200 arguments & replies for Brand Questions; 8 to 18 for normal debates
        try {
          const randomThreadCount = template.isBrand
            ? Math.floor(35 + Math.random() * 45) // 35 to 80 threads (yielding 50 to 200+ total arguments/replies)
            : Math.floor(8 + Math.random() * 11); // 8 to 18 arguments for normal debates

          const threads = await OpenAIService.generateDebateThreads({
            topic: newDebate.title,
            description: newDebate.description,
            sideA: newDebate.sideA,
            sideB: newDebate.sideB,
            count: randomThreadCount
          });

          const debaters = otherUsers.slice(0, Math.min(otherUsers.length, threads.length * 3));
          let debaterIdx = 0;

          for (const thread of threads) {
            const commenter = debaters[debaterIdx % debaters.length];
            debaterIdx++;
            if (!commenter) continue;

            // Ensure commenter has voted on their argued side first
            try {
              await DebateService.voteDebate(debateId, commenter.id, thread.side === 'PRO' ? 'A' : 'B');
            } catch (e) {}

            try {
              // Post root argument (bypassVoteCheck = true since automater seeds debate arguments for bot accounts)
              const { argument } = await DebateService.addArgument(debateId, commenter.id, thread.side, thread.argumentText, true);

              // Post nested counter-rebuttals (1-2 replies)
              if (thread.rebuttals && thread.rebuttals.length > 0) {
                for (const rebuttal of thread.rebuttals) {
                  const replier = debaters[debaterIdx % debaters.length];
                  debaterIdx++;
                  if (!replier || replier.id === commenter.id) continue;

                  await DebateService.replyToArgument(debateId, argument.id, replier.id, rebuttal);
                }
              }
            } catch (argErr) {
              console.warn('[FeelFreak Automater] Thread argument posting warning:', argErr);
            }
          }
          console.log(`[FeelFreak Automater] 🤖 Generated & persisted ${threads.length} debate threads with nested rebuttals via OpenAI!`);
        } catch (aiErr: any) {
          console.warn('[FeelFreak Automater] OpenAI thread generation fallback:', aiErr.message);
        }

        // Record progress in post-progress.json
        this.recordPostProgress({
          id: newDebate.id,
          type: 'DEBATE',
          title: newDebate.title,
          author: author.username
        });

        console.log(`[FeelFreak Automater] ✅ Auto-Debate published with active argument threads & ${voters.length} bot votes.`);
      } else if (template.type === 'HOT_TAKE') {
        const takeId = `take_auto_${Date.now()}`;
        const newTake = {
          id: takeId,
          authorId: author.id,
          authorUsername: author.username,
          authorAvatar: author.avatar,
          authorRole: author.role,
          authorLevel: author.level || 3,
          content: template.content!,
          topic: template.topic || 'Technology',
          reactions: { agree: 0, maybe: 0, disagree: 0 },
          commentsCount: 0,
          fpEarned: 0,
          userReaction: undefined,
          createdAt: new Date().toISOString()
        };

        store.hotTakes.set(takeId, newTake);
        await pool.query(
          `INSERT INTO hot_takes (id, author_id, author_username, author_avatar, author_role, author_level, content, topic, reactions_agree, reactions_maybe, reactions_disagree, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newTake.id,
            newTake.authorId,
            newTake.authorUsername,
            newTake.authorAvatar,
            newTake.authorRole,
            newTake.authorLevel,
            newTake.content,
            newTake.topic,
            0,
            0,
            0
          ]
        );

        // Bot accounts react actively (20-40 bot reactions)
        const reactors = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(20 + Math.random() * 20)));
        for (const reactor of reactors) {
          const reaction = Math.random() > 0.35 ? 'AGREE' : Math.random() > 0.5 ? 'MAYBE' : 'DISAGREE';
          try {
            HotTakeService.react(takeId, reactor.id, reaction);
          } catch (e) {}
        }

        // Record progress in post-progress.json
        this.recordPostProgress({
          id: newTake.id,
          type: 'HOT_TAKE',
          title: newTake.content.slice(0, 80),
          author: author.username
        });
      }

      console.log(`[FeelFreak Automater] 📊 Daily post progress: ${this.dailyPostCount}/${this.MAX_DAILY_POSTS}`);

      // Also simulate dynamic engagement across 2 random existing debates or questions from the past
      try {
        const existingDebates = Array.from(store.debates.values());
        if (existingDebates.length > 0) {
          const randomDebate = existingDebates[Math.floor(Math.random() * existingDebates.length)];
          const passiveVoters = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(10 + Math.random() * 15)));
          for (const pv of passiveVoters) {
            const side = Math.random() > 0.5 ? 'A' : 'B';
            try {
              DebateService.voteDebate(randomDebate.id, pv.id, side);
            } catch (e) {}
          }
        }
      } catch (e) {}
    } catch (error) {
      console.error('[FeelFreak Automater] Cycle execution error:', error);
    }
  }

  /**
   * Instantly triggers realistic bot reactions, votes, and OpenAI-powered insightful answers/arguments
   * when a REAL USER publishes a new question or poll.
   */
  public static async triggerBotEngagementOnUserQuestion(questionId: string) {
    try {
      await store.ensureLoaded();
      const question = store.questions.get(questionId);
      if (!question) return;

      const botUsers = Array.from(store.users.values()).filter(u => {
        if (!u.id || u.username === 'admin' || u.id === question.authorId) return false;
        return u.id.startsWith('u_bot_') || u.id.startsWith('u_gen_') || (u.email?.endsWith('@feelfreak.com') && !u.id.includes('_mt'));
      });

      if (botUsers.length === 0) return;

      console.log(`[FeelFreak Automater] 🤖 Triggering real-time bot reactions & debate threads for user question: "${question.title}"`);

      // 1. Bot accounts cast 12 to 28 instant votes on the user's poll/question
      const voters = botUsers.slice(0, Math.min(botUsers.length, Math.floor(12 + Math.random() * 16)));
      for (const voter of voters) {
        try {
          if (question.options && question.options.length > 0) {
            const randomOpt = question.options[Math.floor(Math.random() * question.options.length)];
            await QuestionService.voteQuestion(question.id, voter.id, randomOpt.id);
          } else {
            await QuestionService.voteQuestion(question.id, voter.id, Math.random() > 0.5 ? 'YES' : 'NO');
          }
        } catch (e) {}
      }

      // 2. Generate 3 to 6 insightful answers/comments with counter-replies via OpenAI
      try {
        const answers = await OpenAIService.generateQuestionAnswers({
          question: question.title,
          description: question.description || question.title,
          count: Math.floor(3 + Math.random() * 4)
        });

        let responderIdx = 0;
        for (const ans of answers) {
          const responder = botUsers[responderIdx % botUsers.length];
          responderIdx++;
          if (!responder || !ans.answerText) continue;

          const { comment } = await QuestionService.addComment(question.id, responder.id, ans.answerText);
          if (comment && ans.replies && ans.replies.length > 0) {
            for (const replyText of ans.replies) {
              const replier = botUsers[responderIdx % botUsers.length];
              responderIdx++;
              if (replier && replier.id !== responder.id) {
                await QuestionService.replyToComment(question.id, comment.id, replier.id, replyText);
              }
            }
          }
        }
        console.log(`[FeelFreak Automater] ✅ Added ${answers.length} bot debate perspectives & replies to real user's question!`);
      } catch (aiErr: any) {
        console.warn('[FeelFreak Automater] AI Q&A answer generation note:', aiErr.message);
      }
    } catch (err: any) {
      console.warn('[FeelFreak Automater] Failed to trigger bot engagement on user question:', err.message);
    }
  }

  /**
   * Instantly triggers realistic bot votes, pro/con arguments, and counter-rebuttals
   * when a REAL USER launches a 1v1 or community debate.
   */
  public static async triggerBotEngagementOnUserDebate(debateId: string) {
    try {
      await store.ensureLoaded();
      const debate = store.debates.get(debateId);
      if (!debate) return;

      const botUsers = Array.from(store.users.values()).filter(u => {
        if (!u.id || u.username === 'admin' || u.id === debate.authorId) return false;
        return u.id.startsWith('u_bot_') || u.id.startsWith('u_gen_') || (u.email?.endsWith('@feelfreak.com') && !u.id.includes('_mt'));
      });

      if (botUsers.length === 0) return;

      console.log(`[FeelFreak Automater] ⚔️ Triggering real-time bot debate arguments & clashes for user debate: "${debate.title}"`);

      // 1. 15 to 30 bot accounts vote across Side A and Side B
      const voters = botUsers.slice(0, Math.min(botUsers.length, Math.floor(15 + Math.random() * 16)));
      for (const voter of voters) {
        const side = Math.random() > 0.5 ? 'A' : 'B';
        try {
          await DebateService.voteDebate(debate.id, voter.id, side);
        } catch (e) {}
      }

      // 2. Generate 4 to 8 high-stakes debate threads with PRO & CON arguments + rebuttals
      try {
        const threads = await OpenAIService.generateDebateThreads({
          topic: debate.title,
          description: debate.description,
          sideA: debate.sideA,
          sideB: debate.sideB,
          count: Math.floor(4 + Math.random() * 5)
        });

        let debaterIdx = 0;
        for (const thread of threads) {
          const debater = botUsers[debaterIdx % botUsers.length];
          debaterIdx++;
          if (!debater || !thread.argumentText) continue;

          // Ensure bot debater has cast their vote for that side first
          try {
            await DebateService.voteDebate(debate.id, debater.id, thread.side === 'PRO' ? 'A' : 'B');
          } catch (e) {}

          try {
            const { argument } = await DebateService.addArgument(debate.id, debater.id, thread.side, thread.argumentText, true);
            if (argument && thread.rebuttals && thread.rebuttals.length > 0) {
              for (const rebuttal of thread.rebuttals) {
                const replier = botUsers[debaterIdx % botUsers.length];
                debaterIdx++;
                if (!replier || replier.id === debater.id) continue;

                await DebateService.replyToArgument(debate.id, argument.id, replier.id, rebuttal);
              }
            }
          } catch (argErr: any) {}
        }
        console.log(`[FeelFreak Automater] ✅ Added ${threads.length} bot debate argument threads to real user's debate!`);
      } catch (aiErr: any) {
        console.warn('[FeelFreak Automater] AI debate thread generation note:', aiErr.message);
      }
    } catch (err: any) {
      console.warn('[FeelFreak Automater] Failed to trigger bot engagement on user debate:', err.message);
    }
  }
}
