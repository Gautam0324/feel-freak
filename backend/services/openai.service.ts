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
