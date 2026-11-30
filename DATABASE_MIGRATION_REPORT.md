# DATABASE MIGRATION REPORT — FEELFREAK

---

## 1. Schema Additions & Constraints Summary

1. **`user_interactions` Table:**
   - Enforced composite constraint:
     ```sql
     UNIQUE KEY uq_user_target (user_id, target_type, target_id)
     ```
   - Primary key lookup and foreign key index performance verified.

2. **`xp_transactions` Table:**
   - Verified columns:
     ```sql
     id VARCHAR(64) PRIMARY KEY,
     user_id VARCHAR(64) NOT NULL,
     amount INT NOT NULL,
     reason VARCHAR(255) NOT NULL,
     category VARCHAR(50) NOT NULL,
     created_at VARCHAR(50),
     created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     INDEX idx_user (user_id)
     ```

3. **`debates` Table:**
   - Supported status column values: `ENUM('ACTIVE', 'RESOLVED', 'LOCKED') DEFAULT 'ACTIVE'`.
   - Structured JSON column `verdict` for storing winner, takeaways, and consensus percentages.
