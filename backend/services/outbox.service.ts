import { pool } from '../db/mysql';
import { XpEngine } from './game/xp.engine';
import { XPTransaction } from '../types/index';

export interface OutboxEvent {
  id: string;
  eventKey: string;
  eventType: string;
  userId: string;
  sourceType: string;
  sourceId: string;
  rewardAmount: number;
  payload?: any;
  status: 'PENDING' | 'PROCESSING' | 'RETRY' | 'DELIVERED' | 'DEAD_LETTER';
  attemptCount: number;
  lastError?: string;
  nextRetryAt?: string;
  workerId?: string;
  lockedUntil?: string;
  processingStartedAt?: string;
  createdAt: string;
  processedAt?: string;
}

export class OutboxService {
  public static readonly DEFAULT_LEASE_SECONDS = 90;

  /**
   * Insert a reward event into the durable reward_outbox using an active MySQL connection/transaction.
   */
  public static async insertRewardEvent(
    conn: any,
    event: {
      eventKey: string;
      eventType: string;
      userId: string;
      sourceType: string;
      sourceId: string;
      rewardAmount: number;
      payload?: any;
    }
  ): Promise<string> {
    const id = `outbox_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    await conn.query(
      `INSERT INTO reward_outbox 
       (id, event_key, event_type, user_id, source_type, source_id, reward_amount, payload, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
       ON DUPLICATE KEY UPDATE status = status`, // Idempotent: don't overwrite if already enqueued
      [
        id,
        event.eventKey,
        event.eventType,
        event.userId,
        event.sourceType,
        event.sourceId,
        event.rewardAmount,
        event.payload ? JSON.stringify(event.payload) : null,
      ]
    );
    return id;
  }

  /**
   * Process pending or retryable outbox events, including reclaiming expired PROCESSING leases.
   * Concurrency-safe: claims events with row locking (FOR UPDATE SKIP LOCKED) and time-based lease.
   */
  public static async processPendingEvents(
    batchSize: number = 20,
    workerId: string = `worker_${process.pid}_${Math.random().toString(36).substring(2, 6)}`,
    leaseSeconds: number = OutboxService.DEFAULT_LEASE_SECONDS
  ): Promise<{ processed: number; failed: number }> {
    let conn;
    let claimedEvents: any[] = [];

    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

      // Claim pending, due retry, OR expired processing lease events
      const [rows]: any = await conn.query(
        `SELECT * FROM reward_outbox 
         WHERE (
           (status IN ('PENDING', 'RETRY') AND (next_retry_at IS NULL OR next_retry_at <= ?))
           OR
           (status = 'PROCESSING' AND locked_until IS NOT NULL AND locked_until <= ?)
         )
         ORDER BY created_at ASC 
         LIMIT ? FOR UPDATE SKIP LOCKED`,
        [now, now, batchSize]
      );

      if (rows && rows.length > 0) {
        claimedEvents = rows;
        const ids = claimedEvents.map(r => r.id);
        const placeholders = ids.map(() => '?').join(',');

        // Set status to PROCESSING, update worker_id, processing_started_at, locked_until (lease)
        await conn.query(
          `UPDATE reward_outbox 
           SET status = 'PROCESSING',
               worker_id = ?,
               processing_started_at = NOW(),
               locked_until = DATE_ADD(NOW(), INTERVAL ? SECOND),
               attempt_count = attempt_count + 1 
           WHERE id IN (${placeholders})`,
          [workerId, leaseSeconds, ...ids]
        );
      }

      await conn.commit();
    } catch (err: any) {
      if (conn) await conn.rollback();
      console.error('[OutboxService] Failed to claim events due to DB error:', err.message);
      throw new Error(`Failed to claim outbox events: ${err.message}`);
    } finally {
      if (conn) conn.release();
    }

    if (claimedEvents.length === 0) {
      return { processed: 0, failed: 0 };
    }

    let processed = 0;
    let failed = 0;

    for (const evt of claimedEvents) {
      try {
        // Execute atomic FP ledger reward with the eventKey as the stable idempotency key
        const category: XPTransaction['category'] = (evt.event_type === 'VOTE_DEBATE' || evt.event_type === 'DEBATE_WIN')
          ? 'DEBATE'
          : evt.event_type === 'VOTE_QUESTION'
          ? 'QUESTION'
          : 'DAILY';

        await XpEngine.awardXPAsync(
          evt.user_id,
          evt.reward_amount,
          `Outbox reward: ${evt.event_type} (${evt.source_type} #${evt.source_id})`,
          category,
          evt.event_key
        );

        // Mark DELIVERED only if this worker still owns the processing lease
        const [delResult]: any = await pool.query(
          `UPDATE reward_outbox 
           SET status = 'DELIVERED', 
               processed_at = NOW(), 
               locked_until = NULL,
               last_error = NULL 
           WHERE id = ? AND worker_id = ? AND status = 'PROCESSING'`,
          [evt.id, workerId]
        );

        if (delResult.affectedRows === 0) {
          console.warn(
            `[OutboxService] Stale worker ${workerId} lease lost for event ${evt.id}; delivery update skipped.`
          );
        } else {
          processed++;
        }
      } catch (procErr: any) {
        failed++;
        const attempts = (evt.attempt_count || 1);
        const maxRetries = 5;
        const isDeadLetter = attempts >= maxRetries;
        const status = isDeadLetter ? 'DEAD_LETTER' : 'RETRY';

        // Exponential backoff: 30s, 60s, 120s, 240s...
        const delaySeconds = Math.min(30 * Math.pow(2, attempts - 1), 600);
        const nextRetryDate = new Date(Date.now() + delaySeconds * 1000).toISOString().slice(0, 19).replace('T', ' ');

        // Update RETRY / DEAD_LETTER only if this worker still owns the processing lease
        await pool.query(
          `UPDATE reward_outbox 
           SET status = ?, 
               last_error = ?, 
               next_retry_at = ?,
               locked_until = NULL 
           WHERE id = ? AND worker_id = ? AND status = 'PROCESSING'`,
          [status, procErr.message.slice(0, 500), isDeadLetter ? null : nextRetryDate, evt.id, workerId]
        ).catch(e => console.warn('[OutboxService] Error updating retry status:', e.message));

        console.error(`[Outbox Worker Error] Event ${evt.id} (${evt.event_key}): ${procErr.message}`);
      }
    }

    return { processed, failed };
  }

  /**
   * Diagnostic statistics for monitoring outbox health.
   * Throws on database query error so callers/monitors do NOT get false 0 health reports.
   */
  public static async getOutboxStats(): Promise<{
    pending: number;
    processing: number;
    retry: number;
    delivered: number;
    deadLetter: number;
  }> {
    const [rows]: any = await pool.query(
      `SELECT status, COUNT(*) as cnt FROM reward_outbox GROUP BY status`
    );
    const stats = { pending: 0, processing: 0, retry: 0, delivered: 0, deadLetter: 0 };
    for (const r of rows) {
      if (r.status === 'PENDING') stats.pending = Number(r.cnt);
      if (r.status === 'PROCESSING') stats.processing = Number(r.cnt);
      if (r.status === 'RETRY') stats.retry = Number(r.cnt);
      if (r.status === 'DELIVERED') stats.delivered = Number(r.cnt);
      if (r.status === 'DEAD_LETTER') stats.deadLetter = Number(r.cnt);
    }
    return stats;
  }

  /**
   * Admin utility to safely replay a DEAD_LETTER event.
   */
  public static async replayDeadLetter(eventId: string, adminReason: string = 'Manual admin replay'): Promise<boolean> {
    const [result]: any = await pool.query(
      `UPDATE reward_outbox 
       SET status = 'RETRY', 
           next_retry_at = NOW(), 
           attempt_count = 0,
           locked_until = NULL,
           last_error = CONCAT(IFNULL(last_error, ''), ' | Replay: ', ?) 
       WHERE id = ? AND status = 'DEAD_LETTER'`,
      [adminReason.slice(0, 200), eventId]
    );
    return result.affectedRows > 0;
  }
}
