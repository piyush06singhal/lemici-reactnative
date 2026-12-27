# OrderList Bug Fix

## 1. Data does not reload for a new `userId`
- **User sees:** Old user's orders remain or a blank/stale list when the route/user prop changes.
- **Why:** The fetch effect has `[]`, so it runs only on mount.
- **Fix:** Depend on `userId` and abort the old request when the input changes.

## 2. Failed and non-JSON network responses are treated as success
- **User sees:** A generic crash or empty state instead of a useful failure.
- **Why:** `response.ok` and response shape were not checked.
- **Fix:** Check HTTP status, validate that data is an array, and expose an error state.

## 3. Fetches can update state after unmount or after a user change
- **User sees:** A response for an old user or a warning/crash after leaving the screen.
- **Why:** There was no cancellation or mounted guard.
- **Fix:** Use `AbortController` and ignore abort errors.

## 4. Timer increments incorrectly and leaks
- **User sees:** The seconds counter can become stale or continue after leaving.
- **Why:** `setSeconds(seconds + 1)` closes over the initial state and the interval is never cleaned up.
- **Fix:** Use the functional updater `setSeconds(current => current + 1)` and clear the interval on unmount.

## 5. Removing an order mutates state directly
- **User sees:** The UI may not update predictably, especially with batched renders.
- **Why:** `splice` mutates the existing array and `setOrders(orders)` sends React the same reference.
- **Fix:** Filter from the previous state and return a new array.

## 6. Long press only increments once effectively
- **User sees:** An item does not gain two quantities even though `addTwo` appears to do that.
- **Why:** Two calls both use the same captured `orders` array, and the second does not see the first update.
- **Fix:** Make one functional state update and add 2 (`qty + 2`).

## 7. Search is case-sensitive and the index-based key is unstable
- **User sees:** Valid names can be hidden by capitalization, and rows may move/reuse incorrectly.
- **Why:** `includes(query)` is case-sensitive; index keys can change when filtering or removing.
- **Fix:** Normalize query and names, and create a unique row key from each order ID plus its original response position. This also keeps duplicate or missing IDs from colliding.

## 8. Messy order fields can crash or display invalid values
- **User sees:** Blank names or `NaN`/undefined quantities.
- **Why:** Fields are assumed to be strings/numbers.
- **Fix:** Convert and default names and quantities safely.

## Fix only one problem today
I would first fix the stale fetch lifecycle with `userId` dependency plus cancellation. It prevents incorrect orders from appearing for the wrong user and can trigger errors or privacy concerns in a live app.
