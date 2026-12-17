import {buildConfig} from '../src/config';
import {buildCastUrl, parseBridgeMessage} from '../src/core/cast';

describe('buildCastUrl', () => {
  test('adds platform and version', () => {
    expect(
      buildCastUrl('https://menudisplay.carelocal.net/cast', {
        platform: 'firetv',
        version: '1.0',
      }),
    ).toBe('https://menudisplay.carelocal.net/cast?platform=firetv&v=1.0');
  });
  test('keeps existing params and hash, replaces old platform', () => {
    expect(
      buildCastUrl('https://x.app/cast?screen=lobby&platform=old#top', {
        platform: 'tizen',
      }),
    ).toBe('https://x.app/cast?screen=lobby&platform=tizen#top');
  });
});

describe('parseBridgeMessage', () => {
  test('reads audio messages', () => {
    expect(
      parseBridgeMessage('{"type":"AUDIO_URL","payload":"https://a/b.mp3"}'),
    ).toEqual({type: 'AUDIO_URL', payload: 'https://a/b.mp3'});
  });
  test('ignores junk', () => {
    expect(parseBridgeMessage('hello')).toBeNull();
    expect(parseBridgeMessage('{"type":"OTHER"}')).toBeNull();
    expect(parseBridgeMessage('{"type":"AUDIO_URL","payload":""}')).toBeNull();
  });
});

describe('buildConfig', () => {
  test('parses values and falls back on bad ones', () => {
    const c = buildConfig({PLATFORM: 'roku', KEEP_AWAKE: 'false'});
    expect(c.platform).toBe('firetv');
    expect(c.keepAwake).toBe(false);
    expect(c.appUrl).toBe('https://menudisplay.carelocal.net/cast');
  });
});
