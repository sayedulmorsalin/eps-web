import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductsClient } from '../../components/ProductsClient';
import { ProductCardSkeleton } from '../../components/LoadingSkeleton';
import { getCachedAllProducts, getCachedCategories } from '../../lib/catalog-server';
import { buildProductsCollectionJsonLd, getSiteUrl, serializeJsonLd } from '../../lib/seo';

export const metadata: Metadata = {
  title: 'সকল গ্রোসারি ও নিত্যপণ্য | Fresh Groceries Catalog',
  description:
    'তাজা শাকসবজি, চাল-ডাল, সয়াবিন ও সরিষার তেল, ফার্মের ডিম, খাঁটি দুধ, মাছ-মাংস ও মসলা — রাজশাহী জুড়ে দ্রুত হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি।',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    title: 'সকল গ্রোসারি পণ্য | EPSR — Easy Product Service Rajshahi',
    description:
      'রাজশাহী অনলাইন গ্রোসারি সুপারশপ — প্রতিদিনের নিত্যপ্রয়োজনীয় বিশুদ্ধ পণ্য ক্যাটাগরি অনুযায়ী ব্রাউজ করুন।',
    url: '/products',
  },
};

async function ProductsData() {
  const [{ products, fetched: productsFetched }, { categories, fetched: categoriesFetched }] =
    await Promise.all([getCachedAllProducts(), getCachedCategories()]);

  const siteUrl = getSiteUrl();
  const collectionJsonLd = serializeJsonLd(buildProductsCollectionJsonLd(siteUrl, products));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: collectionJsonLd }}
      />
      <ProductsClient
        initialProducts={products}
        initialProductsFetched={productsFetched}
        initialCategories={categories}
        initialCategoriesFetched={categoriesFetched}
      />
    </>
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
