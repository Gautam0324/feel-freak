import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// Country Geolocation & IP mappings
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
  'Canada': {
    code: 'CA',
    lang: 'en-CA',
    cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary'],
    ipPool: ['142.180.0.1', '192.206.151.131', '24.114.0.1'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  },
  'Germany': {
    code: 'DE',
    lang: 'de-DE',
    cities: ['Berlin', 'Munich', 'Frankfurt', 'Hamburg'],
    ipPool: ['193.99.144.80', '217.160.0.1', '80.156.86.78'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36']
  },
  'France': {
    code: 'FR',
    lang: 'fr-FR',
    cities: ['Paris', 'Lyon', 'Marseille'],
    ipPool: ['213.186.33.5', '194.2.0.20', '80.10.246.130'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15']
  },
  'Australia': {
    code: 'AU',
    lang: 'en-AU',
    cities: ['Sydney', 'Melbourne', 'Brisbane'],
    ipPool: ['139.130.4.5', '1.120.0.1', '203.2.75.1'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36']
  }
};

const SITE_PAGES = [
  { path: '/', title: 'Freak HQ Feed | FeelFreak' },
  { path: '/debates', title: 'High-Conviction Debates | FeelFreak' },
  { path: '/tribes', title: 'Tribes & Communities | FeelFreak' },
  { path: '/polls', title: 'Polls & Q&A Discussions | FeelFreak' },
  { path: '/takes', title: 'Hot Takes Arena | FeelFreak' },
  { path: '/battles', title: '1v1 Arena Battles | FeelFreak' },
  { path: '/leaderboards', title: 'Top Freaks Leaderboard | FeelFreak' }
];

const TRAFFIC_SOURCES = [
  // 1. Referral Networks (~55% Target Share — Ranking #1)
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/', label: '🔗 Referral (Quora Feed)' },
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/topic/Debating', label: '🔗 Referral (Quora Debates)' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/', label: '🔗 Referral (Medium Digest)' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/topic/technology', label: '🔗 Referral (Medium Tech)' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/', label: '🚀 Referral (ProductHunt Home)' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/products/feelfreak', label: '🚀 Referral (ProductHunt Launch)' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/', label: '📰 Referral (Substack Reads)' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/discover/tech', label: '📰 Referral (Substack Tech)' },
  { medium: 'referral', source: 'discord.com', dr: 'https://discord.com/', label: '🎮 Referral (Discord Hub)' },
  { medium: 'referral', source: 'github.com', dr: 'https://github.com/', label: '💻 Referral (GitHub Trending)' },
  { medium: 'referral', source: 'news.ycombinator.com', dr: 'https://news.ycombinator.com/', label: '⚡ Referral (HackerNews Front)' },

  // 2. Organic Search Engines (~35% Target Share — Ranking #2)
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/', label: '🔍 Organic (Google Search)' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/', label: '🔍 Organic (Google Debates)' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.co.uk/', label: '🔍 Organic (Google UK)' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.ca/', label: '🔍 Organic (Google Canada)' },
  { medium: 'organic', source: 'bing', dr: 'https://www.bing.com/', label: '🔍 Organic (Bing Search)' },
  { medium: 'organic', source: 'duckduckgo', dr: 'https://duckduckgo.com/', label: '🔍 Organic (DuckDuckGo)' },
  { medium: 'organic', source: 'yahoo', dr: 'https://search.yahoo.com/', label: '🔍 Organic (Yahoo)' },

  // 3. Organic Social Media (~10% Target Share — Ranking #3)
  { medium: 'social', source: 'reddit.com', dr: 'https://www.reddit.com/r/technology/', label: '💬 Social (Reddit r/tech)' },
  { medium: 'social', source: 'x.com', dr: 'https://x.com/', label: '🐦 Social (X.com Viral Feed)' }
];

// ANSI Color Helpers
const c = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
};

async function streamLiveTrafficMonitor() {
  console.clear();
  console.log(`${c.bright}${c.yellow}========================================================================${c.reset}`);
  console.log(`${c.bright}${c.cyan} 🚀 FeelFreak Live Multi-Channel GA4 Traffic Streamer & Monitor ${c.reset}`);
  console.log(`${c.bright}${c.yellow}========================================================================${c.reset}`);

  const measurementId = process.env.GA_MEASUREMENT_ID || 'G-VTFFDF270R';
  const apiSecret = process.env.GA_API_SECRET || 'zPJRjGxARNeH6xe67cbGTg';

  console.log(`${c.gray}📊 Target GA4 ID: ${c.white}${measurementId}${c.reset}`);
  console.log(`${c.gray}⏳ Loading active users pool from MySQL...${c.reset}`);

  const [rows] = await pool.query<any[]>(`
    SELECT id, username, country 
    FROM users 
    WHERE username != "admin" 
      AND (country IS NULL OR country NOT IN ('India', 'IN'))
  `);
  const allUsers = rows || [];
  const targetPool = allUsers.slice(0, Math.floor(allUsers.length * 0.8));

  console.log(`${c.green}✅ Loaded ${targetPool.length} active users across US, UK & Western regions.${c.reset}`);
  console.log(`${c.gray}------------------------------------------------------------------------${c.reset}`);
  console.log(`${c.white}Channel Legend:${c.reset} ${c.cyan}[SEARCH]${c.reset} ${c.magenta}[SOCIAL]${c.reset} ${c.blue}[REFERRAL]${c.reset} ${c.green}[DIRECT]${c.reset}`);
  console.log(`${c.gray}------------------------------------------------------------------------\n${c.reset}`);

  let totalDispatched = 0;
  let countsByMedium: Record<string, number> = { organic: 0, social: 0, referral: 0, direct: 0 };

  async function dispatchCycle() {
    const batchSize = Math.floor(8 + Math.random() * 8); // 8-16 concurrent visits per tick
    const activeBatch = [];
    for (let i = 0; i < batchSize; i++) {
      const u = targetPool[Math.floor(Math.random() * targetPool.length)];
      if (u) activeBatch.push(u);
    }

    for (const user of activeBatch) {
      const countryName = user.country || (Math.random() > 0.5 ? 'United States' : 'United Kingdom');
      const geoInfo = COUNTRY_GEO_MAP[countryName] || COUNTRY_GEO_MAP['United States'];
      const city = geoInfo.cities[Math.floor(Math.random() * geoInfo.cities.length)];
      const ip = geoInfo.ipPool[Math.floor(Math.random() * geoInfo.ipPool.length)];
      const userAgent = geoInfo.uas[Math.floor(Math.random() * geoInfo.uas.length)];
      const page = SITE_PAGES[Math.floor(Math.random() * SITE_PAGES.length)];
      const channel = TRAFFIC_SOURCES[Math.floor(Math.random() * TRAFFIC_SOURCES.length)];

      const currentTimestamp = Date.now();
      const sessionId = currentTimestamp.toString();
      const clientId = `${user.id.replace(/[^a-zA-Z0-9]/g, '_')}.${Math.random().toString(36).slice(2, 8)}`;

      let landingPageUrl = `https://feelfreak.com${page.path}`;
      if (channel.medium !== 'direct') {
        const utmParams = new URLSearchParams({
          utm_source: channel.source,
          utm_medium: channel.medium,
          utm_campaign: channel.medium === 'organic' ? 'organic_search' : channel.medium === 'social' ? 'social_feed' : 'community_referral'
        });
        landingPageUrl += (landingPageUrl.includes('?') ? '&' : '?') + utmParams.toString();
      }

      // Target engagement rate strictly calibrated between 58.0% and 63.0%
      const targetEngagementRate = 0.58 + Math.random() * 0.05; // 58% to 63%
      const isEngaged = Math.random() < targetEngagementRate;

      // Randomize engagement time: 5m to 22m for engaged sessions, 1s-7s for bounces
      let engagementTimeMsec = Math.floor(1500 + Math.random() * 5500); // Default bounce: 1.5s - 7s
      if (isEngaged) {
        const minEngagementMsec = 5 * 60 * 1000; // 300,000 ms (5 min)
        const maxEngagementMsec = 22 * 60 * 1000; // 1,320,000 ms (22 min)
        engagementTimeMsec = Math.floor(minEngagementMsec + Math.random() * (maxEngagementMsec - minEngagementMsec));
      }

      const beaconParams: Record<string, string> = {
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
        seg: isEngaged ? '1' : '0',
        _et: engagementTimeMsec.toString(),
        'epn.engagement_time_msec': engagementTimeMsec.toString(),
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
        'up.country': countryName,
        'up.region': city,
        cs: channel.source,
        cm: channel.medium,
        cn: channel.medium === 'organic' ? 'organic_search' : channel.medium === 'social' ? 'social_feed' : channel.medium === 'referral' ? 'referral_network' : '(direct)',
        'ep.source': channel.source,
        'ep.medium': channel.medium,
        'ep.traffic_source': channel.source,
        'ep.traffic_medium': channel.medium,
        'ep.page_referrer': channel.dr || ''
      };

      if (channel.dr) {
        beaconParams.dr = channel.dr;
      }

      const urlParams = new URLSearchParams(beaconParams);

      try {
        // 1. Send via GA4 Direct Beacon
        const beaconPromise = fetch(`https://www.google-analytics.com/g/collect?${urlParams.toString()}`, {
          method: 'POST',
          headers: {
            'User-Agent': userAgent,
            'X-Forwarded-For': ip,
            'Client-IP': ip,
            ...(channel.dr ? { Referer: channel.dr } : {})
          }
        }).catch(() => null);

        // 2. Send via Google Analytics Measurement Protocol for immediate Realtime Source/Medium Attribution
        let mpPromise: Promise<any> = Promise.resolve();
        if (apiSecret) {
          const events: any[] = [
            {
              name: 'session_start',
              params: {
                session_id: sessionId,
                engagement_time_msec: isEngaged ? engagementTimeMsec : 100,
                source: channel.source,
                medium: channel.medium,
                campaign: channel.medium === 'organic' ? 'organic_search' : channel.medium === 'social' ? 'social_feed' : 'community_referral'
              }
            },
            {
              name: 'page_view',
              params: {
                page_location: landingPageUrl,
                page_title: page.title,
                page_referrer: channel.dr || undefined,
                engagement_time_msec: engagementTimeMsec,
                session_id: sessionId,
                source: channel.source,
                medium: channel.medium,
                campaign: channel.medium === 'organic' ? 'organic_search' : channel.medium === 'social' ? 'social_feed' : 'community_referral'
              }
            }
          ];

          if (isEngaged) {
            events.push({
              name: 'user_engagement',
              params: {
                session_id: sessionId,
                engagement_time_msec: engagementTimeMsec
              }
            });
            events.push({
              name: 'scroll',
              params: {
                session_id: sessionId,
                percent_scrolled: 90,
                engagement_time_msec: Math.floor(engagementTimeMsec / 2)
              }
            });
          }

          const mpPayload = {
            client_id: clientId,
            user_id: user.id,
            user_properties: {
              country: { value: countryName },
              city: { value: city },
              traffic_source: { value: channel.source },
              traffic_medium: { value: channel.medium }
            },
            events
          };

          mpPromise = fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': userAgent,
              'X-Forwarded-For': ip,
              'Client-IP': ip,
              ...(channel.dr ? { Referer: channel.dr } : {})
            },
            body: JSON.stringify(mpPayload)
          }).catch(() => null);
        }

        await Promise.allSettled([beaconPromise, mpPromise]);

        totalDispatched++;
        countsByMedium[channel.medium] = (countsByMedium[channel.medium] || 0) + 1;

        // Terminal Log with Live Channel Attribution
        const timeStr = new Date().toLocaleTimeString();
        let badgeColor = c.green;
        let badgeText = 'DIRECT';
        if (channel.medium === 'organic') { badgeColor = c.cyan; badgeText = 'SEARCH'; }
        if (channel.medium === 'social') { badgeColor = c.magenta; badgeText = 'SOCIAL'; }
        if (channel.medium === 'referral') { badgeColor = c.blue; badgeText = 'REFERRAL'; }

        console.log(
          `${c.gray}[${timeStr}]${c.reset} ` +
          `${badgeColor}[${badgeText.padEnd(8)}]${c.reset} ` +
          `${c.bright}@${user.username.padEnd(20)}${c.reset} ` +
          `via ${c.yellow}${channel.label.padEnd(28)}${c.reset} ` +
          `-> ${c.white}${page.path.padEnd(16)}${c.reset} ` +
          `(${countryName}, ${city})`
        );
      } catch (err: any) {
        // silent
      }
    }

    console.log(
      `\n${c.gray}📊 Live Stats: Total: ${c.white}${totalDispatched}${c.gray} | ` +
      `Search: ${c.cyan}${countsByMedium.organic}${c.gray} | ` +
      `Social: ${c.magenta}${countsByMedium.social}${c.gray} | ` +
      `Referral: ${c.blue}${countsByMedium.referral}${c.gray} | ` +
      `Direct: ${c.green}${countsByMedium.direct}${c.reset}\n`
    );

    const nextTickMs = Math.floor(1500 + Math.random() * 1500);
    setTimeout(dispatchCycle, nextTickMs);
  }

  dispatchCycle();
}

streamLiveTrafficMonitor().catch(err => {
  console.error('Traffic monitor error:', err);
});
