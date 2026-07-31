-- Baseline used only when Docker initializes an empty PostgreSQL volume.
-- Incremental changes belong in src/database/migrations and must be applied
-- with `pnpm migration:run`.

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Domain enums
CREATE TYPE user_role AS ENUM ('ADMIN', 'PARTICIPANT', 'MENTOR', 'JUDGE', 'NGO_MANAGER', 'COMPANY_MANAGER');
CREATE TYPE edition_status AS ENUM ('PLANNED', 'OPEN', 'TEAM_FORMING', 'EXECUTION', 'CLOSING', 'FINISHED', 'ARCHIVED');
CREATE TYPE project_status AS ENUM ('AVAILABLE', 'ASSIGNED', 'IN_DEVELOPMENT', 'PRESENTED', 'FINISHED', 'REJECTED');
CREATE TYPE team_status AS ENUM ('FORMING', 'ACTIVE', 'FINISHED');
CREATE TYPE participant_status AS ENUM ('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'REJECTED', 'ASSIGNED', 'ACTIVE', 'FINISHED');
CREATE TYPE mentor_status AS ENUM ('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED');
CREATE TYPE organization_type AS ENUM ('NGO', 'COMPANY', 'EDUCATIONAL_INSTITUTION');
CREATE TYPE organization_status AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE certificate_type AS ENUM ('PARTICIPATION', 'MENTORSHIP', 'JUDGE');
CREATE TYPE participation_level AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE follow_up_status AS ENUM ('NORMAL', 'WARNING', 'CRITICAL');
CREATE TYPE evaluation_result AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'OUTSTANDING');
CREATE TYPE organization_member_role AS ENUM ('REPRESENTATIVE', 'COORDINATOR', 'COLLABORATOR');
CREATE TYPE invitation_type AS ENUM ('PARTICIPANT', 'MENTOR', 'JUDGE');
CREATE TYPE invitation_status AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'REJECTED');
CREATE TYPE milestone_type AS ENUM ('REFERENCE', 'DELIVERABLE');
CREATE TYPE milestone_status AS ENUM ('PENDING', 'COMPLETED');

-- Identity and organizations
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name varchar NOT NULL,
  last_name varchar NOT NULL,
  email varchar NOT NULL UNIQUE,
  password varchar NOT NULL,
  phone varchar,
  avatar_url varchar,
  refresh_token varchar,
  refresh_token_expires_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL UNIQUE
);

CREATE TABLE user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  UNIQUE (user_id, role_id)
);

CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  type varchar NOT NULL,
  description text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_title varchar,
  role varchar NOT NULL,
  active boolean NOT NULL DEFAULT true,
  UNIQUE (organization_id, user_id)
);

-- Program editions
CREATE TABLE editions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  description text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status edition_status NOT NULL DEFAULT 'PLANNED',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  description text,
  date date NOT NULL,
  type milestone_type NOT NULL,
  status milestone_status NOT NULL DEFAULT 'PENDING',
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX milestones_edition_id_date_idx
  ON milestones (edition_id, date);

CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  description text,
  status project_status NOT NULL DEFAULT 'AVAILABLE',
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  status team_status NOT NULL DEFAULT 'FORMING',
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  project_id uuid UNIQUE REFERENCES projects(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE edition_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES organizations(id),
  status participant_status NOT NULL DEFAULT 'REGISTERED',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (edition_id, user_id)
);

CREATE TABLE edition_mentors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES organizations(id),
  status mentor_status NOT NULL DEFAULT 'REGISTERED',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (edition_id, user_id)
);

CREATE TABLE team_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES edition_participants(id) ON DELETE CASCADE,
  UNIQUE (team_id, participant_id)
);

CREATE TABLE team_mentors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES edition_mentors(id) ON DELETE CASCADE,
  UNIQUE (team_id, mentor_id)
);

-- Monitoring and completion
CREATE TABLE followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES edition_mentors(id),
  observations text,
  alerts text,
  participation_level varchar NOT NULL,
  attendance boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  evaluator_id uuid NOT NULL REFERENCES users(id),
  observations text,
  result evaluation_result NOT NULL DEFAULT 'PENDING',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  edition_id uuid NOT NULL REFERENCES editions(id) ON DELETE CASCADE,
  type certificate_type NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, edition_id, type)
);

-- TypeORM migration bookkeeping. The enum migration is represented in this
-- baseline already, so a new database must not execute it again.
CREATE TABLE migrations (
  id SERIAL PRIMARY KEY,
  timestamp bigint NOT NULL,
  name varchar NOT NULL
);

INSERT INTO migrations (timestamp, name)
VALUES 
  (1770000000000, 'InitialSchema1770000000000'),
  (1780444800000, 'UpdateSystemEnums1780444800000'),
  (1782213784093, 'CreateMilestones1782213784093'),
  (1782606100000, 'AddRefreshTokenToUser1782606100000');
