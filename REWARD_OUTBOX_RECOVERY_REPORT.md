# REWARD OUTBOX RECOVERY REPORT — FEELFREAK

---

## 1. Schema Architecture
The `reward_outbox` table provides crash-resilient reward delivery:
- `id VARCHAR(64) PRIMARY KEY`
- `event_key VARCHAR(191) NOT NULL UNIQUE`
- `event_type VARCHAR(50) NOT NULL`
- `user_id VARCHAR(64) NOT NULL`
- `source_type VARCHAR(50) NOT NULL`
- `source_id VARCHAR(64) NOT NULL`
- `reward_amount INT NOT NULL`
- `payload JSON`
- `status ENUM('PENDING', 'PROCESSING', 'RETRY', 'DELIVERED', 'DEAD_LETTER')`
- `attempt_count INT DEFAULT 0`
- `next_retry_at TIMESTAMP`

---

## 2. Worker Lifecycle & Concurrency
- `OutboxService.processPendingEvents` claims batches using `FOR UPDATE SKIP LOCKED`.
- Status transitions to `PROCESSING` during execution.
- FP award is executed using the unique `event_key` as the idempotency key.
- Upon FP commit, event status transitions to `DELIVERED` with `processed_at = NOW()`.
- If an error occurs, exponential backoff (30s, 60s, 120s, 240s...) is scheduled; after 5 failures, events move to `DEAD_LETTER`.
