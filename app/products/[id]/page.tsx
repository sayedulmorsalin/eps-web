import React, { Suspense } from 'react';
import { ProductDetailClient } from '../../../components/ProductDetailClient';
import { getCachedProductById } from '../../../lib/catalog-server';

async function ProductServerData({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { product, fetched } = await getCachedProductById(id);

  return (
    <ProductDetailClient
      id={id}
      initialProduct={product}
      initialFetched={fetched}
    />
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-3xl" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-5 bg-gray-200 rounded w-1/3" />
              <div className="h-10 bg-gray-200 rounded w-1/2" />
              <div className="h-24 bg-gray-200 rounded" />
              <div className="h-12 bg-gray-200 rounded-full" />
            </div>
          </div>
        </div>
      }
    >
      <ProductServerData params={params} />
    </Suspense>
  );
}
