import React, { Suspense } from 'react';
import { ProductsClient } from '../../components/ProductsClient';
import { ProductCardSkeleton } from '../../components/LoadingSkeleton';
import { getCachedAllProducts, getCachedCategories } from '../../lib/catalog-server';

async function ProductsData() {
  const [{ products, fetched: productsFetched }, { categories, fetched: categoriesFetched }] =
    await Promise.all([getCachedAllProducts(), getCachedCategories()]);

  return (
    <ProductsClient
      initialProducts={products}
      initialProductsFetched={productsFetched}
      initialCategories={categories}
      initialCategoriesFetched={categoriesFetched}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <ProductsData />
    </Suspense>
  );
}
