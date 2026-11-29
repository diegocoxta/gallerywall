import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Gallery Wall',
  description: 'Monte e teste a composição de quadros na sua parede antes de furar.',
};

export const viewport: Viewport = {
  themeColor: '#ecebe7',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={geistSans.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
