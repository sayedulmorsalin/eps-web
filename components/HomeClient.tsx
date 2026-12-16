'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { ProductCard, type Product } from './ProductCard';
import { BannerCarousel } from './BannerCarousel';
import { useLanguage } from '../context/LanguageContext';
import { trackPageView } from '../lib/analytics';
import {
  EPSR_CATEGORIES,
  fetchActiveBannersClient,
  fetchHomeProductsClient,
  getCategoryIconSrc,
  getInstantHomeBanners,
  getInstantHomeProducts,
  seedCatalogProducts,
  seedHomeBanners,
  type StoreBanner,
} from '../lib/catalog';

interface HomeClientProps {
  initialProducts: Product[];
  initialFetched: boolean;
  initialBanners?: StoreBanner[];
  initialBannersFetched?: boolean;
}

export function HomeClient({
  initialProducts,
  initialFetched,
  initialBanners = [],
  initialBannersFetched = false,
}: HomeClientProps) {
  const { language, t } = useLanguage();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [banners, setBanners] = useState<StoreBanner[]>(initialBanners);
  const [loading, setLoading] = useState(!initialFetched && initialProducts.length === 0);
  const categories = EPSR_CATEGORIES;

  useEffect(() => {
    trackPageView('/');
    let active = true;

    const loadBanners = async () => {
      if (initialBannersFetched) {
        seedHomeBanners(initialBanners);
        return;
      }

      const cachedBanners = getInstantHomeBanners();
      if (active && cachedBanners.banners.length > 0) {
        setBanners(cachedBanners.banners);
        if (cachedBanners.fresh) return;
      }

      try {
        const freshBanners = await fetchActiveBannersClient();
        if (active) {
          setBanners(freshBanners);
        }
      } catch {
        // Leave existing banners untouched if request fails
      }
    };

    const loadHome = async () => {
      if (initialFetched) {
        seedCatalogProducts(initialProducts, 'home');
        return;
      }

      await Promise.resolve();
      const cached = getInstantHomeProducts();
      if (active && cached.products.length > 0) {
        setProducts(cached.products);
        setLoading(false);
        if (cached.fresh) return;
      }

      try {
        const fresh = await fetchHomeProductsClient();
        if (active && (fresh.length > 0 || !initialFetched)) {
          setProducts(fresh);
        }
      } catch (err) {
        console.error('Failed to load products from Supabase:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadBanners();
    void loadHome();
    return () => {
      active = false;
    };
  }, [initialFetched, initialProducts, initialBanners, initialBannersFetched]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-10">
      <h1 className="sr-only">
        EPSR — Easy Product Service Rajshahi | রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ
      </h1>

      {/* Uploaded Storefront Banner Carousel */}
      <BannerCarousel banners={banners} />

      {/* Trust Highlights - Compact on Mobile */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4" aria-label="Store Highlights">
        <h2 className="sr-only">EPSR সেবা বৈশিষ্ট্য</h2>
        <div className="p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 flex items-center gap-2.5 sm:gap-3 shadow-xs">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#E6F7F5] flex items-center justify-center text-[#109487] shrink-0 font-bold text-lg sm:text-xl">
            🌾
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[11px] sm:text-xs text-gray-900 line-clamp-1">{t('best_price')}</h3>
            <p className="text-[10px] sm:text-[11px] text-gray-500 line-clamp-1">ভেজালমুক্ত প্রাকৃতিক খাদ্যপণ্য</p>
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 flex items-center gap-2.5 sm:gap-3 shadow-xs">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#E6F7F5] flex items-center justify-center text-[#109487] shrink-0 font-bold text-lg sm:text-xl">
            💵
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[11px] sm:text-xs text-gray-900 line-clamp-1">{t('cash_on_delivery')}</h3>
            <p className="text-[10px] sm:text-[11px] text-gray-500 line-clamp-1">পণ্য দেখে মূল্য পরিশোধ করুন</p>
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 flex items-center gap-2.5 sm:gap-3 shadow-xs">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#E6F7F5] flex items-center justify-center text-[#109487] shrink-0 font-bold text-lg sm:text-xl">
            🚚
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[11px] sm:text-xs text-gray-900 line-clamp-1">{t('delivery_guarantee')}</h3>
            <p className="text-[10px] sm:text-[11px] text-gray-500 line-clamp-1">দ্রুত হোম ডেলিভারি</p>
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 flex items-center gap-2.5 sm:gap-3 shadow-xs">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#E6F7F5] flex items-center justify-center text-[#109487] shrink-0 font-bold text-lg sm:text-xl">
            ⭐
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[11px] sm:text-xs text-gray-900 line-clamp-1">বিশ্বস্ত কাস্টমার রিভিউ</h3>
            <p className="text-[10px] sm:text-[11px] text-gray-500 line-clamp-1">হাজারো পরিবারের সন্তুষ্টি</p>
          </div>
        </div>
      </section>

      {/* Categories Rail (Horizontal swipe on mobile, 6-col grid on desktop) */}
      <section className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#10182A]">{t('popular_categories')}</h2>
            <p className="text-[11px] sm:text-xs text-gray-500">বিশুদ্ধ ও স্বাস্থ্যসম্মত খাদ্য বিভাগসমূহ</p>
          </div>
          <Link
            href="/products"
            className="text-xs font-black text-[#109487] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>সকল পণ্য</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-1 sm:grid sm:grid-cols-3 md:grid-cols-6 sm:gap-3 sm:overflow-visible">
          {categories.map((cat) => {
            const catName = language === 'bn' ? cat.nameBn : cat.nameEn;
            return (
              <Link
                key={cat.id}
                href={`/products?categoryId=${cat.id}`}
                className="w-[112px] sm:w-auto shrink-0 p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 flex flex-col items-center text-center gap-2.5 hover:border-[#109487] hover:shadow-md transition group"
              >
                <div className="w-15 h-15 sm:w-18 sm:h-18 rounded-full bg-[#E6F7F5] flex items-center justify-center p-1.5 group-hover:scale-110 transition">
                  <Image
                    src={getCategoryIconSrc(cat)}
                    alt={catName}
                    width={56}
                    height={56}
                    unoptimized
                    className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
                  />
                </div>
                <span className="font-extrabold text-[11px] sm:text-xs text-gray-900 group-hover:text-[#109487] line-clamp-1">
                  {catName}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Daily Best Sells (EPSR Lineup) */}
      <section className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#E6F7F5] border border-[#109487]/20 flex items-center justify-center shrink-0 p-1 shadow-xs">
              <Image
                src="/icons/essential-daily-groceries.svg"
                alt={t('daily_best_sells')}
                width={48}
                height={48}
                unoptimized
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-[#10182A] truncate">{t('daily_best_sells')}</h2>
              <p className="text-[11px] sm:text-xs text-gray-500 truncate">সবচেয়ে জনপ্রিয় খাঁটি খাদ্যপণ্যসমূহ</p>
            </div>
          </div>
          <Link
            href="/products"
            className="text-xs font-black text-[#109487] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>আরও দেখুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-4 space-y-3 animate-pulse">
                <div className="aspect-square rounded-xl bg-gray-100" />
                <div className="h-3.5 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="h-8 bg-gray-100 rounded-xl w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
            {language === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি' : 'No products found'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 2} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
