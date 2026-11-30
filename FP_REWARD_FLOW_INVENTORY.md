# FP REWARD FLOW INVENTORY

## 1. Flow Matrix

| Event Name | Trigger Source | Idempotency Key Pattern | Base Reward | Category |
|---|---|---|---|---|
| `VOTE_DEBATE` | Voting on Debate Option A/B | `fp_vote_${debateId}_${userId}` | 10 FP | DEBATE |
| `DEBATE_WIN` | Debate Conclusion Settlement | `fp_win_${debateId}_${userId}` | 50 FP | DEBATE |
| `VOTE_QUESTION` | Answering Question / Poll | `fp_qvote_${questionId}_${userId}` | 5 FP | QUESTION |
| `DAILY_LOGIN` | First Active Session per Day | `fp_daily_${userId}_${dateKey}` | 10 FP | DAILY |
| `CREATE_DEBATE` | Debate Creation | `fp_cdeb_${debateId}` | 25 FP | DEBATE |
| `HOT_TAKE_POST` | Posting Hot Take | `fp_take_${takeId}` | 5 FP | DAILY |

## 2. Integrity Guarantees
- **Outbox Ingestion**: Critical user actions stage a reward event in `reward_outbox` within the transaction where the interaction was recorded.
- **Worker Fulfillment**: The outbox worker claims events with concurrency locks (`FOR UPDATE SKIP LOCKED`) and invokes `XpEngine.awardXPAsync()`.
- **Duplicate Suppression**: Unique index on `xp_transactions.id` rejects repeated execution.
- **Payload Validation**: Mismatches between stored transaction metadata and incoming replay attempts trigger an explicit integrity failure.
