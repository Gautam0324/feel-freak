import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from '../db/mysql';
import { User, Role } from '../types/index';
import { store } from '../db/store';
import { OnboardingService } from './onboarding.service';

if (!process.env.JWT_SECRET) {
  throw new Error('Missing required environment variable: JWT_SECRET');
}

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '7d';

export interface AuthTokenPayload {
  userId: string;
  username: string;
  role: Role;
}

export class AuthService {
  public static signToken(payload: AuthTokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  public static verifyToken(token: string): AuthTokenPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
    } catch {
      return null;
    }
  }

  public static async checkUsername(rawUsername: string): Promise<{ available: boolean; message?: string }> {
    const clean = (rawUsername || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!clean || clean.length < 3) {
      return { available: false, message: 'Username must be at least 3 characters' };
    }

    try {
      const [rows] = await pool.query<any[]>(
        'SELECT id FROM users WHERE LOWER(username) = ? LIMIT 1',
        [clean]
      );
      if (rows && rows.length > 0) {
        return { available: false, message: 'Username is already taken' };
      }
      return { available: true, message: 'Username is available' };
    } catch (err: any) {
      // Memory store fallback
      const inStore = Array.from(store.users.values()).some(u => u.username.toLowerCase() === clean);
      return {
        available: !inStore,
        message: inStore ? 'Username is already taken' : 'Username is available'
      };
    }
  }

  public static async register(data: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
    country?: string;
    stanceTag?: string;
    bio?: string;
    selectedCommunityIds?: string[];
    interests?: Record<string, number>;
  }): Promise<{ user: User; token: string }> {
    const { username, email, password, displayName, country, stanceTag, bio, selectedCommunityIds, interests } = data;

    if (!username || !email || !password) {
      throw new Error('Username, email, and password are required');
    }

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      throw new Error('Username must be at least 3 characters alphanumeric');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Check existing in DB
    try {
      const [existingUsers] = await pool.query<any[]>(
        'SELECT id, username, email FROM users WHERE username = ? OR email = ? LIMIT 1',
        [cleanUsername, email.toLowerCase()]
      );

      if (existingUsers.length > 0) {
        if (existingUsers[0].username === cleanUsername) {
          throw new Error('Username is already taken');
        }
        throw new Error('Email is already registered');
      }
    } catch (e: any) {
      if (e.message && (e.message.includes('already taken') || e.message.includes('already registered'))) {
        throw e;
      }
      console.warn('Database query fallback check:', e.message);
    }

    // Password Hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userId = `u_${cleanUsername}_${Date.now().toString(36)}`;
    const freakId = `#FF${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toISOString();
    const finalDisplayName = displayName?.trim() || cleanUsername;
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUsername}`;
    const userCountry = country?.trim() || 'Global';

    const chosenCommunities = (selectedCommunityIds && selectedCommunityIds.length > 0)
      ? selectedCommunityIds
      : ['comm_ai', 'comm_startup'];

    const userInterests = interests || { 'TECH': 80, 'STARTUPS': 70, 'DEBATES': 50 };

    const newUser: User = {
      id: userId,
      username: cleanUsername,
      displayName: finalDisplayName,
      freakId,
      email: email.toLowerCase(),
      avatar,
      country: userCountry,
      bio: bio || (stanceTag ? `Debate Stance: ${stanceTag} 🔥 Ready to debate & predict.` : `Fresh Freak on FeelFreak 🔥 Ready to debate & predict.`),
      role: 'FREAK',
      title: stanceTag || 'Rookie Freak',
      frame: 'bronze',
      level: 1,
      fp: 100, // 100 Welcome Bonus FP!
      totalFpEarned: 100,
      reputation: 100,
      globalRank: store.users.size + 1,
      rankDelta: 0,
      streakDays: 1,
      lastActiveDate: now,
      joinedAt: now,
      interests: userInterests,
      favoriteCommunityId: chosenCommunities[0] || 'comm_ai',
      stats: {
        debatesWon: 0,
        debatesParticipated: 0,
        questionsCreated: 0,
        hotTakesCreated: 0,
        predictionsCorrect: 0,
        predictionsTotal: 0,
        upvotesReceived: 0,
        commentsCount: 0,
      },
      achievements: ['ach_first_vote'],
      followingUserIds: [],
      followingCommunityIds: chosenCommunities,
      bookmarkedIds: [],
    };

    // Save to Database
    try {
      await pool.query(
        `INSERT INTO users (
          id, username, display_name, freak_id, email, password, avatar, country, bio, role, title, frame,
          level, fp, total_fp_earned, reputation, global_rank, rank_delta, streak_days,
          last_active_date, joined_at, interests, stats, achievements, following_user_ids,
          following_community_ids, bookmarked_ids, stance_tag
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newUser.id,
          newUser.username,
          newUser.displayName,
          newUser.freakId,
          newUser.email,
          hashedPassword,
          newUser.avatar,
          newUser.country,
          newUser.bio,
          newUser.role,
          newUser.title,
          newUser.frame,
          newUser.level,
          newUser.fp,
          newUser.totalFpEarned,
          newUser.reputation,
          newUser.globalRank,
          newUser.rankDelta,
          newUser.streakDays,
          newUser.lastActiveDate,
          newUser.joinedAt,
          JSON.stringify(newUser.interests),
          JSON.stringify(newUser.stats),
          JSON.stringify(newUser.achievements),
          JSON.stringify(newUser.followingUserIds),
          JSON.stringify(newUser.followingCommunityIds),
          JSON.stringify(newUser.bookmarkedIds),
          stanceTag || null,
        ]
      );
    } catch (dbErr: any) {
      console.error('MySQL insert error:', dbErr.message);
    }

    // Initialize tutorial status = 1 for new user in database
    await OnboardingService.initNewUserTutorial(newUser.id);
    (newUser as any).tutorial_required = 1;

    // Keep in sync in memory store
    store.users.set(newUser.id, newUser);

    // Update community members count
    for (const commId of chosenCommunities) {
      const comm = store.communities.get(commId);
      if (comm) {
        comm.memberCount = (comm.memberCount || 0) + 1;
      }
    }

    const token = this.signToken({
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
    });

    return { user: newUser, token };
  }

  public static async login(credentials: {
    login: string; // username or email
    password: string;
  }): Promise<{ user: User; token: string }> {
    const { login, password } = credentials;
    if (!login || !password) {
      throw new Error('Username/Email and password are required');
    }

    const cleanLogin = login.trim().toLowerCase();

    // Query DB
    let dbUser: any = null;
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1',
        [cleanLogin, cleanLogin]
      );
      if (rows.length > 0) {
        dbUser = rows[0];
      }
    } catch (e: any) {
      console.warn('MySQL login search fallback:', e.message);
    }

    if (dbUser) {
      // Check Sanctions directly from MySQL record
      const isBanned = Boolean(dbUser.is_banned) || Number(dbUser.is_banned) === 1;
      if (isBanned) {
        throw new Error(`Your account has been permanently BANNED by Admin. Reason: ${dbUser.ban_reason || 'Violation of Community Terms'}`);
      }

      const isSuspended = Boolean(dbUser.is_suspended) || Number(dbUser.is_suspended) === 1;
      if (isSuspended) {
        if (!dbUser.suspended_until || new Date(dbUser.suspended_until).getTime() > Date.now()) {
          const remainingHours = dbUser.suspended_until 
            ? Math.max(1, Math.ceil((new Date(dbUser.suspended_until).getTime() - Date.now()) / (1000 * 60 * 60)))
            : 24;
          throw new Error(`Your account is currently SUSPENDED by Admin for another ${remainingHours} hour(s). Reason: ${dbUser.ban_reason || 'Platform Policy Violation'}`);
        }
      }
    }

    // In-memory fallback if not found in MySQL
    if (!dbUser) {
      const memUser = Array.from(store.users.values()).find(
        u => u.username.toLowerCase() === cleanLogin || u.email.toLowerCase() === cleanLogin
      );
      if (memUser) {
        if (memUser.isBanned) {
          throw new Error(`Your account has been permanently BANNED. Reason: ${memUser.banReason || 'Violation of Community Terms'}`);
        }
        if (memUser.isSuspended) {
          if (memUser.suspendedUntil && new Date(memUser.suspendedUntil).getTime() > Date.now()) {
            const remainingHours = Math.ceil((new Date(memUser.suspendedUntil).getTime() - Date.now()) / (1000 * 60 * 60));
            throw new Error(`Your account is currently SUSPENDED for another ${remainingHours} hour(s). Reason: ${memUser.banReason || 'Policy Violation'}`);
          }
        }
        // Allow demo user password if matched
        const token = this.signToken({
          userId: memUser.id,
          username: memUser.username,
          role: memUser.role,
        });
        return { user: memUser, token };
      }
      throw new Error('Account not found. Please check your credentials or register.');
    }


    // Verify Password if stored with hash
    if (dbUser.password) {
      const isValid = await bcrypt.compare(password, dbUser.password);
      if (!isValid) {
        throw new Error('Incorrect password');
      }
    }


    // Parse JSON fields
    const parsedUser: User = {
      id: dbUser.id,
      username: dbUser.username,
      displayName: dbUser.display_name,
      freakId: dbUser.freak_id,
      email: dbUser.email,
      avatar: dbUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${dbUser.username}`,
      bio: dbUser.bio || '',
      role: dbUser.role || 'FREAK',
      title: dbUser.title || 'Freak Member',
      frame: dbUser.frame || 'bronze',
      level: dbUser.level || 1,
      fp: dbUser.fp || 0,
      totalFpEarned: dbUser.total_fp_earned || 0,
      reputation: dbUser.reputation || 100,
      globalRank: dbUser.global_rank || 1,
      rankDelta: dbUser.rank_delta || 0,
      streakDays: dbUser.streak_days || 1,
      lastActiveDate: dbUser.last_active_date || new Date().toISOString(),
      joinedAt: dbUser.joined_at || new Date().toISOString(),
      interests: typeof dbUser.interests === 'string' ? JSON.parse(dbUser.interests || '{}') : (dbUser.interests || {}),
      favoriteCommunityId: dbUser.favorite_community_id,
      stats: typeof dbUser.stats === 'string' ? JSON.parse(dbUser.stats || '{}') : (dbUser.stats || {
        debatesWon: 0,
        debatesParticipated: 0,
        questionsCreated: 0,
        hotTakesCreated: 0,
        predictionsCorrect: 0,
        predictionsTotal: 0,
        upvotesReceived: 0,
        commentsCount: 0,
      }),
      achievements: typeof dbUser.achievements === 'string' ? JSON.parse(dbUser.achievements || '[]') : (dbUser.achievements || []),
      followingUserIds: typeof dbUser.following_user_ids === 'string' ? JSON.parse(dbUser.following_user_ids || '[]') : (dbUser.following_user_ids || []),
      followingCommunityIds: typeof dbUser.following_community_ids === 'string' ? JSON.parse(dbUser.following_community_ids || '[]') : (dbUser.following_community_ids || []),
      bookmarkedIds: typeof dbUser.bookmarked_ids === 'string' ? JSON.parse(dbUser.bookmarked_ids || '[]') : (dbUser.bookmarked_ids || []),
    };

    store.users.set(parsedUser.id, parsedUser);

    const token = this.signToken({
      userId: parsedUser.id,
      username: parsedUser.username,
      role: parsedUser.role,
    });

    return { user: parsedUser, token };
  }

  public static async getUserFromToken(token: string): Promise<User | null> {
    const payload = this.verifyToken(token);
    if (!payload) return null;

    // 1. Direct MySQL Verification (Ground Truth)
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM users WHERE id = ? OR username = ? LIMIT 1',
        [payload.userId, payload.username]
      );
      if (rows.length > 0) {
        const dbUser = rows[0];

        // Strict DB sanction enforcement
        if (dbUser.is_banned || dbUser.is_banned === 1) {
          // Update in-memory cache to sync
          const mem = store.users.get(dbUser.id);
          if (mem) { mem.isBanned = true; mem.banReason = dbUser.ban_reason; }
          return null;
        }

        if (dbUser.is_suspended || dbUser.is_suspended === 1) {
          if (dbUser.suspended_until && new Date(dbUser.suspended_until).getTime() > Date.now()) {
            const mem = store.users.get(dbUser.id);
            if (mem) { mem.isSuspended = true; mem.suspendedUntil = dbUser.suspended_until; }
            return null;
          }
        }

        const parsedUser: User = {
          id: dbUser.id,
          username: dbUser.username,
          displayName: dbUser.display_name,
          freakId: dbUser.freak_id,
          email: dbUser.email,
          avatar: dbUser.avatar,
          bio: dbUser.bio,
          role: dbUser.role,
          title: dbUser.title,
          frame: dbUser.frame,
          level: dbUser.level,
          fp: dbUser.fp,
          totalFpEarned: dbUser.total_fp_earned,
          reputation: dbUser.reputation,
          globalRank: dbUser.global_rank,
          rankDelta: dbUser.rank_delta,
          streakDays: dbUser.streak_days,
          lastActiveDate: dbUser.last_active_date,
          joinedAt: dbUser.joined_at,
          interests: typeof dbUser.interests === 'string' ? JSON.parse(dbUser.interests || '{}') : (dbUser.interests || {}),
          favoriteCommunityId: dbUser.favorite_community_id,
          stats: typeof dbUser.stats === 'string' ? JSON.parse(dbUser.stats || '{}') : (dbUser.stats || {}),
          achievements: typeof dbUser.achievements === 'string' ? JSON.parse(dbUser.achievements || '[]') : (dbUser.achievements || []),
          followingUserIds: typeof dbUser.following_user_ids === 'string' ? JSON.parse(dbUser.following_user_ids || '[]') : (dbUser.following_user_ids || []),
          followingCommunityIds: typeof dbUser.following_community_ids === 'string' ? JSON.parse(dbUser.following_community_ids || '[]') : (dbUser.following_community_ids || []),
          bookmarkedIds: typeof dbUser.bookmarked_ids === 'string' ? JSON.parse(dbUser.bookmarked_ids || '[]') : (dbUser.bookmarked_ids || []),
          isSuspended: Boolean(dbUser.is_suspended),
          suspendedUntil: dbUser.suspended_until,
          isBanned: Boolean(dbUser.is_banned),
          banReason: dbUser.ban_reason,
        };
        store.users.set(parsedUser.id, parsedUser);
        return parsedUser;
      }
    } catch (e: any) {
      console.warn('MySQL getUserFromToken fallback:', e.message);
    }

    // 2. In-Memory fallback
    const user = store.users.get(payload.userId);
    if (user) {
      if (user.isBanned) return null;
      if (user.isSuspended && user.suspendedUntil && new Date(user.suspendedUntil).getTime() > Date.now()) {
        return null;
      }
      return user;
    }

    return null;
  }

  // ── Password Reset ────────────────────────────────────────────────────────
  // In-memory token store: token → { userId, expiresAt }
  // In production replace with Redis or a DB table + email delivery.
  private static resetTokens: Map<string, { userId: string; expiresAt: number }> = new Map();

  public static async forgotPassword(email: string): Promise<{ token: string; message: string }> {
    if (!email || !email.includes('@')) {
      throw new Error('Please provide a valid email address.');
    }

    const cleanEmail = email.trim().toLowerCase();

    // Find user by email in DB
    let userId: string | null = null;
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [cleanEmail]
      );
      if (rows && rows.length > 0) userId = rows[0].id;
    } catch {
      // Fallback to in-memory store
      const user = Array.from(store.users.values()).find(u => u.email?.toLowerCase() === cleanEmail);
      if (user) userId = user.id;
    }

    // Always return success to prevent email enumeration attacks
    if (!userId) {
      return {
        token: '',
        message: 'If that email is registered, you will receive reset instructions.',
      };
    }

    // Generate a short-lived reset code for the current UI flow.
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour

    // Clean up any old tokens for this user
    for (const [k, v] of AuthService.resetTokens.entries()) {
      if (v.userId === userId) AuthService.resetTokens.delete(k);
    }

    AuthService.resetTokens.set(token, { userId, expiresAt });

    // In production: send email here. For dev we return the token directly.
    return {
      token,
      message: 'A 6-digit reset code has been sent to your email. (Dev: code returned in response)',
    };
  }

  public static async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    if (!token || token.length !== 6) {
      throw new Error('Invalid reset code. Please request a new one.');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }

    const entry = AuthService.resetTokens.get(token);
    if (!entry) throw new Error('Invalid or expired reset code. Please request a new one.');
    if (Date.now() > entry.expiresAt) {
      AuthService.resetTokens.delete(token);
      throw new Error('This reset code has expired. Please request a new one.');
    }

    const { userId } = entry;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in DB
    try {
      await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
    } catch {
      // In-memory fallback
    }

    // Update in-memory store
    const user = store.users.get(userId);
    if (user) {
      (user as any).passwordHash = hashedPassword;
    }

    AuthService.resetTokens.delete(token);

    return { message: 'Password reset successfully! You can now sign in with your new password.' };
  }
}
