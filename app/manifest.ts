import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EPSR — Easy Product Service Rajshahi',
    short_name: 'EPSR',
    description:
      'রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ — তাজা শাকসবজি, চাল-ডাল, তেল, ডিম, দুধ ও নিত্যপণ্য দ্রুত হোম ডেলিভারি।',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F8F7',
    theme_color: '#109487',
    lang: 'bn',
    icons: [
      {
        src: '/favicon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/epsr-icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
