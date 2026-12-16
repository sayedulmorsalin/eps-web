import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'চেকআউট | Checkout',
  description: 'EPSR গ্রোসারি অর্ডার চেকআউট।',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
