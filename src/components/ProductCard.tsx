import type { Product } from "../types/shop";

interface ProductCardProps {
  product: Product;
  onAdd: (id: number) => void;
}

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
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
  );
}
