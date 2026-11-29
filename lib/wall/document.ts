import { isHexColor } from './color';
import { layoutError } from './geometry';
import type { FrameType, ShapeType, WallDocumentType, WallType } from './types';

const STORAGE_KEY = 'gallerywall:document';
const MAX_SIZE = 10000;

export const DEFAULT_WALL_COLOR = '#ffffff';

type ParseResultType = { ok: true; document: WallDocumentType } | { ok: false; error: string };

export function createDocument(wall: WallType): WallDocumentType {
  return { version: 1, wall, frames: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= MAX_SIZE;
}

function isCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isShape(value: unknown): value is ShapeType {
  return value === 'rect' || value === 'ellipse';
}

export function parseDocument(input: unknown): ParseResultType {
  if (!isRecord(input)) return { ok: false, error: 'O arquivo não é um JSON de Gallery Wall.' };
  if (input.version !== 1) return { ok: false, error: 'Versão do arquivo não suportada.' };

  const wall = input.wall;
  if (!isRecord(wall) || !isSize(wall.width) || !isSize(wall.height)) {
    return { ok: false, error: 'As medidas da parede no arquivo são inválidas.' };
  }

  const gap = wall.gap === undefined ? 0 : wall.gap;
  if (typeof gap !== 'number' || !Number.isFinite(gap) || gap < 0) {
    return { ok: false, error: 'O espaçamento mínimo no arquivo é inválido.' };
  }

  if (!Array.isArray(input.frames)) return { ok: false, error: 'A lista de quadros no arquivo é inválida.' };

  const ids = new Set<string>();
  const frames: FrameType[] = [];
  for (const [index, frame] of input.frames.entries()) {
    if (
      !isRecord(frame) ||
      typeof frame.id !== 'string' ||
      !isShape(frame.shape) ||
      !isCoordinate(frame.x) ||
      !isCoordinate(frame.y) ||
      !isSize(frame.width) ||
      !isSize(frame.height) ||
      !isHexColor(frame.color)
    ) {
      return { ok: false, error: `O quadro ${index + 1} do arquivo é inválido.` };
    }
    if (ids.has(frame.id)) return { ok: false, error: 'O arquivo contém quadros com identificador repetido.' };
    ids.add(frame.id);
    frames.push({
      id: frame.id,
      shape: frame.shape,
      x: frame.x,
      y: frame.y,
      width: frame.width,
      height: frame.height,
      color: frame.color,
    });
  }

  const document: WallDocumentType = {
    version: 1,
    wall: {
      width: wall.width,
      height: wall.height,
      color: isHexColor(wall.color) ? wall.color : DEFAULT_WALL_COLOR,
      gap,
    },
    frames,
  };

  if (layoutError(document.frames, document.wall)) {
    return { ok: false, error: 'O arquivo contém quadros fora da parede ou sobrepostos.' };
  }

  return { ok: true, document };
}

export function serializeDocument(document: WallDocumentType) {
  return JSON.stringify({ app: 'gallerywall', exportedAt: new Date().toISOString(), ...document }, null, 2);
}

export function loadStoredDocument(): WallDocumentType | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const result = parseDocument(JSON.parse(raw));
    return result.ok ? result.document : null;
  } catch (_error) {
    return null;
  }
}

export function storeDocument(document: WallDocumentType | null) {
  try {
    if (document) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(document));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('[storage] failed to persist wall', error);
  }
}
