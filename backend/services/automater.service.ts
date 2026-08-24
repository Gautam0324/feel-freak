import { store } from '../db/store';
import { pool } from '../db/mysql';
import { QuestionService } from './question.service';
import { DebateService } from './debate.service';
import { HotTakeService } from './hotTake.service';

// Rich Rotating Pool of Content across all Tribes
const AUTO_CONTENT_POOL = [
  // 1. AI Freaks (Technology)
  {
    type: 'POLL',
    title: 'Will autonomous AI agents write 90%+ of production code before 2028?',
    description: 'Considering rapid progress in reasoning models, test synthesis, and multi-agent coordination frameworks.',
    communityId: 'comm_ai',
    category: 'Technology',
    options: [
      'YES — Humans will purely review architecture & specifications',
      'NO — Real-world distributed edge cases still require human engineers',
      'Only for standard frontend & CRUD boilerplate'
    ],
    replies: [
      'Autonomous debugging loops will soon outpace human token-per-second comprehension.',
      'Until models can physically interact with hardware anomalies, human intuition is essential.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Should closed AI frontier models be mandated to open-source model weights after 18 months?',
    description: 'Preventing proprietary intelligence monopolies versus protecting safety and compute investments.',
    sideA: 'Mandate Open Weights (Democratize Intelligence)',
    sideB: 'Protect IP & Safety Moats',
    communityId: 'comm_ai',
    category: 'Technology',
    repliesA: [
      'Concentrated frontier compute in 3 corporations creates an unbearable geopolitical chokehold.',
      'Open weights allow global security researchers to discover and patch vulnerabilities.'
    ],
    repliesB: [
      'Frontier model training runs require $1B+ capital; zero IP protection destroys R&D incentive.',
      'Unrestricted weights can be weaponized with zero safety guardrails.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Vector databases and RAG are band-aids. Long context windows and active parametric memory will make 90% of RAG architectures obsolete.',
    topic: 'Technology'
  },

  // 2. Startup Freaks (Business)
  {
    type: 'POLL',
    title: 'What is the most sustainable valuation multiple for B2B SaaS in today’s macroeconomic regime?',
    description: 'Comparing 2021 hyper-multiples (50x ARR) against durable cashflow fundamentals.',
    communityId: 'comm_startup',
    category: 'Business',
    options: [
      '6x - 10x ARR (Historical Value Benchmark)',
      '15x - 25x ARR (High-growth premium)',
      'Valuation should be strictly pegged to Net Free Cash Flow'
    ],
    replies: [
      'Revenue without free cash flow is vanity. Multiples above 12x ARR are sheer speculation.',
      'Category kings with 140%+ net retention still warrant a healthy scarcity premium.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is building in public beneficial for founder distribution or does it invite copycats?',
    description: 'Transparency creates viral community trust, but leaks roadmap and proprietary metrics to well-funded competitors.',
    sideA: 'Build in Public (Trust & Organic Distribution)',
    sideB: 'Build in Stealth (Protect Roadmap & Pricing)',
    communityId: 'comm_startup',
    category: 'Business',
    repliesA: [
      'Distribution is harder than product. Build-in-public creates unfair organic loyalty.',
      'Speed of execution is the only real defensibility. Copycats will fail at customer empathy.'
    ],
    repliesB: [
      'Venture-backed incumbents can copy your validated features before you hit critical mass.',
      'Stealth allows laser-focus without performance anxiety for Twitter vanity metrics.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'If your startup cannot close its first 10 paying customers without paid ads, raising seed funding is just subsidizing your delusion.',
    topic: 'Business'
  },

  // 3. Money Freaks (Finance)
  {
    type: 'POLL',
    title: 'What will be the world’s most dominant reserve asset by 2035?',
    description: 'Evaluating sovereign debt debasement, commodity reserves, and digital decentralization.',
    communityId: 'comm_money',
    category: 'Finance',
    options: [
      'US Dollar (Still unassailable global liquidity)',
      'Physical Gold & Strategic Commodities',
      'Bitcoin & Decentralized Hard Money',
      'Multipolar BRICS Currency Basket'
    ],
    replies: [
      'Network effects of global debt clearing keep the USD dominant far longer than doom-mongers predict.',
      'Sovereigns are actively accumulating bullion for a reason — trust in fiat promissory notes is cracking.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is stock market index DCA investing superior to picking high-conviction asymmetric bets?',
    description: 'Passive S&P 500 compounding guarantees average market returns, but active concentration can build generational wealth.',
    sideA: 'Passive Low-Cost Indexing (DCA)',
    sideB: 'Asymmetric High-Conviction Stock Picking',
    communityId: 'comm_money',
    category: 'Finance',
    repliesA: [
      '95% of professional active fund managers fail to beat the index over a 15-year horizon.',
      'Index funds remove psychological panic selling during 30% drawdowns.'
    ],
    repliesB: [
      'Indexing guarantees mediocrity. Concentrating in 3-5 structural compounders is how real alpha is made.',
      'Passive indexing creates market distortion and overvaluation in top megacaps.'
    ]
  },
  {
    type: 'HOT_TAKE',
    content: 'Your financial freedom number is not $10 million. It is when your recurring monthly dividend & rental yield exceeds your living burn with zero debt.',
    topic: 'Finance'
  },

  // 4. Gaming Freaks (Entertainment)
  {
    type: 'POLL',
    title: 'Which gaming monetization model is fairest to both players and developers?',
    description: 'Analyzing cosmetic battle passes, paid expansions, subscription passes, and traditional premium box prices.',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    options: [
      '$60 - $70 Flat Premium (Complete game at launch)',
      'Free-to-play with purely cosmetic Battle Passes',
      'Subscription access (Xbox Game Pass / PS Plus)',
      'Early Access with continuous community-funded roadmap'
    ],
    replies: [
      'Single-purchase finished games respect player time and artistic vision.',
      'Cosmetic battle passes allow continuous content updates without splitting the multiplayer player base.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Are single-player narrative masterpieces superior to infinite live-service games?',
    description: 'Games like Elden Ring and The Last of Us deliver definitive emotional closure, while live-services offer endless social loops.',
    sideA: 'Curated Single-Player Masterpieces',
    sideB: 'Dynamic Live-Service Social Universes',
    communityId: 'comm_gaming',
    category: 'Entertainment',
    repliesA: [
      'Narrative games respect your life. Live-service games weaponize FOMO and daily engagement traps.',
      'Great art has an ending. Infinite games degenerate into repetitive monetization treadmills.'
    ],
    repliesB: [
      'Gaming with friends in an evolving world creates unforgettable memories and 1,000+ hours of value.',
      'Live games adapt to player feedback in real time rather than staying static.'
    ]
  },

  // 5. Travel Freaks (Lifestyle)
  {
    type: 'POLL',
    title: 'What is the ideal pacing for long-term digital nomad living?',
    description: 'Balancing the thrill of exploring new countries with work productivity and burnout.',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    options: [
      'Slowmading (3 to 6 months per country/city)',
      'Fast-paced (2 to 4 weeks per destination)',
      'Base Camp model (Permanent home base + 4 months travel)',
      'Seasonal Migration (Following ideal summer weather globally)'
    ],
    replies: [
      'Changing countries every 2 weeks destroys deep focus and leads to intense travel fatigue.',
      'Slowmading allows you to make local friends and experience real culture beyond TripAdvisor.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is Solo Travel the ultimate test of self-reliance or an unnecessarily lonely pursuit?',
    description: 'Exploring foreign continents alone builds resilience, but sharing sights with partners or close friends amplifies joy.',
    sideA: 'Solo Travel Builds True Self-Sovereignty',
    sideB: 'Travel Is Best Shared With Others',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    repliesA: [
      'Solo travel forces you out of your comfort zone to meet locals and discover your true limits.',
      'You are never bound to anyone else’s schedule, budget, or preferences.'
    ],
    repliesB: [
      'Watching a sunset over the Mediterranean is hollow if you have nobody to share the moment with.',
      'Traveling with a partner strengthens shared history and relationship bonds.'
    ]
  },

  // 6. Relationship Freaks (Life)
  {
    type: 'POLL',
    title: 'What is the most critical non-negotiable for long-term marriage success?',
    description: 'Looking beyond surface chemistry into deep structural compatibility.',
    communityId: 'comm_relationship',
    category: 'Life',
    options: [
      'Shared financial philosophies & spending habits',
      'Emotional maturity & constructive conflict resolution',
      'Aligned family goals & child-rearing values',
      'Unbroken sexual chemistry & physical attraction'
    ],
    replies: [
      'Love without financial alignment collapses under the weight of debt and resentment.',
      'How you handle arguments when angry determines whether a relationship survives year 7.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is complete radical transparency (no secrets, shared devices) essential in deep romantic partnerships?',
    description: 'Absolute open-book honesty versus respecting individual boundaries and privacy.',
    sideA: 'Radical Open-Book Transparency',
    sideB: 'Healthy Boundaries & Individual Privacy',
    communityId: 'comm_relationship',
    category: 'Life',
    repliesA: [
      'If you have nothing to hide, sharing access builds unbreakable trust and removes paranoia.',
      'Two become one unit; secrecy is the seed of emotional betrayal.'
    ],
    repliesB: [
      'Trust means trusting without needing surveillance or device access.',
      'Retaining personal privacy is essential for healthy selfhood within a partnership.'
    ]
  }
];

export class AutomaterService {
  private static intervalTimer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  /**
   * Start the 10-minute automated post and dummy interaction cycle
   */
  public static startAutomater(intervalMinutes = 10) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log(`[FeelFreak Automater] 🚀 Service initialized. Cycle interval: ${intervalMinutes} minutes.`);

    // Run first automated burst after 5 seconds
    setTimeout(() => {
      this.executeAutomatedCycle().catch(err => console.error('[FeelFreak Automater] Error:', err));
    }, 5000);

    // Schedule regular cycle every intervalMinutes (default 10 mins)
    this.intervalTimer = setInterval(() => {
      this.executeAutomatedCycle().catch(err => console.error('[FeelFreak Automater] Error:', err));
    }, intervalMinutes * 60 * 1000);
  }

  public static stopAutomater() {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
    this.isRunning = false;
    console.log('[FeelFreak Automater] 🛑 Service stopped.');
  }

  /**
   * Execute 1 complete cycle:
   * 1. Pick a creator account
   * 2. Post a fresh Question/Poll, Debate, or Hot Take
   * 3. Have other dummy accounts vote and react
   */
  public static async executeAutomatedCycle() {
    try {
      await store.ensureLoaded();
      const allUsers = Array.from(store.users.values()).filter(u => u.username !== 'admin');
      if (allUsers.length < 3) {
        console.log('[FeelFreak Automater] Not enough creator accounts loaded to simulate activity.');
        return;
      }

      // Pick random content from pool
      const template = AUTO_CONTENT_POOL[Math.floor(Math.random() * AUTO_CONTENT_POOL.length)];
      // Pick random author
      const author = allUsers[Math.floor(Math.random() * allUsers.length)];
      const otherUsers = allUsers.filter(u => u.id !== author.id);

      console.log(`[FeelFreak Automater] ⚡ Running auto-cycle: [${template.type}] by @${author.username}`);

      if (template.type === 'POLL') {
        const comm = store.communities.get(template.communityId!) || Array.from(store.communities.values())[0];
        const pollId = `q_auto_${Date.now()}`;
        const optionsList = template.options!.map((optText, idx) => ({
          id: `opt_${idx + 1}`,
          text: optText,
          votes: 0
        }));

        const newQuestion = {
          id: pollId,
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
          `INSERT INTO questions (id, title, description, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, options, total_votes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newQuestion.id,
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

        // Dummy accounts cast votes
        const voters = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(2 + Math.random() * 4)));
        for (const voter of voters) {
          const randomOpt = optionsList[Math.floor(Math.random() * optionsList.length)];
          try {
            QuestionService.voteQuestion(pollId, voter.id, randomOpt.id);
          } catch (e) {}
        }

        console.log(`[FeelFreak Automater] ✅ Auto-Poll published & ${voters.length} accounts voted.`);
      } else if (template.type === 'DEBATE') {
        const comm = store.communities.get(template.communityId!) || Array.from(store.communities.values())[0];
        const debateId = `deb_auto_${Date.now()}`;

        const newDebate = {
          id: debateId,
          title: template.title!,
          description: template.description || '',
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
        await pool.query(
          `INSERT INTO debates (id, title, description, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, side_a, side_b, votes_a, votes_b, total_votes, category, ends_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newDebate.id,
            newDebate.title,
            newDebate.description,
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
            newDebate.endsAt
          ]
        );

        // Dummy accounts vote on side A or side B
        const voters = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(3 + Math.random() * 4)));
        for (const voter of voters) {
          const side = Math.random() > 0.5 ? 'A' : 'B';
          try {
            DebateService.voteDebate(debateId, voter.id, side);
          } catch (e) {}
        }

        console.log(`[FeelFreak Automater] ✅ Auto-Debate published & ${voters.length} accounts voted.`);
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

        // Dummy accounts react
        const reactors = otherUsers.slice(0, Math.min(otherUsers.length, Math.floor(2 + Math.random() * 4)));
        for (const reactor of reactors) {
          const reaction = Math.random() > 0.3 ? 'AGREE' : Math.random() > 0.5 ? 'MAYBE' : 'DISAGREE';
          try {
            HotTakeService.react(takeId, reactor.id, reaction);
          } catch (e) {}
        }

        console.log(`[FeelFreak Automater] ✅ Auto-HotTake published & ${reactors.length} accounts reacted.`);
      }
    } catch (error) {
      console.error('[FeelFreak Automater] Cycle execution error:', error);
    }
  }
}
