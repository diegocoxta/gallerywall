import Button from '~/components/Button';
import LanguageSwitcher from '~/components/LanguageSwitcher';
import Tooltip from '~/components/Tooltip';
import { useTranslator } from '~/components/TranslationProvider';

import styles from './styles.module.css';

type ToolbarProps = {
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onUndo: () => void;
  onRedo: () => void;
  onZoom: (zoom: number) => void;
  onExport: () => void;
  onDownloadImage: () => void;
  onRestart: () => void;
};

const ZOOM_STEP = 1.25;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

export default function Toolbar(props: ToolbarProps) {
  const t = useTranslator();
  const { zoom, onZoom } = props;

  return (
    <header className={styles.toolbar}>
      <span className={styles.brand}>
        Gallery <em>Wall</em>
      </span>

      <div className={`${styles.group} ${styles.history}`}>
        <Tooltip text={t('components.toolbar.undotitle')}>
          <Button variant="ghost" size="small" onClick={props.onUndo} disabled={!props.canUndo}>
            ↶ <span className={styles.optional}>{t('components.toolbar.undo')}</span>
          </Button>
        </Tooltip>
        <Tooltip text={t('components.toolbar.redotitle')}>
          <Button variant="ghost" size="small" onClick={props.onRedo} disabled={!props.canRedo}>
            ↷ <span className={styles.optional}>{t('components.toolbar.redo')}</span>
          </Button>
        </Tooltip>
      </div>

      <div className={`${styles.group} ${styles.zoomControls}`}>
        <Tooltip text={t('components.toolbar.zoomouttitle')}>
          <Button
            variant="ghost"
            size="small"
            aria-label={t('components.toolbar.zoomout')}
            disabled={zoom <= MIN_ZOOM}
            onClick={() => onZoom(Math.max(MIN_ZOOM, zoom / ZOOM_STEP))}
          >
            −
          </Button>
        </Tooltip>
        <Tooltip text={t('components.toolbar.zoomfit')}>
          <Button variant="ghost" size="small" className={styles.zoom} onClick={() => onZoom(1)}>
            {Math.round(zoom * 100)}%
          </Button>
        </Tooltip>
        <Tooltip text={t('components.toolbar.zoomintitle')}>
          <Button
            variant="ghost"
            size="small"
            aria-label={t('components.toolbar.zoomin')}
            disabled={zoom >= MAX_ZOOM}
            onClick={() => onZoom(Math.min(MAX_ZOOM, zoom * ZOOM_STEP))}
          >
            +
          </Button>
        </Tooltip>
      </div>

      <div className={styles.end}>
        <div className={styles.actions}>
          <Tooltip text={t('components.toolbar.exporttitle')}>
            <Button size="small" onClick={props.onExport}>
              {t('components.toolbar.export')}
            </Button>
          </Tooltip>
          <Tooltip text={t('components.toolbar.downloadtitle')} align="end">
            <Button size="small" onClick={props.onDownloadImage}>
              {t('components.toolbar.download')}
            </Button>
          </Tooltip>
        </div>

        <div className={styles.session}>
          <Tooltip text={t('components.toolbar.restarttitle')} align="end">
            <Button size="small" variant="ghost" onClick={props.onRestart}>
              {t('components.toolbar.restart')}
            </Button>
          </Tooltip>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
