'use client';

import dynamic from 'next/dynamic';

import styles from './styles.module.css';

// The whole app lives in localStorage, so there is nothing meaningful to server-render.
const App = dynamic(() => import('./GalleryWall'), {
  ssr: false,
  loading: () => <div className={styles.loading}>Carregando…</div>,
});

export default function GalleryWall() {
  return <App />;
}
