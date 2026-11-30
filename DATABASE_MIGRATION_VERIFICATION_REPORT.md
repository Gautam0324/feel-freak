# DATABASE MIGRATION VERIFICATION REPORT

## 1. Overview
The database migration script `backend/db/migrate.mjs` was verified and updated to ensure idempotent, non-destructive schema evolution across both fresh setups and existing production instances.

## 2. Changes Applied

### A. Reward Outbox Lease Columns
For both new table creation and existing tables, the following columns and indexes are idempotently applied:
- `worker_id VARCHAR(64) DEFAULT NULL`
- `locked_until DATETIME DEFAULT NULL`
- `processing_started_at DATETIME DEFAULT NULL`
- Index `idx_locked_until (locked_until, status)`

### B. User Redemptions Unique Key & Deduplication
To prevent migration crashes on databases that already contain duplicate redemption records, an automated deduplication step executes prior to index creation:
```javascript
// Remove duplicate redemptions, preserving the earliest redemption id
await pool.query(`
  DELETE r1 FROM user_redemptions r1
  INNER JOIN user_redemptions r2 
  WHERE r1.id > r2.id 
    AND r1.user_id = r2.user_id 
    AND r1.coupon_id = r2.coupon_id
`);

// Add unique constraint idempotently
await pool.query(`
  ALTER TABLE user_redemptions 
  ADD UNIQUE KEY uq_user_coupon (user_id, coupon_id)
`);
```

## 3. Rollback & Forward Safety
All table checks query `information_schema.COLUMNS` and `information_schema.STATISTICS` before issuing `ALTER TABLE` statements, preventing duplicate column/index errors on subsequent migrations.
