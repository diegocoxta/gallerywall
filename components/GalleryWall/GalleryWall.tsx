import Editor from './components/Editor';
import Home from './components/Home';
import useWallStore from './hooks/useWallStore';

export default function GalleryWall() {
  const store = useWallStore();

  if (!store.document) {
    return <Home onCreate={store.create} onImport={store.load} />;
  }

  return <Editor store={store} document={store.document} />;
}
