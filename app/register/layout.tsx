import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'নতুন অ্যাকাউন্ট | Register',
  description: 'EPSR নতুন কাস্টমার অ্যাকাউন্ট তৈরি করুন।',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
