import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const schemaQueries = [
  // 1. Users table
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(150) NOT NULL,
    freak_id VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    avatar TEXT,
    bio TEXT,
    role ENUM('FREAK', 'MONITOR', 'CAPTAIN', 'MODERATOR', 'ADMIN') DEFAULT 'FREAK',
    title VARCHAR(100) DEFAULT 'Rookie Freak',
    frame VARCHAR(100) DEFAULT 'bronze',
    level INT DEFAULT 1,
    fp INT DEFAULT 0,
    total_fp_earned INT DEFAULT 0,
    reputation INT DEFAULT 100,
    global_rank INT DEFAULT 0,
    rank_delta INT DEFAULT 0,
    streak_days INT DEFAULT 0,
    last_active_date VARCHAR(50),
    joined_at VARCHAR(50),
    interests JSON,
    favorite_community_id VARCHAR(64),
    stats JSON,
    achievements JSON,
    following_user_ids JSON,
    following_community_ids JSON,
    bookmarked_ids JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_fp (fp),
    INDEX idx_level (level),
    INDEX idx_role (role),
    INDEX idx_country (country),
    INDEX idx_rank_delta (rank_delta),
    INDEX idx_global_rank (global_rank)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 2. Communities table
  `CREATE TABLE IF NOT EXISTS communities (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL UNIQUE,
    tagline VARCHAR(255),
    description TEXT,
    icon VARCHAR(255),
    banner TEXT,
    category VARCHAR(100),
    member_count INT DEFAULT 0,
    captain_id VARCHAR(64),
    monitor_ids JSON,
    today_question_id VARCHAR(64),
    active_debate_count INT DEFAULT 0,
    total_fp_generated INT DEFAULT 0,
    rules JSON,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 3. Questions table
  `CREATE TABLE IF NOT EXISTS questions (
    id VARCHAR(64) PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    community_id VARCHAR(64) NOT NULL,
    community_name VARCHAR(150),
    community_icon VARCHAR(255),
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    category VARCHAR(100),
    votes_yes INT DEFAULT 0,
    votes_no INT DEFAULT 0,
    total_votes INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    is_daily_global BOOLEAN DEFAULT FALSE,
    is_daily_community BOOLEAN DEFAULT FALSE,
    tags JSON,
    options JSON,
    slug VARCHAR(255),
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_community (community_id),
    INDEX idx_author (author_id),
    INDEX idx_questions_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 4. Debates table
  `CREATE TABLE IF NOT EXISTS debates (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(255),
    title TEXT NOT NULL,
    description TEXT,
    community_id VARCHAR(64) NOT NULL,
    community_name VARCHAR(150),
    community_icon VARCHAR(255),
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    side_a TEXT NOT NULL,
    side_b TEXT NOT NULL,
    votes_a INT DEFAULT 0,
    votes_b INT DEFAULT 0,
    total_votes INT DEFAULT 0,
    verdict JSON,
    status ENUM('ACTIVE', 'RESOLVED', 'LOCKED') DEFAULT 'ACTIVE',
    comments_count INT DEFAULT 0,
    category VARCHAR(100),
    fp_reward INT DEFAULT 100,
    ends_at VARCHAR(50),
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_community (community_id),
    INDEX idx_status (status),
    INDEX idx_debates_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 5. Debate Arguments table
  `CREATE TABLE IF NOT EXISTS debate_arguments (
    id VARCHAR(64) PRIMARY KEY,
    debate_id VARCHAR(64) NOT NULL,
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    side VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    upvotes INT DEFAULT 0,
    downvotes INT DEFAULT 0,
    is_strongest BOOLEAN DEFAULT FALSE,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_debate (debate_id),
    INDEX idx_author (author_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 6. Hot Takes table
  `CREATE TABLE IF NOT EXISTS hot_takes (
    id VARCHAR(64) PRIMARY KEY,
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    author_level INT DEFAULT 1,
    content TEXT NOT NULL,
    topic VARCHAR(100),
    reactions_agree INT DEFAULT 0,
    reactions_maybe INT DEFAULT 0,
    reactions_disagree INT DEFAULT 0,
    reactions JSON,
    comments_count INT DEFAULT 0,
    fp_earned INT DEFAULT 0,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_author (author_id),
    INDEX idx_topic (topic)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 7. Predictions table
  `CREATE TABLE IF NOT EXISTS predictions (
    id VARCHAR(64) PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category VARCHAR(100),
    closes_at VARCHAR(50),
    resolution_date VARCHAR(50),
    options JSON NOT NULL,
    total_pool_fp INT DEFAULT 0,
    status ENUM('OPEN', 'LOCKED', 'RESOLVED') DEFAULT 'OPEN',
    winning_option_id VARCHAR(64),
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 8. Freak Battles table
  `CREATE TABLE IF NOT EXISTS freak_battles (
    id VARCHAR(64) PRIMARY KEY,
    topic TEXT NOT NULL,
    user_a JSON NOT NULL,
    user_b JSON NOT NULL,
    status ENUM('UPCOMING', 'LIVE', 'FINISHED') DEFAULT 'UPCOMING',
    current_round INT DEFAULT 1,
    total_rounds INT DEFAULT 3,
    spectator_count INT DEFAULT 0,
    winner VARCHAR(50),
    ends_in_seconds INT DEFAULT 0,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 9. Achievements table
  `CREATE TABLE IF NOT EXISTS achievements (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(255) NOT NULL,
    rarity ENUM('COMMON', 'RARE', 'EPIC', 'LEGENDARY') DEFAULT 'COMMON',
    category ENUM('DEBATE', 'COMMUNITY', 'PREDICTION', 'STREAK', 'REPUTATION') DEFAULT 'DEBATE',
    fp_reward INT DEFAULT 0,
    unlock_condition TEXT,
    is_secret BOOLEAN DEFAULT FALSE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 10. XP Transactions table
  `CREATE TABLE IF NOT EXISTS xp_transactions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    amount INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 11. Notifications table
  `CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    link TEXT,
    \`read\` BOOLEAN DEFAULT FALSE,
    meta JSON,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 12. Comments table
  `CREATE TABLE IF NOT EXISTS comments (
    id VARCHAR(64) PRIMARY KEY,
    target_type ENUM('QUESTION', 'DEBATE', 'HOT_TAKE', 'BATTLE') NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    author_level INT DEFAULT 1,
    content TEXT NOT NULL,
    upvotes INT DEFAULT 0,
    downvotes INT DEFAULT 0,
    reply_to_id VARCHAR(64),
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_target (target_type, target_id),
    INDEX idx_author (author_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 13. Daily Missions table
  `CREATE TABLE IF NOT EXISTS daily_missions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    reward_fp INT DEFAULT 0,
    progress INT DEFAULT 0,
    target INT DEFAULT 1,
    is_completed BOOLEAN DEFAULT FALSE,
    claimed BOOLEAN DEFAULT FALSE,
    type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 14. Chat Messages table
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id VARCHAR(64) PRIMARY KEY,
    room_type ENUM('BATTLE', 'COMMUNITY', 'GLOBAL') NOT NULL,
    room_id VARCHAR(64) NOT NULL,
    author_id VARCHAR(64) NOT NULL,
    author_username VARCHAR(100),
    author_avatar TEXT,
    author_role VARCHAR(50) DEFAULT 'FREAK',
    author_level INT DEFAULT 1,
    content TEXT NOT NULL,
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_room (room_type, room_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 15. Moderation Reports table
  `CREATE TABLE IF NOT EXISTS moderation_reports (
    id VARCHAR(64) PRIMARY KEY,
    target_type ENUM('COMMENT', 'HOT_TAKE', 'DEBATE', 'USER') NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    reporter_username VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('PENDING', 'RESOLVED', 'DISMISSED') DEFAULT 'PENDING',
    created_at VARCHAR(50),
    created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 16. User Votes & Interactions tracking table
  `CREATE TABLE IF NOT EXISTS user_interactions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    target_type ENUM('QUESTION_VOTE', 'DEBATE_VOTE', 'HOT_TAKE_REACTION', 'PREDICTION_ENTRY', 'COMMENT_VOTE', 'ARGUMENT_VOTE', 'BATTLE_VOTE') NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    action_value VARCHAR(100) NOT NULL,
    meta JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_target (user_id, target_type, target_id),
    INDEX idx_user (user_id),
    INDEX idx_target (target_type, target_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 17. User Tutorial Status table (1 = tutorial required for new user, 0 = completed/existing user)
  `CREATE TABLE IF NOT EXISTS user_tutorial_status (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE,
    tutorial_required TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_uts_user_id (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 18. Coupons table
  `CREATE TABLE IF NOT EXISTS coupons (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    code VARCHAR(100) NOT NULL,
    cost_fp INT NOT NULL DEFAULT 100,
    discount_value VARCHAR(100) NOT NULL,
    category VARCHAR(50) DEFAULT 'DISCOUNT',
    icon VARCHAR(255) DEFAULT '🎁',
    image_url TEXT,
    partner_name VARCHAR(150) DEFAULT 'FeelFreak Partner',
    partner_logo TEXT,
    total_quantity INT NOT NULL DEFAULT 100,
    claimed_quantity INT NOT NULL DEFAULT 0,
    min_level INT NOT NULL DEFAULT 1,
    expires_at VARCHAR(50),
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 19. User Redemptions table (Enforcing strict UNIQUE constraint on (user_id, coupon_id))
  `CREATE TABLE IF NOT EXISTS user_redemptions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    coupon_id VARCHAR(64) NOT NULL,
    coupon_title VARCHAR(255),
    coupon_code VARCHAR(100),
    cost_fp INT NOT NULL DEFAULT 0,
    discount_value VARCHAR(100),
    redeemed_at VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_coupon (user_id, coupon_id),
    INDEX idx_user (user_id),
    INDEX idx_coupon (coupon_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  // 20. Durable Reward Outbox table
  `CREATE TABLE IF NOT EXISTS reward_outbox (
    id VARCHAR(64) PRIMARY KEY,
    event_key VARCHAR(191) NOT NULL UNIQUE,
    event_type VARCHAR(50) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    source_id VARCHAR(64) NOT NULL,
    reward_amount INT NOT NULL,
    payload JSON,
    status ENUM('PENDING', 'PROCESSING', 'RETRY', 'DELIVERED', 'DEAD_LETTER') NOT NULL DEFAULT 'PENDING',
    attempt_count INT NOT NULL DEFAULT 0,
    last_error TEXT,
    next_retry_at TIMESTAMP NULL,
    locked_until TIMESTAMP NULL,
    worker_id VARCHAR(100) NULL,
    processing_started_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    INDEX idx_status_retry (status, next_retry_at),
    INDEX idx_locked_until (locked_until),
    INDEX idx_user (user_id),
    INDEX idx_source (source_type, source_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

async function migrate() {
  console.log('Connecting to database...');
  const connection = await mysql.createConnection({
    host: requireEnv('DB_HOST'),
    user: requireEnv('DB_USER'),
    password: requireEnv('DB_PASSWORD'),
    database: requireEnv('DB_NAME'),
    port: Number(process.env.DB_PORT) || 3306,
    connectTimeout: 10000,
  });

  console.log('Connected to MySQL successfully!');
  
  for (const query of schemaQueries) {
    const tableNameMatch = query.match(/CREATE TABLE IF NOT EXISTS ([a-z_]+)/i);
    const tableName = tableNameMatch ? tableNameMatch[1] : 'table';
    process.stdout.write(`Creating table: ${tableName}... `);
    await connection.query(query);
    console.log('✅ Done');
  }

  // Safe schema updates for existing tables
  try {
    const [cols] = await connection.query("SHOW COLUMNS FROM questions LIKE 'options'");
    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      console.log('Adding options column to questions table...');
      await connection.query('ALTER TABLE questions ADD COLUMN options JSON AFTER tags');
      console.log('✅ options column added to questions table.');
    }
  } catch (err) {
    console.warn('Schema check warning for questions.options:', err.message);
  }

  // Safe slug column check & backfill for debates table
  try {
    const [cols] = await connection.query("SHOW COLUMNS FROM debates LIKE 'slug'");
    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      console.log('Adding slug column to debates table...');
      await connection.query('ALTER TABLE debates ADD COLUMN slug VARCHAR(255) AFTER id');
      await connection.query('ALTER TABLE debates ADD INDEX idx_debates_slug (slug)');
      console.log('✅ slug column and index added to debates table.');
    }

    // Backfill empty debate slugs
    const [emptyDebates] = await connection.query("SELECT id, title FROM debates WHERE slug IS NULL OR slug = ''");
    if (emptyDebates && emptyDebates.length > 0) {
      console.log(`Backfilling slugs for ${emptyDebates.length} debates...`);
      for (const deb of emptyDebates) {
        const slug = (deb.title || '')
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_]+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 90) || deb.id;
        await connection.query('UPDATE debates SET slug = ? WHERE id = ?', [slug, deb.id]);
      }
      console.log('✅ Debates slugs backfilled successfully.');
    }
  } catch (err) {
    console.error('Schema check failed for debates.slug:', err.message);
    throw err;
  }

  // Safe slug column check & backfill for questions table
  try {
    const [cols] = await connection.query("SHOW COLUMNS FROM questions LIKE 'slug'");
    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      console.log('Adding slug column to questions table...');
      await connection.query('ALTER TABLE questions ADD COLUMN slug VARCHAR(255) AFTER id');
      await connection.query('ALTER TABLE questions ADD INDEX idx_questions_slug (slug)');
      console.log('✅ slug column and index added to questions table.');
    }

    // Backfill empty question slugs
    const [emptyQuestions] = await connection.query("SELECT id, title FROM questions WHERE slug IS NULL OR slug = ''");
    if (emptyQuestions && emptyQuestions.length > 0) {
      console.log(`Backfilling slugs for ${emptyQuestions.length} questions...`);
      for (const q of emptyQuestions) {
        const slug = (q.title || '')
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_]+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 90) || q.id;
        await connection.query('UPDATE questions SET slug = ? WHERE id = ?', [slug, q.id]);
      }
      console.log('✅ Questions slugs backfilled successfully.');
    }
  } catch (err) {
    console.error('Schema check failed for questions.slug:', err.message);
    throw err;
  }

  // Safe idempotent migration for uq_user_coupon on user_redemptions table
  try {
    const [tables] = await connection.query("SHOW TABLES LIKE 'user_redemptions'");
    if (tables && (Array.isArray(tables) && tables.length > 0)) {
      // 1. Check for existing duplicate records
      const [duplicates]: any = await connection.query(
        `SELECT user_id, coupon_id, COUNT(*) as count 
         FROM user_redemptions 
         GROUP BY user_id, coupon_id 
         HAVING count > 1`
      );

      if (duplicates && duplicates.length > 0) {
        console.error('❌ MIGRATION BLOCKED: Duplicate records detected in user_redemptions:');
        console.table(duplicates);
        throw new Error(
          `Migration blocked: Found ${duplicates.length} duplicate user_redemptions groups. Duplicates must be resolved manually without data loss.`
        );
      }

      // 2. Check if index already exists
      const [indices]: any = await connection.query("SHOW INDEX FROM user_redemptions WHERE Key_name = 'uq_user_coupon'");
      if (!indices || indices.length === 0) {
        console.log('Adding UNIQUE KEY uq_user_coupon (user_id, coupon_id)...');
        await connection.query('ALTER TABLE user_redemptions ADD UNIQUE KEY uq_user_coupon (user_id, coupon_id)');
        console.log('✅ UNIQUE KEY uq_user_coupon added successfully.');
      } else {
        console.log('ℹ️ UNIQUE KEY uq_user_coupon already exists on user_redemptions.');
      }
    }
  } catch (err: any) {
    console.error('user_redemptions unique constraint check failed:', err.message);
    throw err;
  }

  // Safe idempotent migration for reward_outbox lease columns on existing tables
  try {
    const [tables] = await connection.query("SHOW TABLES LIKE 'reward_outbox'");
    if (tables && (Array.isArray(tables) && tables.length > 0)) {
      const requiredColumns = [
        { name: 'locked_until', def: 'TIMESTAMP NULL AFTER next_retry_at' },
        { name: 'worker_id', def: 'VARCHAR(100) NULL AFTER locked_until' },
        { name: 'processing_started_at', def: 'TIMESTAMP NULL AFTER worker_id' }
      ];

      for (const col of requiredColumns) {
        const [c]: any = await connection.query(`SHOW COLUMNS FROM reward_outbox LIKE '${col.name}'`);
        if (!c || c.length === 0) {
          console.log(`Adding column ${col.name} to reward_outbox...`);
          await connection.query(`ALTER TABLE reward_outbox ADD COLUMN ${col.name} ${col.def}`);
          console.log(`✅ Column ${col.name} added to reward_outbox.`);
        }
      }

      const [idx]: any = await connection.query("SHOW INDEX FROM reward_outbox WHERE Key_name = 'idx_locked_until'");
      if (!idx || idx.length === 0) {
        console.log('Adding index idx_locked_until to reward_outbox...');
        await connection.query('ALTER TABLE reward_outbox ADD INDEX idx_locked_until (locked_until)');
        console.log('✅ Index idx_locked_until added to reward_outbox.');
      }
    }
  } catch (err: any) {
    console.error('reward_outbox lease columns check failed:', err.message);
    throw err;
  }

  // Final schema verification: verify required tables exist
  const [tables] = await connection.query('SHOW TABLES;');
  const tableNames = (tables as any[]).map(t => Object.values(t)[0]);
  const mandatoryTables = ['users', 'debates', 'questions', 'coupons', 'user_redemptions', 'reward_outbox', 'xp_transactions'];
  for (const mt of mandatoryTables) {
    if (!tableNames.includes(mt)) {
      throw new Error(`Migration verification failed: Required table '${mt}' is missing from schema.`);
    }
  }

  console.log('\n--- All Database Tables Verified ---');
  console.table(tables);

  await connection.end();
  console.log('Migration completed and verified successfully.');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
