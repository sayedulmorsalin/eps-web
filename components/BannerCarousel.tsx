'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { shouldOptimizeImage, type StoreBanner } from '../lib/catalog';

interface BannerCarouselProps {
  banners: StoreBanner[];
}

function getSafeBannerLink(rawUrl?: string): { href: string; isExternal: boolean } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return { href: trimmed, isExternal: true };
  }
  if (/^\/(?!\/)/.test(trimmed)) {
    return { href: trimmed, isExternal: false };
  }
  return null;
}

export function BannerCarousel({ banners }: BannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const visibleBanners = banners.filter((b) => !brokenIds[b.id]);
  const count = visibleBanners.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5000);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return null;
  }

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  return (
    <section
      aria-label="Storefront Promotional Banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#F4F8F7] border border-gray-100 shadow-sm group"
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {visibleBanners.map((banner, idx) => {
          const slideContent = (
            <div className="relative w-full aspect-[16/6] sm:aspect-[16/5] max-h-[420px] shrink-0 overflow-hidden">
              <Image
                src={banner.imageUrl}
                alt={banner.title || `EPSR Banner ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 92vw, 1216px"
                priority={idx === 0}
                loading={idx === 0 ? undefined : 'lazy'}
                unoptimized={!shouldOptimizeImage(banner.imageUrl)}
                draggable={false}
                onError={() =>
                  setBrokenIds((prev) => ({ ...prev, [banner.id]: true }))
                }
                className="object-cover"
              />
            </div>
          );

          const safeLink = getSafeBannerLink(banner.linkUrl);
          if (safeLink) {
            if (safeLink.isExternal) {
              return (
                <a
                  key={banner.id}
                  href={safeLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full shrink-0 block"
                >
                  {slideContent}
                </a>
              );
            }
            return (
              <Link
                key={banner.id}
                href={safeLink.href}
                className="w-full shrink-0 block"
              >
                {slideContent}
              </Link>
            );
          }

          return (
            <div key={banner.id} className="w-full shrink-0">
              {slideContent}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous banner"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#10182A] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next banner"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#10182A] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#10182A]/45 backdrop-blur-xs px-2.5 py-1 rounded-full">
            {visibleBanners.map((banner, idx) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Show banner ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex
                    ? 'w-6 bg-[#109487]'
                    : 'w-2 bg-white/75 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
