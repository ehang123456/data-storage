/*
  # Create backup table for storage management

  1. New Tables
    - `backups_68459`
      - `id` (primary key, UUID)
      - `name` (text, not null)
      - `description` (text)
      - `file_path` (text, not null)
      - `size` (integer)
      - `created_by` (UUID, foreign key to users_68459.id)
      - `created_at` (timestamp, default now())
      - `status` (text, default 'active')
*/
CREATE TABLE IF NOT EXISTS backups_68459 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  file_path text NOT NULL,
  size integer,
  created_by uuid REFERENCES users_68459(id),
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'active'
);