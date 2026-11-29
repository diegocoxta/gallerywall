'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { useTranslator } from '~/components/TranslationProvider';
import { datedFilename, downloadBlob, downloadText } from '~/lib/download';
import { serializeDocument } from '~/lib/wall/document';
import { renderWallImage } from '~/lib/wall/image';
import type { WallDocumentType } from '~/lib/wall/types';
import usePreferences from '~/components/GalleryWall/hooks/usePreferences';
import type { WallStoreType } from '~/components/GalleryWall/hooks/useWallStore';

import AddFramePanel from './components/AddFramePanel';
import FrameInspector from './components/FrameInspector';
import RestartDialog from './components/RestartDialog';
import Stage from './components/Stage';
import Toolbar from './components/Toolbar';
import ViewPanel from './components/ViewPanel';
import WallSettingsDialog from './components/WallSettingsDialog';
import styles from './styles.module.css';

type EditorProps = {
  store: WallStoreType;
  document: WallDocumentType;
};

const FILE_PREFIX = 'gallery-wall';

export default function Editor({ store, document }: EditorProps) {
  const t = useTranslator();
  const { preferences, toggle } = usePreferences();
  const [zoom, setZoom] = useState(1);
  const [dialog, setDialog] = useState<'restart' | 'wall' | null>(null);
  const selected = store.selectedFrame;

  function exportDocument() {
    downloadText(serializeDocument(document), datedFilename(FILE_PREFIX, 'json'));
  }

  async function downloadImage() {
    const blob = await renderWallImage(document);
    if (blob) downloadBlob(blob, datedFilename(FILE_PREFIX, 'png'));
  }

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, dialog')) return;

    const modifier = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();

    if (modifier && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) store.redo();
      else store.undo();
      return;
    }
    if (modifier && key === 'y') {
      event.preventDefault();
      store.redo();
      return;
    }
    if (!selected) return;

    const step = event.shiftKey ? 10 : 1;
    const moves: Record<string, [number, number]> = {
      arrowleft: [-step, 0],
      arrowright: [step, 0],
      arrowup: [0, -step],
      arrowdown: [0, step],
    };
    if (moves[key]) {
      event.preventDefault();
      store.nudgeFrame(selected.id, ...moves[key]);
    } else if (key === 'delete' || key === 'backspace') {
      event.preventDefault();
      store.removeFrame(selected.id);
    } else if (modifier && key === 'd') {
      event.preventDefault();
      store.duplicateFrame(selected.id);
    } else if (key === 'escape') {
      store.select(null);
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={styles.editor}>
      <Toolbar
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        zoom={zoom}
        onUndo={store.undo}
        onRedo={store.redo}
        onZoom={setZoom}
        onExport={exportDocument}
        onDownloadImage={downloadImage}
        onRestart={() => setDialog('restart')}
      />

      <div className={styles.body}>
        <Stage store={store} document={document} zoom={zoom} preferences={preferences} />

        <aside className={styles.sidebar}>
          {selected ? (
            <FrameInspector key={selected.id} frame={selected} wall={document.wall} store={store} />
          ) : (
            <p className={styles.tip}>{t('components.editor.tip')}</p>
          )}
          <hr className={styles.divider} />
          <AddFramePanel onAdd={store.addFrame} />
          <hr className={styles.divider} />
          <ViewPanel
            wall={document.wall}
            preferences={preferences}
            onToggle={toggle}
            onWallSettings={() => setDialog('wall')}
          />
        </aside>
      </div>

      <WallSettingsDialog
        open={dialog === 'wall'}
        wall={document.wall}
        onClose={() => setDialog(null)}
        onSubmit={store.updateWall}
      />
      <RestartDialog
        open={dialog === 'restart'}
        onClose={() => setDialog(null)}
        onExport={exportDocument}
        onConfirm={() => {
          setDialog(null);
          store.load(null);
        }}
      />
    </div>
  );
}
