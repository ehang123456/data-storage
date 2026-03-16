/*
  # Create data table for storage management

  1. New Tables
    - `data_68459`
      - `id` (primary key, UUID)
      - `name` (text, not null)
      - `description` (text)
      - `content` (jsonb)
      - `version` (integer, default 1)
      - `created_by` (UUID, foreign key to users_68459.id)
      - `created_at` (timestamp, default now())
      - `updated_at` (timestamp, default now())
*/
CREATE TABLE IF NOT EXISTS data_68459 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  content jsonb,
  version integer DEFAULT 1,
  created_by uuid REFERENCES users_68459(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);