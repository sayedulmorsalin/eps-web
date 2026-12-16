'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { ProductCard, type Product } from './ProductCard';
import { ProductCardSkeleton } from './LoadingSkeleton';
import { useLanguage } from '../context/LanguageContext';
import { trackPageView, trackSearch } from '../lib/analytics';
import {
  ALL_GROCERIES_ICON,
  EPSR_CATEGORIES,
  fetchCategoriesClient,
  fetchFilteredProductsClient,
  getCachedProductList,
  getCategoryIconSrc,
  getInstantCategories,
  seedCatalogProducts,
  seedCategories,
  type CategoryItem,
} from '../lib/catalog';
import { Filter, Search } from 'lucide-react';

interface ProductsClientProps {
  initialProducts: Product[];
  initialProductsFetched: boolean;
  initialCategories: CategoryItem[];
  initialCategoriesFetched: boolean;
}

function SearchParamsSync({
  onParamsChange,
}: {
  onParamsChange: (search: string, categoryId: string) => void;
}) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('categoryId') || '';

  useEffect(() => {
    onParamsChange(urlSearch, urlCategory);
  }, [urlSearch, urlCategory, onParamsChange]);

  return null;
}

export function ProductsClient({
  initialProducts,
  initialProductsFetched,
  initialCategories,
  initialCategoriesFetched,
}: ProductsClientProps) {
  const { language } = useLanguage();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const handleParamsChange = useCallback((urlSearch: string, urlCategory: string) => {
    if (urlSearch) {
      setSearch(urlSearch);
      setDebouncedSearch(urlSearch);
    }
    if (urlCategory) {
      setSelectedCategory(urlCategory);
    }
  }, []);

  const cleanSearch = debouncedSearch.trim();
  const requestKey = `list:${selectedCategory}:${sortBy}:${cleanSearch.toLowerCase()}`;
  const isDefaultView = !cleanSearch && !selectedCategory && sortBy === 'newest';

  const [products, setProducts] = useState<Product[]>(
    isDefaultView && initialProductsFetched ? initialProducts : []
  );
  const [loadedKey, setLoadedKey] = useState<string>(
    isDefaultView && initialProductsFetched ? 'list::newest:' : ''
  );
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialCategories.length > 0 ? initialCategories : EPSR_CATEGORIES
  );

  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 220);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    trackPageView('/products');
    if (initialCategoriesFetched && initialCategories.length > 0) {
      seedCategories(initialCategories);
      return;
    }

    let active = true;
    const loadCats = async () => {
      await Promise.resolve();
      const cachedCats = getInstantCategories();
      if (active && cachedCats.categories.length > 0) {
        setCategories(cachedCats.categories);
        if (cachedCats.fresh) return;
      }

      try {
        const cats = await fetchCategoriesClient();
        if (active && cats.length > 0) setCategories(cats);
      } catch {
        // Keep default instant categories
      }
    };

    void loadCats();
    return () => {
      active = false;
    };
  }, [initialCategories, initialCategoriesFetched]);

  useEffect(() => {
    if (isDefaultView && initialProductsFetched) {
      seedCatalogProducts(initialProducts, requestKey);
      return;
    }

    let active = true;
    const loadFilteredProducts = async () => {
      await Promise.resolve();
      const cached = getCachedProductList(requestKey);
      if (active && cached) {
        setProducts(cached.products);
        setLoadedKey(requestKey);
        if (cached.fresh) return;
      }

      try {
        const list = await fetchFilteredProductsClient({
          search: cleanSearch,
          categoryId: selectedCategory,
          sortBy,
        });
        if (!active) return;
        if (cleanSearch) {
          trackSearch(cleanSearch, list.length);
        }
        setProducts(list);
      } catch {
        if (active && !cached) setProducts([]);
      } finally {
        if (active) setLoadedKey(requestKey);
      }
    };

    void loadFilteredProducts();
    return () => {
      active = false;
    };
  }, [cleanSearch, initialProducts, initialProductsFetched, isDefaultView, requestKey, selectedCategory, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-6">
      <Suspense fallback={null}>
        <SearchParamsSync onParamsChange={handleParamsChange} />
      </Suspense>
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-lg sm:text-2xl font-black text-[#10182A]">
          {language === 'bn' ? 'সকল গ্রোসারি ও নিত্যপণ্য' : 'All Grocery Products'}
        </h1>
        <span className="text-xs font-bold text-gray-500">
          {language === 'bn' ? 'রাজশাহী হোম ডেলিভারি' : 'Rajshahi Delivery'}
        </span>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 md:space-y-0 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4">
        <div className="relative w-full md:flex-1 md:min-w-[220px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'bn' ? 'পণ্য খুঁজুন...' : 'Search groceries...'}
            className="w-full pl-9 pr-4 py-2.5 text-base sm:text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#109487]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 max-w-full">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-bold transition shrink-0 ${
              selectedCategory === ''
                ? 'bg-[#109487] text-white shadow-xs'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Image
              src={ALL_GROCERIES_ICON}
              alt=""
              width={22}
              height={22}
              unoptimized
              className="w-5 h-5 sm:w-5.5 sm:h-5.5 object-contain"
            />
            <span>{language === 'bn' ? 'সবগুলো' : 'All'}</span>
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const catLabel = language === 'bn' ? cat.nameBn : cat.nameEn;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(isSelected ? '' : cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-bold transition shrink-0 ${
                  isSelected
                    ? 'bg-[#109487] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Image
                  src={getCategoryIconSrc(cat)}
                  alt=""
                  width={22}
                  height={22}
                  unoptimized
                  className="w-5 h-5 sm:w-5.5 sm:h-5.5 object-contain"
                />
                <span>{catLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full md:w-auto text-base sm:text-xs font-semibold py-2 px-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#109487]"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
          </select>
        </div>
      </div>

      <h2 className="sr-only">পণ্য তালিকা</h2>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8">
          <div className="text-5xl mb-3">🔍</div>
          <h3 className="font-bold text-gray-800 text-base">No products found</h3>
          <p className="text-xs text-gray-500 mt-1">Try modifying your search or filter keywords</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {products.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
