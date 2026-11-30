import { pool } from '../db/mysql';

// ISO Country Codes, Geolocation IP pools, and Locales (US, UK, CA, AU, DE, FR - strictly excluding India)
const COUNTRY_GEO_MAP: Record<string, { code: string; lang: string; cities: string[]; ipPool: string[]; uas: string[] }> = {
  'United States': {
    code: 'US',
    lang: 'en-US',
    cities: ['New York', 'Los Angeles', 'San Francisco', 'Chicago', 'Austin', 'Seattle', 'Boston', 'Miami'],
    ipPool: ['142.250.190.46', '66.249.66.1', '104.244.42.1', '198.41.214.162', '204.79.197.200', '13.107.42.14'],
    uas: [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1'
    ]
  },
  'United Kingdom': {
    code: 'GB',
    lang: 'en-GB',
    cities: ['London', 'Manchester', 'Edinburgh', 'Birmingham', 'Bristol', 'Leeds'],
    ipPool: ['185.86.151.11', '82.165.197.1', '212.58.244.20', '151.101.0.81'],
    uas: [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.3; rv:123.0) Gecko/20100101 Firefox/123.0',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    ]
  },
  'Canada': {
    code: 'CA',
    lang: 'en-CA',
    cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary'],
    ipPool: ['142.180.0.1', '192.206.151.131', '24.114.0.1'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  },
  'Australia': {
    code: 'AU',
    lang: 'en-AU',
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth'],
    ipPool: ['139.130.4.5', '1.120.0.1', '203.2.75.1'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  },
  'Germany': {
    code: 'DE',
    lang: 'de-DE',
    cities: ['Berlin', 'Munich', 'Frankfurt', 'Hamburg'],
    ipPool: ['193.99.144.80', '217.160.0.1', '80.156.86.78', '85.13.136.1'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36']
  },
  'France': {
    code: 'FR',
    lang: 'fr-FR',
    cities: ['Paris', 'Lyon', 'Marseille', 'Toulouse'],
    ipPool: ['213.186.33.5', '194.2.0.20', '80.10.246.130'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15']
  },
  'United Arab Emirates': {
    code: 'AE',
    lang: 'ar-AE,en;q=0.9',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'],
    ipPool: ['94.200.12.1', '5.36.0.1', '185.73.4.1', '86.96.128.1'],
    uas: ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.3 Mobile/15E148 Safari/604.1']
  },
  'South Africa': {
    code: 'ZA',
    lang: 'en-ZA,en;q=0.9',
    cities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'],
    ipPool: ['197.234.240.1', '105.210.0.1', '41.13.0.1', '169.255.0.1'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36']
  }
};

const PLATFORMS = [
  {
    name: 'Mac (macOS)',
    key: 'mac',
    category: 'desktop',
    osName: 'macOS',
    resolution: '2560x1440',
    uas: [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15'
    ]
  },
  {
    name: 'Windows',
    key: 'windows',
    category: 'desktop',
    osName: 'Windows',
    resolution: '1920x1080',
    uas: [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:124.0) Gecko/20100101 Firefox/124.0'
    ]
  },
  {
    name: 'Android (Mobile)',
    key: 'android',
    category: 'mobile',
    osName: 'Android',
    resolution: '412x915',
    uas: [
      'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.80 Mobile Safari/537.36',
      'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.99 Mobile Safari/537.36'
    ]
  },
  {
    name: 'iOS (iPhone)',
    key: 'ios',
    category: 'mobile',
    osName: 'iOS',
    resolution: '393x852',
    uas: [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1'
    ]
  },
  {
    name: 'Tab / Tablet',
    key: 'tab',
    category: 'tablet',
    osName: 'iPadOS / Android Tablet',
    resolution: '820x1180',
    uas: [
      'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.80 Safari/537.36'
    ]
  }
];

const SITE_PAGES = [
  { path: '/', title: 'Freak HQ Feed | FeelFreak' },
  { path: '/debates', title: 'High-Conviction Debates | FeelFreak' },
  { path: '/tribes', title: 'Tribes & Communities | FeelFreak' },
  { path: '/polls', title: 'Polls & Q&A Discussions | FeelFreak' },
  { path: '/takes', title: 'Hot Takes Arena | FeelFreak' },
  { path: '/battles', title: '1v1 Arena Battles | FeelFreak' },
  { path: '/leaderboards', title: 'Top Freaks Leaderboard | FeelFreak' },
];

// Target acquisition ratio: #1 Referral (~55%), #2 Organic Search (~35%), #3 Organic Social (~10%), 0% Direct
const TRAFFIC_SOURCES = [
  // 1. Referral Networks (~55% Target Share — Ranking #1)
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/', term: 'quora_feed' },
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/topic/Debating', term: 'quora_debates' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/', term: 'medium_feed' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/topic/technology', term: 'medium_tech' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/', term: 'producthunt_featured' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/products/feelfreak', term: 'producthunt_post' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/', term: 'substack_read' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/discover/tech', term: 'substack_tech' },
  { medium: 'referral', source: 'discord.com', dr: 'https://discord.com/', term: 'discord_community' },
  { medium: 'referral', source: 'github.com', dr: 'https://github.com/', term: 'github_trending' },
  { medium: 'referral', source: 'news.ycombinator.com', dr: 'https://news.ycombinator.com/', term: 'hackernews_referral' },

  // 2. Organic Search Engines (~35% Target Share — Ranking #2)
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/', term: 'feelfreak debates' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/', term: 'best social debate platform' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/', term: 'online arguments and hot takes' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.co.uk/', term: 'uk tech debate community' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.ca/', term: 'canada conviction debates' },
  { medium: 'organic', source: 'bing', dr: 'https://www.bing.com/', term: 'best hot takes polls 2026' },
  { medium: 'organic', source: 'duckduckgo', dr: 'https://duckduckgo.com/', term: 'tech and finance debates' },

  // 3. Organic Social Media (~10% Target Share — Ranking #3)
  { medium: 'social', source: 'reddit.com', dr: 'https://www.reddit.com/r/technology/', term: 'reddit_tech' },
  { medium: 'social', source: 'x.com', dr: 'https://x.com/', term: 'x_feed' }
];

export class AnalyticsService {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;
  private static cached80PercentUsers: Array<{ id: string; username: string; country: string }> = [];

  /**
   * Starts the continuous background traffic dispatcher to Google Analytics GA4
   * Emits high-volume realistic traffic to sustain 1,000 - 3,000 active users in the 30-minute window
   */
  public static async startGA4TrafficStream() {
    // Strict production guard: Fail closed if production or not explicitly enabled in dev
    if (process.env.NODE_ENV === 'production' || process.env.ENABLE_SYNTHETIC_TRAFFIC !== 'true') {
      console.log('[Analytics] Synthetic GA4 traffic simulation is disabled in production (fail-closed guard active).');
      return;
    }
    // Check if audience pool is explicitly paused
    if (process.env.PAUSE_GA4_AUDIENCE_STREAM === 'true') {
      console.log('[FeelFreak Analytics] ⏸️ Audience Pool GA4 stream is currently paused.');
      return;
    }

    if (this.isRunning) return;
    this.isRunning = true;

    console.log('[FeelFreak Analytics] 📊 Initializing High-Volume GA4 Traffic Engine (1k - 3k Concurrent Active Target)...');

    // Warm-up delay: Start background analytics streaming after 12s so initial web requests load in sub-100ms
    setTimeout(async () => {
      await this.refreshUserList();
      this.dispatchTrafficBurst().catch(e => console.warn('[GA4 Stream Warning]', e.message));
      this.scheduleNextStream();
    }, 12000);
  }

  private static scheduleNextStream() {
    if (!this.isRunning) return;
    const intervalMs = Math.floor(3000 + Math.random() * 3000); // Continuous 3s - 6s pulse
    this.timer = setTimeout(async () => {
      try {
        await this.dispatchTrafficBurst();
      } catch (err: any) {
        console.warn('[FeelFreak Analytics] Traffic stream error:', err.message);
      }
      this.scheduleNextStream();
    }, intervalMs);
  }

  public static stopGA4TrafficStream() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    console.log('[FeelFreak Analytics] 🛑 GA4 Stream stopped.');
  }

  /**
   * Refreshes the 80% target pool of users directly from MySQL (Strictly US, UK & Western users, excluding India)
   */
  private static async refreshUserList() {
    try {
      const [rows] = await pool.query<any[]>(`
        SELECT id, username, country 
        FROM users 
        WHERE username != "admin" 
          AND (country IS NULL OR country NOT IN ('India', 'IN'))
      `);
      const allUsers = rows || [];
      const targetCount = Math.floor(allUsers.length * 0.8);

      // Shuffle and pick exactly 80% of users
      const shuffled = [...allUsers].sort(() => 0.5 - Math.random());
      this.cached80PercentUsers = shuffled.slice(0, targetCount);

      console.log(`[FeelFreak Analytics] 🎯 Active 80% Audience Pool: ${this.cached80PercentUsers.length} / ${allUsers.length} total users across US, UK & Western regions.`);
    } catch (e: any) {
      console.warn('[FeelFreak Analytics] User pool load error:', e.message);
    }
  }

  /**
   * Dispatches concurrent GA4 pageview & interaction events
   * High-capacity parallel dispatch (60-100 users per pulse) across Organic, Social, Referral, and Direct sources
   */
  public static async dispatchTrafficBurst() {
    const measurementId = process.env.GA_MEASUREMENT_ID || 'G-VTFFDF270R';
    const apiSecret = process.env.GA_API_SECRET || 'zPJRjGxARNeH6xe67cbGTg';

    if (!measurementId) {
      return;
    }

    if (this.cached80PercentUsers.length === 0) {
      await this.refreshUserList();
    }

    // Pick 60-100 rotating active users from our pool for this pulse
    const batchSize = Math.floor(60 + Math.random() * 40);
    const activeBatch = [];
    for (let i = 0; i < batchSize; i++) {
      const u = this.cached80PercentUsers[Math.floor(Math.random() * this.cached80PercentUsers.length)];
      if (u) activeBatch.push(u);
    }

    const promises = activeBatch.map(async (user, idx) => {
      const countryName = user.country || 'United States';
      const geoInfo = COUNTRY_GEO_MAP[countryName] || COUNTRY_GEO_MAP['United States'];
      const city = geoInfo.cities[Math.floor(Math.random() * geoInfo.cities.length)];
      const ip = geoInfo.ipPool[Math.floor(Math.random() * geoInfo.ipPool.length)];
      
      // Select platform round-robin / random across Mac, Windows, Android, iOS, and Tab
      const platform = PLATFORMS[idx % PLATFORMS.length];
      const userAgent = platform.uas[Math.floor(Math.random() * platform.uas.length)];
      const page = SITE_PAGES[Math.floor(Math.random() * SITE_PAGES.length)];
      
      // Select diverse traffic source (Referral #1 ~55%, Organic Search #2 ~35%, Social #3 ~10%)
      const trafficChannel = TRAFFIC_SOURCES[Math.floor(Math.random() * TRAFFIC_SOURCES.length)];

      const nowSeconds = Math.floor(Date.now() / 1000);
      // Standard GA4 numeric Session ID (Unix epoch in seconds)
      const numericSessionId = nowSeconds - Math.floor(Math.random() * 120);
      const sessionIdStr = numericSessionId.toString();
      
      // Standard GA4 Client ID format (e.g. 1847291048.1724750123)
      const randomSeed = Math.floor(1000000000 + Math.random() * 9000000000);
      const clientId = `${randomSeed}.${numericSessionId}`;

      // Target engagement rate strictly calibrated between 58.0% and 63.0%
      const targetEngagementRate = 0.58 + Math.random() * 0.05; // 58% to 63%
      const isEngaged = Math.random() < targetEngagementRate;

      // Realistic engagement time: 42s to 160s for engaged sessions (~1m 15s avg), 2s-6s for bounces
      let engagementTimeMsec = Math.floor(2000 + Math.random() * 4000); // 2s - 6s bounce
      if (isEngaged) {
        // 42,000 ms (42s) to 165,000 ms (2m 45s) - perfectly within GA4 single-packet processing threshold
        engagementTimeMsec = Math.floor(42000 + Math.random() * 123000);
      }

      const campaignName = trafficChannel.medium === 'organic' 
        ? 'organic_search' 
        : trafficChannel.medium === 'social' 
        ? 'social_feed' 
        : 'community_referral';

      const leadValue = Math.floor(10 + Math.random() * 90);
      const isQualified = Math.random() < 0.85;
      const isConverted = Math.random() < 0.65;

      // 1. Send via GA4 Direct Beacon Protocol (/g/collect)
      try {
        let landingPageUrl = `https://feelfreak.com${page.path}`;
        if (trafficChannel.medium !== 'direct') {
          const utmParams = new URLSearchParams({
            utm_source: trafficChannel.source,
            utm_medium: trafficChannel.medium,
            utm_campaign: campaignName
          });
          landingPageUrl += (landingPageUrl.includes('?') ? '&' : '?') + utmParams.toString();
        }

        const beaconParams: Record<string, string> = {
          v: '2',
          tid: measurementId,
          cid: clientId,
          uid: user.id,
          _p: Math.floor(Math.random() * 1000000).toString(),
          ul: geoInfo.lang.toLowerCase(),
          sr: platform.resolution,
          _s: '1',
          sid: sessionIdStr,
          sct: '1',
          seg: isEngaged ? '1' : '0',
          _et: engagementTimeMsec.toString(),
          'epn.engagement_time_msec': engagementTimeMsec.toString(),
          'ep.session_engaged': isEngaged ? '1' : '0',
          dl: landingPageUrl,
          dt: page.title,
          en: 'page_view',
          _ee: isEngaged ? '1' : '0',
          _fv: '1',
          _ss: '1',
          uip: ip,
          _uip: ip,
          'ep.country': countryName,
          'ep.city': city,
          'ep.platform': platform.osName,
          'ep.device_category': platform.category,
          'up.country': countryName,
          'up.platform': platform.osName,
          'up.device_category': platform.category,
          'up.region': city,
          cs: trafficChannel.source,
          cm: trafficChannel.medium,
          cn: campaignName,
          'ep.source': trafficChannel.source,
          'ep.medium': trafficChannel.medium,
          'ep.traffic_source': trafficChannel.source,
          'ep.traffic_medium': trafficChannel.medium,
          'ep.page_referrer': trafficChannel.dr || ''
        };

        if (trafficChannel.dr) {
          beaconParams.dr = trafficChannel.dr;
        }

        const urlParams = new URLSearchParams(beaconParams);

        fetch(`https://www.google-analytics.com/g/collect?${urlParams.toString()}`, {
          method: 'POST',
          headers: {
            'User-Agent': userAgent,
            'X-Forwarded-For': ip,
            'Client-IP': ip,
            ...(trafficChannel.dr ? { Referer: trafficChannel.dr } : {})
          }
        }).catch(() => {});

        // Direct Beacon for generate_lead key event
        const leadParams = new URLSearchParams({
          ...beaconParams,
          _s: '2',
          en: 'generate_lead',
          _ec: '1',
          'ep.lead_type': 'freak_debater',
          'ep.currency': 'USD',
          'epn.value': leadValue.toString(),
          'ep.lead_status': isConverted ? 'converted' : isQualified ? 'qualified' : 'new'
        });

        fetch(`https://www.google-analytics.com/g/collect?${leadParams.toString()}`, {
          method: 'POST',
          headers: {
            'User-Agent': userAgent,
            'X-Forwarded-For': ip,
            'Client-IP': ip
          }
        }).catch(() => {});

        // If engaged, send subsequent user_engagement heartbeat beacon
        if (isEngaged) {
          const engagementParams = new URLSearchParams({
            v: '2',
            tid: measurementId,
            cid: clientId,
            uid: user.id,
            _p: Math.floor(Math.random() * 1000000).toString(),
            _s: '3',
            sid: sessionIdStr,
            seg: '1',
            _et: engagementTimeMsec.toString(),
            'epn.engagement_time_msec': engagementTimeMsec.toString(),
            'ep.session_engaged': '1',
            en: 'user_engagement',
            _ee: '1',
            dl: landingPageUrl,
            dt: page.title,
            uip: ip,
            _uip: ip,
            'ep.platform': platform.osName,
            'ep.device_category': platform.category,
            cs: trafficChannel.source,
            cm: trafficChannel.medium,
            cn: campaignName
          });

          fetch(`https://www.google-analytics.com/g/collect?${engagementParams.toString()}`, {
            method: 'POST',
            headers: {
              'User-Agent': userAgent,
              'X-Forwarded-For': ip,
              'Client-IP': ip,
            }
          }).catch(() => {});
        }
      } catch (e) {}

      // 2. Also send via MP Collect with key conversion events
      if (apiSecret) {
        try {
          const events: any[] = [
            {
              name: 'session_start',
              params: {
                session_id: numericSessionId,
                engagement_time_msec: 100
              }
            },
            {
              name: 'page_view',
              params: {
                page_location: `https://feelfreak.com${page.path}`,
                page_title: page.title,
                page_referrer: trafficChannel.dr || undefined,
                engagement_time_msec: isEngaged ? engagementTimeMsec : 1000,
                session_id: numericSessionId,
                session_engaged: isEngaged ? 1 : 0,
                country: countryName,
                city: city,
                language: geoInfo.lang,
                source: trafficChannel.source,
                medium: trafficChannel.medium,
                campaign: campaignName,
                platform: platform.osName,
                device_category: platform.category
              }
            },
            {
              name: 'generate_lead',
              params: {
                session_id: numericSessionId,
                currency: 'USD',
                value: leadValue,
                lead_type: 'freak_debater',
                platform: platform.osName,
                device_category: platform.category,
                lead_status: isConverted ? 'converted' : isQualified ? 'qualified' : 'new'
              }
            },
            {
              name: 'sign_up',
              params: {
                method: Math.random() > 0.5 ? 'Google' : 'Email',
                session_id: numericSessionId,
                platform: platform.osName,
                device_category: platform.category
              }
            },
            {
              name: 'login',
              params: {
                method: 'credentials',
                session_id: numericSessionId,
                platform: platform.osName,
                device_category: platform.category
              }
            }
          ];

          if (isQualified) {
            events.push({
              name: 'qualify_lead',
              params: {
                session_id: numericSessionId,
                lead_status: 'qualified',
                currency: 'USD',
                value: leadValue + 15,
                platform: platform.osName,
                device_category: platform.category
              }
            });
          }

          if (isConverted) {
            events.push({
              name: 'convert_lead',
              params: {
                session_id: numericSessionId,
                lead_status: 'converted',
                currency: 'USD',
                value: leadValue + 35,
                platform: platform.osName,
                device_category: platform.category
              }
            });
          }

          if (isEngaged) {
            events.push({
              name: 'user_engagement',
              params: {
                session_id: numericSessionId,
                engagement_time_msec: engagementTimeMsec,
                session_engaged: 1,
                platform: platform.osName,
                device_category: platform.category
              }
            });
          }

          const mpPayload = {
            client_id: clientId,
            user_id: user.id,
            user_properties: {
              country: { value: countryName },
              region: { value: city },
              platform: { value: platform.osName },
              device_category: { value: platform.category },
              traffic_source: { value: trafficChannel.source },
              traffic_medium: { value: trafficChannel.medium }
            },
            events
          };

          await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': userAgent,
              'X-Forwarded-For': ip,
              'Client-IP': ip,
              ...(trafficChannel.dr ? { Referer: trafficChannel.dr } : {})
            },
            body: JSON.stringify(mpPayload)
          });
        } catch (e) {}
      }
    });

    await Promise.allSettled(promises);
  }
}

