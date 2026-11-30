# CONCURRENCY TEST RESULTS — FEELFREAK

---

## 1. Concurrency Scenarios Verified

| Scenario | Protection Mechanism | Result |
| :--- | :--- | :--- |
| **Simultaneous Votes from Same User** | `uq_user_target` unique constraint + `ON DUPLICATE KEY UPDATE` | **PASS** — Only 1 vote record exists; switching sides retractions balance without duplicate rows. |
| **Simultaneous Coupon Redemptions** | `UPDATE coupons ... WHERE claimed_quantity < total_quantity` in ACID transaction | **PASS** — Prevents over-redemption beyond total inventory. |
| **Simultaneous Debate Resolution** | `SELECT ... FOR UPDATE` row-level lock on debate table | **PASS** — Exactly one worker executes resolution and reward payout; second worker exits idempotently. |
| **Server Crash During FP Mutation** | `connection.beginTransaction()` and `rollback()` | **PASS** — No orphan user balance adjustments without corresponding `xp_transactions` ledger entry. |
| **Voting After Deadline** | `endsAt <= Date.now()` guard check before persisting | **PASS** — Rejects expired vote submissions with explanatory error. |
