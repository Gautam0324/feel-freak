import { pool } from '../db/mysql';

export class OnboardingService {
  /**
   * Retrieves the tutorial status for a user.
   * If no status record exists (e.g. an existing user before migration),
   * creates one with tutorial_required = 0 to avoid forcing tutorial on existing users.
   */
  public static async getTutorialStatus(userId: string): Promise<{ tutorial_required: number }> {
    if (!userId) {
      return { tutorial_required: 0 };
    }

    try {
      const [rows] = await pool.query<any[]>(
        'SELECT tutorial_required FROM user_tutorial_status WHERE user_id = ? LIMIT 1',
        [userId]
      );

      if (rows && rows.length > 0) {
        return { tutorial_required: Number(rows[0].tutorial_required) === 1 ? 1 : 0 };
      }

      // No record found: treat as existing user, create record with tutorial_required = 0
      const recordId = `uts_${userId.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now().toString(36)}`;
      await pool.query(
        'INSERT IGNORE INTO user_tutorial_status (id, user_id, tutorial_required) VALUES (?, ?, 0)',
        [recordId, userId]
      );

      return { tutorial_required: 0 };
    } catch (err: any) {
      console.warn('[OnboardingService] Error getting tutorial status:', err.message);
      return { tutorial_required: 0 };
    }
  }

  /**
   * Updates the tutorial status for an authenticated user.
   */
  public static async updateTutorialStatus(userId: string, tutorialRequired: number): Promise<{ tutorial_required: number }> {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const value = tutorialRequired === 1 ? 1 : 0;
    const recordId = `uts_${userId.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now().toString(36)}`;

    try {
      await pool.query(
        `INSERT INTO user_tutorial_status (id, user_id, tutorial_required) 
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE tutorial_required = VALUES(tutorial_required)`,
        [recordId, userId, value]
      );

      return { tutorial_required: value };
    } catch (err: any) {
      console.error('[OnboardingService] Error updating tutorial status:', err);
      throw new Error('Failed to update tutorial status');
    }
  }

  /**
   * Initializes tutorial status = 1 for a newly registered user.
   */
  public static async initNewUserTutorial(userId: string): Promise<void> {
    if (!userId) return;
    const recordId = `uts_${userId.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now().toString(36)}`;
    try {
      await pool.query(
        `INSERT INTO user_tutorial_status (id, user_id, tutorial_required) 
         VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE tutorial_required = tutorial_required`,
        [recordId, userId]
      );
    } catch (err: any) {
      console.warn('[OnboardingService] Error initializing new user tutorial:', err.message);
    }
  }
}
