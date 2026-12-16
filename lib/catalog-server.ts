import { cacheLife } from 'next/cache';
import type { Product } from '../components/ProductCard';
import {
  BANNER_COLUMNS,
  EPSR_CATEGORIES,
  mapBannerRow,
  mapProductRow,
  PRODUCT_CARD_COLUMNS,
  PRODUCT_DETAIL_COLUMNS,
  type CategoryItem,
  type StoreBanner,
  type SupabaseBannerRow,
  type SupabaseProductRow,
} from './catalog';

const SHORT_RETRY_CACHE = { stale: 0, revalidate: 1, expire: 5 } as const;

async function fetchSupabaseRest<T>(pathAndQuery: string, timeoutMs = 4000): Promise<T | null> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!baseUrl || !anonKey) {
    return null;
  }

  try {
    const endpoint = `${baseUrl.replace(/\/$/, '')}${pathAndQuery}`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getCachedHomeProducts(): Promise<{
  products: Product[];
  fetched: boolean;
}> {
  'use cache';

  const rows = await fetchSupabaseRest<SupabaseProductRow[]>(
    `/rest/v1/products?select=${encodeURIComponent(
      PRODUCT_CARD_COLUMNS
    )}&is_active=eq.true&order=created_at.desc&limit=12`
  );

  if (!Array.isArray(rows)) {
    cacheLife(SHORT_RETRY_CACHE);
    return { products: [], fetched: false };
  }

  cacheLife('minutes');
  return {
    products: rows.map(mapProductRow),
    fetched: true,
  };
}

export async function getCachedHomeBanners(): Promise<{
  banners: StoreBanner[];
  fetched: boolean;
}> {
  'use cache';

  const rows = await fetchSupabaseRest<SupabaseBannerRow[]>(
    `/rest/v1/banners?select=${encodeURIComponent(
      BANNER_COLUMNS
    )}&is_active=eq.true&order=sort_order.asc,created_at.desc`
  );

  if (!Array.isArray(rows)) {
    cacheLife(SHORT_RETRY_CACHE);
    return { banners: [], fetched: false };
  }

  cacheLife('minutes');
  const banners = rows
    .map(mapBannerRow)
    .filter((b) => Boolean(b.imageUrl && b.imageUrl.trim().length > 0));
  return { banners, fetched: true };
}

export async function getCachedAllProducts(): Promise<{
  products: Product[];
  fetched: boolean;
}> {
  'use cache';

  const rows = await fetchSupabaseRest<SupabaseProductRow[]>(
    `/rest/v1/products?select=${encodeURIComponent(
      PRODUCT_CARD_COLUMNS
    )}&is_active=eq.true&order=created_at.desc&limit=60`
  );

  if (!Array.isArray(rows)) {
    cacheLife(SHORT_RETRY_CACHE);
    return { products: [], fetched: false };
  }

  cacheLife('minutes');
  return {
    products: rows.map(mapProductRow),
    fetched: true,
  };
}

export async function getCachedCategories(): Promise<{
  categories: CategoryItem[];
  fetched: boolean;
}> {
  'use cache';

  const rows = await fetchSupabaseRest<
    Array<{ id: string; name_en: string; name_bn?: string | null }>
  >('/rest/v1/categories?select=id,name_en,name_bn&is_active=eq.true&order=sort_order.asc');

  if (!Array.isArray(rows) || rows.length === 0) {
    cacheLife(SHORT_RETRY_CACHE);
    return { categories: EPSR_CATEGORIES, fetched: false };
  }

  cacheLife('minutes');
  return {
    categories: rows.map((c) => ({
      id: c.id,
      nameEn: c.name_en,
      nameBn: c.name_bn || c.name_en,
    })),
    fetched: true,
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getCachedProductById(id: string): Promise<{
  product: Product | null;
  fetched: boolean;
}> {
  'use cache';

  if (!id || !UUID_REGEX.test(id)) {
    cacheLife(SHORT_RETRY_CACHE);
    return { product: null, fetched: false };
  }

  const rows = await fetchSupabaseRest<SupabaseProductRow[]>(
    `/rest/v1/products?select=${encodeURIComponent(
      PRODUCT_DETAIL_COLUMNS
    )}&id=eq.${encodeURIComponent(id)}&is_active=eq.true&limit=1`
  );

  if (!Array.isArray(rows)) {
    cacheLife(SHORT_RETRY_CACHE);
    return { product: null, fetched: false };
  }

  cacheLife('minutes');
  return {
    product: rows[0] ? mapProductRow(rows[0]) : null,
    fetched: true,
  };
}

export async function getCachedSitemapProducts(): Promise<
  Array<{ id: string; updatedAt?: string }>
> {
  'use cache';

  const rows = await fetchSupabaseRest<
    Array<{ id: string; updated_at?: string | null; created_at?: string | null }>
  >(
    '/rest/v1/products?select=id,updated_at,created_at&is_active=eq.true&order=created_at.desc&limit=500'
  );

  if (!Array.isArray(rows)) {
    cacheLife(SHORT_RETRY_CACHE);
    return [];
  }

  cacheLife('hours');
  return rows.map((row) => ({
    id: row.id,
    updatedAt: row.updated_at || row.created_at || undefined,
  }));
}
