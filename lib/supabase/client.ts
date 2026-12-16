import { createBrowserClient } from '@supabase/ssr';

const SESSION_CONFIG_KEY = 'epsr_public_config_v1';

interface PublicConfigShape {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

declare global {
  interface Window {
    __EPSR_PUBLIC_CONFIG__?: PublicConfigShape;
  }
}

let runtimeUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
let runtimeAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
let browserClient: ReturnType<typeof createClient> | null = null;
let configPromise: Promise<boolean> | null = null;

function hydrateFromBrowserCache(): void {
  if (typeof window === 'undefined') return;
  if (runtimeUrl.trim() && runtimeAnonKey.trim()) return;

  const injected = window.__EPSR_PUBLIC_CONFIG__;
  if (injected?.supabaseUrl && injected?.supabaseAnonKey) {
    runtimeUrl = injected.supabaseUrl.trim();
    runtimeAnonKey = injected.supabaseAnonKey.trim();
    return;
  }

  try {
    const raw = sessionStorage.getItem(SESSION_CONFIG_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as PublicConfigShape;
    if (parsed?.supabaseUrl && parsed?.supabaseAnonKey) {
      runtimeUrl = parsed.supabaseUrl.trim();
      runtimeAnonKey = parsed.supabaseAnonKey.trim();
    }
  } catch {
    // Ignore invalid storage cache
  }
}

export function hasSupabaseConfig(): boolean {
  hydrateFromBrowserCache();
  return Boolean(runtimeUrl.trim() && runtimeAnonKey.trim());
}

/**
 * Ensures Supabase public credentials are available in the browser.
 * Checks build-time env, SSR-injected window.__EPSR_PUBLIC_CONFIG__, and
 * sessionStorage before falling back to `/api/public-config`.
 */
export async function ensureSupabaseConfig(): Promise<boolean> {
  if (hasSupabaseConfig()) return true;
  if (typeof window === 'undefined') return false;

  if (!configPromise) {
    configPromise = fetch('/api/public-config', { cache: 'force-cache' })
      .then(async (res) => {
        if (!res.ok) return false;
        const json = (await res.json()) as PublicConfigShape;
        if (json?.supabaseUrl && json?.supabaseAnonKey) {
          runtimeUrl = json.supabaseUrl.trim();
          runtimeAnonKey = json.supabaseAnonKey.trim();
          browserClient = null;
          try {
            sessionStorage.setItem(
              SESSION_CONFIG_KEY,
              JSON.stringify({ supabaseUrl: runtimeUrl, supabaseAnonKey: runtimeAnonKey })
            );
          } catch {
            // Ignore storage quota errors
          }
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
