import TranslationProvider from '~/components/TranslationProvider';

import Editor from './components/Editor';
import Home from './components/Home';
import useWallStore from './hooks/useWallStore';

function App() {
  const store = useWallStore();

  if (!store.document) {
    return <Home onCreate={store.create} onImport={store.load} />;
  }

  return <Editor store={store} document={store.document} />;
}

export default function GalleryWall() {
  return (
    <TranslationProvider>
      <App />
    </TranslationProvider>
  );
}
