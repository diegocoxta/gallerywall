import Button from '~/components/Button';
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

const TOGGLES: Array<{ key: keyof PreferencesType; label: string; title: string }> = [
  { key: 'align', label: 'Imã', title: 'Alinhar com bordas e centros de outros quadros e da parede' },
  { key: 'grid', label: 'Grade', title: 'Mostrar grade de 10 cm e encaixar posições em 1 cm' },
  { key: 'measures', label: 'Medidas', title: 'Mostrar distâncias do quadro selecionado' },
];

export default function Toolbar(props: ToolbarProps) {
  const { zoom, onZoom } = props;

  return (
    <header className={styles.toolbar}>
      <span className={styles.brand}>Gallery Wall</span>

      <div className={styles.group}>
        <Button variant="ghost" size="small" onClick={props.onUndo} disabled={!props.canUndo} title="Desfazer (⌘Z)">
          ↶ <span className={styles.optional}>Desfazer</span>
        </Button>
        <Button variant="ghost" size="small" onClick={props.onRedo} disabled={!props.canRedo} title="Refazer (⇧⌘Z)">
          ↷ <span className={styles.optional}>Refazer</span>
        </Button>
      </div>

      <div className={styles.group}>
        <Button
          variant="ghost"
          size="small"
          aria-label="Diminuir zoom"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => onZoom(Math.max(MIN_ZOOM, zoom / ZOOM_STEP))}
        >
          −
        </Button>
        <Button variant="ghost" size="small" title="Ajustar à tela" onClick={() => onZoom(1)}>
          {Math.round(zoom * 100)}%
        </Button>
        <Button
          variant="ghost"
          size="small"
          aria-label="Aumentar zoom"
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
            title={toggle.title}
            aria-pressed={props.preferences[toggle.key]}
            onClick={() => props.onToggle(toggle.key)}
          >
            {toggle.label}
          </Button>
        ))}
      </div>

      <div className={styles.actions}>
        <Button size="small" onClick={props.onWallSettings}>
          Parede
        </Button>
        <Button size="small" onClick={props.onExport} title="Baixar JSON para restaurar depois">
          Exportar
        </Button>
        <Button size="small" onClick={props.onDownloadImage} title="Baixar imagem PNG da parede">
          Baixar
        </Button>
        <Button size="small" variant="ghost" onClick={props.onRestart}>
          Recomeçar
        </Button>
      </div>
    </header>
  );
}
