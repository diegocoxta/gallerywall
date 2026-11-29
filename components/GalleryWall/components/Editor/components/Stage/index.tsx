'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';

import { useTranslator } from '~/components/TranslationProvider';
import { luminance, readableTextColor } from '~/lib/wall/color';
import { alignmentGuides, measureDistances, resolveMove, snapPosition, type MeasureType } from '~/lib/wall/geometry';
import type { FrameType, GuidesType, PointType, WallDocumentType } from '~/lib/wall/types';
import type { PreferencesType } from '~/components/GalleryWall/hooks/usePreferences';
import type { WallStoreType } from '~/components/GalleryWall/hooks/useWallStore';

import styles from './styles.module.css';

type StageProps = {
  store: WallStoreType;
  document: WallDocumentType;
  zoom: number;
  preferences: PreferencesType;
};

type DragType = {
  id: string;
  pointerId: number;
  offset: PointType;
  before: WallDocumentType;
};

const STAGE_PADDING = 48;
const CAPTION_HEIGHT = 32;
const SNAP_THRESHOLD_PX = 8;
const LABEL_CHAR_PX = 6.6;

function FrameShape({ frame, className }: { frame: FrameType; className?: string }) {
  if (frame.shape === 'ellipse') {
    return (
      <ellipse
        className={className}
        cx={frame.x + frame.width / 2}
        cy={frame.y + frame.height / 2}
        rx={frame.width / 2}
        ry={frame.height / 2}
      />
    );
  }
  return <rect className={className} x={frame.x} y={frame.y} width={frame.width} height={frame.height} />;
}

// SVG text never wraps or clips, so long names are cut to roughly what fits the frame's width.
function fitText(text: string, widthPx: number) {
  const maxChars = Math.floor((widthPx - 12) / LABEL_CHAR_PX);
  return text.length <= maxChars ? text : `${text.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function Measure({ measure, fontSize, halo }: { measure: MeasureType; fontSize: number; halo: string }) {
  const t = useTranslator();
  const horizontal = measure.direction === 'left' || measure.direction === 'right';
  const tick = fontSize * 0.45;
  const midX = (measure.from.x + measure.to.x) / 2;
  const midY = (measure.from.y + measure.to.y) / 2;

  return (
    <g className={styles.measure}>
      <line x1={measure.from.x} y1={measure.from.y} x2={measure.to.x} y2={measure.to.y} />
      {[measure.from, measure.to].map((point, index) =>
        horizontal ? (
          <line key={index} x1={point.x} y1={point.y - tick} x2={point.x} y2={point.y + tick} />
        ) : (
          <line key={index} x1={point.x - tick} y1={point.y} x2={point.x + tick} y2={point.y} />
        )
      )}
      <text
        x={midX}
        y={midY}
        fontSize={fontSize}
        stroke={halo}
        strokeWidth={fontSize * 0.5}
        dominantBaseline="central"
        textAnchor="middle"
      >
        {t.cm(measure.value)}
      </text>
    </g>
  );
}

export default function Stage({ store, document, zoom, preferences }: StageProps) {
  const t = useTranslator();
  const viewportRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragType | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const [guides, setGuides] = useState<GuidesType | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const { wall, frames } = document;
  const selected = store.selectedFrame;

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = Math.min(
        (width - STAGE_PADDING) / wall.width,
        (height - STAGE_PADDING - CAPTION_HEIGHT) / wall.height
      );
      setFitScale(Math.max(scale, 0.05));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [wall.width, wall.height]);

  const pxPerCm = fitScale * zoom;
  const labelSize = 11 / pxPerCm;
  const darkWall = luminance(wall.color) < 0.25;

  function toWallPoint(event: PointerEvent): PointType | null {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  }

  function handlePointerDown(event: PointerEvent<SVGGElement>, frame: FrameType) {
    if (event.button !== 0) return;
    event.stopPropagation();
    store.select(frame.id);
    const point = toWallPoint(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: frame.id,
      pointerId: event.pointerId,
      offset: { x: point.x - frame.x, y: point.y - frame.y },
      before: document,
    };
    setDraggingId(frame.id);
  }

  function handlePointerMove(event: PointerEvent<SVGGElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const frame = frames.find((item) => item.id === drag.id);
    const point = toWallPoint(event);
    if (!frame || !point) return;

    const target = { x: point.x - drag.offset.x, y: point.y - drag.offset.y };
    const snapped = snapPosition(frame, target, frames, wall, {
      align: preferences.align,
      grid: preferences.grid,
      threshold: SNAP_THRESHOLD_PX / pxPerCm,
    });
    const position = resolveMove(frame, snapped, frames, wall);
    store.previewMove(frame.id, position);
    setGuides(preferences.align ? alignmentGuides({ ...frame, ...position }, frames, wall) : null);
  }

  function handlePointerUp(event: PointerEvent<SVGGElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    store.settleMove(drag.before);
    setGuides(null);
    setDraggingId(null);
  }

  const measures = selected && preferences.measures ? measureDistances(selected, frames, wall) : [];

  return (
    <div ref={viewportRef} className={styles.viewport}>
      <div className={styles.canvas}>
        <svg
          ref={svgRef}
          className={styles.wall}
          width={wall.width * pxPerCm}
          height={wall.height * pxPerCm}
          viewBox={`0 0 ${wall.width} ${wall.height}`}
          onPointerDown={() => store.select(null)}
          role="img"
          aria-label={t('components.stage.wall', {
            width: t.cm(wall.width),
            height: t.cm(wall.height),
            count: frames.length,
          })}
        >
          <defs>
            <filter id="frame-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0.3" stdDeviation="0.5" floodOpacity="0.22" />
            </filter>
            <pattern id="wall-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" className={darkWall ? styles.gridDark : styles.gridLight} />
            </pattern>
          </defs>

          <rect width={wall.width} height={wall.height} fill={wall.color} />
          {preferences.grid && <rect width={wall.width} height={wall.height} fill="url(#wall-grid)" />}

          {frames.map((frame) => {
            const showLabel = frame.width * pxPerCm > 56 && frame.height * pxPerCm > 28;
            const name = frame.name?.trim();
            const shownName = name && frame.height * pxPerCm > 44 ? fitText(name, frame.width * pxPerCm) : null;
            return (
              <g
                key={frame.id}
                className={styles.frame}
                data-dragging={draggingId === frame.id || undefined}
                tabIndex={0}
                role="button"
                aria-label={
                  name
                    ? t('components.stage.framenamed', { name, width: t.cm(frame.width), height: t.cm(frame.height) })
                    : t('components.stage.frame', { width: t.cm(frame.width), height: t.cm(frame.height) })
                }
                aria-pressed={selected?.id === frame.id}
                onFocus={() => store.select(frame.id)}
                onPointerDown={(event) => handlePointerDown(event, frame)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                <g fill={frame.color} filter="url(#frame-shadow)">
                  <FrameShape frame={frame} />
                </g>
                {showLabel && (
                  <text
                    className={styles.label}
                    x={frame.x + frame.width / 2}
                    y={frame.y + frame.height / 2}
                    fontSize={labelSize}
                    fill={readableTextColor(frame.color)}
                    dominantBaseline="central"
                    textAnchor="middle"
                  >
                    {shownName && (
                      <tspan className={styles.name} x={frame.x + frame.width / 2} dy={-labelSize * 0.7}>
                        {shownName}
                      </tspan>
                    )}
                    <tspan x={frame.x + frame.width / 2} dy={shownName ? labelSize * 1.4 : 0}>
                      {Math.round(frame.width * 10) / 10} × {Math.round(frame.height * 10) / 10}
                    </tspan>
                  </text>
                )}
              </g>
            );
          })}

          {guides?.vertical.map((x) => (
            <line key={`v${x}`} className={styles.guide} x1={x} y1={0} x2={x} y2={wall.height} />
          ))}
          {guides?.horizontal.map((y) => (
            <line key={`h${y}`} className={styles.guide} x1={0} y1={y} x2={wall.width} y2={y} />
          ))}

          {selected && <FrameShape frame={selected} className={styles.selection} />}
          {measures.map((measure) => (
            <Measure key={measure.direction} measure={measure} fontSize={labelSize} halo={wall.color} />
          ))}
        </svg>
        <p className={styles.caption}>
          {t.cm(wall.width)} × {t.cm(wall.height)}
        </p>
      </div>
    </div>
  );
}
