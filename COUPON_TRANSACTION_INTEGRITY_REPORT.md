# COUPON TRANSACTION INTEGRITY REPORT

## 1. Problem Statement
Previously, coupon redemption checked status and available quantity, but lacked explicit UTC expiration validation inside the locked transaction block. Under high concurrency or stale cache, an expired coupon could potentially be redeemed if `is_active` remained set.

## 2. Lock Ordering & In-Transaction Validation
Redemption operations follow strict lock hierarchy to prevent deadlocks:
1. **Lock Coupon Row**:
   ```sql
   SELECT * FROM coupons WHERE id = ? FOR UPDATE
   ```
2. **Validate State & Expiration**:
   ```typescript
   if (!lockedCoupon.is_active) throw new Error('This coupon is currently inactive or expired.');
   if (lockedCoupon.expires_at) {
     const expiryTime = new Date(lockedCoupon.expires_at).getTime();
     if (Number.isFinite(expiryTime) && expiryTime <= Date.now()) {
       throw new Error('This coupon has expired.');
     }
   }
   if (lockedCoupon.claimed_quantity >= lockedCoupon.total_quantity) {
     throw new Error('All available codes for this coupon have been claimed.');
   }
   ```
3. **Lock User Row**:
   ```sql
   SELECT id, fp, level FROM users WHERE id = ? FOR UPDATE
   ```
4. **Validate Eligibility & Deduct Balance**:
   - Level check (`lockedUser.level >= lockedCoupon.min_level`)
   - Balance check (`lockedUser.fp >= lockedCoupon.cost_fp`)
   - Duplicate redemption check (`SELECT id FROM user_redemptions WHERE user_id = ? AND coupon_id = ? FOR UPDATE`)
5. **Commit Atomic Changes**:
   - Increment coupon claimed quantity with inventory guard.
   - Deduct user FP balance.
   - Record user redemption row.

## 3. Database Constraint Safeguard
The `user_redemptions` table enforces a composite unique key `uq_user_coupon (user_id, coupon_id)`, ensuring the database engine rejects duplicate redemptions at the storage layer even under extreme concurrency.
