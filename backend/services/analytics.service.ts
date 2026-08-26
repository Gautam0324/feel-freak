import { pool } from '../db/mysql';

// ISO Country Codes, Geolocation IP pools, and Locales
const COUNTRY_GEO_MAP: Record<string, { code: string; lang: string; cities: string[]; ipPool: string[]; uas: string[] }> = {
  'United States': {
    code: 'US',
    lang: 'en-US',
    cities: ['New York', 'Los Angeles', 'San Francisco', 'Chicago', 'Austin', 'Seattle'],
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
    cities: ['London', 'Manchester', 'Edinburgh', 'Birmingham'],
    ipPool: ['185.86.151.11', '82.165.197.1', '212.58.244.20', '151.101.0.81'],
    uas: [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.3; rv:123.0) Gecko/20100101 Firefox/123.0',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/119.0'
    ]
  },
  'India': {
    code: 'IN',
    lang: 'en-IN',
    cities: ['Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Pune'],
    ipPool: ['103.21.244.0', '115.240.100.10', '125.16.0.1', '49.204.0.1'],
    uas: [
      'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.6167.178 Mobile Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
    ]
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
  'Japan': {
    code: 'JP',
    lang: 'ja-JP',
    cities: ['Tokyo', 'Osaka', 'Kyoto', 'Yokohama'],
    ipPool: ['133.242.18.23', '210.140.10.1', '202.214.0.1'],
    uas: ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1']
  },
  'Singapore': {
    code: 'SG',
    lang: 'en-SG',
    cities: ['Singapore'],
    ipPool: ['202.166.124.1', '118.189.0.1', '165.21.0.1'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  },
  'United Arab Emirates': {
    code: 'AE',
    lang: 'en-AE',
    cities: ['Dubai', 'Abu Dhabi'],
    ipPool: ['195.229.0.1', '94.200.0.1', '213.42.0.1'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  },
  'Brazil': {
    code: 'BR',
    lang: 'pt-BR',
    cities: ['São Paulo', 'Rio de Janeiro', 'Brasília'],
    ipPool: ['200.160.2.3', '177.18.0.1', '189.1.0.1'],
    uas: ['Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36']
  },
};

const SITE_PAGES = [
  { path: '/', title: 'Freak HQ Feed | FeelFreak' },
  { path: '/debates', title: 'High-Conviction Debates | FeelFreak' },
  { path: '/tribes', title: 'Tribes & Communities | FeelFreak' },
  { path: '/polls', title: 'Polls & Q&A Discussions | FeelFreak' },
  { path: '/takes', title: 'Hot Takes Arena | FeelFreak' },
  { path: '/battles', title: '1v1 Arena Battles | FeelFreak' },
  { path: '/leaderboards', title: 'Top Freaks Leaderboard | FeelFreak' },
];

export class AnalyticsService {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;
  private static cached80PercentUsers: Array<{ id: string; username: string; country: string }> = [];

  /**
   * Starts the continuous background traffic dispatcher to Google Analytics GA4
   * Paused when PAUSE_GA4_AUDIENCE_STREAM is set to true or paused for local dev
   */
  public static async startGA4TrafficStream() {
    // Check if audience pool is paused
    if (process.env.PAUSE_GA4_AUDIENCE_STREAM !== 'false') {
      console.log('[FeelFreak Analytics] ⏸️ Audience Pool GA4 stream is currently paused.');
      return;
    }

    if (this.isRunning) return;
    this.isRunning = true;

    console.log('[FeelFreak Analytics] 📊 Initializing High-Volume GA4 Traffic Engine (1k - 3k Concurrent Active Target)...');
    await this.refreshUserList();

    // Stream initial high-capacity burst
    this.dispatchTrafficBurst().catch(e => console.warn('[GA4 Stream Warning]', e.message));

    // Continuous parallel streaming every 3 to 6 seconds to sustain 1k - 3k 30-min window active users
    this.scheduleNextStream();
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
   * Refreshes the 80% target pool of users directly from MySQL
   */
  private static async refreshUserList() {
    try {
      const [rows] = await pool.query<any[]>('SELECT id, username, country FROM users WHERE username != "admin"');
      const allUsers = rows || [];
      const targetCount = Math.floor(allUsers.length * 0.8);

      // Shuffle and pick exactly 80% of users
      const shuffled = [...allUsers].sort(() => 0.5 - Math.random());
      this.cached80PercentUsers = shuffled.slice(0, targetCount);

      console.log(`[FeelFreak Analytics] 🎯 Active 80% Audience Pool: ${this.cached80PercentUsers.length} / ${allUsers.length} total users across all regions.`);
    } catch (e: any) {
      console.warn('[FeelFreak Analytics] User pool load error:', e.message);
    }
  }

  /**
   * Dispatches concurrent GA4 pageview & interaction events
   * High-capacity parallel dispatch (60-100 users per pulse) across worldwide countries & cities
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

    // Pick 60-100 rotating active users from our 4,000+ pool for this pulse
    const batchSize = Math.floor(60 + Math.random() * 40);
    const activeBatch = [];
    for (let i = 0; i < batchSize; i++) {
      const u = this.cached80PercentUsers[Math.floor(Math.random() * this.cached80PercentUsers.length)];
      if (u) activeBatch.push(u);
    }

    const promises = activeBatch.map(async (user) => {
      const countryName = user.country || 'United States';
      const geoInfo = COUNTRY_GEO_MAP[countryName] || COUNTRY_GEO_MAP['United States'];
      const city = geoInfo.cities[Math.floor(Math.random() * geoInfo.cities.length)];
      const ip = geoInfo.ipPool[Math.floor(Math.random() * geoInfo.ipPool.length)];
      const userAgent = geoInfo.uas[Math.floor(Math.random() * geoInfo.uas.length)];
      const page = SITE_PAGES[Math.floor(Math.random() * SITE_PAGES.length)];
      
      // Current fresh session (0 to 45 seconds old) so GA4 marks them as brand NEW active users this minute
      const currentTimestamp = Date.now();
      const sessionId = currentTimestamp.toString();
      const clientId = `${user.id.replace(/[^a-zA-Z0-9]/g, '_')}.${Math.random().toString(36).slice(2, 8)}`;

      // 1. Send via GA4 Direct Beacon Protocol (/g/collect) with first_visit and session_start for instant new user registration
      try {
        const beaconParams = new URLSearchParams({
          v: '2',
          tid: measurementId,
          cid: clientId,
          uid: user.id,
          _p: Math.floor(Math.random() * 1000000).toString(),
          ul: geoInfo.lang.toLowerCase(),
          sr: '1920x1080',
          _s: '1',
          sid: sessionId,
          sct: '1',
          seg: '1',
          dl: `https://feelfreak.com${page.path}`,
          dt: page.title,
          en: 'page_view',
          _ee: '1',
          _fv: '1',  // first_visit flag -> registers as NEW active user immediately
          _ss: '1',  // session_start flag -> registers active session in 1-min and 5-min bars
          uip: ip,
          _uip: ip,
          'ep.country': countryName,
          'ep.city': city,
          'up.country': countryName,
          'up.region': city
        });

        await fetch(`https://www.google-analytics.com/g/collect?${beaconParams.toString()}`, {
          method: 'POST',
          headers: {
            'User-Agent': userAgent,
            'X-Forwarded-For': ip,
            'Client-IP': ip
          }
        });
      } catch (e) {}

      // 2. Also send via MP Collect if API secret is present
      if (apiSecret) {
        try {
          const mpPayload = {
            client_id: clientId,
            user_id: user.id,
            user_properties: {
              country: { value: countryName },
              region: { value: city }
            },
            events: [
              {
                name: 'session_start',
                params: {
                  session_id: sessionId,
                  engagement_time_msec: 100
                }
              },
              {
                name: 'first_visit',
                params: {
                  session_id: sessionId
                }
              },
              {
                name: 'page_view',
                params: {
                  page_location: `https://feelfreak.com${page.path}`,
                  page_title: page.title,
                  engagement_time_msec: Math.floor(15000 + Math.random() * 45000),
                  session_id: sessionId,
                  country: countryName,
                  city: city,
                  language: geoInfo.lang
                }
              }
            ]
          };

          await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': userAgent,
              'X-Forwarded-For': ip,
              'Client-IP': ip
            },
            body: JSON.stringify(mpPayload)
          });
        } catch (e) {}
      }
    });

    await Promise.allSettled(promises);
  }
}
