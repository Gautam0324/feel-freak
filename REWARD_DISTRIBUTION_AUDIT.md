# REWARD DISTRIBUTION AUDIT — FEELFREAK

---

## 1. Verified Rules & Distribution Mechanics
- **Voting Bonus:** +15 FP for casting a vote on an active debate (first time only; vote switching does not award duplicate FP).
- **Winning Side Distribution:**
  - Upon debate resolution, `DebateService.resolveDebate` retrieves all users who backed the winning side from `user_interactions` and awards +25 FP.
- **Tied Debates:**
  - If vote counts are tied, verdict is recorded as `TIED`, and no winner bonus is awarded.

---

## 2. Coupon Redemption Atomic Stock Decrement
- In `backend/services/coupon.service.ts`:
  - Utilizes atomic SQL check:
    ```sql
    UPDATE coupons SET claimed_quantity = claimed_quantity + 1 WHERE id = ? AND claimed_quantity < total_quantity AND is_active = 1
    ```
  - Enforces atomic balance deduction:
    ```sql
    UPDATE users SET fp = fp - ? WHERE id = ? AND fp >= ?
    ```
  - Entire claim, deduction, redemption record creation, and XP ledger logging are enclosed in a single database transaction.
