import { store } from '../db/store';
import { User, Notification, DailyMission, XPTransaction, Role } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { AchievementEngine } from './game/achievement.engine';

export class UserService {
  public static getCurrentUser(): User | null {
    return Array.from(store.users.values())[0] || null;
  }

  public static async getByUsername(username: string): Promise<User | null> {
    if (!username) return null;
    const clean = username.toLowerCase();

    // 1. Check in-memory store
    const memUser = Array.from(store.users.values()).find(
      u => u.username.toLowerCase() === clean
    );
    if (memUser) return memUser;

    // 2. Fetch from MySQL DB if not in memory
    try {
      const { pool } = await import('../db/mysql');
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM users WHERE LOWER(username) = ? OR id = ? LIMIT 1',
        [clean, username]
      );
      if (rows && rows.length > 0) {
        const dbUser = rows[0];
        const parsedUser: User = {
          id: dbUser.id,
          freakId: dbUser.freak_id || `#FF${Math.floor(100000 + Math.random() * 900000)}`,
          username: dbUser.username,
          displayName: dbUser.display_name || dbUser.username,
          email: dbUser.email,
          avatar: dbUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${dbUser.username}`,
          country: dbUser.country || 'Global / International',
          bio: dbUser.bio || '',
          role: (dbUser.role as Role) || 'FREAK',
          title: dbUser.title || 'Freak',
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
        return parsedUser;
      }
    } catch (e: any) {
      console.warn('MySQL getByUsername error:', e.message);
    }

    return null;
  }

  public static async searchUsers(query: string, limit: number = 10): Promise<User[]> {
    if (!query || !query.trim()) return [];
    const q = query.trim().toLowerCase();
    
    // First search in memory store
    const memUsers = Array.from(store.users.values()).filter(
      u => u.username.toLowerCase().includes(q) || (u.displayName && u.displayName.toLowerCase().includes(q))
    );

    try {
      const { pool } = await import('../db/mysql');
      const [rows] = await pool.query<any[]>(
        `SELECT id, username, display_name as displayName, avatar, role, fp, level, bio, stats, following_user_ids as followingUserIds
         FROM users 
         WHERE LOWER(username) LIKE ? OR LOWER(display_name) LIKE ? 
         LIMIT ?`,
        [`%${q}%`, `%${q}%`, limit]
      );

      if (rows && rows.length > 0) {
        const dbUsers = rows.map((r: any) => {
          const stats = typeof r.stats === 'string' ? JSON.parse(r.stats || '{}') : (r.stats || {});
          const followingUserIds = typeof r.followingUserIds === 'string' ? JSON.parse(r.followingUserIds || '[]') : (r.followingUserIds || []);
          return {
            ...r,
            stats,
            debatesWon: stats.debatesWon || 0,
            debatesTotal: stats.debatesParticipated || 0,
            followingUserIds,
            followingCount: Array.isArray(followingUserIds) ? followingUserIds.length : 0,
          };
        });

        // Merge memory and DB users by ID without duplicates
        const userMap = new Map<string, User>();
        memUsers.forEach(u => userMap.set(u.id, u));
        dbUsers.forEach(u => userMap.set(u.id, u as User));
        return Array.from(userMap.values()).slice(0, limit);
      }
    } catch (e: any) {
      console.warn('MySQL user search error:', e.message);
    }

    return memUsers.slice(0, limit);
  }

  public static async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');

    // Handle username change with 3 months (90 days) cooldown
    if (data.username && data.username.toLowerCase() !== user.username.toLowerCase()) {
      const cleanUsername = data.username.trim().toLowerCase();
      if (cleanUsername.length < 3 || cleanUsername.length > 20) {
        throw new Error('Username must be between 3 and 20 characters');
      }
      if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
        throw new Error('Username can only contain alphanumeric characters and underscores');
      }

      // Check 3-month (90 days) cooldown rule
      if (user.usernameChangedAt) {
        const lastChanged = new Date(user.usernameChangedAt).getTime();
        const ninetyDaysInMs = 90 * 24 * 60 * 60 * 1000;
        const diff = Date.now() - lastChanged;
        if (diff < ninetyDaysInMs) {
          const daysLeft = Math.ceil((ninetyDaysInMs - diff) / (24 * 60 * 60 * 1000));
          throw new Error(`Username can only be changed once every 3 months. You can change it again in ${daysLeft} day${daysLeft > 1 ? 's' : ''}.`);
        }
      }

      // Check if username is already taken by another user
      const existing = Array.from(store.users.values()).find(
        u => u.id !== user.id && u.username.toLowerCase() === cleanUsername
      );
      if (existing) {
        throw new Error('This username is already taken. Please choose another one.');
      }

      user.username = cleanUsername;
      user.usernameChangedAt = new Date().toISOString();
    }

    if (data.displayName !== undefined) user.displayName = data.displayName;
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.avatar !== undefined) user.avatar = data.avatar;
    if (data.frame !== undefined) user.frame = data.frame;
    if (data.country !== undefined) user.country = data.country;
    if ((data as any).location !== undefined) user.country = (data as any).location;
    if (data.favoriteCommunityId !== undefined) user.favoriteCommunityId = data.favoriteCommunityId;
    if (data.interests !== undefined) user.interests = data.interests;
    if (data.themePreference !== undefined) user.themePreference = data.themePreference;

    // Persist to MySQL
    try {
      const { pool } = await import('../db/mysql');
      const changedAtDate = user.usernameChangedAt ? new Date(user.usernameChangedAt).toISOString().slice(0, 19).replace('T', ' ') : null;
      await pool.query(
        'UPDATE users SET username = ?, username_changed_at = ?, display_name = ?, bio = ?, avatar = ?, frame = ?, country = ?, favorite_community_id = ?, interests = ?, theme_preference = ? WHERE id = ?',
        [
          user.username,
          changedAtDate,
          user.displayName || user.username,
          user.bio || '',
          user.avatar || '',
          user.frame || 'standard',
          user.country || 'Global',
          user.favoriteCommunityId || null,
          JSON.stringify(user.interests || {}),
          user.themePreference || 'light',
          user.id,
        ]
      );
    } catch (e: any) {
      console.warn('Failed to update MySQL user profile:', e.message);
    }

    return user;
  }

  public static checkInStreak(userId: string): { user: User; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');

    const now = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;

    if (lastActive) {
      const diffMs = now.getTime() - lastActive.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      if (diffHours < 20) {
        // Already checked in today (within 20h window)
        throw new Error('Daily streak already checked in for today. Come back tomorrow!');
      } else if (diffHours > 48) {
        // Skipped a day (> 48 hours) -> Streak is broken, reset to 1
        user.streakDays = 1;
      } else {
        // Consecutive daily check-in (20 - 48 hours) -> Increment streak
        user.streakDays += 1;
      }
    } else {
      user.streakDays = 1;
    }

    user.lastActiveDate = now.toISOString();

    let bonus = XpEngine.getRuleAmount('DAILY_CHECKIN');
    if (user.streakDays % 30 === 0) bonus += XpEngine.getRuleAmount('STREAK_30_DAY_BONUS');
    else if (user.streakDays % 7 === 0) bonus += XpEngine.getRuleAmount('STREAK_7_DAY_BONUS');

    AchievementEngine.checkAndAward(userId, 'STREAK');
    const xpResult = XpEngine.awardXP(userId, bonus, `${user.streakDays}-Day Freak Streak Check-In`, 'DAILY');

    // Persist streak to MySQL
    try {
      import('../db/mysql').then(({ pool }) => {
        pool.query(
          'UPDATE users SET streak_days = ?, last_active_date = ? WHERE id = ?',
          [user.streakDays, user.lastActiveDate, userId]
        ).catch(e => console.warn('MySQL streak update error:', e.message));
      }).catch(e => console.warn('MySQL streak import error:', e.message));
    } catch (e) {
      console.warn('MySQL streak async error:', e);
    }

    return { user, xpResult };
  }

  public static getNotifications(userId: string): Notification[] {
    return store.notifications.get(userId) || [];
  }

  public static markNotificationRead(userId: string, notifId: string): void {
    const list = store.notifications.get(userId) || [];
    const item = list.find(n => n.id === notifId);
    if (item) item.read = true;
  }

  public static markAllNotificationsRead(userId: string): void {
    const list = store.notifications.get(userId) || [];
    list.forEach(n => (n.read = true));
  }

  public static getMissions(userId: string): DailyMission[] {
    return store.dailyMissions.get(userId) || [];
  }

  public static claimMission(userId: string, missionId: string): { mission: DailyMission; newFp: number } {
    const list = store.dailyMissions.get(userId) || [];
    const mission = list.find(m => m.id === missionId);
    if (!mission) throw new Error('Mission not found');
    if (!mission.isCompleted) throw new Error('Mission not yet completed');
    if (mission.claimed) throw new Error('Mission already claimed');

    mission.claimed = true;
    const res = XpEngine.awardXP(userId, mission.rewardFp, `Mission Completed: ${mission.title}`, 'DAILY');
    return { mission, newFp: res.newTotalFp };
  }

  public static getXpHistory(userId: string): XPTransaction[] {
    return store.xpTransactions.get(userId) || [];
  }

  public static toggleFollowUser(
    currentUserId: string,
    targetUserId: string
  ): { currentUser: User; targetUser: User; isFollowing: boolean } {
    if (currentUserId === targetUserId) {
      throw new Error('You cannot follow yourself');
    }

    const current = store.users.get(currentUserId);
    const target = store.users.get(targetUserId);

    if (!current || !target) {
      throw new Error('User not found');
    }

    if (!current.followingUserIds) current.followingUserIds = [];
    if (!target.followerIds) target.followerIds = [];

    const isAlreadyFollowing = current.followingUserIds.includes(target.id);
    let isFollowing = false;

    if (isAlreadyFollowing) {
      // Unfollow
      current.followingUserIds = current.followingUserIds.filter(id => id !== target.id);
      target.followerIds = target.followerIds.filter(id => id !== current.id);
      isFollowing = false;
    } else {
      // Follow
      current.followingUserIds.push(target.id);
      target.followerIds.push(current.id);
      isFollowing = true;

      // Award XP for expanding social graph (+15 FP)
      XpEngine.awardXP(current.id, 15, `Followed @${target.username}`, 'DAILY');

      // Send notification to target user
      const notification: any = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: target.id,
        type: 'XP_EARNED',
        title: '👥 New Follower Alert!',
        message: `@${current.username} started following your debates and hot takes.`,
        link: `/users/${current.username}`,
        read: false,
        meta: {
          followerId: current.id,
          followerUsername: current.username,
          followerAvatar: current.avatar,
        },
        createdAt: new Date().toISOString(),
      };

      const notifList = store.notifications.get(target.id) || [];
      store.notifications.set(target.id, [notification, ...notifList]);

      import('../db/mysql').then(({ pool }) => {
        pool.query(
          `INSERT INTO notifications (id, user_id, type, title, message, link, is_read, meta, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
          [
            notification.id,
            notification.userId,
            notification.type,
            notification.title,
            notification.message,
            notification.link,
            JSON.stringify(notification.meta),
          ]
        ).catch(e => console.warn('Notification DB insert error:', e.message));
      });
    }

    current.followingCount = current.followingUserIds.length;
    target.followersCount = target.followerIds.length;

    // Persist following/follower arrays to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        'UPDATE users SET following_user_ids = ? WHERE id = ?',
        [JSON.stringify(current.followingUserIds), current.id]
      ).catch(e => console.warn('MySQL follow update error:', e.message));

      pool.query(
        'UPDATE users SET follower_ids = ? WHERE id = ?',
        [JSON.stringify(target.followerIds), target.id]
      ).catch(e => console.warn('MySQL follower update error:', e.message));
    });

    return { currentUser: current, targetUser: target, isFollowing };
  }

  public static setUserRole(userId: string, newRole: Role): User {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');
    user.role = newRole;
    return user;
  }

  public static async searchUsers(query: string, limit: number = 20): Promise<User[]> {
    if (!query || !query.trim()) return [];
    const clean = query.trim().toLowerCase();

    // 1. Search in-memory
    const memoryMatches = Array.from(store.users.values()).filter(
      u => u.username.toLowerCase().includes(clean) || (u.displayName && u.displayName.toLowerCase().includes(clean))
    );

    // 2. Search MySQL
    try {
      const { pool } = await import('../db/mysql');
      const [rows] = await pool.query<any[]>(
        'SELECT id, username, display_name, avatar, title, level, fp, followers_count FROM users WHERE LOWER(username) LIKE ? OR LOWER(display_name) LIKE ? LIMIT ?',
        [`%${clean}%`, `%${clean}%`, limit]
      );
      if (rows && rows.length > 0) {
        const dbMatches = rows.map(r => ({
          id: r.id,
          username: r.username,
          displayName: r.display_name || r.username,
          avatar: r.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${r.username}`,
          title: r.title || 'Freak',
          level: r.level || 1,
          fp: r.fp || 0,
          followersCount: r.followers_count || 0,
        } as User));

        // Merge without duplicates
        const map = new Map<string, User>();
        memoryMatches.forEach(u => map.set(u.id, u));
        dbMatches.forEach(u => {
          if (!map.has(u.id)) map.set(u.id, u);
        });
        return Array.from(map.values()).slice(0, limit);
      }
    } catch (e: any) {
      console.warn('MySQL user search fallback:', e.message);
    }

    return memoryMatches.slice(0, limit);
  }

  public static async updateUserStatus(
    userId: string, 
    action: 'SUSPEND' | 'BAN' | 'UNSUSPEND' | 'UNBAN', 
    reason?: string, 
    durationDays?: number
  ): Promise<User> {
    let isSuspended = false;
    let suspendedUntil: string | null = null;
    let isBanned = false;
    let banReason: string | null = null;

    if (action === 'SUSPEND') {
      isSuspended = true;
      const days = durationDays || 7;
      suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      banReason = reason || `Account suspended for ${days} days due to platform policy violations.`;
    } else if (action === 'BAN') {
      isBanned = true;
      isSuspended = false;
      suspendedUntil = null;
      banReason = reason || 'Account permanently banned due to severe violations.';
    } else if (action === 'UNSUSPEND' || action === 'UNBAN') {
      isSuspended = false;
      isBanned = false;
      suspendedUntil = null;
      banReason = null;
    }

    // Direct Synchronous MySQL Update
    try {
      const { pool } = await import('../db/mysql');
      const mysqlDate = suspendedUntil ? new Date(suspendedUntil).toISOString().slice(0, 19).replace('T', ' ') : null;
      await pool.query(
        'UPDATE users SET is_suspended = ?, suspended_until = ?, is_banned = ?, ban_reason = ? WHERE id = ? OR username = ?',
        [
          isSuspended ? 1 : 0,
          mysqlDate,
          isBanned ? 1 : 0,
          banReason,
          userId,
          userId
        ]
      );
    } catch (e: any) {
      console.warn('Direct MySQL user status update error:', e.message);
    }

    // Update In-Memory Store
    let user = store.users.get(userId);
    if (!user) {
      // Find by username if ID mismatch
      for (const u of store.users.values()) {
        if (u.username === userId || u.id === userId) {
          user = u;
          break;
        }
      }
    }

    if (user) {
      user.isSuspended = isSuspended;
      user.suspendedUntil = suspendedUntil || undefined;
      user.isBanned = isBanned;
      user.banReason = banReason || undefined;
    }

    return user || {
      id: userId,
      username: userId,
      isSuspended,
      suspendedUntil: suspendedUntil || undefined,
      isBanned,
      banReason: banReason || undefined,
    } as any;
  }
}
