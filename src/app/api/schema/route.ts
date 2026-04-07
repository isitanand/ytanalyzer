import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  const { data: inputs } = await supabaseAdmin.from('audience_inputs').select('*').limit(1);
  const { data: themes } = await supabaseAdmin.from('content_themes').select('*').limit(1);

  return NextResponse.json({
    inputs: inputs && inputs.length > 0 ? Object.keys(inputs[0]) : [],
    themes: themes && themes.length > 0 ? Object.keys(themes[0]) : [],
    inputsRaw: inputs,
    themesRaw: themes
  });
}
