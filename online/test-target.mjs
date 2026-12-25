// Test configuration only. A shipped game receives its connection through mount().
const raw = process.env.ONVO_PREVIEW_ORIGIN;
const local = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805);
if (raw) {
  const url = new URL(raw);
  if (
    url.origin !== raw ||
    (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
  ) {
    throw Error('Expected an HTTPS origin or a loopback test server');
  }
}
export const previewOrigin = raw || undefined;
export const testOrigin = previewOrigin ?? local;

// Authenticate the test host only, never invited guests or external previews.
export async function openPlayer(page, input) {
  const { labPlayerURL } = await import('onvo/preview');
  const url = new URL(input);
  const token = process.env.ONVO_TEST_HOST_TOKEN;
  if (
    token &&
    url.protocol !== 'file:' &&
    !/\/rooms\/[a-f0-9]{20}$/.test(url.pathname) &&
    !url.searchParams.has('join') &&
    !url.searchParams.has('preview')
  ) {
    if (url.origin !== local && url.origin !== local.replace('127.0.0.1', 'localhost')) {
      throw Error('A test host token can only be used on the configured loopback server');
    }
    await page.context().addCookies([{ url: url.origin, name: 'onvo_access', value: token }]);
  }
  return page.goto(labPlayerURL(url));
}

// The shared player exposes a keyboard/touch listbox beside the native field.
export async function choose(field, choice) {
  const page = field.page();
  const button = field.locator('xpath=preceding-sibling::button[1]');
  await button.click();
  const list = page.locator('#' + (await button.getAttribute('aria-controls')));
  const options = list.getByRole('option');
  const target =
    typeof choice === 'string'
      ? list.locator('[role=option][data-value=' + JSON.stringify(choice) + ']')
      : choice.label
        ? list.getByRole('option', { name: choice.label, exact: true })
        : options.nth(choice.index);
  await target.click();
  await list.waitFor({ state: 'hidden' });
}

// For transport-only probes. The browser receives a room grant, never the
// account credential. The normal games leave admission to the ONVO player.
export async function testGrant(endpoint, id) {
  const credential = process.env.ONVO_TEST_HOST_TOKEN;
  if (!credential) return undefined;
  if (!/^http:\/\/127\.0\.0\.1:\d+\/v3$/.test(endpoint)) throw Error('Use an isolated loopback API');
  const { createPlatform } = await import('onvo');
  const api = createPlatform({ endpoint, getAccessToken: () => credential });
  return api.playGrant(id, (await api.get(id)).version);
}
