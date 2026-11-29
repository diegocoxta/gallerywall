import Tooltip from '~/components/Tooltip';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import type { WallType } from '~/lib/wall/types';
import type { PreferencesType } from '~/components/GalleryWall/hooks/usePreferences';

import styles from './styles.module.css';

type ViewPanelProps = {
  wall: WallType;
  preferences: PreferencesType;
  onToggle: (key: keyof PreferencesType) => void;
  onWallSettings: () => void;
};

const TOGGLES: Array<{ key: keyof PreferencesType; label: MessageKey; title: MessageKey }> = [
  { key: 'align', label: 'components.viewpanel.align', title: 'components.viewpanel.aligntitle' },
  { key: 'grid', label: 'components.viewpanel.grid', title: 'components.viewpanel.gridtitle' },
  { key: 'measures', label: 'components.viewpanel.measures', title: 'components.viewpanel.measurestitle' },
];

export default function ViewPanel({ wall, preferences, onToggle, onWallSettings }: ViewPanelProps) {
  const t = useTranslator();

  return (
    <nav className={styles.menu}>
      <Tooltip text={t('components.viewpanel.walltitle')} className={styles.entry}>
        <button type="button" className={styles.item} onClick={onWallSettings}>
          {t('components.viewpanel.wall')}
          <span className={styles.value}>
            {t.cm(wall.width)} × {t.cm(wall.height)}
          </span>
        </button>
      </Tooltip>

      {TOGGLES.map((toggle) => (
        <Tooltip key={toggle.key} text={t(toggle.title)} className={styles.entry}>
          <button
            type="button"
            className={styles.item}
            aria-pressed={preferences[toggle.key]}
            onClick={() => onToggle(toggle.key)}
          >
            {t(toggle.label)}
            <span className={styles.light} />
          </button>
        </Tooltip>
      ))}
    </nav>
  );
}
