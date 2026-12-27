# AI Use Log

| Moment | What I asked | What AI gave me | Kept, changed, or rejected |
|---|---|---|---|
| Project setup | Create an Expo React Native Android app structure | An Expo/TypeScript scaffold and dependency choices | Kept Expo and TypeScript; changed code to match the assignment and intentionally avoid unnecessary libraries |
| Fake API | Generate 200 messy products with random delays and failures | A module with generated data and `getProducts`/`searchProducts` | Kept the behavior; added `rowKey` because duplicate IDs need a separate React key |
| Search concurrency | Prevent stale search responses | A request-sequence pattern | Kept the idea but changed it to pair a token with the exact current query, then also guard loading state |
| Cart persistence | Persist cart across app restarts | AsyncStorage context example | Kept AsyncStorage; changed initial-load behavior to avoid saving the empty default before restore, and added visible save/load warnings |
| Bug fix | Identify issues in `OrderList` | A broad list including missing dependencies and mutation bugs | Kept lifecycle, cancellation, timer, mutation, and HTTP fixes; changed key handling to use stable IDs with index fallback and added messy-field guards |
| Bad AI suggestion (rejected) | Simplify the search with a global Axios cancellation flag | A boolean cancellation approach | Rejected it because it only hid old results and could still permit a newer request to be overwritten by an older one. Kept per-request sequence/query matching instead |
