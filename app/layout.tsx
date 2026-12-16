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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#109487',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'EPSR — Easy Product Service Rajshahi | রাজশাহীর অনলাইন গ্রোসারি ও সুপারশপ',
  description:
    'EPSR (Easy Product Service Rajshahi) — রাজশাহীর সেরা অনলাইন গ্রোসারি শপ। তাজা শাকসবজি, চাল-ডাল, সয়াবিন ও সরিষার তেল, ডিম, খাঁটি দুধ, মাছ-মাংস ও নিত্যপ্রয়োজনীয় মুদি পণ্য সরাসরি আপনার বাসায় ৬০ মিনিটে হোম ডেলিভারি। ক্যাশ অন ডেলিভারি সুবিধা।',
  icons: {
    icon: '/favicon-32x32.png',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'EPSR — Easy Product Service Rajshahi',
    description:
      'রাজশাহীর সেরা অনলাইন গ্রোসারি ও সুপারশপ — তাজা ও খাঁটি নিত্যপণ্য দ্রুত হোম ডেলিভারি।',
    images: ['/epsr-logo.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EPSR — Easy Product Service Rajshahi',
    images: ['/epsr-logo.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
