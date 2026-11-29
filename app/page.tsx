import GalleryWall from '~/components/GalleryWall';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '~/lib/appImage';

// The app renders only in the browser, so this is the part of the page crawlers can read without running it.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript.',
  inLanguage: ['en', 'pt-BR', 'es'],
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  featureList: [
    'Wall size, color and minimum gap between frames',
    'Rectangular, circular and oval frames',
    'Drag and drop that never lets frames overlap',
    'Alignment snapping, 1 cm grid and distance measures',
    'JSON export and import, PNG download',
  ],
  author: { '@type': 'Person', name: 'Diego Costa', url: 'https://diegocoxta.com' },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <GalleryWall />
    </>
  );
}
