import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  const { data, error } = await supabaseAdmin.from('content_themes').select('id, title, source_id').order('created_at', { ascending: false }).limit(25);
  
  if (error) return NextResponse.json({ error });

  const toDelete = data.filter((d: any) => 
    d.title.includes("Rickroll") || 
    d.title.includes("Meme") || 
    d.title.includes("April Fool") || 
    d.title.includes("MrBeast")
  );
  
  if (toDelete.length > 0) {
    const ids = toDelete.map((d: any) => d.id);
    const { error: delError } = await supabaseAdmin.from('content_themes').delete().in('id', ids);
    return NextResponse.json({ message: "Deleted rows", count: ids.length, deleted: toDelete });
  }

  return NextResponse.json({ message: "No rows matched", activeRows: data });
}
