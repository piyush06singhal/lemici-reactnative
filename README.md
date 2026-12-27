# Lemici Grocery (React Native / Expo)

Android-focused React Native assignment app with fake paginated products, search, offline cache, product details, sorting, and a persistent cart.

## Requirements

- Node.js 20+
- Android Studio emulator or a physical Android device
- Expo Go or an Android development build

## Run

```bash
npm install
npm run android
```

The app is also currently available locally through Expo Go:

```bash
npm start
```

Open the Expo QR/URL in Expo Go on an Android phone, or press `a` with an Android emulator running.
ADB must be available and the phone/emulator must be authorized.

## Test

```bash
npm test
npm run typecheck
npm run lint
npm run export:android
```

For the Expo development menu:

```bash
npm start
```

Press `a` to open Android when an emulator is connected, or scan the QR code with Expo Go.

## Build and share an Android APK

The `preview` profile in `eas.json` creates an installable APK using Expo Application Services
(EAS). This is the recommended way to share the app with Android testers; it does not require a
local Android SDK or emulator.

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Sign in with an Expo account when prompted. If EAS asks to configure or link the project, follow
the prompts. For the first Android build, allow EAS to generate and manage a new Android keystore.
When the cloud build completes, EAS provides a build page and APK install/download link. Open that
link on an Android device to install the app. An Expo Go development URL/QR is only for local
development and is not a substitute for this installable APK.

## Publish to Google Play

For a Play Store release, use the `production` profile. It creates an Android App Bundle (`.aab`),
which is uploaded to Google Play Console and cannot be installed directly like an APK:

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile production
```

You need a Google Play Developer account to publish. When the build finishes, download the `.aab`
from its EAS build page and upload it in Play Console. Store listing setup, review, and release
rollout are completed in Play Console.

See Expo's [APK guide](https://docs.expo.dev/build-reference/apk/) and
[internal distribution guide](https://docs.expo.dev/build/internal-distribution/).

## Assignment files

- Fake API: `api/products.ts`
- Product list/search: `screens/ProductListScreen.tsx`
- Product detail: `screens/ProductDetailScreen.tsx`
- Cart: `screens/CartScreen.tsx`
- Product photos: `assets/products/` and `components/productImages.ts`
- Cart persistence: `store/CartContext.tsx`
- Debug fix: `BUGFIX.md` and `OrderList.fixed.jsx`
- Decisions: `DECISIONS.md`
- AI log: `AI_LOG.md`

## Product photo sources

Product images are genuine, bundled 480×480 photos, mapped to the matching grocery item. They work without a network connection. Products whose fake API record has `image: null` keep that messy-data condition, while the UI resolves a matching bundled photo from the product name/category rather than showing an unrelated placeholder.

The photos are from Unsplash and are used under the [Unsplash License](https://unsplash.com/license). The license allows free commercial and noncommercial use; attribution is not required. Source image URLs:

| Product | Source |
|---|---|
| Apple | https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6 |
| Milk | https://images.unsplash.com/photo-1550583724-b2692b85b150 |
| Bread | https://images.unsplash.com/photo-1509440159596-0249088772ff |
| Banana | https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e |
| Carrot | https://images.unsplash.com/photo-1445282768818-728615cc910a |
| Cheese | https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d |
| Rice | https://images.unsplash.com/photo-1586201375761-83865001e31c |
| Orange | https://images.unsplash.com/photo-1547514701-42782101795e |
| Eggs | https://images.unsplash.com/photo-1506976785307-8732e854ad03 |
| Tomato | https://images.unsplash.com/photo-1546094096-0df4bcaaa337 |

## Assignment submission status

The app features, bug-fix component, written decisions, AI-use log, README, tests, and commit history
are present in this repository. The public repository is
[github.com/piyush06singhal/lemici-reactnative](https://github.com/piyush06singhal/lemici-reactnative).
The following submission items still require external access/action:

- Build and share an APK (the `preview` EAS profile is configured; an Expo account is required to run the cloud build).
- Record and link the required 3–5 minute code walkthrough video.
- Send the assignment email with the required subject.

The Android JavaScript bundle, TypeScript check, lint, and unit tests can be validated locally. An Android emulator/device is needed for an on-device runtime walkthrough.
