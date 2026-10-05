import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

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
   * Generates realistic, authentic human answers (Quora/Reddit style) to a question with nested replies
   */
  public static async generateQuestionAnswers(params: {
    question: string;
    description?: string;
    count?: number;
  }): Promise<Array<{ answerText: string; replies?: string[] }>> {
    const openai = getOpenAIClient();
    const count = params.count || 4;

    if (!openai) {
      return [
        {
          answerText: `Having worked in this space for over 5 years, the biggest lesson I learned is that theoretical optimization rarely beats consistency in real life. Focus on what you can sustain every single day.`,
          replies: [`Spot on. Most people quit because they make their routine too complicated from day one.`]
        },
        {
          answerText: `From a practical standpoint, it depends on your risk tolerance. If you have a safety cushion, taking the contrarian bet gives 10x upside. Otherwise, play the long steady game.`,
          replies: [`Agreed, asymmetric upside is everything if your downside is capped.`]
        }
      ];
    }

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are simulating diverse, authentic real-world users on Reddit / Quora sharing genuine answers, personal experiences, practical wisdom, and contrarian perspectives.
Return ONLY valid JSON matching this format:
{
  "answers": [
    {
      "answerText": "A 2-4 sentence insightful, personal, or practical response in conversational everyday English.",
      "replies": ["A realistic 1 sentence follow-up comment or rebuttal from another user."]
    }
  ]
}`
          },
          {
            role: 'user',
            content: `Question: "${params.question}"\nContext: "${params.description || ''}"\nGenerate ${count} distinct, authentic human answers with follow-up replies.`
          }
        ],
        temperature: 0.85,
        response_format: { type: 'json_object' }
      });

      const raw = response.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(raw);
      const answers = parsed.answers || (Array.isArray(parsed) ? parsed : Object.values(parsed)[0]);
      if (Array.isArray(answers) && answers.length > 0) {
        return answers.map((a: any) => ({
          answerText: a.answerText || a.text || a.answer || '',
          replies: Array.isArray(a.replies) ? a.replies : []
        }));
      }
    } catch (err: any) {
      console.error('[OpenAI Service] generateQuestionAnswers error:', err.message);
    }

    return [
      {
        answerText: `The real answer comes down to what you prioritize: immediate flexibility vs long-term stability. Most people underestimate the value of peace of mind.`,
        replies: [`100%. Peace of mind is the ultimate dividend.`]
      }
    ];
  }

  /**
   * Generates a 100% brand-new Ultra-High-Definition (8K / 1024x1024) AI generated image specifically
   * rendered for the question topic using OpenAI's native image generator (gpt-image-1),
   * and saves it permanently to public/uploads/post/
   */
  public static async generateImageForTopic(topic: string, category?: string): Promise<string> {
    const openai = getOpenAIClient();
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'post');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileName = `post_ai_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.png`;
    const filePath = path.join(uploadsDir, fileName);

    // 1. Craft an ultra-detailed cinematic photo prompt via GPT-4o-mini
    let detailedPrompt = `Ultra-photorealistic cinematic 8k editorial documentary photograph representing "${topic}" in ${category || 'General'}. Masterpiece, sharp focus, 35mm lens, atmospheric natural lighting, hyperrealistic textures, perfectly rendered details, no text, no watermark, no CGI cartoon look.`;

    if (openai) {
      try {
        const promptRes = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an elite National Geographic & Vogue photographer. Write a concise 20-word description of a stunning, ultra-realistic real-world scene capturing the subject of this question. Describe lighting, focal depth, setting, and tactile materials. Do NOT use words, text, or logos.`
            },
            {
              role: 'user',
              content: `Topic: "${topic}"\nCategory: "${category || 'Life'}"`
            }
          ],
          temperature: 0.7,
          max_tokens: 80
        });

        const customPrompt = promptRes.choices[0]?.message?.content?.trim();
        if (customPrompt && customPrompt.length > 10) {
          detailedPrompt = `Ultra-photorealistic 8k documentary photograph, award winning realism: ${customPrompt.replace(/["']/g, '')}. Sharp focus, cinematic depth of field, authentic real-life atmosphere, no text.`;
        }
      } catch (e) {}

      // 2. Generate Ultra-HD Masterpiece using OpenAI native gpt-image-1
      try {
        console.log(`[FeelFreak Image Generator] 🎨 Generating Ultra-HD Image via OpenAI gpt-image-1...`);
        const result = await openai.images.generate({
          model: 'gpt-image-1',
          prompt: detailedPrompt,
          n: 1,
          size: '1024x1024',
        });

        if (result.data && result.data[0]?.b64_json) {
          const buffer = Buffer.from(result.data[0].b64_json, 'base64');
          fs.writeFileSync(filePath, buffer);
          console.log(`[FeelFreak Image Generator] 💾 Saved Ultra-HD (1024x1024, ${(buffer.length / 1024).toFixed(1)} KB) AI image to /uploads/post/${fileName}`);
          return `/uploads/post/${fileName}`;
        } else if (result.data && result.data[0]?.url) {
          const imgRes = await fetch(result.data[0].url);
          if (imgRes.ok) {
            const arrayBuffer = await imgRes.arrayBuffer();
            fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
            console.log(`[FeelFreak Image Generator] 💾 Downloaded & saved Ultra-HD image to /uploads/post/${fileName}`);
            return `/uploads/post/${fileName}`;
          }
        }
      } catch (openAiImgErr: any) {
        console.warn('[FeelFreak Image Generator] OpenAI image model notice:', openAiImgErr.message);
      }
    }

    // 3. Ultra-HD Flux Realism Fallback with enhance=true
    try {
      const encodedPrompt = encodeURIComponent(detailedPrompt);
      const randomSeed = Math.floor(100000 + Math.random() * 900000);
      const fluxRealismUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1280&height=720&nologo=true&seed=${randomSeed}&model=flux-realism&enhance=true`;

      const res = await fetch(fluxRealismUrl);
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
        console.log(`[FeelFreak Image Generator] 💾 Saved Flux-Realism image to /uploads/post/${fileName}`);
        return `/uploads/post/${fileName}`;
      }
    } catch (saveErr: any) {
      console.warn('[FeelFreak Image Generator] Fallback save error:', saveErr.message);
    }

    return `/uploads/post/post_ai_default.png`;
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
   * Generates a 100% fresh, non-repetitive debate, poll, Q&A question with image, or hot take on the fly using OpenAI
   */
  public static async generateFreshPostTopic(params: {
    isBrand: boolean;
    type: 'DEBATE' | 'POLL' | 'HOT_TAKE' | 'QUESTION';
    existingTitles?: string[];
  }): Promise<{
    type: 'DEBATE' | 'POLL' | 'HOT_TAKE' | 'QUESTION';
    isBrand: boolean;
    title: string;
    description: string;
    imageUrl?: string;
    sideA?: string;
    sideB?: string;
    content?: string;
    topic?: string;
    options?: string[];
    category: string;
    communityId: string;
  } | null> {
    const openai = getOpenAIClient();
    if (!openai) return null;

    try {
      const prompt = params.type === 'QUESTION'
        ? `You are a consumer decision-question generator for FeelFreak.com, a platform where people compare real-life choices and discuss what they should choose.
GENERATE ONE SHORT, RELATABLE, NEUTRAL CONSUMER DECISION QUESTION.

STRICT FORMAT & STYLE RULES:
- The question MUST follow the natural "Should I choose X or Y for Z?", "Should I buy X or rent Y...?", "Should I spend more on X or save with Y...?" decision structure.
- Length: Approximately 12 to 25 words.
- Natural, conversational, consumer-focused English representing a genuine real-world choice.
- Based on a realistic trade-off (Price vs convenience, Portability vs capacity, Cheap vs premium, Durability vs weight, Performance vs battery life, Long-term value vs short-term cost).
- Neutral and non-promotional (do not favor either option, no clickbait, no generic robotic phrasing).
- Include 3 to 4 distinct, realistic options if framed as a poll.

CATEGORIES & TRIBES:
- AI & Tech (comm_ai, comm_technology), Money & Finance (comm_money), Startup & Business (comm_startup, comm_business), Relationship & Life (comm_relationship, comm_life), Gaming & Entertainment (comm_gaming, comm_movies_music), Travel & Lifestyle (comm_travel), Automobile (comm_automobile), Food & Drinks (comm_food), Sports (comm_sports), Fashion & Shoes (comm_fashion, comm_shoes), Health & Wellness (comm_health_wellness)`
        : params.isBrand
        ? `Generate ONE high-stakes, real-world comparison or brand showdown for ${params.type} that people passionately debate on Twitter, Reddit, and WhatsApp groups.
STRICT RULES FOR AUTHENTICITY:
- DO NOT use the boring formula "Brand A vs Brand B: Which one is better for X?".
- Write in casual, sharp conversational English with real trade-offs (e.g., pricing vs luxury, open-source freedom vs polished ecosystem, speed vs reliability).
- Examples: "If you could only keep one subscription for the rest of your life: YouTube Premium or Spotify?", "iPhone battery longevity vs Samsung camera zoom: What actually matters on a daily basis?".

Categories & Tribes:
- AI (comm_ai), Money (comm_money), Startup (comm_startup), Relationship (comm_relationship), Gaming (comm_gaming), Travel (comm_travel), Technology (comm_technology), Business (comm_business), Life (comm_life), Movies & Music (comm_movies_music), Entertainment (comm_entertainment), Fashion (comm_fashion), Food (comm_food), Sports (comm_sports)`
        : `Generate ONE controversial, high-conviction, thought-provoking consumer debate topic or hot take for ${params.type} (r/unpopularopinion or r/changemyview style).
STRICT RULES:
- Touch upon real modern consumer tensions: quality vs price, repairability vs ecosystem, work-life balance, health vs convenience.
- If DEBATE: Frame Side A and Side B with strong, steelmanned convictions rather than weak generic labels.
- If HOT_TAKE: 1-2 punchy, unapologetic sentences that challenge mainstream consensus.

Categories & Tribes:
- AI (comm_ai), Money (comm_money), Startup (comm_startup), Relationship (comm_relationship), Gaming (comm_gaming), Travel (comm_travel), Technology (comm_technology), Business (comm_business), Life (comm_life), Movies & Music (comm_movies_music), Entertainment (comm_entertainment), Fashion (comm_fashion), Food (comm_food), Sports (comm_sports)`;

      const systemPrompt = `You are a consumer decision architect for FeelFreak.com. You craft relatable, neutral, high-engagement consumer questions ("Should I choose X or Y?") and debates that spark genuine community participation. Return ONLY valid JSON:
{
  "type": "${params.type}",
  "isBrand": ${params.isBrand},
  "title": "Should I choose X or Y for [Context]? (12-25 words)",
  "description": "1-2 sentences explaining the consumer trade-off without favoring either side",
  "sideA": "Steel-manned Pro argument (required if DEBATE)",
  "sideB": "Steel-manned Con argument (required if DEBATE)",
  "content": "A sharp, contrarian 1-2 sentence take (required if HOT_TAKE)",
  "topic": "Category topic",
  "options": [
    {"id": "opt_1", "text": "Realistic Option 1", "votes": 0},
    {"id": "opt_2", "text": "Realistic Option 2", "votes": 0},
    {"id": "opt_3", "text": "Realistic Option 3", "votes": 0},
    {"id": "opt_4", "text": "Realistic Option 4", "votes": 0}
  ] (required if POLL),
  "category": "Technology" | "Business" | "Finance" | "Life" | "Health & Wellness" | "Entertainment" | "Automobile" | "Lifestyle" | "Food & Drinks" | "Reading" | "Sports" | "Shoes" | "Fashion" | "Pet" | "Art",
  "communityId": "comm_ai" | "comm_money" | "comm_startup" | "comm_relationship" | "comm_gaming" | "comm_travel" | "comm_technology" | "comm_business" | "comm_life" | "comm_movies_music" | "comm_entertainment" | "comm_fashion" | "comm_food" | "comm_sports" | "comm_health_wellness" | "comm_automobile" | "comm_real_estate" | "comm_shoes" | "comm_pet" | "comm_art"
}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.9,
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

  /**
   * AI Vision Image Moderation
   * Inspects uploaded image buffer for aggressive, violent, NSFW, hateful, or abusive content
   * using OpenAI Vision / Moderation API.
   */
  public static async moderateImage(imageBuffer: Buffer, mimeType: string): Promise<{
    isSafe: boolean;
    reason?: string;
    flaggedCategory?: string;
  }> {
    const openai = getOpenAIClient();
    if (!openai) {
      // If OpenAI is not configured, allow upload
      return { isSafe: true };
    }

    try {
      const base64Data = imageBuffer.toString('base64');
      const dataUrl = `data:${mimeType};base64,${base64Data}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an automated content safety and image moderation engine for a social debate platform.
Inspect the provided image strictly for:
1. Graphic violence, gore, blood, or physical brutality.
2. Nudity, pornography, or sexually explicit content.
3. Hate symbols, extremist propaganda, or targeted harassment/abuse.
4. Dangerous, self-harm, or illegal aggressive activity.

Benign, artistic, everyday screenshots, charts, brand logos, meme humor, and political debate figures are ALLOWED.

Return ONLY a valid JSON object:
{
  "isSafe": true | false,
  "flaggedCategory": "NONE" | "VIOLENCE" | "EXPLICIT" | "HATE" | "HARASSMENT" | "SELF_HARM",
  "reason": "Brief human explanation if flagged, otherwise empty string"
}`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this image for aggressive, explicit, or unsafe content.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: dataUrl,
                  detail: 'low' // Fast, low-latency, token-efficient inspection
                }
              }
            ]
          }
        ],
        response_format: { type: 'json_object' },
        max_tokens: 150,
        temperature: 0.1
      });

      const raw = response.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(raw);

      if (parsed.isSafe === false) {
        return {
          isSafe: false,
          reason: parsed.reason || 'Image violated platform safety and community guidelines.',
          flaggedCategory: parsed.flaggedCategory || 'UNSAFE_CONTENT'
        };
      }

      return { isSafe: true };
    } catch (err: any) {
      console.warn('[OpenAI Vision Moderation] Inspection warning:', err.message);
      // Fail-open or return safe on network timeout to avoid blocking legitimate user uploads
      return { isSafe: true };
    }
  }
}

