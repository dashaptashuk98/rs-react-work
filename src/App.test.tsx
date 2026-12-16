import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "./App";
import type { Product, CartItem } from "./types/shop";
import { ThemeProvider } from "./context/ThemeProvider";

// Mock the stores to isolate App component tests
vi.mock("./store/useCartStore", () => {
  const mockGetItemQty = vi.fn((id: number) => {
    return (state: { items: CartItem[] }) =>
      state.items.find((item: CartItem) => item.id === id)?.qty ?? 0;
  });

  return {
    useCartStore: vi.fn((selector) => {
      const mockState = {
        items: [],
        addItem: vi.fn(),
        removeItem: vi.fn(),
        decrementItem: vi.fn(),
        clearCart: vi.fn(),
      };
      return selector ? selector(mockState) : mockState;
    }),
    getItemQty: mockGetItemQty,
  };
});

vi.mock("./store/useProductsStore", () => ({
  useProductsStore: vi.fn((selector) => {
    const mockProducts: Product[] = [
      { id: 1, title: "Test Product 1", price: 9.99 },
      { id: 2, title: "Test Product 2", price: 19.99 },
    ];
    const mockState = {
      items: mockProducts,
      isLoading: false,
      error: null,
      fetchProducts: vi.fn(),
    };
    return selector ? selector(mockState) : mockState;
  }),
}));

// Mock Header component to avoid theme issues
vi.mock("./components/Header", () => ({
  default: () => (
    <header>
      <h1>Mini-shop</h1>
    </header>
  ),
}));

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the starting heading", () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("heading", { name: /mini-shop/iu }),
    ).toBeInTheDocument();
  });

  it("renders products section", () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>,
    );
    expect(screen.getByText("Products")).toBeInTheDocument();
  });

  it("renders product cards", () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>,
    );
    expect(screen.getByText("Test Product 1")).toBeInTheDocument();
    expect(screen.getByText("Test Product 2")).toBeInTheDocument();
  });

  it("renders cart component", () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("Shopping cart")).toBeInTheDocument();
  });
});
