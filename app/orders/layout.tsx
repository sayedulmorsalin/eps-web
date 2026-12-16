import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'আমার অর্ডার ও ডেলিভারি ট্র্যাকিং | Orders',
  description: 'আপনার EPSR অর্ডার ও লাইভ ডেলিভারি স্ট্যাটাস দেখুন।',
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
