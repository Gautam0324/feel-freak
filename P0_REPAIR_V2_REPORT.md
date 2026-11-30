# P0 REPAIR V2 REPORT — FEELFREAK

**Branch:** `fix/p0-reward-reliability-v2`  
**Base Commit:** `204339325cfe37af69a0efbfc70a58a719b20e0c`  
**Date:** 2026-11-30  

---

## 1. Root Causes & Engineering Mitigations

1. **Unsafe Synchronous `awardXP` Wrapper Eliminated:**
   - **Root Cause:** A synchronous wrapper previously fired `awardXPAsync()` without awaiting it, optimistically mutating in-memory cache before database confirmation.
   - **Fix:** Converted `XpEngine.awardXP` to a pure async database-first function with row locks and idempotency checking. Migrated all callers across `battle.service.ts`, `community.service.ts`, `debate.service.ts`, `hotTake.service.ts`, `prediction.service.ts`, `question.service.ts`, `user.service.ts`, and `app.controller.ts`.

2. **Durable MySQL Reward Outbox (`reward_outbox`):**
   - **Root Cause:** Voting transactions previously committed vote tallies before FP awards; if an FP transaction failed or was delayed, points could be permanently lost.
   - **Fix:** Implemented `OutboxService` and created table `reward_outbox` in `migrate.mjs`. Voting and debate resolution insert reward events atomically in the **same primary database transaction**. Background daemon delivers events with exponential backoff and dead-letter protection.

3. **Atomic Coupon Redemption with Database Uniqueness:**
   - **Root Cause:** Lacked database-level unique constraint on `(user_id, coupon_id)` and strict row lock ordering.
   - **Fix:** Added table `user_redemptions` with `UNIQUE KEY uq_user_coupon (user_id, coupon_id)` and locked rows in strict order (`coupons` -> `users`) before executing atomic stock decrement.
