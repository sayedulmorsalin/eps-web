import type { Product } from '../components/ProductCard';

export const SITE_NAME = 'EPSR — Easy Product Service Rajshahi';
export const SITE_SHORT_NAME = 'EPSR';
export const DEFAULT_DESCRIPTION =
  'EPSR (Easy Product Service Rajshahi) — রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ। তাজা শাকসবজি, চাল-ডাল, তেল, ডিম, দুধ ও নিত্যপ্রয়োজনীয় মুদি পণ্য দ্রুত হোম ডেলিভারি। ক্যাশ অন ডেলিভারি সুবিধা।';

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    'http://localhost:3000',
  ];

  for (const candidate of candidates) {
    if (!candidate || !candidate.trim()) continue;
    try {
      const normalized = candidate.trim().replace(/\/$/, '');
      const parsed = new URL(normalized);
      return parsed.origin;
    } catch {
      // Try next fallback URL
    }
  }

  return 'http://localhost:3000';
}

export function getSiteMetadataBase(): URL {
  return new URL(getSiteUrl());
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildStoreJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'GroceryStore',
        '@id': `${siteUrl}/#store`,
        name: SITE_NAME,
        alternateName: 'EPSR Online Grocery',
        url: siteUrl,
        logo: `${siteUrl}/epsr-icon.png`,
        image: `${siteUrl}/epsr-logo.jpg`,
        description: DEFAULT_DESCRIPTION,
        telephone: '+8801700000000',
        email: 'support@epsr.com',
        priceRange: '৳',
        currenciesAccepted: 'BDT',
        paymentAccepted: 'Cash on Delivery',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Rajshahi',
          addressRegion: 'Rajshahi Division',
          addressCountry: 'BD',
        },
        areaServed: {
          '@type': 'City',
          name: 'Rajshahi',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '09:00',
            closes: '22:00',
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: SITE_NAME,
        inLanguage: ['bn-BD', 'en-US'],
        publisher: {
          '@id': `${siteUrl}/#store`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/products?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildProductsCollectionJsonLd(
  siteUrl: string,
  products: Product[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'সকল গ্রোসারি পণ্য | EPSR',
    url: `${siteUrl}/products`,
    description:
      'রাজশাহী অনলাইন গ্রোসারি শপের সকল তাজা শাকসবজি, চাল-ডাল, সয়াবিন তেল, ডিম, দুধ ও নিত্যপণ্য।',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 20).map((product, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${siteUrl}/products/${product.id}`,
        name: product.nameBn || product.nameEn,
      })),
    },
  };
}

export function buildProductJsonLd(
  siteUrl: string,
  product: Product
): Record<string, unknown> {
  const displayName =
    product.nameBn && product.nameEn && product.nameBn !== product.nameEn
      ? `${product.nameBn} (${product.nameEn})`
      : product.nameBn || product.nameEn;

  const hasDiscount =
    product.discountedPrice &&
    Number(product.discountedPrice) > 0 &&
    Number(product.discountedPrice) < Number(product.price);
  const effectivePrice = hasDiscount
    ? Number(product.discountedPrice)
    : Number(product.price);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Products',
            item: `${siteUrl}/products`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: displayName,
            item: `${siteUrl}/products/${product.id}`,
          },
        ],
      },
      {
        '@type': 'Product',
        '@id': `${siteUrl}/products/${product.id}#product`,
        name: displayName,
        sku: product.id,
        description:
          product.descriptionBn ||
          product.descriptionEn ||
          `${displayName} — ${product.unit || '১ ইউনিট'} | EPSR Rajshahi Online Grocery`,
        image: product.imageUrl ? [product.imageUrl] : [`${siteUrl}/epsr-logo.jpg`],
        brand: {
          '@type': 'Brand',
          name: 'EPSR',
        },
        offers: {
          '@type': 'Offer',
          url: `${siteUrl}/products/${product.id}`,
          priceCurrency: 'BDT',
          price: Number.isFinite(effectivePrice) ? effectivePrice.toFixed(2) : '0.00',
          availability:
            (product.stockCount ?? 0) > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@type': 'Organization',
            name: SITE_NAME,
          },
        },
        ...(product.reviewCount && product.reviewCount > 0 && product.avgRating
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(product.avgRating).toFixed(1),
                reviewCount: product.reviewCount,
              },
            }
          : {}),
      },
    ],
  };

  return schema;
}
