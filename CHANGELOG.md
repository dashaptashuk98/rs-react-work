## Changelog

### Version 0.2.0 - YYYY-MM-DD

- **Task 3 (Mini-shop)**: Chosen Zustand for state management due to its minimalistic approach, solid TypeScript support, and reduced boilerplate.
- **Task 4 (Data Fetching)**: Chosen TanStack Query to pair with Zustand for data fetching, given its lightweight nature and high customizability.
  - Rationale: We do not need heavy derived computations or complex caching right now, and both Zustand and TanStack Query provide a good balance of simplicity and performance.
- **Task 3 (Store Shape & Slices)**: Separated application state into two decoupled stores:
  - `useProductsStore`: Manages catalog `items`, `isLoading`, `error`, and async `fetchProducts`.
  - `useCartStore`: Manages cart `items` (`Product & { qty: number }`) with partial updates via `addItem` (max 10 per item), `decrementItem`, `removeItem`, and `clearCart`. Totals (`totalCount`, `totalPrice`) are derived from `items` to preserve a single source of truth.
  - Persistence: Used Zustand `persist` middleware with `createJSONStorage(() => localStorage)` and `partialize: (state) => ({ items: state.items })` to persist only cart data across reloads.
- **Task 3 (Context vs Store Rationale)**: Placed light/dark theme in React Context API and products/cart in Zustand.
  - Rationale: React Context lacks selective subscriptions—any update to a Context value triggers a re-render in every consuming component. That fits low-frequency global UI state like theme toggling, where the whole app should update. Cart and product state require frequent, granular updates; Zustand's selector-based subscriptions (`Object.is`) ensure that updating cart items only re-renders subscribed cart components without re-rendering unrelated UI.
