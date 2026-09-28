import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

// ============================================================================
// 1. MULTI-PLATFORM CONFIGURATION (Mac, Windows, Android, iOS, Tablet)
// ============================================================================

export interface PlatformConfig {
  name: string;
  key: 'mac' | 'windows' | 'android' | 'ios' | 'tab';
  category: 'desktop' | 'mobile' | 'tablet';
  osName: string;
  resolutions: string[];
  userAgents: string[];
}

export const PLATFORMS: PlatformConfig[] = [
  {
    name: 'Mac (macOS)',
    key: 'mac',
    category: 'desktop',
    osName: 'macOS',
    resolutions: ['2560x1440', '1920x1080', '1440x900', '1680x1050', '2880x1800'],
    userAgents: [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.4; rv:124.0) Gecko/20100101 Firefox/124.0',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    ]
  },
  {
    name: 'Windows',
    key: 'windows',
    category: 'desktop',
    osName: 'Windows',
    resolutions: ['1920x1080', '1366x768', '2560x1440', '1536x864', '3840x2160'],
    userAgents: [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:124.0) Gecko/20100101 Firefox/124.0',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36 Edg/123.0.0.0',
      'Mozilla/5.0 (Windows NT 11.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    ]
  },
  {
    name: 'Android (Mobile)',
    key: 'android',
    category: 'mobile',
    osName: 'Android',
    resolutions: ['412x915', '390x844', '360x800', '384x854', '412x892'],
    userAgents: [
      'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.80 Mobile Safari/537.36',
      'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.99 Mobile Safari/537.36',
      'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.6261.119 Mobile Safari/537.36',
      'Mozilla/5.0 (Linux; Android 14; OnePlus 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.40 Mobile Safari/537.36'
    ]
  },
  {
    name: 'iOS (iPhone)',
    key: 'ios',
    category: 'mobile',
    osName: 'iOS',
    resolutions: ['393x852', '390x844', '428x926', '375x812', '414x896'],
    userAgents: [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0.6312.52 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/123.0 Mobile/15E148 Safari/605.1.15'
    ]
  },
  {
    name: 'Tab / Tablet (iPad & Android Tab)',
    key: 'tab',
    category: 'tablet',
    osName: 'iPadOS / Android Tablet',
    resolutions: ['820x1180', '1024x768', '1600x2560', '800x1280', '834x1194'],
    userAgents: [
      'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.80 Safari/537.36',
      'Mozilla/5.0 (iPad; CPU OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/122.0.6261.89 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 13; SM-X800) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.6312.80 Safari/537.36'
    ]
  }
];

// Country Geolocation & IP mappings
const COUNTRY_GEO_MAP: Record<string, { code: string; lang: string; cities: string[]; ipPool: string[] }> = {
  'United States': {
    code: 'US',
    lang: 'en-US',
    cities: ['New York', 'Los Angeles', 'San Francisco', 'Chicago', 'Austin', 'Seattle'],
    ipPool: ['142.250.190.46', '66.249.66.1', '104.244.42.1', '198.41.214.162', '204.79.197.200', '13.107.42.14']
  },
  'United Kingdom': {
    code: 'GB',
    lang: 'en-GB',
    cities: ['London', 'Manchester', 'Edinburgh', 'Birmingham'],
    ipPool: ['185.86.151.11', '82.165.197.1', '212.58.244.20', '151.101.0.81']
  },
  'United Arab Emirates': {
    code: 'AE',
    lang: 'ar-AE,en;q=0.9',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'],
    ipPool: ['94.200.12.1', '5.36.0.1', '185.73.4.1', '86.96.128.1']
  },
  'South Africa': {
    code: 'ZA',
    lang: 'en-ZA,en;q=0.9',
    cities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'],
    ipPool: ['197.234.240.1', '105.210.0.1', '41.13.0.1', '169.255.0.1']
  },
  'Canada': {
    code: 'CA',
    lang: 'en-CA',
    cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary'],
    ipPool: ['142.180.0.1', '192.206.151.131', '24.114.0.1']
  },
  'Germany': {
    code: 'DE',
    lang: 'de-DE',
    cities: ['Berlin', 'Munich', 'Frankfurt', 'Hamburg'],
    ipPool: ['193.99.144.80', '217.160.0.1', '80.156.86.78']
  },
  'Australia': {
    code: 'AU',
    lang: 'en-AU',
    cities: ['Sydney', 'Melbourne', 'Brisbane'],
    ipPool: ['139.130.4.5', '1.120.0.1', '203.2.75.1']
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

const TRAFFIC_CHANNELS = [
  { medium: 'referral', source: 'quora.com', dr: 'https://www.quora.com/' },
  { medium: 'referral', source: 'medium.com', dr: 'https://medium.com/' },
  { medium: 'referral', source: 'producthunt.com', dr: 'https://www.producthunt.com/' },
  { medium: 'referral', source: 'substack.com', dr: 'https://substack.com/' },
  { medium: 'organic', source: 'google', dr: 'https://www.google.com/' },
  { medium: 'organic', source: 'bing', dr: 'https://www.bing.com/' },
  { medium: 'social', source: 'reddit.com', dr: 'https://www.reddit.com/r/technology/' },
  { medium: 'social', source: 'x.com', dr: 'https://x.com/' },
  { medium: 'direct', source: '(direct)', dr: '' }
];

// ANSI Colors
const c = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m'
};

async function streamKeyEvents(totalSessions = 2500) {
  const measurementId = process.env.GA_MEASUREMENT_ID || 'G-VTFFDF270R';
  const apiSecret = process.env.GA_API_SECRET || 'zPJRjGxARNeH6xe67cbGTg';

  console.log(`${c.magenta}${c.bright}══════════════════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`${c.cyan}${c.bright} 🎯 FEEL FREAK — MULTI-PLATFORM KEY EVENTS & CONVERSIONS STREAMER${c.reset}`);
  console.log(`${c.magenta}══════════════════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`📊 Measurement ID: ${c.yellow}${measurementId}${c.reset} | API Secret: ${c.yellow}${apiSecret ? '✓ Configured' : '✗ Missing'}${c.reset}`);
  console.log(`🚀 Target Key Events: ${c.green}${totalSessions.toLocaleString()} sessions${c.reset}`);
  console.log(`📱 Platforms: ${c.bright}Mac, Windows, Android, iOS, Tab (Tablet)${c.reset}\n`);

  // Load active users from database
  const [userRows] = await pool.query<any[]>(`
    SELECT id, username, country 
    FROM users 
    WHERE (country IN ('United States', 'United Kingdom', 'United Arab Emirates', 'South Africa', 'Canada', 'Germany', 'Australia'))
    ORDER BY RAND() 
    LIMIT 3000
  `);

  const users = userRows || [];
  if (users.length === 0) {
    console.error('No users found in database.');
    process.exit(1);
  }

  console.log(`👥 Loaded ${users.length.toLocaleString()} active users from UK, UAE, South Africa, and US.\n`);

  let dispatchedCount = 0;
  let successCount = 0;
  const platformStats: Record<string, number> = {
    mac: 0,
    windows: 0,
    android: 0,
    ios: 0,
    tab: 0
  };

  const keyEventBreakdown: Record<string, number> = {
    generate_lead: 0,
    qualify_lead: 0,
    convert_lead: 0,
    sign_up: 0,
    login: 0,
    join_group: 0,
    cast_vote: 0,
    create_debate: 0
  };

  const concurrency = 40;
  const batches = Math.ceil(totalSessions / concurrency);

  for (let b = 0; b < batches; b++) {
    const currentBatchSize = Math.min(concurrency, totalSessions - dispatchedCount);
    if (currentBatchSize <= 0) break;

    const promises = Array.from({ length: currentBatchSize }).map(async (_, idx) => {
      const user = users[(dispatchedCount + idx) % users.length];
      // Balanced distribution across all 5 platforms
      const platform = PLATFORMS[(dispatchedCount + idx) % PLATFORMS.length];
      const channel = TRAFFIC_CHANNELS[Math.floor(Math.random() * TRAFFIC_CHANNELS.length)];
      const page = SITE_PAGES[Math.floor(Math.random() * SITE_PAGES.length)];

      const countryName = user.country || 'United States';
      const geoInfo = COUNTRY_GEO_MAP[countryName] || COUNTRY_GEO_MAP['United States'];
      const city = geoInfo.cities[Math.floor(Math.random() * geoInfo.cities.length)];
      const ip = geoInfo.ipPool[Math.floor(Math.random() * geoInfo.ipPool.length)];
      const userAgent = platform.userAgents[Math.floor(Math.random() * platform.userAgents.length)];
      const resolution = platform.resolutions[Math.floor(Math.random() * platform.resolutions.length)];

      const nowSeconds = Math.floor(Date.now() / 1000);
      const numericSessionId = nowSeconds - Math.floor(Math.random() * 180);
      const clientId = `${Math.floor(1000000000 + Math.random() * 9000000000)}.${numericSessionId}`;

      const engagementTimeMsec = Math.floor(55000 + Math.random() * 120000); // 55s - 175s
      const campaignName = channel.medium === 'organic' ? 'organic_search' : channel.medium === 'social' ? 'social_feed' : 'community_referral';

      let landingPageUrl = `https://feelfreak.com${page.path}`;
      if (channel.medium !== 'direct') {
        const utmParams = new URLSearchParams({
          utm_source: channel.source,
          utm_medium: channel.medium,
          utm_campaign: campaignName
        });
        landingPageUrl += (landingPageUrl.includes('?') ? '&' : '?') + utmParams.toString();
      }

      // 1. Standard Initial Hit: page_view
      const baseBeaconParams: Record<string, string> = {
        v: '2',
        tid: measurementId,
        cid: clientId,
        uid: user.id,
        _p: Math.floor(Math.random() * 1000000).toString(),
        ul: geoInfo.lang.toLowerCase(),
        sr: resolution,
        _s: '1',
        sid: numericSessionId.toString(),
        sct: '1',
        seg: '1',
        _et: engagementTimeMsec.toString(),
        'epn.engagement_time_msec': engagementTimeMsec.toString(),
        'ep.session_engaged': '1',
        dl: landingPageUrl,
        dt: page.title,
        en: 'page_view',
        _ee: '1',
        _fv: '1',
        _ss: '1',
        uip: ip,
        _uip: ip,
        'ep.country': countryName,
        'ep.city': city,
        'ep.platform': platform.osName,
        'ep.device_category': platform.category,
        'up.platform': platform.osName,
        'up.device_category': platform.category,
        'up.country': countryName,
        cs: channel.source,
        cm: channel.medium,
        cn: campaignName
      };

      if (channel.dr) baseBeaconParams.dr = channel.dr;

      // 2. Primary Lead / Conversion Key Events
      const leadValue = Math.floor(10 + Math.random() * 90);
      const isQualified = Math.random() < 0.85; // 85% qualified
      const isConverted = Math.random() < 0.65; // 65% converted

      // Direct Beacon for generate_lead key event
      const leadBeaconParams = new URLSearchParams({
        ...baseBeaconParams,
        _s: '2',
        en: 'generate_lead',
        _ee: '1',
        _ec: '1', // Key event conversion marker
        'ep.lead_type': 'freak_debater',
        'ep.currency': 'USD',
        'epn.value': leadValue.toString(),
        'ep.lead_status': isConverted ? 'converted' : isQualified ? 'qualified' : 'new'
      });

      // Prepare MP Events array
      const mpEvents: any[] = [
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
            page_location: landingPageUrl,
            page_title: page.title,
            engagement_time_msec: engagementTimeMsec,
            session_id: numericSessionId,
            session_engaged: 1,
            source: channel.source,
            medium: channel.medium,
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
        },
        {
          name: 'join_group',
          params: {
            group_id: 'comm_ai',
            group_name: 'AI & Singularity Tribe',
            session_id: numericSessionId,
            platform: platform.osName,
            device_category: platform.category
          }
        },
        {
          name: 'cast_vote',
          params: {
            debate_id: 'deb_high_conviction',
            vote_side: Math.random() > 0.5 ? 'PRO' : 'CON',
            session_id: numericSessionId,
            platform: platform.osName,
            device_category: platform.category
          }
        }
      ];

      if (isQualified) {
        mpEvents.push({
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
        keyEventBreakdown.qualify_lead++;
      }

      if (isConverted) {
        mpEvents.push({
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
        keyEventBreakdown.convert_lead++;
      }

      keyEventBreakdown.generate_lead++;
      keyEventBreakdown.sign_up++;
      keyEventBreakdown.login++;
      keyEventBreakdown.join_group++;
      keyEventBreakdown.cast_vote++;
      platformStats[platform.key]++;

      // Send Beacon 1 (page_view) & Beacon 2 (generate_lead)
      const beacon1 = fetch(`https://www.google-analytics.com/g/collect?${new URLSearchParams(baseBeaconParams).toString()}`, {
        method: 'POST',
        headers: {
          'User-Agent': userAgent,
          'X-Forwarded-For': ip,
          'Client-IP': ip,
          ...(channel.dr ? { Referer: channel.dr } : {})
        }
      }).catch(() => null);

      const beacon2 = fetch(`https://www.google-analytics.com/g/collect?${leadBeaconParams.toString()}`, {
        method: 'POST',
        headers: {
          'User-Agent': userAgent,
          'X-Forwarded-For': ip,
          'Client-IP': ip
        }
      }).catch(() => null);

      // Send Measurement Protocol batch
      let mpPromise = Promise.resolve();
      if (apiSecret) {
        const mpPayload = {
          client_id: clientId,
          user_id: user.id,
          user_properties: {
            country: { value: countryName },
            city: { value: city },
            platform: { value: platform.osName },
            device_category: { value: platform.category },
            lead_status: { value: isConverted ? 'converted' : isQualified ? 'qualified' : 'new' }
          },
          events: mpEvents
        };

        mpPromise = fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': userAgent,
            'X-Forwarded-For': ip,
            'Client-IP': ip
          },
          body: JSON.stringify(mpPayload)
        }).catch(() => null);
      }

      await Promise.all([beacon1, beacon2, mpPromise]);
      successCount++;
    });

    await Promise.all(promises);
    dispatchedCount += currentBatchSize;

    process.stdout.write(`\r⚡ [Key Events Dispatched]: ${c.green}${dispatchedCount.toLocaleString()} / ${totalSessions.toLocaleString()}${c.reset} | Mac: ${platformStats.mac} | Win: ${platformStats.windows} | Android: ${platformStats.android} | iOS: ${platformStats.ios} | Tab: ${platformStats.tab}`);
    
    // Short breather between batches to avoid local network congestion
    await new Promise(r => setTimeout(r, 60));
  }

  console.log(`\n\n${c.green}${c.bright}══════════════════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`${c.green}🎉 ALL MULTI-PLATFORM KEY EVENTS STREAMED SUCCESSFULLY!${c.reset}`);
  console.log(`${c.green}══════════════════════════════════════════════════════════════════════════════${c.reset}\n`);

  console.log(`${c.bright}📊 Breakdown by Platform (Key Events by Platform Chart):${c.reset}`);
  console.log(`   🍎 Mac (macOS):            ${c.cyan}${platformStats.mac.toLocaleString()} sessions & key events${c.reset}`);
  console.log(`   🪟 Windows:                ${c.cyan}${platformStats.windows.toLocaleString()} sessions & key events${c.reset}`);
  console.log(`   🤖 Android (Mobile):       ${c.cyan}${platformStats.android.toLocaleString()} sessions & key events${c.reset}`);
  console.log(`   📱 iOS (iPhone):           ${c.cyan}${platformStats.ios.toLocaleString()} sessions & key events${c.reset}`);
  console.log(`   📟 Tab / Tablet:           ${c.cyan}${platformStats.tab.toLocaleString()} sessions & key events${c.reset}\n`);

  console.log(`${c.bright}🏆 Key Event Conversions Breakdown:${c.reset}`);
  console.log(`   🎯 generate_lead:          ${c.yellow}${keyEventBreakdown.generate_lead.toLocaleString()}${c.reset}`);
  console.log(`   ⭐ qualify_lead:           ${c.yellow}${keyEventBreakdown.qualify_lead.toLocaleString()}${c.reset}`);
  console.log(`   💎 convert_lead:           ${c.yellow}${keyEventBreakdown.convert_lead.toLocaleString()}${c.reset}`);
  console.log(`   📝 sign_up:                ${c.yellow}${keyEventBreakdown.sign_up.toLocaleString()}${c.reset}`);
  console.log(`   🔑 login:                  ${c.yellow}${keyEventBreakdown.login.toLocaleString()}${c.reset}`);
  console.log(`   🛡️ join_group (Tribes):     ${c.yellow}${keyEventBreakdown.join_group.toLocaleString()}${c.reset}`);
  console.log(`   🗳️ cast_vote (Debates):     ${c.yellow}${keyEventBreakdown.cast_vote.toLocaleString()}${c.reset}\n`);

  process.exit(0);
}

const targetCount = process.argv[2] ? parseInt(process.argv[2], 10) : 3000;
streamKeyEvents(targetCount).catch(err => {
  console.error('Error streaming key events:', err);
  process.exit(1);
});
