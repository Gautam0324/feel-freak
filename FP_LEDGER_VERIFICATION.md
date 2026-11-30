# FP LEDGER VERIFICATION — FEELFREAK

---

## 1. Idempotency Key Architecture
- Every FP transaction now requires a deterministic business idempotency key (e.g. `fp_vote_${debateId}_${userId}` or `fp_win_${debateId}_${voterId}`).
- `XpEngine.awardXPAsync` queries:
  ```sql
  SELECT id, amount FROM xp_transactions WHERE id = ? FOR UPDATE
  ```
- If a matching transaction exists, the operation rolls back and returns `{ alreadyProcessed: true, fpAwarded: 0 }`.

---

## 2. ACID Transaction Sequence
```sql
START TRANSACTION;
SELECT id, fp, total_fp_earned, level, title FROM users WHERE id = ? FOR UPDATE;
UPDATE users SET fp = ?, total_fp_earned = ?, level = ?, title = ? WHERE id = ?;
INSERT INTO xp_transactions (id, user_id, amount, reason, category, created_at) VALUES (?, ?, ?, ?, ?, ?);
COMMIT;
```
- In-memory cache in `store.users` and `store.xpTransactions` is updated **only after** `COMMIT`.
