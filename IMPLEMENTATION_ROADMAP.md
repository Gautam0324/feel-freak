# IMPLEMENTATION ROADMAP — FEELFREAK

---

## Phase P0: Critical Infrastructure, Security & Data Integrity
1. **Fix Prerender / Static Build Issue:**
   - Configure dynamic export on Swagger/API routes so `next build` passes cleanly.
2. **Atomic FP Ledger:**
   - Create transactional SQL recording for Freak Points in `XpEngine` to eliminate point duplication and race conditions.
3. **Double-Voting Prevention:**
   - Enforce database-level uniqueness for user interactions on debates and polls (`(user_id, target_id, target_type)`).
4. **Data Cascade on Content Deletion:**
   - Update `deleteDebate` and `deleteQuestion` to clean up related interactions, arguments, and comments atomically.

---

## Phase P1: Lifecycle, Analytics & High-Priority Features
1. **Debate Lifecycle Automation:**
   - Automatically finalize expired debates (`endsAt < NOW()`) and distribute rewards to winning voters/creators.
2. **Pure Analytics Isolation:**
   - Separate real user client-side event tracking from simulated background traffic so GA4 reports reflect genuine user actions.
3. **Atomic Coupon Redemption:**
   - Implement single-query atomic stock decrement for rewards/coupons.

---

## Phase P2: Retention, UX & Android Readiness
1. **Empty States & Onboarding:**
   - Refine first-time user guidance on creating their first debate or casting their first vote.
2. **Android Play Store Readiness:**
   - Validate Expo Android build configuration, deep links, permissions, and manifest consistency.

---

## Phase P3: Growth, Monetization & Advanced Features
1. **Sponsored Debates & Tribe Rewards:**
   - Advanced leaderboards, brand partnerships, and custom badge rewards.
