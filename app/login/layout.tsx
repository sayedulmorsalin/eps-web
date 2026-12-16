import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'লগইন করুন | Login',
  description: 'EPSR অ্যাকাউন্টে লগইন করুন।',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
