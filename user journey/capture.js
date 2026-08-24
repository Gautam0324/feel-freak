const puppeteer = require('puppeteer');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUT_DIR = __dirname;

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function capture(page, filename, label) {
  await wait(2500);
  const filepath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage: false });
  console.log(`✅ [${label}] → ${filename}`);
  return filepath;
}

async function tryClick(page, selectors) {
  for (const sel of selectors) {
    try {
      const el = await page.$(sel);
      if (el) {
        const box = await el.boundingBox();
        if (box) {
          await el.click();
          return true;
        }
      }
    } catch {}
  }
  // Try text-based XPath
  for (const sel of selectors) {
    if (sel.startsWith('text=')) {
      const text = sel.replace('text=', '');
      try {
        await page.evaluate((t) => {
          const all = Array.from(document.querySelectorAll('button, a, li, span, div'));
          const match = all.find(el => el.textContent && el.textContent.trim().includes(t));
          if (match) match.click();
        }, text);
        return true;
      } catch {}
    }
  }
  return false;
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const results = [];

  // STEP 1 – Freak HQ / Home
  console.log('\n📸 Step 1 – Freak HQ Home');
  await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 15000 });
  results.push(await capture(page, '01_freak_hq.png', 'Freak HQ'));

  // Go back to home for nav clicks
  await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 15000 });
  await wait(1500);

  // STEP 2 – Hot Takes
  console.log('\n📸 Step 2 – Hot Takes');
  await tryClick(page, ['text=Hot Takes', 'text=Hot', 'a[href*="hot"]']);
  results.push(await capture(page, '02_hot_takes.png', 'Hot Takes'));

  // STEP 3 – Debates
  console.log('\n📸 Step 3 – Debates');
  await tryClick(page, ['text=Debates', 'text=Debate', 'a[href*="debate"]']);
  results.push(await capture(page, '03_debates.png', 'Debates'));

  // STEP 4 – Create Post
  console.log('\n📸 Step 4 – Create Post');
  await tryClick(page, ['text=Create', 'text=Post', 'text=Write', 'text=New Post', 'button[aria-label*="create"]']);
  results.push(await capture(page, '04_create_post.png', 'Create Post'));
  try { await page.keyboard.press('Escape'); } catch {}
  await wait(500);

  // STEP 5 – Leaderboard
  console.log('\n📸 Step 5 – Leaderboard');
  await tryClick(page, ['text=Leaderboard', 'text=Leaders', 'a[href*="leaderboard"]']);
  results.push(await capture(page, '05_leaderboard.png', 'Leaderboard'));

  // STEP 6 – Profile
  console.log('\n📸 Step 6 – Profile');
  await tryClick(page, ['text=Profile', 'a[href*="profile"]', '[aria-label*="profile"]', 'img[alt*="avatar"]']);
  results.push(await capture(page, '06_profile.png', 'Profile'));

  // STEP 7 – Notifications
  console.log('\n📸 Step 7 – Notifications');
  await tryClick(page, ['text=Notifications', 'text=Notification', 'a[href*="notif"]', '[aria-label*="bell"]']);
  results.push(await capture(page, '07_notifications.png', 'Notifications'));

  // STEP 8 – 1v1 Battle
  console.log('\n📸 Step 8 – 1v1 Battle');
  await tryClick(page, ['text=1v1', 'text=Battle', 'a[href*="battle"]']);
  results.push(await capture(page, '08_1v1_battle.png', '1v1 Battle'));

  // STEP 9 – Communities
  console.log('\n📸 Step 9 – Communities');
  await tryClick(page, ['text=Communities', 'text=Community', 'text=Discover', 'a[href*="communit"]']);
  results.push(await capture(page, '09_communities.png', 'Communities'));

  // STEP 10 - Predictions
  console.log('\n📸 Step 10 – Predictions / Hot Take detail');
  await tryClick(page, ['text=Predictions', 'text=Prediction', 'a[href*="predict"]']);
  results.push(await capture(page, '10_predictions.png', 'Predictions'));

  await browser.close();

  console.log('\n\n✅ All screenshots captured:');
  results.forEach(p => console.log('  -', p));
})();
