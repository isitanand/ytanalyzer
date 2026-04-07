import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  const { data, error } = await supabaseAdmin.rpc('match_audience_inputs', {
    query_embedding: '[0.0, 0.0]', 
    match_threshold: 0.5, 
    match_count: 5 
  }).select('*').limit(1);

  // Fallback to fetch all routines if the RPC specifically fails to exist
  const res = await supabaseAdmin.from('pg_proc').select('proname').limit(10);

  return NextResponse.json({ rpc_test: data, rpc_error: error, procedures: res });
}
