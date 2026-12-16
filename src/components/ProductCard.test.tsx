import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductCard from "../components/ProductCard";
import type { Product } from "../types/shop";

describe("ProductCard component", () => {
  const mockProduct: Product = {
    id: 1,
    title: "Test Product",
    price: 9.99,
  };

  const mockOnAdd = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render product title", () => {
      render(<ProductCard product={mockProduct} onAdd={mockOnAdd} />);
      expect(screen.getByText("Test Product")).toBeInTheDocument();
    });

    it("should render product price", () => {
      render(<ProductCard product={mockProduct} onAdd={mockOnAdd} />);
      expect(screen.getByText("$9.99")).toBeInTheDocument();
    });

    it("should render add to cart button", () => {
      render(<ProductCard product={mockProduct} onAdd={mockOnAdd} />);
      expect(
        screen.getByRole("button", { name: "Add to cart" }),
      ).toBeInTheDocument();
    });
  });

  describe("interactions", () => {
    it("should call onAdd when add button is clicked", () => {
      render(<ProductCard product={mockProduct} onAdd={mockOnAdd} />);

      const addButton = screen.getByRole("button", { name: "Add to cart" });
      fireEvent.click(addButton);

      expect(mockOnAdd).toHaveBeenCalledWith(mockProduct.id);
    });
  });

  describe("accessibility", () => {
    it("should have proper button attributes", () => {
      render(<ProductCard product={mockProduct} onAdd={mockOnAdd} />);

      const addButton = screen.getByRole("button", { name: "Add to cart" });
      expect(addButton).toHaveAttribute("type", "button");
      expect(addButton).toHaveClass("btn", "btn-primary");
    });

    it("should have semantic HTML structure", () => {
      const { container } = render(
        <ProductCard product={mockProduct} onAdd={mockOnAdd} />,
      );

      expect(container.querySelector("article")).toBeInTheDocument();
      expect(container.querySelector("h3")).toBeInTheDocument();
      expect(container.querySelector(".price")).toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("should handle product with zero price", () => {
      const freeProduct: Product = {
        id: 2,
        title: "Free Product",
        price: 0,
      };

      render(<ProductCard product={freeProduct} onAdd={mockOnAdd} />);
      expect(screen.getByText("$0")).toBeInTheDocument();
    });

    it("should handle product with long title", () => {
      const longTitleProduct: Product = {
        id: 3,
        title: "Very Long Product Title That Might Wrap Multiple Lines",
        price: 29.99,
      };

      render(<ProductCard product={longTitleProduct} onAdd={mockOnAdd} />);
      expect(screen.getByText(longTitleProduct.title)).toBeInTheDocument();
    });
  });
});