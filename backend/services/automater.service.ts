import { store } from '../db/store';
import { pool } from '../db/mysql';
import { QuestionService } from './question.service';
import { DebateService } from './debate.service';
import { HotTakeService } from './hotTake.service';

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
    type: 'POLL',
    title: 'If you could move to any country tomorrow with all expenses paid, where are you going?',
    description: 'Pick your dream destination for food, lifestyle, safety, and culture.',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    options: [
      'Japan (Clean, ultra-safe, incredible food & culture)',
      'Italy / Spain (Mediterranean lifestyle, wine & relaxed pace)',
      'Switzerland / Norway (Breathtaking mountains & high quality of life)',
      'Thailand / Bali (Tropical paradise & warm community)'
    ],
    replies: [
      'Japan is like visiting the year 3000 while staying grounded in ancient respect.',
      'Give me Italian pasta and sunsets by the Amalfi coast forever.'
    ]
  },
  {
    type: 'POLL',
    title: 'What is the biggest travel red flag when visiting a new city?',
    description: 'What is the one thing that ruins your trip or warns you to leave immediately?',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    options: [
      'Aggressive street scammers & pickpockets everywhere',
      'Overpriced tourist food with translated menus & pushy waiters',
      'Extremely dirty streets & poor public safety at night',
      'Rude locals who are visibly annoyed by tourists'
    ],
    replies: [
      'If restaurant staff are grabbing your arm on the street, run the other way.',
      'Feeling unsafe walking back to your hotel after 10 PM ruins the whole vibe.'
    ]
  },
  {
    type: 'DEBATE',
    title: 'Is Solo Travel the ultimate confidence builder or is travel meant to be shared?',
    description: 'Traveling alone teaches radical independence, but exploring new wonders with someone you love creates shared memories.',
    sideA: 'Solo Travel Is The Best Teacher',
    sideB: 'Travel Is 10x Better Shared With Loved Ones',
    communityId: 'comm_travel',
    category: 'Lifestyle',
    repliesA: [
      'You answer to nobody, go wherever you want, and discover who you really are.',
      'When you are alone, you actually talk to locals instead of staying in your bubble.'
    ],
    repliesB: [
      'An amazing sunset or incredible meal feels empty when you can’t look at someone and say "wow".',
      'Having a travel buddy makes stressful moments fun adventures.'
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
