import { isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openPlayer } from '../../../test-target.mjs';

const file = process.env.ONVO_VOICE_HARNESS;
if (!file || !isAbsolute(file))
  throw Error('Set ONVO_VOICE_HARNESS to the absolute path of the ONVO voice test harness');
const harness = await import(pathToFileURL(file));
export const { origin, errors, browser, listening, hear, micOff, status } = harness;

export async function open(url, mobile) {
  const page = await harness.open(url, mobile);
  // The optional voice harness opens an anonymous context by default.
  if (process.env.ONVO_TEST_HOST_TOKEN && !new URL(url).searchParams.has('join')) {
    await openPlayer(page, url);
    await page.locator('#bar').waitFor();
  }
  return page;
}
