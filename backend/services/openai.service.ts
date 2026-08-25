import OpenAI from 'openai';

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_openai_api_key_here')) {
    return null;
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

export class OpenAIService {
  public static isConfigured(): boolean {
    return getOpenAIClient() !== null;
  }

  /**
   * Generates 10-15 deep, highly relevant, realistic arguments and counter-rebuttals
   * between opposing viewpoints on any debate, poll, or hot take.
   */
  public static async generateDebateThreads(params: {
    topic: string;
    description?: string;
    sideA: string;
    sideB: string;
    count?: number;
  }): Promise<Array<{
    side: 'PRO' | 'CON';
    argumentText: string;
    rebuttals: string[];
  }>> {
    const openai = getOpenAIClient();
    const count = params.count || 12; // 10 to 15 threads

    if (!openai) {
      return OpenAIService.generateFallbackThreads(params);
    }

    // If large batch requested (e.g. 30 to 100+ threads for brand questions), chunk in parallel/sequential batches
    if (count > 15) {
      const batchSize = 12;
      const batches = Math.ceil(count / batchSize);
      const allThreads: Array<{ side: 'PRO' | 'CON'; argumentText: string; rebuttals: string[] }> = [];

      for (let b = 0; b < batches; b++) {
        const batchCount = Math.min(batchSize, count - allThreads.length);
        try {
          const systemPrompt = `You are the lead conversation simulator for FeelFreak, a high-conviction debate and opinion network.
Generate realistic, witty, highly articulated human perspectives arguing opposing sides of a given debate topic.
Avoid dry AI prose. Speak like real founders, consumers, travelers, and engineers with authentic tone, specific pricing/feature comparisons, and sharp arguments.

Return ONLY a valid JSON object with format:
{
  "threads": [
    {
      "side": "PRO" or "CON",
      "argumentText": "Empirical argument or real-world example (2-4 sentences)",
      "rebuttals": [
        "Sharp direct counter-reply from opposing side",
        "Follow-up secondary rebuttal"
      ]
    }
  ]
}`;

          const userPrompt = `Topic: "${params.topic}" (Batch ${b + 1})
Context: "${params.description || 'Comparing which brand/platform is better.'}"
Side A (PRO): "${params.sideA}"
Side B (CON): "${params.sideB}"

Generate exactly ${batchCount} distinct, high-quality, non-repetitive debate threads comparing these choices from different real-world angles (pricing, UI, reliability, customer support, hidden fees, perks, edge cases).`;

          const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.85,
            response_format: { type: 'json_object' }
          });

          const raw = response.choices[0]?.message?.content || '{}';
          const parsed = JSON.parse(raw);
          const threads = parsed.threads || (Array.isArray(parsed) ? parsed : Object.values(parsed)[0]);
          if (Array.isArray(threads)) {
            threads.forEach((t: any) => {
              allThreads.push({
                side: (t.side === 'CON' || t.side === 'B') ? 'CON' : 'PRO',
                argumentText: t.argumentText || t.text || t.argument || '',
                rebuttals: Array.isArray(t.rebuttals) ? t.rebuttals : (t.replies || [])
              });
            });
          }
        } catch (e: any) {
          console.warn('[OpenAI Service] Batch generation error:', e.message);
        }
      }

      if (allThreads.length > 0) return allThreads;
    }

    try {
      const systemPrompt = `You are the lead conversation simulator for FeelFreak, a high-conviction debate and opinion network.
Generate realistic, witty, highly articulated human perspectives arguing opposing sides of a given debate topic.
Avoid dry AI prose. Speak like real founders, engineers, researchers, and everyday enthusiasts with authentic tone, real-world examples, and sharp arguments.

Return ONLY a valid JSON object with the exact format:
{
  "threads": [
    {
      "side": "PRO" or "CON",
      "argumentText": "Clear, punchy, persuasive empirical argument or real-world example (2-4 sentences)",
      "rebuttals": [
        "Sharp, direct counter-reply from opposing side",
        "Follow-up secondary rebuttal or steelman nuance"
      ]
    }
  ]
}`;

      const userPrompt = `Topic: "${params.topic}"
Context: "${params.description || 'Debate on opposing viewpoints.'}"
Side A (PRO): "${params.sideA}"
Side B (CON): "${params.sideB}"

Generate exactly ${count} distinct, high-quality debate threads (split evenly between PRO and CON sides) where each thread includes 1-2 realistic follow-up rebuttals from opponents.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' }
      });

      const raw = response.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(raw);
      const threads = parsed.threads || (Array.isArray(parsed) ? parsed : Object.values(parsed)[0]);

      if (Array.isArray(threads) && threads.length > 0) {
        return threads.map((t: any) => ({
          side: (t.side === 'CON' || t.side === 'B') ? 'CON' : 'PRO',
          argumentText: t.argumentText || t.text || t.argument || '',
          rebuttals: Array.isArray(t.rebuttals) ? t.rebuttals : (t.replies || [])
        }));
      }
    } catch (err: any) {
      console.error('[OpenAI Service] Generation error:', err.message);
    }

    return OpenAIService.generateFallbackThreads(params);
  }

  /**
   * Generates a single intelligent direct counter-reply to a specific argument
   */
  public static async generateSingleRebuttal(params: {
    topic: string;
    parentArgument: string;
    parentSide: 'PRO' | 'CON';
  }): Promise<string> {
    const openai = getOpenAIClient();
    if (!openai) {
      return `That is a common perspective, but history and empirical data show the opposite outcome when scaled.`;
    }

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a sharp debater on FeelFreak responding directly with a 1-2 sentence witty, evidence-backed counter-argument.`
          },
          {
            role: 'user',
            content: `Topic: "${params.topic}"\nArgument: "${params.parentArgument}"\nWrite a direct, punchy rebuttal defending the opposing stance.`
          }
        ],
        temperature: 0.7,
        max_tokens: 150
      });

      return response.choices[0]?.message?.content?.trim() || `Valid point, but the second-order consequences tell a different story.`;
    } catch (err) {
      return `Valid point, but the secondary economic incentives often flip that assumption.`;
    }
  }

  /**
   * Generates a 100% fresh, non-repetitive debate, poll, or brand showdown topic on the fly using OpenAI
   */
  public static async generateFreshPostTopic(params: {
    isBrand: boolean;
    type: 'DEBATE' | 'POLL' | 'HOT_TAKE';
    existingTitles?: string[];
  }): Promise<{
    type: 'DEBATE' | 'POLL' | 'HOT_TAKE';
    isBrand: boolean;
    title: string;
    description: string;
    sideA?: string;
    sideB?: string;
    options?: string[];
    category: string;
    communityId: string;
  } | null> {
    const openai = getOpenAIClient();
    if (!openai) return null;

    try {
      const prompt = params.isBrand
        ? `Generate ONE brand-new, fresh, punchy brand showdown or comparison topic for ${params.type}.
CRITICAL INSTRUCTIONS FOR VARIETY & SIMPLICITY:
- DO NOT use the boring formula "Brand A vs Brand B: Which one is better for X?".
- Write in simple, casual, conversational English that real people talk in on Twitter / Reddit / WhatsApp.
- Frame each question with a unique catchy angle, dilemma, or trade-off.

CREATIVE FRAMING EXAMPLES:
- "If you had to pick one phone for the next 5 years: iPhone or Samsung Galaxy?"
- "Tesla Model S Plaid or Porsche Taycan Turbo: Raw tech speed vs luxury driving soul?"
- "Who actually wins the sneaker game right now: Nike or Adidas?"
- "Swiggy vs Zomato: Which app gets food to your doorstep faster on a Friday night?"
- "Spotify or Apple Music: Is lossless audio worth giving up Spotify's AI discover weekly?"
- "Booking.com zero hidden fees vs MakeMyTrip flight discounts: Where do you book your trips?"
- "PlayStation 5 exclusives vs Xbox Game Pass value: What would you buy today?"
- "Would you rather build a store on Shopify or WooCommerce?"
- "ChatGPT vs Claude: Which AI assistant gives smarter answers without hallucinating?"

Categories & Tribes to choose from:
- AI (comm_ai)
- Money (comm_money)
- Startup (comm_startup)
- Relationship (comm_relationship)
- Gaming (comm_gaming)
- Travel (comm_travel)
- Technology (comm_technology)
- Business (comm_business)
- Life (comm_life)
- Movies & Music (comm_movies_music)
- Entertainment (comm_entertainment)
- Fashion (comm_fashion)
- Food (comm_food)
- Sports (comm_sports)`
        : `Generate ONE brand-new, viral, punchy, conversational question or debate for ${params.type}.
CRITICAL INSTRUCTIONS FOR QUALITY:
- Use simple, everyday, human language (no academic jargon or cliches).
- Ask high-conviction questions about modern realities, dilemma trade-offs, lifestyle choices, money habits, or tech decisions.
- Make it impossible NOT to have an opinion.

CREATIVE EXAMPLES:
- "Would you take a 20% pay cut if your job was 100% remote forever?"
- "Is buying a home in your 20s still a smart goal or a financial trap?"
- "Should couples share phone passwords, or is privacy healthy in love?"
- "Will AI coding tools replace junior software engineers within 2 years?"
- "Is fine dining / luxury hotels actually worth the hype or mostly marketing?"
- "Are designer logos and luxury fashion officially dead?"
- "Can men and women ever be 100% platonic best friends without secret feelings?"
- "Would you rather earn $100K passive income or $300K working 60 hours a week?"

Categories & Tribes to choose from:
- AI (comm_ai)
- Money (comm_money)
- Startup (comm_startup)
- Relationship (comm_relationship)
- Gaming (comm_gaming)
- Travel (comm_travel)
- Technology (comm_technology)
- Business (comm_business)
- Life (comm_life)
- Movies & Music (comm_movies_music)
- Entertainment (comm_entertainment)
- Fashion (comm_fashion)
- Food (comm_food)
- Sports (comm_sports)`;

      const systemPrompt = `You are the lead content creator for FeelFreak. Return ONLY valid JSON:
{
  "type": "${params.type}",
  "isBrand": ${params.isBrand},
  "title": "A catchy, conversational, punchy question or title",
  "description": "1-2 sentence real-life context in simple, relatable words",
  "sideA": "Option A / Pro Stance (required if DEBATE)",
  "sideB": "Option B / Con Stance (required if DEBATE)",
  "content": "A bold, punchy 1-2 sentence hot take (required if HOT_TAKE)",
  "topic": "Category name",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"] (required if POLL),
  "category": "AI" | "Money" | "Startup" | "Relationship" | "Gaming" | "Travel" | "Technology" | "Business" | "Life" | "Movies & Music" | "Entertainment" | "Fashion" | "Food" | "Sports",
  "communityId": "comm_ai" | "comm_money" | "comm_startup" | "comm_relationship" | "comm_gaming" | "comm_travel" | "comm_technology" | "comm_business" | "comm_life" | "comm_movies_music" | "comm_entertainment" | "comm_fashion" | "comm_food" | "comm_sports"
}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.95,
        response_format: { type: 'json_object' }
      });

      const raw = response.choices[0]?.message?.content || '{}';
      return JSON.parse(raw);
    } catch (e: any) {
      console.warn('[OpenAI Service] Failed to generate fresh post topic:', e.message);
      return null;
    }
  }

  /**
   * High-quality fallback threads if API key is not yet set
   */
  private static generateFallbackThreads(params: {
    topic: string;
    sideA: string;
    sideB: string;
    count?: number;
  }) {
    const list: Array<{ side: 'PRO' | 'CON'; argumentText: string; rebuttals: string[] }> = [];
    const count = params.count || 12;

    const proTemplates = [
      `When you look at empirical adoption curves over the last decade, "${params.sideA}" is simply the natural progression of market efficiency.`,
      `The cost structure and flexibility completely favor "${params.sideA}". Anyone sticking with legacy models will be outcompeted within 3 years.`,
      `Top performers in the industry are already pivoting toward "${params.sideA}" because it eliminates 80% of unnecessary friction.`,
      `It's not just about preference; "${params.sideA}" solves the core bottleneck that has held progress back for years.`,
      `Look at customer behavior: people consistently vote with their wallets for "${params.sideA}" once they experience the difference.`,
      `The risk of NOT embracing "${params.sideA}" is vastly higher than the minor transitional friction today.`
    ];

    const conTemplates = [
      `People always overhype speed and underestimate reliability. "${params.sideB}" provides the safety rails and trust that sustainable systems need.`,
      `The hidden maintenance costs of rushing into "${params.sideA}" are astronomical. "${params.sideB}" proves far more resilient long-term.`,
      `Most metrics used to support "${params.sideA}" ignore edge cases and extreme tail risks where the entire system collapses.`,
      `Human psychology and institutional inertia mean "${params.sideB}" will remain dominant regardless of short-term tech trends.`,
      `We have seen this cycle repeat 10 times before: initial hype fades, and the foundational wisdom of "${params.sideB}" wins out.`,
      `Without proper alignment and proven governance, abandoning "${params.sideB}" is reckless.`
    ];

    const proRebuttalPool = [
      `That assumes static conditions, but consumer expectations are accelerating faster than regulatory inertia.`,
      `We see this in every tech inflection: the fringe solution becomes the enterprise standard within 24 months.`,
      `The friction point you mention is solved by third-party tooling and modern API abstraction layers.`,
      `Economic incentives are simply too powerful; capital flows to the highest throughput model every single time.`,
      `Early feedback loops and user retention rates completely contradict that objection.`,
      `Look at the developer sentiment and adoption velocity—the momentum is already irreversible.`,
      `While that caution is understandable, the cost of inaction is exponentially higher than the risk of modernizing.`
    ];

    const conRebuttalPool = [
      `That aggressive expansion strategy ignores unit economics that break down at higher scale.`,
      `When black swan events or regulatory audits hit, these unverified shortcuts collapse under pressure.`,
      `User feedback in controlled trials is very different from long-term real-world churn and fatigue.`,
      `That perspective overlooks essential counter-parties whose buy-in is required for true mainstream adoption.`,
      `Speed without structural resilience is just technical debt with good marketing.`,
      `Established incumbents have the distribution moat to clone the best features without bearing the initial R&D risk.`,
      `History proves that hype cycles create temporary vanity metrics before fundamentals reassert themselves.`
    ];

    for (let i = 0; i < count; i++) {
      const isPro = i % 2 === 0;
      const tmpl = isPro ? proTemplates[i % proTemplates.length] : conTemplates[i % conTemplates.length];
      const rebPool = isPro ? proRebuttalPool : conRebuttalPool;
      const rebuttal = rebPool[(i + Math.floor(Math.random() * 3)) % rebPool.length];

      list.push({
        side: isPro ? 'PRO' : 'CON',
        argumentText: tmpl,
        rebuttals: [rebuttal]
      });
    }

    return list;
  }
}
