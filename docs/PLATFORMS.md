# Multi-platform TV builds

One codebase, one set of env files, four TV stores. Every app is a thin shell
around the hosted `/cast` page (`APP_URL`).

| Platform | Store | Runtime | Status |
|---|---|---|---|
| `firetv` | Amazon Appstore | React Native WebView (Android flavor) | ✅ Set up |
| `googletv` | Google Play (Sony, TCL, Hisense…) | React Native WebView (Android flavor) | Next |
| `tizen` | Samsung Seller Office | HTML web shell (reuses `src/core`) | Planned (see `Samsung` branch) |
| `webos` | LG Seller Lounge | HTML web shell (reuses `src/core`) | Planned |

## Layout

```
env/.env.<platform>      # per-platform settings (no secrets: they ship in the app)
scripts/gen-config.mjs   # env file -> src/config/env.generated.ts (JS side)
android/app/build.gradle # env file -> product flavor (native side)
src/config/              # typed config read by app code
src/core/                # pure TS: cast URL, audio bridge. No react-native imports.
App.tsx                  # React Native shell (WebView + background audio)
```

## Env variables

| Key | Used by | Purpose |
|---|---|---|
| `PLATFORM` | JS + native | `firetv`, `googletv`, `tizen`, `webos` |
| `APP_NAME` | native label | Launcher name |
| `APP_ID` | native | Android applicationId / store package id |
| `APP_VERSION_NAME`, `APP_VERSION_CODE` | native + JS | Store versioning |
| `APP_URL` | JS | Page the shell loads; `?platform=<p>&v=<version>` is appended |
| `KEEP_AWAKE` | native | Keep the screen on while the app is open |

Only keys listed in `PUBLIC_KEYS` in `scripts/gen-config.mjs` reach the JS bundle.
Release signing stays in `android/local.properties` (see `local.properties.example`).

## Commands

```sh
npm run android:firetv   # generate config + run firetvDebug on a device/emulator
npm run build:firetv     # release APK (android/app/build/outputs/apk/firetv/release)
npm run bundle:firetv    # release AAB
```

If you change `APP_ID` away from `com.firetvwrapper`, add `--appId <id>` to the
`android:firetv` script so the CLI can launch the app.

## Adding an Android-based platform

1. Copy `env/.env.example` to `env/.env.<platform>` and fill it in.
2. Add the name to `tvPlatforms` in `android/app/build.gradle`.
3. Add `config:<platform>` / `android:<platform>` / `build:<platform>` scripts to `package.json`.

## Rule for shared code

`src/core` must not import `react-native` or any platform API, so the Tizen and
webOS web shells can reuse it.
