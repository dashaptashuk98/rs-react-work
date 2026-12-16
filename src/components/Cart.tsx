import { useCartStore } from "../store/useCartStore";

export default function Cart() {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const decrementItem = useCartStore((state) => state.decrementItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );

  return (
    <aside className="cart" aria-label="Shopping cart">
      <div className="cart-header">
        <h2>Cart ({totalCount})</h2>
        {items.length > 0 && (
          <button type="button" className="btn-clear" onClick={clearCart}>
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="cart-empty">Your cart is empty</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <div className="cart-item-top">
                  <span className="cart-item-title">{item.title}</span>
                  <button
                    type="button"
                    className="btn-remove"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => removeItem(item.id)}
                  >
                    ✕
                  </button>
                </div>

                <div className="cart-item-bottom">
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="btn-qty"
                      aria-label="Decrease quantity"
                      onClick={() => decrementItem(item.id)}
                    >
                      −
                    </button>
                    <span className="qty-value">{item.qty}</span>
                    <button
                      type="button"
                      className="btn-qty"
                      aria-label="Increase quantity"
                      disabled={item.qty >= 10}
                      onClick={() => addItem(item)}
                    >
                      +
                    </button>
                  </div>

                  <span className="cart-item-subtotal">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <strong>${totalPrice.toFixed(2)}</strong>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
