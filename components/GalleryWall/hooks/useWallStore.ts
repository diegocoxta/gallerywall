import { useEffect, useReducer } from 'react';

import { createDocument, loadStoredDocument, storeDocument } from '~/lib/wall/document';
import { clampToWall, findFreeSpot, layoutError, MESSAGES, placementError, resolveMove } from '~/lib/wall/geometry';
import type { MessageKey } from '~/lib/i18n/translator';
import type { FrameSpecType, FrameType, PointType, WallDocumentType, WallType } from '~/lib/wall/types';
import { createId } from '~/lib/id';

const HISTORY_LIMIT = 100;
const MERGE_WINDOW_MS = 1000;

type StateType = {
  document: WallDocumentType | null;
  past: WallDocumentType[];
  future: WallDocumentType[];
  selectedId: string | null;
  mergeKey: string | null;
  mergeAt: number;
};

type ActionType =
  | { type: 'load'; document: WallDocumentType | null }
  | { type: 'commit'; document: WallDocumentType; selectedId?: string | null; mergeKey?: string; at?: number }
  | { type: 'preview'; document: WallDocumentType }
  | { type: 'settle'; before: WallDocumentType }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'select'; id: string | null };

function pushPast(past: WallDocumentType[], document: WallDocumentType) {
  return [...past, document].slice(-HISTORY_LIMIT);
}

function reducer(state: StateType, action: ActionType): StateType {
  switch (action.type) {
    case 'load':
      return { document: action.document, past: [], future: [], selectedId: null, mergeKey: null, mergeAt: 0 };

    case 'commit': {
      if (!state.document) return state;
      const at = action.at ?? 0;
      const merge =
        action.mergeKey !== undefined && action.mergeKey === state.mergeKey && at - state.mergeAt < MERGE_WINDOW_MS;
      return {
        document: action.document,
        past: merge ? state.past : pushPast(state.past, state.document),
        future: [],
        selectedId: action.selectedId === undefined ? state.selectedId : action.selectedId,
        mergeKey: action.mergeKey ?? null,
        mergeAt: at,
      };
    }

    case 'preview':
      return { ...state, document: action.document };

    case 'settle':
      if (!state.document || state.document === action.before) return state;
      return { ...state, past: pushPast(state.past, action.before), future: [], mergeKey: null };

    case 'undo': {
      const previous = state.past.at(-1);
      if (!previous || !state.document) return state;
      return {
        ...state,
        document: previous,
        past: state.past.slice(0, -1),
        future: [state.document, ...state.future],
        mergeKey: null,
      };
    }

    case 'redo': {
      const [next, ...rest] = state.future;
      if (!next || !state.document) return state;
      return { ...state, document: next, past: pushPast(state.past, state.document), future: rest, mergeKey: null };
    }

    case 'select':
      return { ...state, selectedId: action.id };
  }
}

function init(): StateType {
  return { document: loadStoredDocument(), past: [], future: [], selectedId: null, mergeKey: null, mergeAt: 0 };
}

function replaceFrame(document: WallDocumentType, frame: FrameType): WallDocumentType {
  return { ...document, frames: document.frames.map((item) => (item.id === frame.id ? frame : item)) };
}

export type WallStoreType = ReturnType<typeof useWallStore>;

export default function useWallStore() {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const { document } = state;

  useEffect(() => {
    storeDocument(document);
  }, [document]);

  const selectedFrame = document?.frames.find((frame) => frame.id === state.selectedId) ?? null;

  function findFrame(id: string) {
    return document?.frames.find((frame) => frame.id === id) ?? null;
  }

  function create(wall: WallType) {
    dispatch({ type: 'load', document: createDocument(wall) });
  }

  function load(next: WallDocumentType | null) {
    dispatch({ type: 'load', document: next });
  }

  function addFrame(spec: FrameSpecType): MessageKey | null {
    if (!document) return null;
    const spot = findFreeSpot(spec, document.frames, document.wall);
    if (!spot) return MESSAGES.noSpace;
    const frame: FrameType = { ...spec, ...spot, id: createId() };
    dispatch({ type: 'commit', document: { ...document, frames: [...document.frames, frame] }, selectedId: frame.id });
    return null;
  }

  function updateFrame(id: string, patch: Partial<Omit<FrameType, 'id'>>, mergeKey?: string): MessageKey | null {
    const frame = findFrame(id);
    if (!document || !frame) return null;

    let next: FrameType = { ...frame, ...patch };
    const changesPosition = patch.x !== undefined || patch.y !== undefined;
    if (!changesPosition) next = { ...next, ...clampToWall(next, next, document.wall) };

    const error = placementError(next, document.frames, document.wall);
    if (error) return error;
    dispatch({ type: 'commit', document: replaceFrame(document, next), mergeKey, at: Date.now() });
    return null;
  }

  function rotateFrame(id: string): MessageKey | null {
    const frame = findFrame(id);
    if (!document || !frame) return null;
    const rotated = { ...frame, width: frame.height, height: frame.width };
    const centered = { x: frame.x + (frame.width - frame.height) / 2, y: frame.y + (frame.height - frame.width) / 2 };
    return updateFrame(id, {
      width: rotated.width,
      height: rotated.height,
      ...clampToWall(rotated, centered, document.wall),
    });
  }

  function duplicateFrame(id: string): MessageKey | null {
    const frame = findFrame(id);
    if (!document || !frame) return null;
    const origin = { x: frame.x + frame.width * 1.5, y: frame.y + frame.height / 2 };
    const spot = findFreeSpot(frame, document.frames, document.wall, origin);
    if (!spot) return MESSAGES.noSpace;
    const copy: FrameType = { ...frame, ...spot, id: createId() };
    dispatch({ type: 'commit', document: { ...document, frames: [...document.frames, copy] }, selectedId: copy.id });
    return null;
  }

  function removeFrame(id: string) {
    if (!document) return;
    dispatch({
      type: 'commit',
      document: { ...document, frames: document.frames.filter((frame) => frame.id !== id) },
      selectedId: null,
    });
  }

  function nudgeFrame(id: string, dx: number, dy: number) {
    const frame = findFrame(id);
    if (!document || !frame) return;
    const position = resolveMove(frame, { x: frame.x + dx, y: frame.y + dy }, document.frames, document.wall);
    if (Math.abs(position.x - frame.x) < 1e-6 && Math.abs(position.y - frame.y) < 1e-6) return;
    dispatch({
      type: 'commit',
      document: replaceFrame(document, { ...frame, ...position }),
      mergeKey: `nudge:${id}`,
      at: Date.now(),
    });
  }

  function previewMove(id: string, position: PointType) {
    const frame = findFrame(id);
    if (!document || !frame) return;
    if (frame.x === position.x && frame.y === position.y) return;
    dispatch({ type: 'preview', document: replaceFrame(document, { ...frame, ...position }) });
  }

  function settleMove(before: WallDocumentType) {
    dispatch({ type: 'settle', before });
  }

  function updateWall(wall: WallType): MessageKey | null {
    if (!document) return null;
    const error = layoutError(document.frames, wall);
    if (error) return error;
    dispatch({ type: 'commit', document: { ...document, wall } });
    return null;
  }

  return {
    document,
    selectedFrame,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    create,
    load,
    addFrame,
    updateFrame,
    rotateFrame,
    duplicateFrame,
    removeFrame,
    nudgeFrame,
    previewMove,
    settleMove,
    updateWall,
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    select: (id: string | null) => dispatch({ type: 'select', id }),
  };
}
