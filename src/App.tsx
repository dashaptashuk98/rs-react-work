import { useEffect } from "react";
import "./App.css";
import Header from "./components/Header";
import ProductList from "./components/ProductsList";
import Cart from "./components/Cart";
import { useProductsStore } from "./store/useProductsStore";
import { useCartStore } from "./store/useCartStore";
import { ThemeProvider } from "./context/ThemeProvider";

export function App() {
  const items = useProductsStore((state) => state.items);
  const isLoading = useProductsStore((state) => state.isLoading);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleAdd(id: number) {
    const product = items.find((p) => p.id === id);
    if (!product) return;
    addItem(product);
  }

  return (
    <ThemeProvider>
      <div className="app">
        <Header />
        <main className="layout">
          {isLoading && <p>Loading products...</p>}
          {error && <p>Error: {error}</p>}
          {!isLoading && !error && (
            <ProductList list={items} onAdd={handleAdd} />
          )}
          <Cart />
        </main>
      </div>
    </ThemeProvider>
  );
}
