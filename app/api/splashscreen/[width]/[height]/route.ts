import { splashScreens } from '~/lib/splashScreens';

// Development only: `yarn splash` saves these into public/splash, which is what production serves. Rendering 46
// large images is too slow for a single Vercel build worker, and they rarely change.
export async function GET(_: Request, { params }: RouteContext<'/api/splashscreen/[width]/[height]'>) {
  const { width, height } = await params;
  const known = splashScreens.some((screen) => `${screen.width}x${screen.height}` === `${width}x${height}`);

  if (process.env.NODE_ENV === 'production' || !known) {
    return new Response('Not found', { status: 404 });
  }

  const { splashResponse } = await import('~/lib/appImage');
  return splashResponse(Number(width), Number(height));
}
