# REWARD OUTBOX CRASH RECOVERY REPORT

## 1. Problem Statement
Previously, events picked up by an outbox worker could be transitioned to `PROCESSING` without lease bounds. If the worker process crashed or timed out mid-execution, events remained permanently stuck in `PROCESSING` state, blocking reward distribution.

## 2. Lease-Based Solution Architecture
The `reward_outbox` table and `OutboxService` now incorporate time-bounded lease semantics:
- **Columns Added**:
  - `worker_id VARCHAR(64)`: Identifies the active worker instance.
  - `processing_started_at DATETIME`: Start time of the processing attempt.
  - `locked_until DATETIME`: Timestamp after which the lease expires.
  - Index: `idx_locked_until (locked_until, status)`.

### Event Claiming Query
```sql
SELECT * FROM reward_outbox 
WHERE (
  (status IN ('PENDING', 'RETRY') AND (next_retry_at IS NULL OR next_retry_at <= ?))
  OR
  (status = 'PROCESSING' AND locked_until IS NOT NULL AND locked_until <= ?)
)
ORDER BY created_at ASC 
LIMIT ? FOR UPDATE SKIP LOCKED
```

### Lease Assignment
```sql
UPDATE reward_outbox 
SET status = 'PROCESSING',
    worker_id = ?,
    processing_started_at = NOW(),
    locked_until = DATE_ADD(NOW(), INTERVAL ? SECOND),
    attempt_count = attempt_count + 1 
WHERE id IN (...)
```

## 3. Crash Recovery Validation
- If a worker crashes while processing event `E1`, `locked_until` naturally expires within 90 seconds.
- On the next poll cycle, any active worker picks up `E1` via the expired lease condition and resumes processing without manual intervention.
