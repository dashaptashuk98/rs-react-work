import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Cart from '../components/Cart';
import { useCartStore } from '../store/useCartStore';
import type { CartItem } from '../types/shop';

// Mock the cart store
vi.mock('../store/useCartStore', () => ({
  useCartStore: vi.fn(),
}));

describe('Cart component', () => {
  const mockItems: CartItem[] = [
    { id: 1, title: 'Product 1', price: 9.99, qty: 2 },
    { id: 2, title: 'Product 2', price: 19.99, qty: 1 },
  ];

  const mockStore = {
    items: mockItems,
    addItem: vi.fn(),
    removeItem: vi.fn(),
    decrementItem: vi.fn(),
    clearCart: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useCartStore as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      (selector?: (state: typeof mockStore) => Partial<typeof mockStore>) => {
        if (selector) {
          return selector(mockStore);
        }
        return mockStore;
      },
    );
  });

  describe('empty cart', () => {
    beforeEach(() => {
      (useCartStore as unknown as ReturnType<typeof vi.fn>).mockImplementation(
        (
          selector?: (state: {
            items: CartItem[];
            addItem: () => void;
            removeItem: () => void;
            decrementItem: () => void;
            clearCart: () => void;
          }) => Partial<{
            items: CartItem[];
            addItem: () => void;
            removeItem: () => void;
            decrementItem: () => void;
            clearCart: () => void;
          }>,
        ) => {
          const emptyStore = {
            items: [],
            addItem: vi.fn(),
            removeItem: vi.fn(),
            decrementItem: vi.fn(),
            clearCart: vi.fn(),
          };
          if (selector) {
            return selector(emptyStore);
          }
          return emptyStore;
        },
      );
    });

    it('should show empty cart message', () => {
      render(<Cart />);
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    });

    it('should not show clear button when cart is empty', () => {
      render(<Cart />);
      expect(screen.queryByText('Clear')).not.toBeInTheDocument();
    });
  });

  describe('cart with items', () => {
    it('should render cart items', () => {
      render(<Cart />);

      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });

    it('should show cart count in header', () => {
      render(<Cart />);
      // 2 + 1 = 3 items total
      expect(screen.getByText('Cart (3)')).toBeInTheDocument();
    });

    it('should show clear button when cart has items', () => {
      render(<Cart />);
      expect(screen.getByText('Clear')).toBeInTheDocument();
    });

    it('should calculate and display correct totals', () => {
      render(<Cart />);

      // Calculate expected totals
      const totalCount = mockItems.reduce((sum, item) => sum + item.qty, 0);
      const totalPrice = mockItems.reduce((sum, item) => sum + item.price * item.qty, 0);

      expect(screen.getByText(`Cart (${totalCount})`)).toBeInTheDocument();
      expect(screen.getByText(`$${totalPrice.toFixed(2)}`)).toBeInTheDocument();
    });

    it('should display item subtotals', () => {
      render(<Cart />);

      const item1Subtotal = mockItems[0].price * mockItems[0].qty;
      const item2Subtotal = mockItems[1].price * mockItems[1].qty;

      expect(screen.getByText(`$${item1Subtotal.toFixed(2)}`)).toBeInTheDocument();
      expect(screen.getByText(`$${item2Subtotal.toFixed(2)}`)).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('should call clearCart when clear button is clicked', () => {
      render(<Cart />);

      const clearButton = screen.getByText('Clear');
      fireEvent.click(clearButton);

      expect(mockStore.clearCart).toHaveBeenCalledTimes(1);
    });

    it('should call removeItem when remove button is clicked', () => {
      render(<Cart />);

      const removeButtons = screen.getAllByRole('button', { name: /Remove/iu });
      fireEvent.click(removeButtons[0]);

      expect(mockStore.removeItem).toHaveBeenCalledWith(1);
    });

    it('should call decrementItem when decrease button is clicked', () => {
      render(<Cart />);

      const decreaseButtons = screen.getAllByRole('button', { name: 'Decrease quantity' });
      fireEvent.click(decreaseButtons[0]);

      expect(mockStore.decrementItem).toHaveBeenCalledWith(1);
    });

    it('should call addItem when increase button is clicked', () => {
      render(<Cart />);

      const increaseButtons = screen.getAllByRole('button', { name: 'Increase quantity' });
      fireEvent.click(increaseButtons[0]);

      expect(mockStore.addItem).toHaveBeenCalledWith(mockItems[0]);
    });

    it('should disable increase button when quantity is at maximum', () => {
      // Mock item with max quantity
      const maxQtyItem: CartItem = { id: 3, title: 'Max Product', price: 5.99, qty: 10 };
      (useCartStore as unknown as ReturnType<typeof vi.fn>).mockImplementation(
        (
          selector?: (state: {
            items: CartItem[];
            addItem: () => void;
            removeItem: () => void;
            decrementItem: () => void;
            clearCart: () => void;
          }) => Partial<{
            items: CartItem[];
            addItem: () => void;
            removeItem: () => void;
            decrementItem: () => void;
            clearCart: () => void;
          }>,
        ) => {
          const storeWithMax = {
            items: [maxQtyItem],
            addItem: vi.fn(),
            removeItem: vi.fn(),
            decrementItem: vi.fn(),
            clearCart: vi.fn(),
          };
          if (selector) {
            return selector(storeWithMax);
          }
          return storeWithMax;
        },
      );

      render(<Cart />);

      const increaseButton = screen.getByRole('button', { name: 'Increase quantity' });
      expect(increaseButton).toBeDisabled();
    });
  });

  describe('accessibility', () => {
    it('should have proper aria labels', () => {
      render(<Cart />);

      expect(screen.getByLabelText('Shopping cart')).toBeInTheDocument();
      expect(screen.getAllByLabelText(/Remove/iu)[0]).toBeInTheDocument();
      expect(screen.getAllByLabelText('Decrease quantity')[0]).toBeInTheDocument();
      expect(screen.getAllByLabelText('Increase quantity')[0]).toBeInTheDocument();
    });

    it('should have semantic HTML structure', () => {
      const { container } = render(<Cart />);

      expect(container.querySelector('aside[aria-label="Shopping cart"]')).toBeInTheDocument();
      expect(container.querySelector('h2')).toBeInTheDocument();
      expect(container.querySelector('ul')).toBeInTheDocument();
      expect(container.querySelectorAll('li')).toHaveLength(mockItems.length);
    });
  });
});
