import type { BoxType, FrameSpecType, FrameType, GuidesType, PointType, WallType } from './types';

const EPSILON = 1e-6;
const ELLIPSE_SEGMENTS = 48;

export const MESSAGES = {
  outside: 'O quadro sairia da parede.',
  overlap: 'O quadro ficaria sobreposto a outro (ou mais próximo que o espaçamento mínimo).',
  noSpace: 'Não há espaço livre na parede para um quadro desse tamanho.',
};

function inflate<T extends BoxType>(box: T, amount: number): T {
  if (amount <= 0) return box;
  return {
    ...box,
    x: box.x - amount,
    y: box.y - amount,
    width: box.width + amount * 2,
    height: box.height + amount * 2,
  };
}

function boxesOverlap(a: BoxType, b: BoxType) {
  return (
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > EPSILON &&
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > EPSILON
  );
}

function polygonOf(frame: Pick<FrameType, 'shape' | 'x' | 'y' | 'width' | 'height'>): PointType[] {
  const { x, y, width, height } = frame;

  if (frame.shape === 'rect') {
    return [
      { x, y },
      { x: x + width, y },
      { x: x + width, y: y + height },
      { x, y: y + height },
    ];
  }

  // Circumscribed polygon, so the approximation never lets two real ellipses overlap.
  const grow = 1 / Math.cos(Math.PI / ELLIPSE_SEGMENTS);
  const rx = (width / 2) * grow;
  const ry = (height / 2) * grow;
  const cx = x + width / 2;
  const cy = y + height / 2;

  return Array.from({ length: ELLIPSE_SEGMENTS }, (_, i) => {
    const angle = (i / ELLIPSE_SEGMENTS) * Math.PI * 2;
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
  });
}

function project(polygon: PointType[], axis: PointType) {
  let min = Infinity;
  let max = -Infinity;
  for (const point of polygon) {
    const value = point.x * axis.x + point.y * axis.y;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { min, max };
}

function polygonsOverlap(a: PointType[], b: PointType[]) {
  for (const polygon of [a, b]) {
    for (let i = 0; i < polygon.length; i++) {
      const p1 = polygon[i];
      const p2 = polygon[(i + 1) % polygon.length];
      const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (length === 0) continue;
      const axis = { x: -(p2.y - p1.y) / length, y: (p2.x - p1.x) / length };
      const pa = project(a, axis);
      const pb = project(b, axis);
      if (Math.min(pa.max, pb.max) - Math.max(pa.min, pb.min) <= EPSILON) return false;
    }
  }
  return true;
}

export function framesOverlap(a: FrameType, b: FrameType, gap = 0) {
  const inflated = inflate(a, gap);
  if (!boxesOverlap(inflated, b)) return false;
  if (a.shape === 'rect' && b.shape === 'rect') return true;
  return polygonsOverlap(polygonOf(inflated), polygonOf(b));
}

export function isInsideWall(box: BoxType, wall: WallType) {
  return (
    box.x >= -EPSILON &&
    box.y >= -EPSILON &&
    box.x + box.width <= wall.width + EPSILON &&
    box.y + box.height <= wall.height + EPSILON
  );
}

export function placementError(frame: FrameType, frames: FrameType[], wall: WallType): string | null {
  if (!isInsideWall(frame, wall)) return MESSAGES.outside;
  if (frames.some((other) => other.id !== frame.id && framesOverlap(frame, other, wall.gap))) return MESSAGES.overlap;
  return null;
}

export function isValidPlacement(frame: FrameType, frames: FrameType[], wall: WallType) {
  return placementError(frame, frames, wall) === null;
}

export function layoutError(frames: FrameType[], wall: WallType): string | null {
  for (let i = 0; i < frames.length; i++) {
    if (!isInsideWall(frames[i], wall)) return 'Alguns quadros ficariam fora da parede.';
    for (let j = i + 1; j < frames.length; j++) {
      if (framesOverlap(frames[i], frames[j], wall.gap))
        return 'Alguns quadros ficariam sobrepostos ou próximos demais.';
    }
  }
  return null;
}

export function clampToWall(frame: FrameType, position: PointType, wall: WallType): PointType {
  return {
    x: Math.min(Math.max(position.x, 0), Math.max(wall.width - frame.width, 0)),
    y: Math.min(Math.max(position.y, 0), Math.max(wall.height - frame.height, 0)),
  };
}

function furthestAlong(frame: FrameType, to: PointType, others: FrameType[], wall: WallType): PointType {
  const isValid = (point: PointType) => isValidPlacement({ ...frame, ...point }, others, wall);
  if (isValid(to)) return to;

  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    const point = { x: frame.x + (to.x - frame.x) * mid, y: frame.y + (to.y - frame.y) * mid };
    if (isValid(point)) lo = mid;
    else hi = mid;
  }
  return { x: frame.x + (to.x - frame.x) * lo, y: frame.y + (to.y - frame.y) * lo };
}

function distance(a: PointType, b: PointType) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Moves `frame` as close as possible to `target` without leaving the wall or touching other frames,
 * sliding along obstacles. Assumes the frame's current position is valid.
 */
export function resolveMove(frame: FrameType, target: PointType, frames: FrameType[], wall: WallType): PointType {
  const others = frames.filter((other) => other.id !== frame.id);
  const goal = clampToWall(frame, target, wall);

  if (isValidPlacement({ ...frame, ...goal }, others, wall)) return goal;

  const xFirst = furthestAlong(frame, { x: goal.x, y: frame.y }, others, wall);
  const xThenY = furthestAlong({ ...frame, ...xFirst }, { x: xFirst.x, y: goal.y }, others, wall);
  const yFirst = furthestAlong(frame, { x: frame.x, y: goal.y }, others, wall);
  const yThenX = furthestAlong({ ...frame, ...yFirst }, { x: goal.x, y: yFirst.y }, others, wall);

  return distance(xThenY, goal) <= distance(yThenX, goal) ? xThenY : yThenX;
}

function anchors(start: number, size: number) {
  return [start, start + size / 2, start + size];
}

function bestSnap(moving: number[], targets: number[], threshold: number) {
  let best: number | null = null;
  for (const anchor of moving) {
    for (const target of targets) {
      const delta = target - anchor;
      if (Math.abs(delta) <= threshold && (best === null || Math.abs(delta) < Math.abs(best))) best = delta;
    }
  }
  return best;
}

function snapTargets(frames: FrameType[], wall: WallType) {
  return {
    x: [0, wall.width / 2, wall.width, ...frames.flatMap((f) => anchors(f.x, f.width))],
    y: [0, wall.height / 2, wall.height, ...frames.flatMap((f) => anchors(f.y, f.height))],
  };
}

type SnapOptionsType = { align: boolean; grid: boolean; threshold: number };

export function snapPosition(
  frame: FrameType,
  target: PointType,
  frames: FrameType[],
  wall: WallType,
  options: SnapOptionsType
): PointType {
  const others = frames.filter((other) => other.id !== frame.id);
  const result = { ...target };
  let snappedX = false;
  let snappedY = false;

  if (options.align) {
    const targets = snapTargets(others, wall);
    const dx = bestSnap(anchors(target.x, frame.width), targets.x, options.threshold);
    const dy = bestSnap(anchors(target.y, frame.height), targets.y, options.threshold);
    if (dx !== null) {
      result.x += dx;
      snappedX = true;
    }
    if (dy !== null) {
      result.y += dy;
      snappedY = true;
    }
  }

  if (options.grid) {
    if (!snappedX) result.x = Math.round(result.x);
    if (!snappedY) result.y = Math.round(result.y);
  }

  return result;
}

export function alignmentGuides(frame: FrameType, frames: FrameType[], wall: WallType): GuidesType {
  const others = frames.filter((other) => other.id !== frame.id);
  const targets = snapTargets(others, wall);
  const matches = (moving: number[], values: number[]) =>
    [...new Set(values.filter((value) => moving.some((anchor) => Math.abs(anchor - value) < 0.01)))].filter(
      (value) => value > EPSILON
    );

  return {
    vertical: matches(anchors(frame.x, frame.width), targets.x).filter((v) => v < wall.width - EPSILON),
    horizontal: matches(anchors(frame.y, frame.height), targets.y).filter((v) => v < wall.height - EPSILON),
  };
}

export function findFreeSpot(
  spec: FrameSpecType,
  frames: FrameType[],
  wall: WallType,
  origin?: PointType
): PointType | null {
  if (spec.width > wall.width + EPSILON || spec.height > wall.height + EPSILON) return null;

  const step = Math.max(1, Math.ceil(Math.sqrt((wall.width * wall.height) / 40000)));
  const maxX = wall.width - spec.width;
  const maxY = wall.height - spec.height;
  const center = origin ?? { x: wall.width / 2, y: wall.height / 2 };
  const candidates: Array<PointType & { score: number }> = [];

  const xs = new Set<number>([0, maxX, Math.min(Math.max(Math.round(center.x - spec.width / 2), 0), maxX)]);
  const ys = new Set<number>([0, maxY, Math.min(Math.max(Math.round(center.y - spec.height / 2), 0), maxY)]);
  for (let x = 0; x <= maxX; x += step) xs.add(x);
  for (let y = 0; y <= maxY; y += step) ys.add(y);

  for (const x of xs) {
    for (const y of ys) {
      const score = distance({ x: x + spec.width / 2, y: y + spec.height / 2 }, center);
      candidates.push({ x, y, score });
    }
  }
  candidates.sort((a, b) => a.score - b.score);

  const probe: FrameType = { ...spec, id: '__probe__', x: 0, y: 0 };
  for (const candidate of candidates) {
    probe.x = candidate.x;
    probe.y = candidate.y;
    if (isValidPlacement(probe, frames, wall)) return { x: candidate.x, y: candidate.y };
  }
  return null;
}

export type MeasureType = {
  direction: 'left' | 'right' | 'top' | 'bottom';
  from: PointType;
  to: PointType;
  value: number;
};

export function measureDistances(frame: FrameType, frames: FrameType[], wall: WallType): MeasureType[] {
  const others = frames.filter((other) => other.id !== frame.id);
  const right = frame.x + frame.width;
  const bottom = frame.y + frame.height;
  const centerX = frame.x + frame.width / 2;
  const centerY = frame.y + frame.height / 2;

  const vertical = others.filter((o) => o.y < bottom - EPSILON && o.y + o.height > frame.y + EPSILON);
  const horizontal = others.filter((o) => o.x < right - EPSILON && o.x + o.width > frame.x + EPSILON);

  function middle(a1: number, a2: number, b1: number, b2: number) {
    return (Math.max(a1, b1) + Math.min(a2, b2)) / 2;
  }

  const left = vertical
    .filter((o) => o.x + o.width <= frame.x + EPSILON)
    .sort((a, b) => b.x + b.width - (a.x + a.width))[0];
  const rightNeighbor = vertical.filter((o) => o.x >= right - EPSILON).sort((a, b) => a.x - b.x)[0];
  const top = horizontal
    .filter((o) => o.y + o.height <= frame.y + EPSILON)
    .sort((a, b) => b.y + b.height - (a.y + a.height))[0];
  const bottomNeighbor = horizontal.filter((o) => o.y >= bottom - EPSILON).sort((a, b) => a.y - b.y)[0];

  const leftEdge = left ? left.x + left.width : 0;
  const leftY = left ? middle(frame.y, bottom, left.y, left.y + left.height) : centerY;
  const rightEdge = rightNeighbor ? rightNeighbor.x : wall.width;
  const rightY = rightNeighbor
    ? middle(frame.y, bottom, rightNeighbor.y, rightNeighbor.y + rightNeighbor.height)
    : centerY;
  const topEdge = top ? top.y + top.height : 0;
  const topX = top ? middle(frame.x, right, top.x, top.x + top.width) : centerX;
  const bottomEdge = bottomNeighbor ? bottomNeighbor.y : wall.height;
  const bottomX = bottomNeighbor
    ? middle(frame.x, right, bottomNeighbor.x, bottomNeighbor.x + bottomNeighbor.width)
    : centerX;

  const measures: MeasureType[] = [
    { direction: 'left', from: { x: leftEdge, y: leftY }, to: { x: frame.x, y: leftY }, value: frame.x - leftEdge },
    { direction: 'right', from: { x: right, y: rightY }, to: { x: rightEdge, y: rightY }, value: rightEdge - right },
    { direction: 'top', from: { x: topX, y: topEdge }, to: { x: topX, y: frame.y }, value: frame.y - topEdge },
    {
      direction: 'bottom',
      from: { x: bottomX, y: bottom },
      to: { x: bottomX, y: bottomEdge },
      value: bottomEdge - bottom,
    },
  ];

  return measures.filter((measure) => measure.value > 0.05);
}

export function formatCm(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`;
}
