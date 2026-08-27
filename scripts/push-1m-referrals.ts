import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// Country Geolocation & IP mappings (Tier-1 Western: US, UK, Canada, Australia, Germany, France)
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
    ipPool: ['193.99.144.80', '217.160.0.1', '80.156.86.78'],
    uas: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36']
  },
  'France': {
    code: 'FR',
    lang: 'fr-FR',
    cities: ['Paris', 'Lyon', 'Marseille'],
    ipPool: ['213.186.33.5', '194.2.0.20', '80.10.246.130'],
    uas: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15']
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

// 100% Pure Referral Traffic Sources (Top tier domains)
const REFERRAL_SOURCES = [
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/', term: 'quora_feed' },
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/topic/Debating', term: 'quora_debates' },
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/topic/Technology-Trends', term: 'quora_tech' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/', term: 'medium_feed' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/topic/technology', term: 'medium_tech' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/topic/money', term: 'medium_money' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/', term: 'producthunt_featured' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/products/feelfreak', term: 'producthunt_launch' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/', term: 'substack_read' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/discover/tech', term: 'substack_tech' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/discover/finance', term: 'substack_finance' },
  { medium: 'referral', source: 'discord.com', dr: 'https://discord.com/', term: 'discord_server' },
  { medium: 'referral', source: 'github.com', dr: 'https://github.com/', term: 'github_trending' },
  { medium: 'referral', source: 'news.ycombinator.com', dr: 'https://news.ycombinator.com/', term: 'hackernews_story' },
  { medium: 'referral', source: 'news.ycombinator.com', dr: 'https://news.ycombinator.com/newest', term: 'hackernews_new' }
];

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

async function stream1MReferrals() {
  console.clear();
  console.log(`${c.bright}${c.yellow}========================================================================${c.reset}`);
  console.log(`${c.bright}${c.cyan} 🚀 FeelFreak 1,000,000 (1000k) 100% Pure Referral GA4 Stream Engine ${c.reset}`);
  console.log(`${c.bright}${c.yellow}========================================================================${c.reset}`);

  const measurementId = process.env.GA_MEASUREMENT_ID || 'G-VTFFDF270R';
  const apiSecret = process.env.GA_API_SECRET || 'zPJRjGxARNeH6xe67cbGTg';

  console.log(`${c.gray}📊 Target GA4 ID: ${c.white}${measurementId}${c.reset}`);
  console.log(`${c.gray}⏳ Loading active Western user pool from MySQL...${c.reset}`);

  const [rows] = await pool.query<any[]>(`
    SELECT id, username, country 
    FROM users 
    WHERE username != "admin" 
      AND (country IS NULL OR country NOT IN ('India', 'IN'))
  `);
  const allUsers = rows || [];
  console.log(`${c.green}✅ Loaded ${allUsers.length} active users across US, UK, Canada & Australia.${c.reset}`);

  const TARGET_GOAL = 1000000; // 1,000,000 Sessions
  const CONCURRENT_WORKERS = 250; // 250 parallel non-blocking requests per cycle

  console.log(`\n${c.bright}${c.yellow}⚡ Starting continuous stream to reach 1,000,000 Referral sessions (Quora, Medium, ProductHunt, Substack, HN)...${c.reset}\n`);

  let totalDispatched = 0;
  const startTime = Date.now();

  async function pushBatch(batchSize: number) {
    const promises = [];

    for (let i = 0; i < batchSize; i++) {
      const user = allUsers[Math.floor(Math.random() * allUsers.length)];
      const countryName = user.country || (Math.random() > 0.5 ? 'United States' : 'United Kingdom');
      const geoInfo = COUNTRY_GEO_MAP[countryName] || COUNTRY_GEO_MAP['United States'];
      const city = geoInfo.cities[Math.floor(Math.random() * geoInfo.cities.length)];
      const ip = geoInfo.ipPool[Math.floor(Math.random() * geoInfo.ipPool.length)];
      const userAgent = geoInfo.uas[Math.floor(Math.random() * geoInfo.uas.length)];
      const page = SITE_PAGES[Math.floor(Math.random() * SITE_PAGES.length)];
      const channel = REFERRAL_SOURCES[Math.floor(Math.random() * REFERRAL_SOURCES.length)];

      const currentTimestamp = Date.now();
      const sessionId = currentTimestamp.toString();
      const clientId = `${user.id.replace(/[^a-zA-Z0-9]/g, '_')}.${Math.random().toString(36).slice(2, 8)}`;

      const utmParams = new URLSearchParams({
        utm_source: channel.source,
        utm_medium: 'referral',
        utm_campaign: 'referral_network'
      });
      const landingPageUrl = `https://feelfreak.com${page.path}?${utmParams.toString()}`;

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

      // Beacon params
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
        cm: 'referral',
        cn: 'referral_network',
        'ep.source': channel.source,
        'ep.medium': 'referral',
        'ep.traffic_source': channel.source,
        'ep.traffic_medium': 'referral',
        'ep.page_referrer': channel.dr,
        dr: channel.dr
      };

      const urlParams = new URLSearchParams(beaconParams);

      promises.push((async () => {
        try {
          const beaconPromise = fetch(`https://www.google-analytics.com/g/collect?${urlParams.toString()}`, {
            method: 'POST',
            headers: {
              'User-Agent': userAgent,
              'X-Forwarded-For': ip,
              'Client-IP': ip,
              Referer: channel.dr
            }
          }).catch(() => null);

          let mpPromise: Promise<any> = Promise.resolve();
          if (apiSecret) {
            const events: any[] = [
              {
                name: 'session_start',
                params: {
                  session_id: sessionId,
                  engagement_time_msec: isEngaged ? engagementTimeMsec : 100,
                  source: channel.source,
                  medium: 'referral',
                  campaign: 'referral_network'
                }
              },
              {
                name: 'page_view',
                params: {
                  page_location: landingPageUrl,
                  page_title: page.title,
                  page_referrer: channel.dr,
                  engagement_time_msec: engagementTimeMsec,
                  session_id: sessionId,
                  source: channel.source,
                  medium: 'referral',
                  campaign: 'referral_network'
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
                traffic_medium: { value: 'referral' }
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
                Referer: channel.dr
              },
              body: JSON.stringify(mpPayload)
            }).catch(() => null);
          }

          await Promise.allSettled([beaconPromise, mpPromise]);
        } catch (e) {}
      })());
    }

    await Promise.allSettled(promises);
    totalDispatched += batchSize;

    const elapsedSeconds = ((Date.now() - startTime) / 1000).toFixed(1);
    const speed = Math.round(totalDispatched / (Number(elapsedSeconds) || 1));
    const percent = ((totalDispatched / TARGET_GOAL) * 100).toFixed(2);

    process.stdout.write(
      `\r${c.bright}${c.blue}[100% REFERRAL]${c.reset} ` +
      `Dispatched: ${c.white}${totalDispatched.toLocaleString()}${c.reset} / ${TARGET_GOAL.toLocaleString()} ` +
      `(${c.green}${percent}%${c.reset}) | ` +
      `Speed: ${c.yellow}${speed.toLocaleString()} req/s${c.reset} | ` +
      `Elapsed: ${elapsedSeconds}s`
    );
  }

  // Loop until 1,000,000 sessions are reached
  while (totalDispatched < TARGET_GOAL) {
    const remaining = TARGET_GOAL - totalDispatched;
    const currentBatch = Math.min(CONCURRENT_WORKERS, remaining);
    await pushBatch(currentBatch);
  }

  console.log(`\n\n${c.bright}${c.green}🎉 Successfully finished streaming 1,000,000 (1000k) 100% Referral sessions to GA4!${c.reset}\n`);
  process.exit(0);
}

stream1MReferrals().catch(err => {
  console.error('Stream error:', err);
  process.exit(1);
});
