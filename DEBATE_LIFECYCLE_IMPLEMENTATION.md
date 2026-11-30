# DEBATE LIFECYCLE IMPLEMENTATION — FEELFREAK

---

## 1. Lifecycle States & Automation

The debate lifecycle is now backend-controlled with atomic status transitions:
- `ACTIVE`: Open for arguments, community engagement, and voting.
- `RESOLVED`: Deadline expired (`endsAt <= NOW()`), voting locked, winner calculated, and rewards distributed.
- `LOCKED`: Administrative moderation or manual lock.

---

## 2. Implementation Details

1. **Vote Deadline Enforcement:**
   - In `DebateService.voteDebate`, requests submitted after `endsAt` or on inactive debates are rejected with `400 Bad Request`.
2. **Authoritative Backend Winner Calculation:**
   - Handled in `DebateService.resolveDebate(debateId)`.
   - Utilizes `SELECT ... FOR UPDATE` row-level locking to prevent concurrent resolution across multiple workers.
   - Calculates winner (`A`, `B`, or `TIED`) and community consensus percentage.
   - Stores authoritative structured verdict in `debates.verdict`.
3. **Background Resolution Daemon:**
   - Added `DebateService.resolveExpiredDebates()` executed upon server boot and scheduled every 60 seconds via `app/api/[...slug]/route.ts`.
