import type { MessageKey, ParamsType } from '~/lib/i18n/translator';

import { isHexColor } from './color';
import { layoutError } from './geometry';
import type { FrameType, ShapeType, WallDocumentType, WallType } from './types';

const STORAGE_KEY = 'gallerywall:document';
const MAX_SIZE = 10000;
export const MAX_NAME_LENGTH = 60;

export const DEFAULT_WALL_COLOR = '#ffffff';

type ParseResultType = { ok: true; document: WallDocumentType } | { ok: false; error: MessageKey; params?: ParamsType };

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
  if (!isRecord(input)) return { ok: false, error: 'errors.import.format' };
  if (input.version !== 1) return { ok: false, error: 'errors.import.version' };

  const wall = input.wall;
  if (!isRecord(wall) || !isSize(wall.width) || !isSize(wall.height)) {
    return { ok: false, error: 'errors.import.wall' };
  }

  const gap = wall.gap === undefined ? 0 : wall.gap;
  if (typeof gap !== 'number' || !Number.isFinite(gap) || gap < 0) {
    return { ok: false, error: 'errors.import.gap' };
  }

  if (!Array.isArray(input.frames)) return { ok: false, error: 'errors.import.frames' };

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
      !isHexColor(frame.color) ||
      (frame.name !== undefined && typeof frame.name !== 'string')
    ) {
      return { ok: false, error: 'errors.import.frame', params: { index: index + 1 } };
    }
    if (ids.has(frame.id)) return { ok: false, error: 'errors.import.duplicateid' };
    ids.add(frame.id);
    const name = frame.name?.trim().slice(0, MAX_NAME_LENGTH);
    frames.push({
      id: frame.id,
      shape: frame.shape,
      x: frame.x,
      y: frame.y,
      width: frame.width,
      height: frame.height,
      color: frame.color,
      ...(name ? { name } : {}),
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
    return { ok: false, error: 'errors.import.layout' };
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
