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
      <body className="min-h-screen bg-[#F4F8F7] text-[#10182A] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E6F7F5] text-[#109487] flex items-center justify-center text-2xl mx-auto">
            ⚠️
          </div>
          <h1 className="text-xl font-black text-[#10182A]">পৃষ্ঠাটি লোড করতে সমস্যা হয়েছে</h1>
          <p className="text-xs text-gray-500">
            সাময়িক কারিগরি ত্রুটি হয়েছে। অনুগ্রহ করে পুনরায় লোড করুন।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 bg-[#109487] text-white text-xs font-bold rounded-full hover:bg-[#0C7A6F] transition cursor-pointer"
            >
              আবার চেষ্টা করুন
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 border border-gray-200 text-gray-700 text-xs font-bold rounded-full hover:border-[#109487] transition cursor-pointer"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
