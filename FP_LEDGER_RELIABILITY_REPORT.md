# FP LEDGER RELIABILITY REPORT — FEELFREAK

---

## 1. Database-First Transaction Sequence
`XpEngine.awardXP` follows strict financial ledger guarantees:
1. Validates reward parameters (`amount > 0`).
2. Checks `xp_transactions` ledger for business idempotency key with `SELECT ... FOR UPDATE`.
3. If already processed, rolls back safely and returns committed state without duplicate crediting.
4. Locks user row with `SELECT ... FOR UPDATE` and recalculates authoritative balance and level progression.
5. Updates user row in MySQL and inserts immutable ledger transaction atomically.
6. Synchronizes in-memory store **only after successful commit**.

---

## 2. Deterministic Idempotency Keys Implemented
- Debate Vote: `fp_vote_${debateId}_${userId}`
- Question Vote: `fp_qvote_${questionId}_${userId}`
- Debate Victory: `fp_win_${debateId}_${userId}`
- Battle Actions: `fp_battle_launch_${battle.id}`, `fp_battle_accept_${battle.id}_${userId}`
- Daily Streak: `fp_streak_${userId}_${today}`
- Daily Mission: `fp_mission_${mission.id}_${userId}`
- Coupon Redemption: `fp_coupon_${redemptionId}`
