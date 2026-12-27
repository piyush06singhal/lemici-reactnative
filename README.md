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
- Cart persistence: `store/CartContext.tsx`
- Debug fix: `BUGFIX.md` and `OrderList.fixed.jsx`
- Decisions: `DECISIONS.md`
- AI log: `AI_LOG.md`
