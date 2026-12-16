import { NextResponse, connection } from 'next/server';

export async function GET() {
  await connection();

  return NextResponse.json(
    {
      supabaseUrl:
        process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '',
      supabaseAnonKey:
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        '',
    },
    {
      headers: {
        // These are public anon credentials; short CDN/browser caching avoids
        // repeated waterfall hits on reloads when build-time env was omitted.
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
      },
    }
  );
}
