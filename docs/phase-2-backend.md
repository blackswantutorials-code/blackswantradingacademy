# BLACKSWAN Learning Platform — Phase 2 Backend

This phase adds the first Cloudflare Worker API for the separate learning platform. It does not modify the production trading Worker.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Worker health check |
| POST | /api/auth/register | Create a pending student account |
| POST | /api/auth/login | Sign in an active account |
| GET | /api/auth/me | Read the current session |
| POST | /api/auth/logout | Revoke the current session |
| POST | /api/admin/bootstrap | Create the first super administrator |
| GET | /api/admin/students | List the latest 100 students |
| PATCH | /api/admin/students/:id/status | Activate, suspend, or disable a student |

## Security controls

- Passwords use PBKDF2-HMAC-SHA-256 with a random per-user salt.
- Session tokens are random; only SHA-256 hashes are stored in D1.
- Session cookies are Secure, HttpOnly, and SameSite=Strict.
- Sessions expire after seven days by default and are revoked on logout.
- New students start as pending and cannot sign in until approved.
- Admin routes require an active admin or super_admin session.
- First-admin bootstrap requires a Worker secret and refuses a second administrator.
- Mutating requests reject mismatched Origin headers when APP_ORIGIN is configured.
- API responses use no-store caching.

## Staging setup

1. Create a separate Cloudflare Worker named blackswan-learning-api-staging. Do not route or bind it to the production trading API.
2. Deploy from this worker directory using Wrangler in a trusted development environment.
3. Confirm the D1 binding is named DB and points to blackswan-learning-staging.
4. Add a long, unique secret: wrangler secret put BOOTSTRAP_ADMIN_KEY
5. If the frontend uses another origin, set APP_ORIGIN to its exact HTTPS origin.
6. Test GET /api/health.
7. Call POST /api/admin/bootstrap with the secret in x-bootstrap-key and JSON fields full_name, email, password.
8. Immediately delete BOOTSTRAP_ADMIN_KEY from Worker secrets after creating the first administrator.
9. Sign in using POST /api/auth/login and verify GET /api/auth/me.

## Example payloads

Student registration:
{
  "full_name": "Student Name",
  "email": "student@example.com",
  "phone": "+919876543210",
  "password": "Use-A-Long-Unique-Password"
}

Login:
{
  "identifier": "student@example.com",
  "password": "Use-A-Long-Unique-Password"
}

Bootstrap administrator:
{
  "full_name": "Academy Administrator",
  "email": "admin@example.com",
  "password": "Use-A-Different-Long-Unique-Password"
}

## Not yet included

Payment verification, Razorpay webhooks, manual payment proof review, LiveKit token issuance, private R2 recording delivery, course/batch management UI, password reset, email/phone verification, rate limiting, and automated security tests are later phases. This is an authentication foundation, not a complete production-ready learning platform. Review deployment configuration and test the staging API before enrolling real students.


## Cloudflare staging deployment

The `blackswan-learning-api-staging` Worker is connected to this repository's `feature/blackswan-agency-platform` branch. A documentation-only commit can be used to verify that the Git integration starts a build; configure and verify the Worker deployment before using the API.
