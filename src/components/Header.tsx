import { useCartStore } from "../store/useCartStore";
import { useTheme } from "../hooks/useTheme";

export default function Header() {
  const items = useCartStore((state) => state.items);
  const { theme, toggleTheme } = useTheme();

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );

  return (
    <header className="header">
      <h1>Mini-Shop</h1>

      <div className="header-actions">
        <div className="header-cart-summary" aria-label="Cart summary">
          <span>Cart: {totalCount}</span>
          <span>·</span>
          <strong>${totalPrice.toFixed(2)}</strong>
        </div>

        <button
          type="button"
          className="btn-theme"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          Theme:
          {theme === "light" ? "Dark" : "Light"}
        </button>
      </div>
    </header>
  );
}
