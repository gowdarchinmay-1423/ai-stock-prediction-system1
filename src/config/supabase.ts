/**
 * @file config/supabase.ts
 * Real Supabase Client Initialization using runtime environment variables.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const sanitizeSupabaseUrl = (url: string | undefined | null): string => {
  if (!url) return '';
  let cleaned = url.trim();
  cleaned = cleaned.replace(/\/+$/, '');
  if (cleaned.toLowerCase().endsWith('/rest/v1')) {
    cleaned = cleaned.slice(0, -8);
  } else if (cleaned.toLowerCase().endsWith('/auth/v1')) {
    cleaned = cleaned.slice(0, -8);
  }
  cleaned = cleaned.replace(/\/+$/, '');
  return cleaned;
};

const rawUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseUrl = sanitizeSupabaseUrl(rawUrl);
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY?.trim();

console.log(
  "[Supabase Runtime] URL:",
  (import.meta as any).env?.VITE_SUPABASE_URL
);

console.log(
  "[Supabase Runtime] Key present:",
  Boolean((import.meta as any).env?.VITE_SUPABASE_ANON_KEY)
);

console.log(
  "[Supabase Runtime] createClient URL:",
  supabaseUrl
);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '[Supabase Config Error] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.\n' +
    'Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Google AI Studio Secrets/Environment Settings.'
  );
}

export const supabase: SupabaseClient | null = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export default supabase;

