import type { Product } from "../types/shop";
import { useCartStore } from "../store/useCartStore";

interface ProductListProps {
  list: Product[];
  onAdd: (id: number) => void;
}

export default function ProductList({ list, onAdd }: ProductListProps) {
  const items = useCartStore((state) => state.items);

  return (
    <section className="products">
      <h2>Products</h2>
      <div className="grid">
        {list.map((product) => {
          const qty = items.find((item) => item.id === product.id)?.qty ?? 0;

          return (
            <article key={product.id} className="card">
              <h3>{product.title}</h3>
              <p className="price">${product.price}</p>
              <button
                onClick={() => onAdd(product.id)}
                type="button"
                className="btn btn-primary"
                disabled={qty >= 10}
              >
                Add to cart
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
