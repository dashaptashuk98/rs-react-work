import type { Product } from "../types/shop";
interface ProductListProps {
  list: Product[];
  onAdd: (id: number) => void;
}
export default function ProductList({ list, onAdd }: ProductListProps) {
  return (
    <section className="products">
      <h2>Products</h2>
      <div className="grid">
        {list.map((product) => (
          <article key={product.id} className="card">
            <h3>{product.title}</h3>
            <p className="price">${product.price}</p>
            <button
              onClick={() => onAdd(product.id)}
              type="button"
              className="btn btn-primary"
            >
              Add to cart
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
