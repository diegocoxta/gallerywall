import { iconResponse, type IconPurposeType } from '~/lib/appImage';

const PURPOSES = ['any', 'maskable'];
const SIZES = ['192', '512'];

export function generateStaticParams() {
  return PURPOSES.flatMap((purpose) => SIZES.map((size) => ({ purpose, size })));
}

export async function GET(_: Request, { params }: RouteContext<'/api/icon/[purpose]/[size]'>) {
  const { purpose, size } = await params;

  if (!PURPOSES.includes(purpose) || !SIZES.includes(size)) {
    return new Response('Not found', { status: 404 });
  }

  return iconResponse(Number(size), purpose as IconPurposeType);
}
