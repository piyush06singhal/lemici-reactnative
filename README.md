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

## Build an APK

An Expo development APK can be produced from the Expo build service; if GitHub Actions/EAS is configured:

```bash
npx eas-cli@latest build -p android --profile preview
```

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

The app features, bug-fix component, written decisions, AI-use log, README, tests, and commit history are present in this repository. The following submission items still require external access/action and are not represented by a local code build:

- Publish/share the repository on GitHub.
- Build and upload an APK (the `preview` EAS profile is configured; an Expo account is required to run the cloud build).
- Record and link the required 3–5 minute code walkthrough video.
- Send the assignment email with the required subject.

The Android JavaScript bundle, TypeScript check, lint, and unit tests can be validated locally. An Android emulator/device is needed for an on-device runtime walkthrough.
