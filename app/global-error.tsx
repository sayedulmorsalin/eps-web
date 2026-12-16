'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('EPSR GlobalError:', error);
  }, [error]);

  return (
    <html lang="bn">
      <body className="min-h-screen bg-[#F9FAFB] text-[#221E1F] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF7ED] text-[#F48721] flex items-center justify-center text-2xl mx-auto">
            ⚠️
          </div>
          <h1 className="text-xl font-black text-[#221E1F]">পৃষ্ঠাটি লোড করতে সমস্যা হয়েছে</h1>
          <p className="text-xs text-gray-500">
            সাময়িক কারিগরি ত্রুটি হয়েছে। অনুগ্রহ করে পুনরায় লোড করুন।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 bg-[#F48721] text-white text-xs font-bold rounded-full hover:bg-[#e07515] transition cursor-pointer"
            >
              আবার চেষ্টা করুন
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 border border-gray-200 text-gray-700 text-xs font-bold rounded-full hover:border-[#F48721] transition cursor-pointer"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
