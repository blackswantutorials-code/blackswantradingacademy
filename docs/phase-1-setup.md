# Phase 1 — Setup and acceptance checklist

## Current status
The migration and architecture specification are prepared on the feature branch. No production deployment or Cloudflare resource changes are made by this phase.

## Apply the D1 migration (staging first)
1. In Cloudflare Dashboard, open Workers & Pages → D1 SQL Database.
2. Create a staging database named blackswan-learning-staging.
3. Open its Console and run the SQL from migrations/0001_learning_platform.sql.
4. Create a separate production D1 database only after staging tests pass.
5. Bind the database to the learning API Worker as DB.

## Configure private file storage
1. Create a private R2 bucket, e.g. blackswan-learning-private.
2. Bind it to the Worker as LEARNING_PRIVATE.
3. Do not enable public bucket access.
4. Save payment proof and meeting recording objects under non-guessable object keys.

## Credentials
Add Razorpay and LiveKit credentials using Cloudflare Worker → Settings → Variables and Secrets → encrypted secrets. Do not paste secrets into GitHub, chat, source files or browser code.

## Phase 1 acceptance tests
- A student with no active enrollment cannot fetch paid course materials.
- An active paid student can fetch material for the enrolled course only.
- A student enrolled in Batch A cannot fetch Batch B recordings.
- A teacher can host meetings only for assigned batches.
- A browser cannot mark a payment as paid by editing client-side data.
- Manual payment approval requires an admin and is audited.
- A Razorpay webhook with an invalid signature is rejected.
- Replaying the same valid webhook event does not create duplicate payment/enrollment records.
- Session tokens are hashed in the database and cookies are HttpOnly, Secure and SameSite.
- Existing homepage, trading pages and existing market API continue to work unchanged.

## Next implementation step
After the staging D1 database and private R2 bucket are available, implement the Worker authentication and authorization API, then the admin/student screens. Configure Razorpay and LiveKit secrets only through Cloudflare's encrypted secret controls.
