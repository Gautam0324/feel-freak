# DEBATE QUESTION CONCURRENCY REPORT — FEELFREAK

---

## 1. Debate Voting Atomicity
- `DebateService.voteDebate` locks debate rows (`SELECT * FROM debates WHERE id = ? FOR UPDATE`).
- Verifies author self-voting block, active status, and deadline expiration inside the locked transaction.
- Retracts previous votes on side switching without inflating `total_votes`.
- Enqueues first-time reward events into `reward_outbox` in the **same transaction**.

---

## 2. Question Voting Atomicity
- `QuestionService.voteQuestion` locks question rows (`SELECT * FROM questions WHERE id = ? FOR UPDATE`).
- Adjusts option votes atomically for multi-choice and binary YES/NO questions.
- Enqueues initial voting rewards to `reward_outbox` atomically in the same transaction.
- Duplicate vote submissions return committed values without re-awarding FP.
