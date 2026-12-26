# Veltro Android companion

This is the first native Android companion for the existing Veltro Cloudflare app. It is an Expo / React Native project, separate from the Pages PWA.

## Included
- AI chat request to the existing Cloudflare Pages endpoint.
- Android Settings shortcut.
- Dialer, SMS composer and Maps shortcuts (the user confirms actions in their Android apps).
- Calendar event creation after runtime permission.
- A local test notification after notification permission.

## Build
Use Node.js 20+ and Android Studio with an Android SDK installed.

```bash
cd android-companion
npm install
npx expo prebuild
npx expo run:android
```

For a distributable APK, configure an Expo EAS build profile and run `eas build --platform android`.

## Safety and platform limits
The app does not silently place calls or send texts, read private messages or notifications, change protected settings, or control arbitrary third-party apps. Android requires explicit permissions and user confirmation for sensitive actions. The existing Cloudflare AI endpoint still requires its server-side AI provider key for live model responses.

## Backend
The app currently calls https://veltro-5be.pages.dev/api/assistant. Keep provider secrets on Cloudflare, never in the Android bundle.