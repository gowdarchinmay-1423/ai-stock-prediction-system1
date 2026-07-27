/**
 * @file config/environment.ts
 * Central Environment Variable Configuration and Type-Safe Getter.
 */

export interface EnvironmentConfig {
  supabase: {
    url: string;
    anonKey: string;
    isConfigured: boolean;
  };
  api: {
    baseUrl: string;
    timeout: number;
  };
  app: {
    name: string;
    version: string;
    isDev: boolean;
    isProduction: boolean;
  };
}

const getEnvVar = (key: string, defaultValue: string = ''): string => {
  try {
    const metaEnv = (import.meta as any).env;
    if (metaEnv && typeof metaEnv[key] === 'string') {
      return metaEnv[key];
    }
  } catch (e) {
    // Ignore error in non-Vite environments
  }
  return defaultValue;
};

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

const rawSupabaseUrl = getEnvVar('VITE_SUPABASE_URL', '');
const supabaseUrl = sanitizeSupabaseUrl(rawSupabaseUrl);
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY', '').trim();

const isDev = Boolean((import.meta as any)?.env?.DEV ?? true);
const isProd = Boolean((import.meta as any)?.env?.PROD ?? false);

export const env: EnvironmentConfig = {
  supabase: {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    isConfigured: Boolean(
      supabaseUrl && 
      supabaseAnonKey && 
      !supabaseUrl.includes('your-supabase-project') &&
      !supabaseAnonKey.includes('your-supabase-anon-key')
    ),
  },
  api: {
    baseUrl: getEnvVar('VITE_API_BASE_URL', 'http://localhost:8000/api/v1'),
    timeout: 15000,
  },
  app: {
    name: 'AI Stock Prediction & Portfolio Allocation System',
    version: '1.0.0-phase2-arch',
    isDev,
    isProduction: isProd,
  },
};

export default env;
