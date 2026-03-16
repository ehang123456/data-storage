import { createClient } from '@supabase/supabase-js';

// Supabase project configuration
const SUPABASE_URL = 'https://www.weavefox.cn/api/open/v1/supabase_proxy/697';
const SUPABASE_ANON_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzYyNDg2NDc3LCJleHAiOjEzMjczMTI2NDc3fQ.yG6H0wXay6-cfNQB9UmRYC9WBFC5QPBv4IUFT-sI8FM';

// Create a single supabase client for interacting with your database
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default supabase;