import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Allow demo mode if credentials are missing
let supabase: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'https://placeholder.supabase.co') {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  console.log('[Supabase] Connected with real credentials');
} else {
  console.warn('[Supabase] Running in demo mode - using placeholder credentials. Update .env with real Supabase credentials for full functionality.');
  // Create a client with placeholder values for demo purposes
  supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-anon-key'
  );
}

export { supabase };

// Export a flag to check if running in demo mode
export const isDemoMode = !supabaseUrl || supabaseUrl === 'https://placeholder.supabase.co';
