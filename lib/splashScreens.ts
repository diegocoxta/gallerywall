import devices from '~/lib/splashScreens.json';

export type SplashScreenType = {
  width: number;
  height: number;
  media: string;
  path: string;
};

// Every device gets a portrait and a landscape image, at its physical pixel size.
export const splashScreens: SplashScreenType[] = devices.flatMap(({ logicalWidth, logicalHeight, pixelRatio }) => {
  const width = logicalWidth * pixelRatio;
  const height = logicalHeight * pixelRatio;
  const device = `(device-width: ${logicalWidth}px) and (device-height: ${logicalHeight}px) and (-webkit-device-pixel-ratio: ${pixelRatio})`;

  return [
    { width, height, media: `${device} and (orientation: portrait)`, path: `/splash/${width}x${height}.png` },
    {
      width: height,
      height: width,
      media: `${device} and (orientation: landscape)`,
      path: `/splash/${height}x${width}.png`,
    },
  ];
});
