import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { LanguageProvider } from '../context/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { Navbar } from '../components/Navbar';
import { CartDrawer } from '../components/CartDrawer';
import { Footer } from '../components/Footer';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { RuntimeConfigScript } from '../components/RuntimeConfigScript';
import {
  buildStoreJsonLd,
  DEFAULT_DESCRIPTION,
  getSiteMetadataBase,
  getSiteUrl,
  serializeJsonLd,
  SITE_NAME,
} from '../lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#109487',
};

export const metadata: Metadata = {
  metadataBase: getSiteMetadataBase(),
  title: {
    default: `${SITE_NAME} | রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    'EPSR',
    'Easy Product Service Rajshahi',
    'Rajshahi online grocery',
    'রাজশাহী অনলাইন গ্রোসারি',
    'রাজশাহী মুদি দোকান',
    'গোল আলু',
    'মিনিকেট চাল',
    'সয়াবিন তেল',
    'সরিষার তেল',
    'ফার্মের ডিম',
    'তাজা শাকসবজি',
    'grocery home delivery Rajshahi',
    'cash on delivery grocery Bangladesh',
  ],
  authors: [{ name: 'EPSR Team' }],
  creator: 'EPSR',
  publisher: 'EPSR',
  applicationName: 'EPSR',
  alternates: {
    canonical: './',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/favicon-32x32.png',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    siteName: SITE_NAME,
    url: '/',
    title: `${SITE_NAME} | রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ`,
    description:
      'রাজশাহীর সেরা অনলাইন গ্রোসারি ও সুপারশপ — তাজা ও খাঁটি নিত্যপণ্য দ্রুত হোম ডেলিভারি।',
    images: [
      {
        url: '/epsr-logo.jpg',
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: ['/epsr-logo.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteUrl = getSiteUrl();
  const storeJsonLd = serializeJsonLd(buildStoreJsonLd(siteUrl));
  let supabaseOrigin: string | null = null;
  try {
    const configuredUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    if (configuredUrl) {
      supabaseOrigin = new URL(configuredUrl).origin;
    }
  } catch {
    supabaseOrigin = null;
  }

  return (
    <html lang="bn" className="h-full antialiased">
      <head>
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: storeJsonLd }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F4F8F7] text-[#10182A] overflow-x-hidden">
        <Suspense fallback={null}>
          <RuntimeConfigScript />
        </Suspense>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <Navbar />
              <CartDrawer />
              <main className="flex-1">{children}</main>
              <Footer />
              <MobileBottomNav />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
