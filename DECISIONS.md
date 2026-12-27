# Implementation Decisions

1. **Search "mil" walkthrough:** `onQueryChange` invalidates any active list/search request immediately, updates the controlled input, and clears old results. The effect in `ProductListScreen` waits 350 ms, checks connectivity, then calls `searchProducts("mil")`. Each request captures `requestVersion.current` and the query; results, errors, and loading-state updates are ignored unless both are still current. Thus an older `"m"` result or an in-flight product page cannot overwrite `"mil"` results.

2. **Cart state:** The cart lives in `CartContext` (`store/CartContext.tsx`) so every screen reads the same state without passing props through navigation. On launch it loads `@lemici/cart` from AsyncStorage; every cart change writes it back. Read/write failures set `storageWarning` for the visible cart. A write failure keeps the in-memory cart usable for the current app session.

3. **Duplicate IDs:** Product rows use `rowKey = product-index-id` from `api/products.ts`. This makes React keys unique even though `id` is deliberately duplicated. Using only `id` could cause reused row components, wrong tap targets, stale state, and incorrect cart removal. The original `id` remains available for product identity semantics.

4. **FlatList:** I use FlatList in the product and cart screens because it virtualizes large lists and avoids rendering every item. Relevant props are `keyExtractor` (stable unique row keys), `onEndReached`/`onEndReachedThreshold` (pagination), `refreshing`/`onRefresh` (pull-to-refresh), `initialNumToRender` and `maxToRenderPerBatch` (startup and batch size), `windowSize` (viewport recycling area), and `removeClippedSubviews` (memory for off-screen native views).

5. **10,000 items:** JavaScript sorting/filtering and large FlatList data updates would slow down first, especially if sorting on every keystroke or re-creating items. I would use React DevTools Profiler and React Native Performance/Flipper traces, then measure search/pagination durations and JS frame drops. The correct fix would be server-side/search pagination, memoized normalized data, and batched or incremental sorting.

6. **Bug found during the final audit:** A list-page request could finish after a search started and replace its results. I traced the overlapping request order in `ProductListScreen`; the list and search requests did not share a version guard. The fix uses one request version for both request types and separately prevents duplicate page loads.

7. **Next week:** I would add native-device end-to-end coverage for offline transitions and cart restoration, then produce and test an installable APK. TypeScript, pagination/failure/data-shape tests, and a price/name sort are already included.
