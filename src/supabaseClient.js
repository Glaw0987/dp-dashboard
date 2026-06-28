import { createClient } from '@supabase/supabase-js';

// Reads from Vite env vars (VITE_ prefix = exposed to the client bundle).
// Set these in .env.local for local dev and in Vercel's project settings
// for production.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
