// Saves every iOS splash screen into public/splash, rendered by the running dev server (`yarn dev`).
// Usage: yarn splash [base URL, defaults to http://localhost:3000]
import { mkdir, writeFile } from 'node:fs/promises';

import devices from '../lib/splashScreens.json' with { type: 'json' };

const base = process.argv[2] ?? 'http://localhost:3000';
const outDir = new URL('../public/splash/', import.meta.url);

const sizes = devices.flatMap(({ logicalWidth, logicalHeight, pixelRatio }) => {
  const width = logicalWidth * pixelRatio;
  const height = logicalHeight * pixelRatio;
  return [
    [width, height],
    [height, width],
  ];
});

await mkdir(outDir, { recursive: true });

for (const [width, height] of sizes) {
  const response = await fetch(`${base}/api/splashscreen/${width}/${height}`).catch(() => null);

  if (!response?.ok || response.headers.get('content-type') !== 'image/png') {
    console.error(`Could not render ${width}x${height} from ${base}. Is \`yarn dev\` running?`);
    process.exit(1);
  }

  await writeFile(new URL(`${width}x${height}.png`, outDir), Buffer.from(await response.arrayBuffer()));
  console.log(`splash/${width}x${height}.png`);
}
