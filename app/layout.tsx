import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from 'next/font/google';

import { COLORS, screensSizes, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '~/lib/appImage';

import './globals.css';

const instrumentSans = Instrument_Sans({
  variable: '--font-instrument-sans',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
});

const plexMono = IBM_Plex_Mono({
  variable: '--font-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'gallery wall',
    'gallery wall planner',
    'picture wall layout',
    'frame arrangement',
    'photo wall',
    'hang pictures',
    'wall art planner',
  ],
  authors: [{ name: 'Diego Costa', url: 'https://diegocoxta.com' }],
  creator: 'Diego Costa',
  category: 'design',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_US',
    alternateLocale: ['pt_BR', 'es_ES'],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: 'black-translucent',
    startupImage: screensSizes.flatMap(({ logicalWidth, logicalHeight, pixelRatio }) => {
      const width = logicalWidth * pixelRatio;
      const height = logicalHeight * pixelRatio;
      const device = `(device-width: ${logicalWidth}px) and (device-height: ${logicalHeight}px) and (-webkit-device-pixel-ratio: ${pixelRatio})`;

      return [
        { url: `/api/splashscreen/${width}/${height}`, media: `${device} and (orientation: portrait)` },
        { url: `/api/splashscreen/${height}/${width}`, media: `${device} and (orientation: landscape)` },
      ];
    }),
  },
};

export const viewport: Viewport = {
  themeColor: COLORS.background,
  colorScheme: 'dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${instrumentSerif.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
