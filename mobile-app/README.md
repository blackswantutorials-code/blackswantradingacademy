# BLACKSWAN TRADING — Mobile App

Expo / React Native companion app for https://blackswantutorials.in.

## Included in this starter
- Shared iOS and Android application
- BLACKSWAN dark / gold native header and bottom navigation
- Website-connected Home, Economic Calendar, Paper Trading, Learning and Finance News screens
- Website authentication and session storage handled by the embedded site where supported

## Run locally
```bash
cd mobile-app
npm install
npx expo start
```

## Build
Use EAS Build after setting up the Expo account and confirming the final iOS bundle identifier / Android application ID:
```bash
npx eas build --platform all
```

## Security
Angel One credentials and trading API secrets must remain on the server / Cloudflare Worker. Never place API secrets in this mobile client.

## Release checklist
- Test all website flows inside iOS and Android WebViews
- Confirm login, payment and external-link handling
- Add app icon, splash screen, privacy policy and support URL
- Configure push notifications and native deep links
- Verify App Store / Google Play requirements before submission
