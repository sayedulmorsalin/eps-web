'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('EPSR Web ErrorBoundary:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-lg p-8 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#E6F7F5] text-[#109487] flex items-center justify-center text-2xl mx-auto">
          ⚠️
        </div>
        <h2 className="text-xl font-black text-[#10182A]">পৃষ্ঠাটি লোড করা যায়নি</h2>
        <p className="text-xs text-gray-500">
          সাময়িক ত্রুটি হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#109487] hover:bg-[#0C7A6F] text-white text-xs font-bold rounded-full transition"
          >
            আবার চেষ্টা করুন
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 border border-gray-200 hover:border-[#109487] text-gray-700 text-xs font-bold rounded-full transition"
          >
            হোমে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
