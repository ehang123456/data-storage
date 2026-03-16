/*
  # Create logs table for system monitoring

  1. New Tables
    - `logs_68459`
      - `id` (primary key, UUID)
      - `user_id` (UUID, foreign key to users_68459.id)
      - `action` (text, not null)
      - `table_name` (text)
      - `record_id` (UUID)
      - `details` (jsonb)
      - `ip_address` (text)
      - `user_agent` (text)
      - `created_at` (timestamp, default now())
      - `level` (text, default 'info')
*/
CREATE TABLE IF NOT EXISTS logs_68459 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users_68459(id),
  action text NOT NULL,
  table_name text,
  record_id uuid,
  details jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now(),
  level text DEFAULT 'info'
);