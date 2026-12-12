# BLACKSWAN Learning Platform — Phase 1 Architecture

## Confirmed product rules
- Live classes target 50–100 participants per room.
- Live classes support camera, microphone, screen share, chat and recording.
- YouTube lessons and course material are available only to students with an active paid course enrollment.
- A class recording is available only to active students in the exact batch that owns the recording.
- Payments support both manual verification and Razorpay.
- Existing BLACKSWAN public pages and trading features must remain intact.

## Proposed architecture
- Existing static site: Cloudflare Pages; add learning pages as isolated routes/pages.
- API: Cloudflare Worker. All authorization, enrollment checks, payment state changes and signed meeting-token issuance happen server-side.
- Database: Cloudflare D1 using migrations/0001_learning_platform.sql.
- Private files and recordings: Cloudflare R2. Store object keys in D1; never expose permanent public object URLs.
- Video rooms: LiveKit Cloud using short-lived server-generated access tokens. Configure room capacity to 100 and recording through LiveKit Egress to a private R2 destination.
- Lessons: YouTube playlist/video IDs stored in D1. The page checks paid enrollment before rendering an embedded player. YouTube embedding is not DRM; links and screen capture cannot be fully prevented.

## Payment lifecycle
### Manual
1. Student submits a payment reference and optional proof.
2. Payment enters under_review; proof is uploaded to private R2.
3. Admin checks the payment externally and approves or rejects it.
4. Only approval by an authorized admin creates/activates the enrollment.
5. Every approval/rejection is written to audit_logs.

### Razorpay
1. Worker creates an order using the server-side Razorpay secret and the course fee from D1.
2. Browser receives only the public key ID and order details.
3. Worker verifies checkout signature using order ID, payment ID and server secret.
4. Razorpay webhook signature is independently verified against the raw request body.
5. payment_webhook_events.provider_event_id makes webhook processing idempotent.
6. Never activate enrollment based only on a browser callback or client-supplied paid=true.

## Authorization rules
- Super Admin/Admin: manage users, courses, batches, materials, payments and meetings according to assigned permissions.
- Teacher: manage only batches assigned in batch_teachers; host only meetings for those batches.
- Student: view only published course materials when an active enrollment exists for that course; view recordings only when an active enrollment exists for the exact recording batch.
- Meeting token endpoint checks active batch enrollment (or assigned teacher/admin role) before issuing a short-lived LiveKit token.
- R2 download endpoint checks the same policy before streaming or issuing a very short-lived signed URL.

## Security baseline
- HTTPS only; Secure, HttpOnly, SameSite cookies for sessions.
- Store only a hash of random session tokens in D1; rotate and revoke sessions on logout/password reset.
- Passwords must be hashed server-side with a modern password KDF (Argon2id where supported; otherwise PBKDF2-HMAC-SHA-256 with a strong work factor and per-user salt). Never store plaintext passwords.
- Enforce role and resource ownership checks on every API request; do not rely on hidden UI controls.
- Keep Razorpay secrets, LiveKit API secret and R2 credentials in Cloudflare Worker secrets, never in GitHub or browser JavaScript.
- Verify Razorpay webhook signatures over the exact raw request body before parsing/processing.
- Validate inputs, limit request size, rate-limit login/payment/token endpoints, and use CSRF protection for cookie-authenticated state-changing requests.
- Use parameterized D1 statements. Avoid logging passwords, tokens, payment secrets or full payment payloads.
- Recording objects and manual payment proofs remain private in R2. Use short-lived, authorization-gated access.
- Do not store card numbers, CVV, UPI PINs or bank credentials.

## Phase 1 scope
Included in this branch:
- D1 schema for identity, sessions, courses, batches, teacher assignments, enrollments, manual/Razorpay payments, webhook idempotency, study materials, live meetings, attendance, recordings and audit logs.
- Architecture and security specification.

Not yet included:
- Production login UI/API, password reset/email OTP, Razorpay checkout/webhook endpoints, LiveKit token/recording endpoints, R2 upload/download endpoints, admin screens or student dashboards.
- Cloudflare D1/R2/Worker resources, secrets or production deployment. Those require Cloudflare account configuration and encrypted secret entry.

## Required deployment configuration (do not commit secrets)
Worker secrets:
- RAZORPAY_KEY_ID (public checkout identifier only; server config remains controlled)
- RAZORPAY_KEY_SECRET
- RAZORPAY_WEBHOOK_SECRET
- LIVEKIT_API_KEY
- LIVEKIT_API_SECRET
- LIVEKIT_URL

Bindings:
- D1: DB
- R2: LEARNING_PRIVATE

Before production launch, run migrations on a staging D1 database, test role and enrollment boundaries, verify Razorpay webhook replay handling, and test recording access using accounts from two different batches.
