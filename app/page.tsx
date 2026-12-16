import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { HomeClient } from '../components/HomeClient';
import { getCachedHomeBanners, getCachedHomeProducts } from '../lib/catalog-server';
import { DEFAULT_DESCRIPTION, SITE_NAME } from '../lib/seo';

export const metadata: Metadata = {
  title: `${SITE_NAME} | রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ`,
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

async function HomeData() {
  const [{ products, fetched }, { banners, fetched: bannersFetched }] = await Promise.all([
    getCachedHomeProducts(),
    getCachedHomeBanners(),
  ]);
  return (
    <HomeClient
      initialProducts={products}
      initialFetched={fetched}
      initialBanners={banners}
      initialBannersFetched={bannersFetched}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <HomeClient
          initialProducts={[]}
          initialFetched={false}
          initialBanners={[]}
          initialBannersFetched={false}
        />
      }
    >
      <HomeData />
    </Suspense>
  );
}
