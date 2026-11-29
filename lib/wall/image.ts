import type { WallDocumentType } from './types';

const MAX_PIXELS_PER_CM = 10;
const MAX_SIDE_PX = 4000;

export function renderWallImage(document: WallDocumentType): Promise<Blob | null> {
  const { wall, frames } = document;
  const scale = Math.min(MAX_PIXELS_PER_CM, MAX_SIDE_PX / Math.max(wall.width, wall.height));
  const canvas = window.document.createElement('canvas');
  canvas.width = Math.round(wall.width * scale);
  canvas.height = Math.round(wall.height * scale);

  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve(null);

  context.scale(scale, scale);
  context.fillStyle = wall.color;
  context.fillRect(0, 0, wall.width, wall.height);

  for (const frame of frames) {
    context.beginPath();
    if (frame.shape === 'ellipse') {
      context.ellipse(
        frame.x + frame.width / 2,
        frame.y + frame.height / 2,
        frame.width / 2,
        frame.height / 2,
        0,
        0,
        Math.PI * 2
      );
    } else {
      context.rect(frame.x, frame.y, frame.width, frame.height);
    }

    context.save();
    context.shadowColor = 'rgb(0 0 0 / 22%)';
    context.shadowBlur = 0.8 * scale;
    context.shadowOffsetY = 0.3 * scale;
    context.fillStyle = frame.color;
    context.fill();
    context.restore();

    context.lineWidth = 1 / scale;
    context.strokeStyle = 'rgb(0 0 0 / 15%)';
    context.stroke();
  }

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
