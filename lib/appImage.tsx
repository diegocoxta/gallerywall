import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';
import type { CSSProperties } from 'react';

import en from '~/lib/i18n/translations/en.json';

export const SITE_URL = 'https://gallerywall.diegocoxta.com';
export const SITE_NAME = 'Gallery Wall';
export const SITE_TITLE = en['config.title'];
export const SITE_DESCRIPTION = en['config.description'];

// Images can't read CSS variables, so these mirror the tokens in app/globals.css.
export const COLORS = {
  background: '#121010',
  text: '#ede6d6',
  muted: '#968d7d',
  accent: '#ffb547',
  mat: '#dfd8c9',
};

const fonts = [
  { name: 'Instrument Serif', file: 'InstrumentSerif-Regular.ttf', style: 'normal' as const },
  { name: 'Instrument Serif', file: 'InstrumentSerif-Italic.ttf', style: 'italic' as const },
  { name: 'IBM Plex Mono', file: 'IBMPlexMono-Regular.ttf', style: 'normal' as const },
].map(({ name, file, style }) => ({
  name,
  style,
  weight: 400 as const,
  data: readFileSync(join(process.cwd(), 'assets/fonts', file)),
}));

type FrameType = {
  left: number;
  top: number;
  width: number;
  height: number;
  frame: string;
  art: string;
  round?: boolean;
};

// The home page animation's turning point, on its 360 x 222 grid: the white frame spans two rows.
const WALL = { width: 360, height: 222 };
const WALL_FRAMES: FrameType[] = [
  { left: 30, top: 25, width: 60, height: 80, frame: '#8a8a8a', art: '#b5c1ac' },
  { left: 143, top: 5, width: 74, height: 100, frame: '#d8b98a', art: '#3e5144' },
  { left: 245, top: 13, width: 110, height: 196, frame: COLORS.text, art: '#c4643d' },
  { left: 4, top: 117, width: 112, height: 52, frame: '#a47551', art: '#a3b5c6' },
  { left: 149, top: 117, width: 62, height: 96, frame: '#c9a54c', art: '#3d5a80', round: true },
];

// A simpler three-frame mark for icons, on a 64 x 64 grid.
const MARK = { width: 64, height: 64 };
const MARK_FRAMES: FrameType[] = [
  { left: 0, top: 4, width: 26, height: 56, frame: '#d8b98a', art: '#3e5144' },
  { left: 31, top: 4, width: 33, height: 24, frame: COLORS.text, art: '#c4643d' },
  { left: 35, top: 33, width: 26, height: 26, frame: '#c9a54c', art: '#3d5a80', round: true },
];

function Frames({ frames, box, scale }: { frames: FrameType[]; box: typeof WALL; scale: number }) {
  const border = Math.max(2, Math.round(5 * scale * (box === MARK ? 0.7 : 1)));

  return (
    <div style={{ position: 'relative', display: 'flex', width: box.width * scale, height: box.height * scale }}>
      {frames.map((item, index) => {
        const radius = item.round ? '50%' : 0;
        const style: CSSProperties = {
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          left: item.left * scale,
          top: item.top * scale,
          width: item.width * scale,
          height: item.height * scale,
          background: COLORS.mat,
          border: `${border}px solid ${item.frame}`,
          borderRadius: radius,
          boxShadow: `0 ${18 * scale}px ${30 * scale}px -${14 * scale}px rgba(0, 0, 0, 0.85)`,
        };

        return (
          <div key={index} style={style}>
            <div
              style={{
                width: (item.width - 10) * scale * 0.56,
                height: (item.height - 10) * scale * 0.56,
                background: item.art,
                borderRadius: radius,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

function glow(position: string, strength: number) {
  return `radial-gradient(circle at ${position}, rgba(255, 181, 71, ${strength}), rgba(255, 181, 71, 0) 60%)`;
}

const background: CSSProperties = {
  display: 'flex',
  width: '100%',
  height: '100%',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: COLORS.background,
};

export type IconPurposeType = 'any' | 'maskable';

// Maskable icons can be cropped to a circle of 80% of their size, so the mark shrinks to stay inside it.
export function iconResponse(size: number, purpose: IconPurposeType = 'any') {
  const scale = (size * (purpose === 'maskable' ? 0.5 : 0.64)) / MARK.width;

  return new ImageResponse(
    <div style={{ ...background, backgroundImage: glow('50% 22%', 0.2) }}>
      <Frames frames={MARK_FRAMES} box={MARK} scale={scale} />
    </div>,
    { width: size, height: size }
  );
}

function Title({ size }: { size: number }) {
  return (
    <div
      style={{
        display: 'flex',
        fontFamily: 'Instrument Serif',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: -size * 0.035,
      }}
    >
      <span style={{ color: COLORS.text }}>Gallery</span>
      <span style={{ color: COLORS.accent, fontStyle: 'italic', marginLeft: size * 0.22 }}>Wall</span>
    </div>
  );
}

export function splashResponse(width: number, height: number) {
  const short = Math.min(width, height);
  const scale = (short * 0.62) / WALL.width;

  return new ImageResponse(
    <div style={{ ...background, flexDirection: 'column', backgroundImage: glow('50% 32%', 0.14) }}>
      <Frames frames={WALL_FRAMES} box={WALL} scale={scale} />
      <div style={{ display: 'flex', marginTop: short * 0.12 }}>
        <Title size={short * 0.13} />
      </div>
    </div>,
    { width, height, fonts }
  );
}

export const shareSize = { width: 1200, height: 630 };
export const shareAlt =
  'Gallery Wall: five framed pictures arranged on a dark wall, next to the words "Gallery Wall, plan your wall to scale, before you drill".';

export function shareResponse() {
  const scale = 1.3;

  return new ImageResponse(
    <div
      style={{
        ...background,
        justifyContent: 'space-between',
        padding: '0 88px',
        backgroundImage: glow('74% 30%', 0.16),
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <Title size={116} />
        <div
          style={{
            display: 'flex',
            marginTop: 28,
            maxWidth: 460,
            fontFamily: 'Instrument Serif',
            fontSize: 40,
            lineHeight: 1.2,
            color: COLORS.muted,
          }}
        >
          Plan your wall to scale, before you drill.
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 48,
            fontFamily: 'IBM Plex Mono',
            fontSize: 22,
            letterSpacing: 2,
            color: COLORS.muted,
          }}
        >
          gallerywall.diegocoxta.com
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Frames frames={WALL_FRAMES} box={WALL} scale={scale} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            width: WALL.width * scale,
            marginTop: 30,
            paddingTop: 12,
            borderTop: `1px solid ${COLORS.muted}`,
            fontFamily: 'IBM Plex Mono',
            fontSize: 18,
            letterSpacing: 2,
            color: COLORS.muted,
          }}
        >
          120 cm
        </div>
      </div>
    </div>,
    { ...shareSize, fonts }
  );
}
