-- Optional SQL upgrade for native columns & audit tables in Supabase
-- Note: The application also embeds structured metadata safely in `members.message`
-- so it operates seamlessly even before running this migration.

ALTER TABLE members ADD COLUMN IF NOT EXISTS surname VARCHAR(120);
ALTER TABLE members ADD COLUMN IF NOT EXISTS other_names VARCHAR(200);
ALTER TABLE members ADD COLUMN IF NOT EXISTS ncpwd_number VARCHAR(60);
ALTER TABLE members ADD COLUMN IF NOT EXISTS special_interest_group VARCHAR(80);
ALTER TABLE members ADD COLUMN IF NOT EXISTS is_diaspora BOOLEAN DEFAULT FALSE;
ALTER TABLE members ADD COLUMN IF NOT EXISTS diaspora_country VARCHAR(100);
ALTER TABLE members ADD COLUMN IF NOT EXISTS diaspora_city VARCHAR(120);
ALTER TABLE members ADD COLUMN IF NOT EXISTS membership_status VARCHAR(30) DEFAULT 'Active';
ALTER TABLE members ADD COLUMN IF NOT EXISTS resigned_at TIMESTAMPTZ;
ALTER TABLE members ADD COLUMN IF NOT EXISTS resign_reason TEXT;
ALTER TABLE members ADD COLUMN IF NOT EXISTS consent_timestamp TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS consent_logs (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT REFERENCES members(id) ON DELETE RESTRICT,
  id_number VARCHAR(20) NOT NULL,
  action VARCHAR(80) NOT NULL,
  consent_version VARCHAR(40),
  method VARCHAR(80),
  ip_address VARCHAR(80),
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_requests (
  id BIGSERIAL PRIMARY KEY,
  requester_name VARCHAR(200) NOT NULL,
  requester_email VARCHAR(200) NOT NULL,
  requester_phone VARCHAR(40),
  member_id_number VARCHAR(20),
  document_id VARCHAR(80) NOT NULL,
  purpose TEXT NOT NULL,
  status VARCHAR(40) DEFAULT 'Pending Review',
  reviewed_by VARCHAR(120),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
