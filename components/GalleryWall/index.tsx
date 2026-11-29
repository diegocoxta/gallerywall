'use client';

import dynamic from 'next/dynamic';

import styles from './styles.module.css';

// The whole app lives in localStorage, so there is nothing meaningful to server-render. The fallback is
// prerendered before the browser language is known, so it shows no text.
const App = dynamic(() => import('./GalleryWall'), {
  ssr: false,
  loading: () => <div className={styles.loading} aria-busy="true" />,
});

export default function GalleryWall() {
  return <App />;
}
