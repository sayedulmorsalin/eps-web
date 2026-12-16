import React from 'react';
import { connection } from 'next/server';

/**
 * Streams runtime Supabase public configuration into window.__EPSR_PUBLIC_CONFIG__
 * when NEXT_PUBLIC_SUPABASE_* variables were not baked at build time (e.g. Dokploy
 * container runtime env). Avoids a blocking client roundtrip to /api/public-config
 * and emits an early preconnect hint to the Supabase host.
 */
export async function RuntimeConfigScript() {
  const bakedUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const bakedKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  if (bakedUrl && bakedKey) {
    return null;
  }

  await connection();

  const runtimeUrl = (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  ).trim();
  const runtimeKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!runtimeUrl || !runtimeKey) {
    return null;
  }

  let supabaseOrigin: string | null = null;
  try {
    supabaseOrigin = new URL(runtimeUrl).origin;
  } catch {
    supabaseOrigin = null;
  }

  const serializedConfig = JSON.stringify({
    supabaseUrl: runtimeUrl,
    supabaseAnonKey: runtimeKey,
  }).replace(/</g, '\\u003c');

  return (
    <>
      {supabaseOrigin && (
        <>
          <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
          <link rel="dns-prefetch" href={supabaseOrigin} />
        </>
      )}
      <script
        id="epsr-runtime-config"
        dangerouslySetInnerHTML={{
          __html: `window.__EPSR_PUBLIC_CONFIG__=${serializedConfig};`,
        }}
      />
    </>
  );
}
