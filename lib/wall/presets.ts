import type { MessageKey } from '~/lib/i18n/translator';

import type { ShapeType } from './types';

export const SHAPE_OPTIONS: Array<{ value: ShapeType; label: MessageKey }> = [
  { value: 'rect', label: 'presets.shape.rect' },
  { value: 'ellipse', label: 'presets.shape.ellipse' },
];

export const WALL_COLORS: Array<{ name: MessageKey; value: string }> = [
  { name: 'presets.color.white', value: '#ffffff' },
  { name: 'presets.color.offwhite', value: '#f3efe6' },
  { name: 'presets.color.lightgray', value: '#d9d8d3' },
  { name: 'presets.color.sage', value: '#b5c1ac' },
  { name: 'presets.color.grayblue', value: '#a3b5c6' },
  { name: 'presets.color.terracotta', value: '#c47a5a' },
  { name: 'presets.color.darkgreen', value: '#3e5144' },
  { name: 'presets.color.graphite', value: '#3a3a3a' },
];

export const FRAME_COLORS: Array<{ name: MessageKey; value: string }> = [
  { name: 'presets.color.black', value: '#1f1f1f' },
  { name: 'presets.color.white', value: '#fafafa' },
  { name: 'presets.color.wood', value: '#a47551' },
  { name: 'presets.color.lightoak', value: '#d8b98a' },
  { name: 'presets.color.gold', value: '#c9a54c' },
  { name: 'presets.color.gray', value: '#8a8a8a' },
  { name: 'presets.color.green', value: '#5b7553' },
  { name: 'presets.color.blue', value: '#3d5a80' },
  { name: 'presets.color.terracotta', value: '#c4643d' },
];

export const FRAME_SIZES = [
  { label: '20 × 30', width: 20, height: 30 },
  { label: '30 × 40', width: 30, height: 40 },
  { label: 'A4', width: 21, height: 29.7 },
  { label: 'A3', width: 29.7, height: 42 },
  { label: '40 × 50', width: 40, height: 50 },
  { label: '50 × 70', width: 50, height: 70 },
  { label: '60 × 90', width: 60, height: 90 },
];
