# SECURITY AUDIT REPORT — FEELFREAK

**Security Level:** Production Audit  
**Status:** In Progress (Audit Complete, Remediation Planned)

---

## 1. Authentication & Authorization

### Findings
1. **JWT Verification:**
   - Handled via `AuthService.getUserFromToken`.
   - Secret key is read from `process.env.JWT_SECRET`. Fallback mechanism should be strictly prohibited in production.
2. **Missing Token Expiration on Inactive Sessions:**
   - Tokens are issued with standard expiration, but no server-side revocation mechanism exists for compromised tokens or immediate logout.
3. **Role-Based Access Control (RBAC):**
   - Endpoints in `app.controller.ts` check `isAdmin` and `canModerate`.
   - Certain mutation endpoints (such as deleting comments or resolving moderation reports) must enforce strict ownership verification.

---

## 2. Injection Vulnerabilities

1. **SQL Injection:**
   - The majority of database queries use parameterized SQL (`pool.query('SELECT ... WHERE id = ?', [id])`), which protects against standard SQL injection.
   - Dynamic query building in search and filtering routes must continue using parameterized bindings instead of string concatenation.
2. **Cross-Site Scripting (XSS):**
   - React automatically escapes text in JSX.
   - Any raw HTML rendering (`dangerouslySetInnerHTML`) must be audited or avoided. User inputs (argument content, bio, comments) should be trimmed and sanitized against HTML tags.

---

## 3. Data Protection & Exposure

1. **Sensitive Fields in API Responses:**
   - User queries must explicitly omit `password_hash` from user models and never serialize it into public endpoints.
2. **CORS & Headers:**
   - Security headers (CSP, HSTS, X-Content-Type-Options) should be enforced via `next.config.ts`.
