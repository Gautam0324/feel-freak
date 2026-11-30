# DATABASE MIGRATION VERIFICATION — FEELFREAK

---

## 1. Migrations Added in `backend/db/migrate.mjs`

1. **`reward_outbox` Table:**
   - Durable ledger of asynchronous reward events with status tracking and exponential retry schedules.
   - Unique key on `event_key`.

2. **`coupons` Table:**
   - Inventory tracking with `total_quantity`, `claimed_quantity`, and active status checks.

3. **`user_redemptions` Table:**
   - Enforces `UNIQUE KEY uq_user_coupon (user_id, coupon_id)` to prevent multiple claims per user at the storage engine level.
