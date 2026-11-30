# COUPON REDEMPTION INTEGRITY REPORT — FEELFREAK

---

## 1. Concurrency Protection & Lock Ordering
`CouponService.redeemCoupon` enforces strict hierarchical lock ordering to prevent deadlocks:
1. Lock Coupon (`SELECT * FROM coupons WHERE id = ? FOR UPDATE`).
2. Lock User (`SELECT * FROM users WHERE id = ? FOR UPDATE`).
3. Verify `user_redemptions` table for prior claims inside the locked transaction.
4. Enforces database-level constraint `UNIQUE KEY uq_user_coupon (user_id, coupon_id)`.
5. Atomic inventory decrement:
   ```sql
   UPDATE coupons SET claimed_quantity = claimed_quantity + 1 WHERE id = ? AND claimed_quantity < total_quantity AND is_active = 1
   ```
6. Atomic balance deduction:
   ```sql
   UPDATE users SET fp = fp - ? WHERE id = ? AND fp >= ?
   ```
7. Logs immutable deduction in `xp_transactions` with deterministic key `fp_coupon_${redemptionId}`.
