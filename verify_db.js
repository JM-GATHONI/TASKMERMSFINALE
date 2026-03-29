import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not found in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
  console.log('Verifying Supabase Connection and User...');
  console.log('URL:', supabaseUrl);
  
  try {
    // 1. Check profiles
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', 'jose.mfavour@gmail.com')
      .single();

    if (profileError) {
      console.log('Profile Error:', profileError.message);
    } else {
      console.log('Super Admin Profile Found:', JSON.stringify(profile, null, 2));
    }

    // 2. Check user_roles
    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('*');

    if (rolesError) {
      console.log('User Roles Table Error:', rolesError.message);
    } else {
      console.log('User Roles Count:', roles ? roles.length : 0);
    }

    // 3. Check new tables
    const tables = ['field_agents', 'contractors', 'caretakers'];
    for (const table of tables) {
      const { error } = await supabase.from(table).select('*').limit(1);
      if (error) {
        console.log(`Table ${table} Error:`, error.message);
      } else {
        console.log(`Table ${table} exists and is accessible.`);
      }
    }
  } catch (err) {
    console.error('Unexpected Error:', err);
  }
}

verify();
