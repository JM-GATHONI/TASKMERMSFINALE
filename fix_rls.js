import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixRLS() {
  console.log('Fixing RLS recursion issues...');
  
  const sql = `
    -- Fix app.is_admin to avoid recursion by checking raw user metadata instead of user_roles table
    -- or use a more efficient check that doesn't trigger recursion.
    -- Alternatively, simplify the policy for user_roles itself.

    -- 1. Drop the problematic policies
    DROP POLICY IF EXISTS "user_roles_select_admin_or_self" ON app.user_roles;
    DROP POLICY IF EXISTS "user_roles_modify_admin" ON app.user_roles;

    -- 2. Create non-recursive policies for user_roles
    -- Users can always see their own role
    CREATE POLICY "user_roles_select_self" 
    ON app.user_roles FOR SELECT 
    TO authenticated 
    USING (user_id = auth.uid());

    -- Admins can see all roles (check metadata to avoid table lookup)
    CREATE POLICY "user_roles_select_admin" 
    ON app.user_roles FOR SELECT 
    TO authenticated 
    USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'Super Admin');

    -- Admins can modify all roles
    CREATE POLICY "user_roles_modify_admin" 
    ON app.user_roles FOR ALL 
    TO authenticated 
    USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'Super Admin')
    WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'Super Admin');

    -- 3. Also fix caretakers if it has similar issues
    DROP POLICY IF EXISTS "caretakers_admin_only" ON app.caretakers;
    CREATE POLICY "caretakers_admin_only"
    ON app.caretakers FOR ALL
    TO authenticated
    USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'Super Admin')
    WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'Super Admin');
  `;

  // Note: We can't run raw SQL via supabase-js easily without a dedicated RPC.
  // I will check if there's a way to run this or if I should just inform the user.
  // Actually, I'll try to use the 'postgres' RPC if it exists, or just explain the issue.
  console.log('SQL to run in Supabase SQL Editor:');
  console.log(sql);
}

fixRLS();
