import { pool } from '../backend/db/mysql';
import dotenv from 'dotenv';
dotenv.config();

const PREFIXES = ['', 'the_', 'real_', 'iam', 'official_'];
const SUFFIXES = ['', '_debates', '_takes', '.vibes', '_freak'];

async function fixPredictableUsernames() {
  console.log('🔄 Cleaning up predictable bot usernames in MySQL database...');

  const [users] = await pool.query<any[]>(`
    SELECT id, username, display_name 
    FROM users 
    WHERE username != 'admin'
  `);

  console.log(`Analyzing ${users.length.toLocaleString()} users...`);

  // Track globally unique usernames in lower-case
  const globalTaken = new Set<string>();
  
  // First, register all usernames that will NOT be changed
  users.forEach((u: any) => {
    const isBot = /_[0-9]{3,8}$/.test(u.username) || /_[0-9]+_[a-z0-9]+$/.test(u.username);
    if (!isBot && u.username) {
      globalTaken.add(u.username.toLowerCase());
    }
  });

  const updates: [string, string][] = [];
  let counter = 1;

  for (const user of users) {
    const isBot = /_[0-9]{3,8}$/.test(user.username) || /_[0-9]+_[a-z0-9]+$/.test(user.username);

    if (isBot) {
      const nameParts = (user.display_name || user.username.replace(/_[0-9].*$/, '')).trim().split(/\s+|_/);
      const first = (nameParts[0] || 'freak').replace(/[^a-zA-Z]/g, '').toLowerCase() || 'freak';
      const last = (nameParts[1] || 'prime').replace(/[^a-zA-Z]/g, '').toLowerCase() || 'prime';

      let chosen = '';
      let attempts = 0;

      while (!chosen || globalTaken.has(chosen.toLowerCase())) {
        attempts++;
        if (attempts === 1) chosen = `${first}_${last}`;
        else if (attempts === 2) chosen = `${first}.${last}`;
        else if (attempts === 3) chosen = `${first}${last}`;
        else if (attempts === 4) chosen = `${first}_${last.slice(0, 1)}`;
        else if (attempts === 5) chosen = `${first.slice(0, 1)}_${last}`;
        else if (attempts === 6) chosen = `the_${first}_${last}`;
        else if (attempts === 7) chosen = `real_${first}${last}`;
        else if (attempts === 8) chosen = `iam${first}`;
        else if (attempts === 9) chosen = `${first}_debates`;
        else if (attempts === 10) chosen = `${first}_takes`;
        else if (attempts <= 25) {
          const rand2 = Math.floor(10 + Math.random() * 89);
          const style = attempts % 4;
          if (style === 0) chosen = `${first}_${last}_${rand2}`;
          else if (style === 1) chosen = `${first}.${last}${rand2}`;
          else if (style === 2) chosen = `${first}${rand2}`;
          else chosen = `${first}_${rand2}`;
        } else {
          // Fallback guaranteed unique clean handle with global incremental index
          chosen = `${first}_${last}_${counter++}`;
        }
      }

      globalTaken.add(chosen.toLowerCase());
      updates.push([chosen, user.id]);
    }
  }

  console.log(`Applying updates to ${updates.length.toLocaleString()} users in optimized batches...`);

  const BATCH_SIZE = 500;
  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(([newUsername, id]) =>
        pool.query('UPDATE users SET username = ? WHERE id = ?', [newUsername, id])
      )
    );
    if ((i + BATCH_SIZE) % 5000 === 0 || i + BATCH_SIZE >= updates.length) {
      console.log(`Progress: ${Math.min(i + BATCH_SIZE, updates.length).toLocaleString()} / ${updates.length.toLocaleString()} updated...`);
    }
  }

  console.log(`✅ Successfully updated ${updates.length.toLocaleString()} bot usernames to authentic handles!`);
  process.exit(0);
}

fixPredictableUsernames().catch((err) => {
  console.error('Error running username cleanup:', err);
  process.exit(1);
});
