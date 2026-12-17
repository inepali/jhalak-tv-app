/**
 * Platform-agnostic logic for the /cast page.
 *
 * Nothing in src/core may import react-native or any platform API, so the
 * same code can be reused by the Samsung (Tizen) and LG (webOS) web shells.
 */

export type BridgeMessage = {type: 'AUDIO_URL'; payload: string};

/**
 * Builds the URL the shell loads. Tags every request with the platform so the
 * portal can tell Fire TV, Google TV, Samsung and LG screens apart.
 */
export function buildCastUrl(
  appUrl: string,
  params: {platform: string; version?: string},
): string {
  // Plain string handling: React Native's URL/searchParams support is limited.
  const [beforeHash, hash = ''] = appUrl.split('#', 2);
  const [base, query = ''] = beforeHash.split('?', 2);
  const pairs = query
    .split('&')
    .filter(Boolean)
    .filter(p => {
      const key = decodeURIComponent(p.split('=')[0]);
      return key !== 'platform' && key !== 'v';
    });
  pairs.push(`platform=${encodeURIComponent(params.platform)}`);
  if (params.version) {
    pairs.push(`v=${encodeURIComponent(params.version)}`);
  }
  return `${base}?${pairs.join('&')}${hash ? `#${hash}` : ''}`;
}

/**
 * Script injected into the page: polls window.backgroundAudioUrl and posts it
 * to the native side whenever it changes.
 */
export const AUDIO_BRIDGE_SCRIPT = `
  (function() {
    var lastUrl = '';
    setInterval(function() {
      if (window.backgroundAudioUrl && window.backgroundAudioUrl !== lastUrl) {
        lastUrl = window.backgroundAudioUrl;
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'AUDIO_URL',
          payload: lastUrl
        }));
      }
    }, 1000);
  })();
  true;
`;

/** Parses a message from the page; returns null for anything unrecognised. */
export function parseBridgeMessage(raw: string): BridgeMessage | null {
  try {
    const data = JSON.parse(raw);
    if (
      data &&
      data.type === 'AUDIO_URL' &&
      typeof data.payload === 'string' &&
      data.payload
    ) {
      return {type: 'AUDIO_URL', payload: data.payload};
    }
  } catch {
    // Not JSON: ignore.
  }
  return null;
}
