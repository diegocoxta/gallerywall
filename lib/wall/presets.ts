import type { ShapeType } from './types';

export const SHAPE_OPTIONS: Array<{ value: ShapeType; label: string }> = [
  { value: 'rect', label: 'Retângulo' },
  { value: 'ellipse', label: 'Círculo / oval' },
];

export const WALL_COLORS = [
  { name: 'Branco', value: '#ffffff' },
  { name: 'Off-white', value: '#f3efe6' },
  { name: 'Cinza claro', value: '#d9d8d3' },
  { name: 'Sálvia', value: '#b5c1ac' },
  { name: 'Azul acinzentado', value: '#a3b5c6' },
  { name: 'Terracota', value: '#c47a5a' },
  { name: 'Verde escuro', value: '#3e5144' },
  { name: 'Grafite', value: '#3a3a3a' },
];

export const FRAME_COLORS = [
  { name: 'Preto', value: '#1f1f1f' },
  { name: 'Branco', value: '#fafafa' },
  { name: 'Madeira', value: '#a47551' },
  { name: 'Carvalho claro', value: '#d8b98a' },
  { name: 'Dourado', value: '#c9a54c' },
  { name: 'Cinza', value: '#8a8a8a' },
  { name: 'Verde', value: '#5b7553' },
  { name: 'Azul', value: '#3d5a80' },
  { name: 'Terracota', value: '#c4643d' },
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
