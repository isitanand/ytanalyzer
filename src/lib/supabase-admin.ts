import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client for SERVER-SIDE usage (service role — bypasses RLS).
 * Only import this in server actions or API routes, NEVER in 'use client' files.
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
