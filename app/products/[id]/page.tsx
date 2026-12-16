import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductDetailClient } from '../../../components/ProductDetailClient';
import { getCachedProductById } from '../../../lib/catalog-server';
import {
  buildProductJsonLd,
  getSiteUrl,
  serializeJsonLd,
  SITE_NAME,
} from '../../../lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { product } = await getCachedProductById(id);

  if (!product) {
    return {
      title: 'পণ্যের বিস্তারিত | Grocery Product',
      description: `${SITE_NAME} — রাজশাহী অনলাইন গ্রোসারি ও সুপারশপ থেকে বিশুদ্ধ নিত্যপণ্য অর্ডার করুন।`,
      alternates: {
        canonical: `/products/${id}`,
      },
    };
  }

  const displayTitle =
    product.nameBn && product.nameEn && product.nameBn !== product.nameEn
      ? `${product.nameBn} (${product.nameEn})`
      : product.nameBn || product.nameEn;

  const effectivePrice =
    product.discountedPrice && Number(product.discountedPrice) < Number(product.price)
      ? Number(product.discountedPrice)
      : Number(product.price);

  const unitPart = product.unit ? ` • ${product.unit}` : '';
  const pricePart = Number.isFinite(effectivePrice)
    ? ` • মূল্য ৳${effectivePrice.toFixed(0)}`
    : '';

  const description =
    product.descriptionBn ||
    product.descriptionEn ||
    `${displayTitle}${unitPart}${pricePart} — ১০০% বিশুদ্ধ ও তাজা পণ্য রাজশাহী জুড়ে দ্রুত হোম ডেলিভারি।`;

  const ogImages = product.imageUrl
    ? [{ url: product.imageUrl, alt: displayTitle }]
    : [{ url: '/epsr-logo.jpg', alt: SITE_NAME }];

  return {
    title: displayTitle,
    description,
    alternates: {
      canonical: `/products/${id}`,
    },
    openGraph: {
      type: 'website',
      title: `${displayTitle}${pricePart}`,
      description,
      url: `/products/${id}`,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayTitle}${pricePart}`,
      description,
      images: product.imageUrl ? [product.imageUrl] : ['/epsr-logo.jpg'],
    },
  };
}

async function ProductServerData({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { product, fetched } = await getCachedProductById(id);
  const siteUrl = getSiteUrl();
  const productJsonLd = product
    ? serializeJsonLd(buildProductJsonLd(siteUrl, product))
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: productJsonLd }}
        />
      )}
      <ProductDetailClient
        id={id}
        initialProduct={product}
        initialFetched={fetched}
      />
    </>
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
