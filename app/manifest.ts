import type { MetadataRoute } from 'next';

import { COLORS, SITE_DESCRIPTION, SITE_NAME } from '~/lib/appImage';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'en',
    categories: ['design', 'lifestyle', 'utilities'],
    background_color: COLORS.background,
    theme_color: COLORS.background,
    icons: [
      { src: '/api/icon/any/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/api/icon/any/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/api/icon/maskable/192', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/api/icon/maskable/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
