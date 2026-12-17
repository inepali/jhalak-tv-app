import {RAW_ENV} from './env.generated';

export type Platform = 'firetv' | 'googletv' | 'tizen' | 'webos';

export type AppConfig = {
  platform: Platform;
  appName: string;
  appVersion: string;
  appUrl: string;
  keepAwake: boolean;
};

const PLATFORMS: Platform[] = ['firetv', 'googletv', 'tizen', 'webos'];
const DEFAULT_APP_URL = 'https://menudisplay.carelocal.net/cast';

function asPlatform(v: string | undefined): Platform {
  return PLATFORMS.includes(v as Platform) ? (v as Platform) : 'firetv';
}

function asBool(v: string | undefined, fallback: boolean): boolean {
  return v === undefined ? fallback : v.toLowerCase() === 'true';
}

export function buildConfig(env: Record<string, string>): AppConfig {
  return {
    platform: asPlatform(env.PLATFORM),
    appName: env.APP_NAME || 'Media Hub',
    appVersion: env.APP_VERSION_NAME || '0.0.0',
    appUrl: env.APP_URL || DEFAULT_APP_URL,
    keepAwake: asBool(env.KEEP_AWAKE, true),
  };
}

export const config: AppConfig = buildConfig(RAW_ENV);
