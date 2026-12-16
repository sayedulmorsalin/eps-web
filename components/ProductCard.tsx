'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Minus, Star, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { shouldOptimizeImage } from '../lib/catalog';

export interface Product {
  id: string;
  vendorId: string;
  categoryId: string;
  nameEn: string;
  nameBn: string;
  descriptionEn?: string;
  descriptionBn?: string;
  price: number;
  discountedPrice?: number;
  stockCount: number;
  unit?: string;
  imageUrl?: string;
  avgRating?: number;
  reviewCount?: number;
}

export const ProductCard: React.FC<{ product: Product; priority?: boolean }> = React.memo(
  ({ product, priority = false }) => {
  const { items, addItem, updateQuantity } = useCart();
  const { language, t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const cartItem = items.find((i) => i.id === product.id);
  const name = language === 'bn' ? product.nameBn : product.nameEn;
  const outOfStock = (product.stockCount ?? 0) <= 0;
  const hasDiscount =
    product.discountedPrice && Number(product.discountedPrice) < Number(product.price);
  const currentPrice = hasDiscount
    ? Number(product.discountedPrice)
    : Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(
        ((Number(product.price) - Number(product.discountedPrice!)) /
          Number(product.price)) *
          100,
      )
    : 0;

  return (
    <Link
      href={`/products/${product.id}`}
      className="bg-white rounded-2xl border border-gray-100 p-2 sm:p-3 flex flex-col hover:shadow-xl hover:border-[#109487]/30 transition-all duration-300 group relative cursor-pointer"
    >
      {/* Stock / Discount Pill */}
      {outOfStock ? (
        <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full z-10 shadow-xs">
          {language === 'bn' ? 'স্টক শেষ' : 'Out of Stock'}
        </span>
      ) : hasDiscount ? (
        <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 bg-[#109487] text-white text-[10px] font-black px-2 py-0.5 rounded-full z-10 shadow-xs">
          {language === 'bn' ? `${discountPercent}% ছাড়` : `${discountPercent}% OFF`}
        </span>
      ) : null}

      {/* Product Image */}
      <div className="overflow-hidden rounded-xl bg-[#F4F8F7] aspect-[3/2] flex items-center justify-center relative mb-1.5">
        {product.imageUrl && !imgError ? (
          <Image
            src={product.imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 240px"
            priority={priority}
            unoptimized={!shouldOptimizeImage(product.imageUrl)}
            draggable={false}
            onError={() => setImgError(true)}
            className="object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <span className="text-4xl sm:text-5xl group-hover:scale-110 transition duration-300">
            🌾
          </span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0">
        <h3 className="font-extrabold text-gray-900 text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-[#109487] transition">
          {name}
        </h3>
        <div className="flex items-center justify-between gap-2 mt-1">
          <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium bg-gray-50 inline-block px-2 py-0.5 rounded-md max-w-full truncate">
            {product.unit || '১ ইউনিট'}
          </p>
          <div className="flex items-center gap-0.5 text-[10px] sm:text-[11px] text-amber-500 font-bold shrink-0">
            <Star className="w-3 h-3 fill-amber-400 shrink-0" />
            <span>{product.avgRating ? product.avgRating.toFixed(1) : '4.9'}</span>
          </div>
        </div>
      </div>

      {/* Bottom: Price + Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mt-1.5 pt-1.5 border-t border-gray-100">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-sm sm:text-base font-black text-[#10182A]">
            ৳{currentPrice.toFixed(0)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] sm:text-xs text-gray-400 line-through">
              ৳{Number(product.price).toFixed(0)}
            </span>
          )}
        </div>

        {/* Add to Cart or Quantity Controller */}
        {outOfStock ? (
          <button
            type="button"
            disabled
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="w-full sm:w-auto flex items-center justify-center bg-gray-100 text-gray-400 px-3 py-2 rounded-xl text-xs font-extrabold cursor-not-allowed"
          >
            {language === 'bn' ? 'স্টক শেষ' : 'Out of Stock'}
          </button>
        ) : cartItem ? (
          <div
            className="flex items-center justify-between sm:justify-center gap-1 bg-[#E6F7F5] border border-[#109487]/30 rounded-xl p-1 w-full sm:w-auto"
            onClick={(e) => e.preventDefault()}
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                updateQuantity(product.id, -1);
              }}
              className="w-7 h-7 flex items-center justify-center text-[#109487] hover:bg-[#109487] hover:text-white rounded-lg transition"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-black text-[#10182A] w-6 text-center">
              {cartItem.quantity}
            </span>
            <button
              type="button"
              disabled={cartItem.quantity >= (product.stockCount ?? 0)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                updateQuantity(product.id, 1);
              }}
              className="w-7 h-7 flex items-center justify-center text-[#109487] hover:bg-[#109487] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addItem(product, 1);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-[#109487] hover:bg-[#0C7A6F] active:scale-95 text-white px-2.5 py-1.5 rounded-xl text-xs font-black transition shadow-xs hover:shadow-md"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t('add_to_cart')}</span>
          </button>
        )}
      </div>
    </Link>
  );
});

ProductCard.displayName = 'ProductCard';
