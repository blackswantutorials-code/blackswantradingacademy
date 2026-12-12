# BLACKSWAN Learning Platform — Phase 3: Live Classroom & Study Library

## Scope confirmed
Add a Google Meet-like live classroom, YouTube lesson series, and downloadable/viewable study notes to the existing BLACKSWAN Learning Platform. This is an in-platform classroom experience; it does not require students to leave the academy site to join a class.

## 1. Live Classroom
Use LiveKit Cloud for real-time audio/video and screen sharing (WebRTC), with the BLACKSWAN site providing the schedule, room UI, access checks, and attendance.
- Admin/teacher can schedule a class for a specific course and batch.
- Student dashboard shows upcoming/live classes and a Join Class action.
- In-room controls: camera, microphone, screen share, participant list, chat, leave.
- Room capacity target: 50–100 participants.
- Teacher/admin can end the class; attendance records join/leave and duration.
- Recording is optional per class. Store recordings in private Cloudflare R2, not public URLs.
- Worker issues short-lived LiveKit tokens only after checking teacher assignment or active enrollment in the exact batch.
- Never expose LIVEKIT_API_SECRET in browser code.

## 2. YouTube Video Series
- Admin creates a course module/section and adds lessons in display order.
- Each lesson stores a YouTube video ID or playlist ID, title, description, thumbnail metadata, and sort order.
- Student sees modules and lessons in a course player with previous/next navigation and completion tracking.
- Worker verifies active course enrollment before returning lesson metadata.
- Embed YouTube using the official player; do not claim DRM or promise that screen recording/download can be prevented.
- Support unlisted videos/playlists, while explaining that unlisted URLs can still be shared by viewers.

## 3. Study Material & Notes
- Admin/teacher uploads PDF, DOC/DOCX, PPT/PPTX, and image notes, grouped by course/module/batch.
- Store files in a private R2 bucket. Store only object keys and metadata in D1.
- Student can view/download only when enrolled in the matching course; batch-only files require active enrollment in the exact batch.
- Upload and download endpoints must enforce file-size/type limits, authorization, safe filenames, and audit logs.
- No public R2 bucket or permanent public file URLs.

## 4. Dashboard experience
Admin/teacher:
- Create/edit courses, modules, lessons, notes, live-class schedule.
- Assign teachers to batches.
- View attendance and upload class recordings.
Student:
- My Courses, Video Lessons, Study Notes, Upcoming/Live Classes, Attendance, and progress.
- Mobile-first responsive design with BLACKSWAN dark/gold styling.

## 5. Required Cloudflare / provider configuration (staging first)
- D1 binding: DB (existing staging database).
- R2 binding: LEARNING_PRIVATE (private bucket, staging).
- Worker secrets: LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL.
- Worker variables: APP_ORIGIN set to the exact staging frontend HTTPS origin.
- LiveKit Cloud project configured for the expected participant capacity and recording egress.
- Do not add secrets to GitHub, source code, client-side JavaScript, or chat.

## 6. Required implementation endpoints
- Admin: create/update course modules and lessons; create/update study materials; create/schedule/end live meetings.
- Student: list enrolled courses/modules/lessons; fetch authorized note metadata; obtain short-lived authorized note download/view response; list upcoming/live meetings; request a short-lived LiveKit join token.
- LiveKit webhook: verify provider signature and record room/participant/egress events idempotently.
- Attendance: record participant join/leave from trusted server/provider events; do not trust client-supplied attendance totals.

## 7. Acceptance checks
- Student from Batch A cannot fetch Batch B-only notes or recordings.
- Unenrolled student cannot fetch paid course videos or join a live class.
- Assigned teacher can host only their assigned batch.
- Expired/revoked session cannot access classroom or materials.
- LiveKit token is short-lived and scoped to one room with the correct role.
- R2 objects remain private; guessed object keys do not bypass authorization.
- YouTube lesson order and previous/next navigation work on mobile.
- Attendance is recorded once per participant/session and duplicate webhooks are safe.
- Existing homepage, trading pages, Angel One market-data worker, and Paper Trading Production remain unchanged.

## Implementation status
This document records the confirmed Phase 3 scope. The existing feature branch currently contains the Phase 1 D1 schema and initial authentication/admin API; it does not yet contain the LiveKit, YouTube lesson library, or private R2 upload/download implementation. Implement and test these features on this staging branch before any production release.
