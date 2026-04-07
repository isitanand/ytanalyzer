import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function purge() {
  console.log("Checking DB...");
  const { data, error } = await supabaseAdmin.from('content_themes').select('id, title, source_id').order('created_at', { ascending: false }).limit(25);
  if (error) {
    console.error("DB Error", error);
    return;
  }
  
  console.log("Found themes:");
  data.forEach((d: any) => console.log(`- ${d.title} (source: ${d.source_id})`));

  const toDelete = data.filter((d: any) => d.title.includes("Rickroll") || d.title.includes("Meme") || d.title.includes("April Fool") || d.title.includes("MrBeast"));
  
  if (toDelete.length > 0) {
    console.log(`\nFound ${toDelete.length} offending rows. Deleting...`);
    const ids = toDelete.map((d: any) => d.id);
    const { error: delError } = await supabaseAdmin.from('content_themes').delete().in('id', ids);
    if (delError) {
      console.error("Delete Error", delError);
    } else {
      console.log("Deleted successfully.");
    }
  } else {
    console.log("No offending rows found. The bug is in page.tsx frontend.");
  }
}

purge();
