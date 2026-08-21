import { store } from '../db/store';
import { User, Notification, DailyMission, XPTransaction, Role } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { AchievementEngine } from './game/achievement.engine';

export class UserService {
  public static getCurrentUser(): User | null {
    return Array.from(store.users.values())[0] || null;
  }

  public static getByUsername(username: string): User | null {
    return Array.from(store.users.values()).find(
      u => u.username.toLowerCase() === username.toLowerCase()
    ) || null;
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
    if (data.favoriteCommunityId !== undefined) user.favoriteCommunityId = data.favoriteCommunityId;
    if (data.interests !== undefined) user.interests = data.interests;

    // Persist to MySQL
    try {
      const { pool } = await import('../db/mysql');
      await pool.query(
        'UPDATE users SET username = ?, username_changed_at = ?, display_name = ?, bio = ?, avatar = ?, frame = ?, favorite_community_id = ?, interests = ? WHERE id = ?',
        [
          user.username,
          user.usernameChangedAt || null,
          user.displayName,
          user.bio,
          user.avatar,
          user.frame,
          user.favoriteCommunityId,
          JSON.stringify(user.interests),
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

  public static setUserRole(userId: string, newRole: Role): User {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');
    user.role = newRole;
    return user;
  }
}
