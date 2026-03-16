/*
  # Create users table with RBAC support

  1. New Tables
    - `users_68459`
      - `id` (primary key, UUID)
      - `email` (unique text, not null)
      - `name` (text, not null)
      - `role` (text, not null, default 'user')
      - `created_at` (timestamp, default now())
*/
CREATE TABLE IF NOT EXISTS users_68459 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);