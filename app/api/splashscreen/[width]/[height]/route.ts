import { screensSizes, splashResponse } from '~/lib/appImage';

const SIZES = new Set(
  screensSizes.flatMap(({ logicalWidth, logicalHeight, pixelRatio }) => {
    const width = logicalWidth * pixelRatio;
    const height = logicalHeight * pixelRatio;
    return [`${width}x${height}`, `${height}x${width}`];
  })
);

export function generateStaticParams() {
  return [...SIZES].map((size) => {
    const [width, height] = size.split('x');
    return { width, height };
  });
}

export async function GET(_: Request, { params }: RouteContext<'/api/splashscreen/[width]/[height]'>) {
  const { width, height } = await params;

  if (!SIZES.has(`${width}x${height}`)) {
    return new Response('Not found', { status: 404 });
  }

  return splashResponse(Number(width), Number(height));
}
