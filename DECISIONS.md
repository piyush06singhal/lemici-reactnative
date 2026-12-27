# Implementation Decisions

1. **Search "mil" walkthrough:** `onChangeText` updates `query` immediately. [ProductListScreen.tsx](ProductListScreen.tsx) waits 350 ms, so short bursts of typing do not all launch requests. `searchProducts("mil")` waits briefly, and the search sequence in `latestSearch` plus `requestedQuery` rejects results unless the response token and current text still match. An older `"m"` response can arrive first, but its token is stale and is ignored; the `"mil"` response only updates while `requestedQuery.current === "mil"`.

2. **Cart state:** The cart lives in `CartContext` (`store/CartContext.tsx`) so every screen reads the same state without passing props through navigation. On launch it loads `@lemici/cart` from AsyncStorage; every cart change writes it back. Read/write failures set `storageWarning` for the visible cart. A write failure keeps the in-memory cart usable for the current app session.

3. **Duplicate IDs:** Product rows use `rowKey = product-index-id` from `api/products.ts`. This makes React keys unique even though `id` is deliberately duplicated. Using only `id` could cause reused row components, wrong tap targets, stale state, and incorrect cart removal. The original `id` remains available for product identity semantics.

4. **FlatList:** I use FlatList in the product and cart screens because it virtualizes large lists and avoids rendering every item. Relevant props are `keyExtractor` (stable unique row keys), `onEndReached`/`onEndReachedThreshold` (pagination), `refreshing`/`onRefresh` (pull-to-refresh), `initialNumToRender` and `maxToRenderPerBatch` (startup and batch size), `windowSize` (viewport recycling area), and `removeClippedSubviews` (memory for off-screen native views).

5. **10,000 items:** JavaScript sorting/filtering and large FlatList data updates would slow down first, especially if sorting on every keystroke or re-creating items. I would use React DevTools Profiler and React Native Performance/Flipper traces, then measure search/pagination durations and JS frame drops. The correct fix would be server-side/search pagination, memoized normalized data, and batched or incremental sorting.

6. **Bug encountered:** A stale search could display results for an earlier query. I found it by reasoning about async completion order and confirmed it with overlapping debounced calls in `searchProducts`. The fix is the sequence token and current-query guard; clearing a query also starts a fresh list load.

7. **Next week:** I would add API-level tests for pagination, failure, duplicate IDs, and stale searches, then add isolated cache reset/retry state and a stable end-to-end Android build. TypeScript is already used for most screens.
