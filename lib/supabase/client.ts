import { createBrowserClient } from '@supabase/ssr';

let runtimeUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
let runtimeAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
let browserClient: ReturnType<typeof createClient> | null = null;
let configPromise: Promise<boolean> | null = null;

export function hasSupabaseConfig(): boolean {
  return Boolean(runtimeUrl.trim() && runtimeAnonKey.trim());
}

/**
 * Ensures Supabase public credentials are available in the browser.
 * Falls back to `/api/public-config` when env vars are supplied at container
 * runtime (e.g. Dokploy) rather than Docker build time.
 */
export async function ensureSupabaseConfig(): Promise<boolean> {
  if (hasSupabaseConfig()) return true;
  if (typeof window === 'undefined') return false;

  if (!configPromise) {
    configPromise = fetch('/api/public-config', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return false;
        const json = (await res.json()) as {
          supabaseUrl?: string;
          supabaseAnonKey?: string;
        };
        if (json?.supabaseUrl && json?.supabaseAnonKey) {
          runtimeUrl = json.supabaseUrl.trim();
          runtimeAnonKey = json.supabaseAnonKey.trim();
          browserClient = null;
          return true;
        }
        return false;
      })
      .catch(() => false);
  }

  return configPromise;
}

export function createClient() {
  if (!hasSupabaseConfig()) {
    throw new Error('Supabase configuration is missing');
  }
  return createBrowserClient(runtimeUrl, runtimeAnonKey);
}

export function getSupabaseClient() {
  if (typeof window === 'undefined') {
    return createClient();
  }
  if (!browserClient) {
    browserClient = createClient();
  }
  return browserClient;
}
