export type ShapeType = 'rect' | 'ellipse';

export type PointType = { x: number; y: number };

export type BoxType = PointType & { width: number; height: number };

export type FrameType = BoxType & {
  id: string;
  shape: ShapeType;
  color: string;
  name?: string;
};

export type FrameSpecType = Pick<FrameType, 'shape' | 'width' | 'height' | 'color'>;

export type WallType = {
  width: number;
  height: number;
  color: string;
  gap: number;
};

export type WallDocumentType = {
  version: 1;
  wall: WallType;
  frames: FrameType[];
};

export type GuidesType = { vertical: number[]; horizontal: number[] };
