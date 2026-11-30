# DATABASE AUDIT REPORT — FEELFREAK

## 1. Schema Analysis

### Table Structure & Integrity
1. **`users` Table:**
   - Primary key: `id` (VARCHAR(64)).
   - Unique keys: `username`, `freak_id`.
   - Needed enhancement: Ensure `email` has a unique constraint if multi-account registration with identical email is prohibited.

2. **`user_interactions` Table:**
   - Current structure records votes, likes, and reactions.
   - **Critical Need:** Add a composite unique index on `(user_id, target_id, target_type)`. This will prevent duplicate vote entries at the storage engine level.

3. **`questions` & `debates` Tables:**
   - Currently use text/varchar keys.
   - Deleting a question or debate should clean up child interactions (`comments`, `arguments`, `user_interactions`).

4. **`xp_transactions` / Ledger:**
   - Transactions are currently recorded in the in-memory store and lack a dedicated SQL ledger table with ACID guarantees.
   - **Fix:** Ensure a dedicated table `fp_ledger` exists with columns:
     `(id VARCHAR(64) PRIMARY KEY, user_id VARCHAR(64), amount INT, reason VARCHAR(255), category VARCHAR(64), created_at TIMESTAMP)`.

---

## 2. Performance & Query Optimization

1. **Indexes:**
   - Index on `target_id` and `target_type` in `user_interactions` for sub-10ms lookup.
   - Index on `author_id` and `created_timestamp` for user profile feed queries.
2. **Connection Pooling:**
   - Handled via `mysql2/promise` with pool configuration in `backend/db/mysql.ts`. Pool connection errors should be handled gracefully during Next.js static builds.
