import { shareAlt, shareResponse, shareSize } from '~/lib/appImage';

export const alt = shareAlt;
export const size = shareSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return shareResponse();
}
