-- BLACKSWAN Learning Platform: Phase 1 schema
-- Cloudflare D1 / SQLite. Apply as a D1 migration after creating the database.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, full_name TEXT NOT NULL, email TEXT UNIQUE, phone TEXT UNIQUE,
 password_hash TEXT, role TEXT NOT NULL CHECK(role IN ('super_admin','admin','teacher','student')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','suspended','disabled')),
 email_verified_at TEXT, phone_verified_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS auth_sessions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, revoked_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, last_seen_at TEXT
);
CREATE TABLE IF NOT EXISTS courses (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT,
 fee_paise INTEGER NOT NULL DEFAULT 0 CHECK(fee_paise >= 0), currency TEXT NOT NULL DEFAULT 'INR',
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_by TEXT REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS batches (
 id TEXT PRIMARY KEY, course_id TEXT NOT NULL REFERENCES courses(id), name TEXT NOT NULL,
 starts_at TEXT, ends_at TEXT, capacity INTEGER NOT NULL DEFAULT 100 CHECK(capacity BETWEEN 1 AND 1000),
 status TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','active','completed','cancelled')),
 created_by TEXT REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS batch_teachers (
 batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
 teacher_id TEXT NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(batch_id, teacher_id)
);
CREATE TABLE IF NOT EXISTS enrollments (
 id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id),
 course_id TEXT NOT NULL REFERENCES courses(id), batch_id TEXT REFERENCES batches(id),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','completed','suspended','cancelled')),
 starts_at TEXT, ends_at TEXT, activated_by TEXT REFERENCES users(id), activated_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(student_id, course_id, batch_id)
);
CREATE TABLE IF NOT EXISTS payments (
 id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id),
 course_id TEXT NOT NULL REFERENCES courses(id), batch_id TEXT REFERENCES batches(id),
 method TEXT NOT NULL CHECK(method IN ('manual','razorpay')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','under_review','paid','failed','refunded','rejected')),
 amount_paise INTEGER NOT NULL CHECK(amount_paise > 0), currency TEXT NOT NULL DEFAULT 'INR',
 manual_reference TEXT, proof_object_key TEXT, razorpay_order_id TEXT UNIQUE,
 razorpay_payment_id TEXT UNIQUE, verified_by TEXT REFERENCES users(id), verified_at TEXT,
 failure_reason TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS payment_webhook_events (
 id TEXT PRIMARY KEY, provider_event_id TEXT NOT NULL UNIQUE, event_type TEXT NOT NULL,
 payload_json TEXT NOT NULL, processed_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS study_materials (
 id TEXT PRIMARY KEY, course_id TEXT NOT NULL REFERENCES courses(id), batch_id TEXT REFERENCES batches(id),
 title TEXT NOT NULL, description TEXT,
 material_type TEXT NOT NULL CHECK(material_type IN ('youtube_playlist','youtube_video','pdf','document','recording')),
 youtube_id TEXT, object_key TEXT,
 access_policy TEXT NOT NULL DEFAULT 'paid_course' CHECK(access_policy IN ('paid_course','batch_only','public')),
 sort_order INTEGER NOT NULL DEFAULT 0,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_by TEXT REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS live_meetings (
 id TEXT PRIMARY KEY, batch_id TEXT NOT NULL REFERENCES batches(id), title TEXT NOT NULL, description TEXT,
 starts_at TEXT NOT NULL, ends_at TEXT,
 status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled','live','ended','cancelled')),
 provider TEXT NOT NULL DEFAULT 'livekit', provider_room_name TEXT NOT NULL UNIQUE,
 host_user_id TEXT NOT NULL REFERENCES users(id),
 recording_enabled INTEGER NOT NULL DEFAULT 1 CHECK(recording_enabled IN (0,1)),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS meeting_attendance (
 id TEXT PRIMARY KEY, meeting_id TEXT NOT NULL REFERENCES live_meetings(id) ON DELETE CASCADE,
 student_id TEXT NOT NULL REFERENCES users(id), joined_at TEXT NOT NULL, left_at TEXT,
 duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK(duration_seconds >= 0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS class_recordings (
 id TEXT PRIMARY KEY, meeting_id TEXT NOT NULL REFERENCES live_meetings(id),
 batch_id TEXT NOT NULL REFERENCES batches(id), title TEXT NOT NULL, object_key TEXT NOT NULL,
 duration_seconds INTEGER, status TEXT NOT NULL DEFAULT 'processing'
 CHECK(status IN ('processing','ready','failed','deleted')),
 access_policy TEXT NOT NULL DEFAULT 'batch_only' CHECK(access_policy='batch_only'),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id TEXT PRIMARY KEY, actor_user_id TEXT REFERENCES users(id), action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id TEXT, metadata_json TEXT, ip_hash TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_expiry ON auth_sessions(user_id, expires_at);
CREATE INDEX IF NOT EXISTS idx_batches_course_status ON batches(course_id, status);
CREATE INDEX IF NOT EXISTS idx_enrollments_student_status ON enrollments(student_id, status);
CREATE INDEX IF NOT EXISTS idx_enrollments_batch_status ON enrollments(batch_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_student_status ON payments(student_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_course_batch ON payments(course_id, batch_id);
CREATE INDEX IF NOT EXISTS idx_materials_course_batch_status ON study_materials(course_id, batch_id, status);
CREATE INDEX IF NOT EXISTS idx_meetings_batch_start ON live_meetings(batch_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_attendance_meeting_student ON meeting_attendance(meeting_id, student_id);
CREATE INDEX IF NOT EXISTS idx_recordings_batch_status ON class_recordings(batch_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_actor_created ON audit_logs(actor_user_id, created_at);
