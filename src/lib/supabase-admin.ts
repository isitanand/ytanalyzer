import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client for SERVER-SIDE usage (service role — bypasses RLS).
 * Only import this in server actions or API routes, NEVER in 'use client' files.
 * Configured with a custom fetch that enforces a 8-second timeout per request
 * to prevent the pipeline from hanging on a paused/unreachable project.
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    global: {
      fetch: (url, options) => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        return fetch(url, {
          ...options,
          signal: controller.signal,
        }).finally(() => clearTimeout(timeoutId));
      },
    },
  }
);

/**
 * Quick connectivity check — pings Supabase with a 4-second timeout.
 * Returns true if reachable, false otherwise.
 */
export async function checkSupabaseConnectivity(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}
