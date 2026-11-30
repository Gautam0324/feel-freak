# VOTING CONCURRENCY REPORT — FEELFREAK

---

## 1. Concurrency Mitigations in `DebateService.voteDebate`
1. **Row-Level Lock:** `SELECT * FROM debates WHERE id = ? FOR UPDATE` locks the debate record to ensure consistent read of `votes_a`, `votes_b`, and `status`.
2. **Author Check & Deadline Validation:** Executed inside the locked transaction prior to calculating counter changes.
3. **Opinion Switching vs. First-Time Vote:**
   - Retracts previous vote if changing opinion (`votesA--`, `votesB++`).
   - Does not increment `total_votes` when switching.
   - Initial voting reward (+15 FP) awarded only on first-time vote with idempotency key `fp_vote_${debateId}_${userId}`.
4. **Database-Level Vote Uniqueness:**
   - Enforced by composite key `uq_user_target` on `user_interactions (user_id, target_type, target_id)`.
