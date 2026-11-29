import Button from '~/components/Button';
import LanguageSwitcher from '~/components/LanguageSwitcher';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import type { PreferencesType } from '~/components/GalleryWall/hooks/usePreferences';

import styles from './styles.module.css';

type ToolbarProps = {
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  preferences: PreferencesType;
  onUndo: () => void;
  onRedo: () => void;
  onZoom: (zoom: number) => void;
  onToggle: (key: keyof PreferencesType) => void;
  onWallSettings: () => void;
  onExport: () => void;
  onDownloadImage: () => void;
  onRestart: () => void;
};

const ZOOM_STEP = 1.25;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

const TOGGLES: Array<{ key: keyof PreferencesType; label: MessageKey; title: MessageKey }> = [
  { key: 'align', label: 'components.toolbar.align', title: 'components.toolbar.aligntitle' },
  { key: 'grid', label: 'components.toolbar.grid', title: 'components.toolbar.gridtitle' },
  { key: 'measures', label: 'components.toolbar.measures', title: 'components.toolbar.measurestitle' },
];

export default function Toolbar(props: ToolbarProps) {
  const t = useTranslator();
  const { zoom, onZoom } = props;

  return (
    <header className={styles.toolbar}>
      <span className={styles.brand}>
        Gallery <em>Wall</em>
      </span>

      <div className={styles.group}>
        <Button
          variant="ghost"
          size="small"
          onClick={props.onUndo}
          disabled={!props.canUndo}
          title={t('components.toolbar.undotitle')}
        >
          ↶ <span className={styles.optional}>{t('components.toolbar.undo')}</span>
        </Button>
        <Button
          variant="ghost"
          size="small"
          onClick={props.onRedo}
          disabled={!props.canRedo}
          title={t('components.toolbar.redotitle')}
        >
          ↷ <span className={styles.optional}>{t('components.toolbar.redo')}</span>
        </Button>
      </div>

      <div className={styles.group}>
        <Button
          variant="ghost"
          size="small"
          aria-label={t('components.toolbar.zoomout')}
          disabled={zoom <= MIN_ZOOM}
          onClick={() => onZoom(Math.max(MIN_ZOOM, zoom / ZOOM_STEP))}
        >
          −
        </Button>
        <Button
          variant="ghost"
          size="small"
          className={styles.zoom}
          title={t('components.toolbar.zoomfit')}
          onClick={() => onZoom(1)}
        >
          {Math.round(zoom * 100)}%
        </Button>
        <Button
          variant="ghost"
          size="small"
          aria-label={t('components.toolbar.zoomin')}
          disabled={zoom >= MAX_ZOOM}
          onClick={() => onZoom(Math.min(MAX_ZOOM, zoom * ZOOM_STEP))}
        >
          +
        </Button>
      </div>

      <div className={styles.group}>
        {TOGGLES.map((toggle) => (
          <Button
            key={toggle.key}
            variant="ghost"
            size="small"
            title={t(toggle.title)}
            aria-pressed={props.preferences[toggle.key]}
            onClick={() => props.onToggle(toggle.key)}
          >
            {t(toggle.label)}
          </Button>
        ))}
      </div>

      <div className={styles.actions}>
        <Button size="small" onClick={props.onWallSettings}>
          {t('components.toolbar.wall')}
        </Button>
        <Button size="small" onClick={props.onExport} title={t('components.toolbar.exporttitle')}>
          {t('components.toolbar.export')}
        </Button>
        <Button size="small" onClick={props.onDownloadImage} title={t('components.toolbar.downloadtitle')}>
          {t('components.toolbar.download')}
        </Button>
        <Button size="small" variant="ghost" onClick={props.onRestart}>
          {t('components.toolbar.restart')}
        </Button>
      </div>

      <LanguageSwitcher />
    </header>
  );
}
