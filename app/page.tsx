import React, { Suspense } from 'react';
import { HomeClient } from '../components/HomeClient';
import { getCachedHomeBanners, getCachedHomeProducts } from '../lib/catalog-server';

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
