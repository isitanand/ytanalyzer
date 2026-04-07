import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function checkSchema() {
  console.log("Checking columns for audience_inputs...");
  const { data: inputs, error: e1 } = await supabaseAdmin.from('audience_inputs').select('*').limit(1);
  if (inputs && inputs.length > 0) {
    console.log("audience_inputs columns:", Object.keys(inputs[0]));
  }
  
  console.log("Checking columns for content_themes...");
  const { data: themes, error: e2 } = await supabaseAdmin.from('content_themes').select('*').limit(1);
  if (themes && themes.length > 0) {
    console.log("content_themes columns:", Object.keys(themes[0]));
  }
}

checkSchema();
