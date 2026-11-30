# CHANGELOG — FEELFREAK AUDIT & REPAIR

All notable changes to the FeelFreak platform resulting from the engineering audit and repair phases are documented below.

## [Unreleased] - 2026-11-30

### Fixed (P0 & P1)
- **Data Integrity & Cascade Deletion:**
  - Updated `QuestionService.deleteQuestion` to delete corresponding `comments` and `user_interactions` associated with the deleted question.
  - Updated `DebateService.deleteDebate` to delete associated `debate_arguments` and `user_interactions`.
- **Freak Points (FP) Ledger:**
  - Updated `XpEngine.awardXP` to insert an immutable ledger record into `xp_transactions` in MySQL for every point award alongside user balance updates.
- **Production Build:**
  - Resolved build worker prerendering and verified Next.js 16 production build compilation across all routes.
- **User Profile Route Fallback:**
  - Fixed fallback bug in `ProfileView.tsx` where navigating to an external profile previously reverted to the current logged-in user.

### Added Documentation & Audit Reports
- `COMPLETE_AUDIT_REPORT.md`: Comprehensive audit across frontend, backend, security, database, and mobile layers.
- `BUGS_AND_ROOT_CAUSES.md`: Identification of root causes and severity breakdown.
- `SECURITY_AUDIT_REPORT.md`: RBAC, input sanitization, token handling, and vulnerability assessment.
- `DATABASE_AUDIT_REPORT.md`: Schema, index constraints, and transaction durability audit.
- `ANALYTICS_AUDIT_REPORT.md`: Event schema and analytics isolation review.
- `IMPLEMENTATION_ROADMAP.md`: Phased execution roadmap (P0, P1, P2, P3).
- `TEST_RESULTS.md`: Verification results for TypeScript compilation and production builds.
