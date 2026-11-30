# FP LEDGER AUDIT & TRANSACTION INTEGRITY REPORT

## 1. Overview
The Freak Points (FP) ledger is the economic foundation of FeelFreak. The ledger architecture enforces database-first atomic transactions across user balances, level progression, and immutable transaction histories.

## 2. Ledger Invariants
1. **Database-First Commit**: The MySQL transaction commits changes to `users` and `xp_transactions` before in-memory state or cache is touched.
2. **Deterministic Idempotency Key**: Every business action derives a stable idempotency key:
   - Debate Votes: `fp_vote_${debateId}_${userId}`
   - Debate Wins: `fp_win_${debateId}_${userId}`
   - Outbox Delivery: Derived from original business event key.
3. **Payload Collision Protection**:
   ```typescript
   if (existingRows && existingRows.length > 0) {
     const existingTx = existingRows[0];
     if (existingTx.user_id !== userId || Number(existingTx.amount) !== amount) {
       await conn.rollback();
       throw new Error(`Idempotency key collision/mismatch: key ${txId}...`);
     }
     await conn.rollback();
     return { fpAwarded: 0, alreadyProcessed: true, ... };
   }
   ```
4. **Row-Level Lock Ordering**: User balance updates lock the target row via `SELECT ... FOR UPDATE` before applying updates.

## 3. Concurrency & Replay Verification
- Parallel duplicate reward dispatches resolve idempotently without double-crediting balances.
- Tampered payload replays (e.g., claiming 100 FP on a key already credited for 10 FP) are rejected with an explicit error.
