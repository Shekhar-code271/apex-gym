import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY_URL = 'apex_gym_supabase_url';
const STORAGE_KEY_ANON = 'apex_gym_supabase_anon_key';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  source: 'env' | 'localStorage' | 'none';
}

/**
 * Resolves current Supabase configuration priority:
 * 1. User manual input in localStorage (settings UI)
 * 2. Vite environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 */
export function getSupabaseConfig(): SupabaseConfig {
  const localUrl = localStorage.getItem(STORAGE_KEY_URL)?.trim() || '';
  const localKey = localStorage.getItem(STORAGE_KEY_ANON)?.trim() || '';

  if (localUrl && localKey) {
    return { url: localUrl, anonKey: localKey, source: 'localStorage' };
  }

  const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (envUrl && envKey && !envUrl.includes('your-project-id')) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }

  return { url: '', anonKey: '', source: 'none' };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(
    url &&
    anonKey &&
    url.startsWith('https://') &&
    url.includes('.supabase.co') &&
    anonKey.length > 20
  );
}

let cachedClient: SupabaseClient | null = null;
let cachedUrl = '';
let cachedKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();

  if (!url || !anonKey) {
    return null;
  }

  if (cachedClient && cachedUrl === url && cachedKey === anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cachedUrl = url;
    cachedKey = anonKey;
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();

  if (cleanUrl) {
    localStorage.setItem(STORAGE_KEY_URL, cleanUrl);
  } else {
    localStorage.removeItem(STORAGE_KEY_URL);
  }

  if (cleanKey) {
    localStorage.setItem(STORAGE_KEY_ANON, cleanKey);
  } else {
    localStorage.removeItem(STORAGE_KEY_ANON);
  }

  cachedClient = null;
  cachedUrl = '';
  cachedKey = '';
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_ANON);
  cachedClient = null;
  cachedUrl = '';
  cachedKey = '';
}

export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  details?: {
    branchesCount: number;
    membersCount: number;
    url: string;
  };
}> {
  const client = getSupabaseClient();
  const { url } = getSupabaseConfig();

  if (!client) {
    return {
      success: false,
      message: 'Supabase credentials are missing or invalid. Please check Project URL and API Key.',
    };
  }

  try {
    const branchesPromise = client.from('branches').select('id', { count: 'exact' });
    const membersPromise = client.from('members').select('id', { count: 'exact' });

    const [branchRes, memberRes] = await Promise.all([branchesPromise, membersPromise]);

    if (branchRes.error) {
      // Check if table does not exist
      if (branchRes.error.code === '42P01') {
        return {
          success: false,
          message:
            'Connected to Supabase, but tables are missing! Run the database schema SQL in Supabase SQL Editor.',
        };
      }
      return {
        success: false,
        message: `Supabase Error: ${branchRes.error.message} (${branchRes.error.code || 'UNKNOWN'})`,
      };
    }

    return {
      success: true,
      message: `Successfully connected to Supabase database! Found ${branchRes.count ?? 0} branches and ${memberRes.count ?? 0} members.`,
      details: {
        branchesCount: branchRes.count ?? 0,
        membersCount: memberRes.count ?? 0,
        url,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Network/Connection error: ${err.message || 'Could not connect to Supabase.'}`,
    };
  }
}
