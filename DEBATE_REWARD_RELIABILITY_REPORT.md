# DEBATE REWARD RELIABILITY REPORT — FEELFREAK

---

## 1. Resolution Mechanics
- Operates on database rows without requiring in-memory cache presence.
- Uses `SELECT * FROM debates WHERE id = ? FOR UPDATE` to ensure exactly one worker processes the resolution.
- Computes winner, consensus percentage, and verdict metadata.
- Sets debate status to `RESOLVED` in MySQL.

---

## 2. Payout Durability
- Retrieves winning voters from `user_interactions`.
- Awards victory FP with deterministic key: `fp_win_${debateId}_${voter.user_id}`.
- If worker restarts or retries, `awardXPAsync` detects existing transaction and skips duplicates.
