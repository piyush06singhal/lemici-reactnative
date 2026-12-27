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

Open `http://localhost:8081` or the Expo QR/URL in Expo Go. Android SDK and a bound emulator or
USB-connected device are required to open the app automatically.

To test in a browser instead of Android:

```bash
npm run web
```

Then open `http://localhost:8081`. Do not open the native Expo manifest URL for Android; use the
browser server launched by `npm run web`.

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
