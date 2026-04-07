import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client for CLIENT-SIDE usage (anon key — respects RLS).
 * Only uses NEXT_PUBLIC_ prefixed env vars, safe for browser.
 */
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
