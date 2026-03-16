/*
  # Create files table for file management

  1. New Tables
    - `files_68459`
      - `id` (primary key, UUID)
      - `name` (text, not null)
      - `original_name` (text, not null)
      - `size` (integer)
      - `type` (text)
      - `path` (text, not null)
      - `version` (integer, default 1)
      - `created_by` (UUID, foreign key to users_68459.id)
      - `created_at` (timestamp, default now())
      - `updated_at` (timestamp, default now())
      - `status` (text, default 'active')
*/
CREATE TABLE IF NOT EXISTS files_68459 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  original_name text NOT NULL,
  size integer,
  type text,
  path text NOT NULL,
  version integer DEFAULT 1,
  created_by uuid REFERENCES users_68459(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  status text DEFAULT 'active'
);