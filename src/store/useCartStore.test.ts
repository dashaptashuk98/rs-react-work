import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCartStore } from './useCartStore';
import type { Product } from '../types/shop';

// Mock product for testing
const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 9.99,
};

describe('useCartStore', () => {
  beforeEach(() => {
    // Reset store before each test
    act(() => {
      useCartStore.getState().clearCart();
    });
  });

  describe('initial state', () => {
    it('should have empty items array initially', () => {
      const { result } = renderHook(() => useCartStore());
      expect(result.current.items).toEqual([]);
    });
  });

  describe('addItem', () => {
    it('should add new product to cart with quantity 1', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0]).toEqual({
        ...mockProduct,
        qty: 1,
      });
    });

    it('should increment quantity when adding same product', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(mockProduct);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].qty).toBe(2);
    });

    it('should increment quantity without limit', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        // Add 15 times
        for (let i = 0; i < 15; i++) {
          result.current.addItem(mockProduct);
        }
      });

      expect(result.current.items[0].qty).toBe(15);
    });

    it('should add different products separately', () => {
      const { result } = renderHook(() => useCartStore());
      const secondProduct: Product = {
        id: 2,
        title: 'Second Product',
        price: 19.99,
      };
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(secondProduct);
      });

      expect(result.current.items).toHaveLength(2);
      expect(result.current.items[0].id).toBe(1);
      expect(result.current.items[1].id).toBe(2);
    });
  });

  describe('decrementItem', () => {
    it('should decrement quantity of existing item', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(mockProduct); // Quantity 2
        result.current.decrementItem(mockProduct.id);
      });

      expect(result.current.items[0].qty).toBe(1);
    });

    it('should remove item when quantity reaches zero', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct); // Quantity 1
        result.current.decrementItem(mockProduct.id);
      });

      expect(result.current.items).toHaveLength(0);
    });

    it('should do nothing when decrementing non-existent item', () => {
      const { result } = renderHook(() => useCartStore());
      const initialState = result.current.items;
      
      act(() => {
        result.current.decrementItem(999); // Non-existent ID
      });

      expect(result.current.items).toEqual(initialState);
    });
  });

  describe('removeItem', () => {
    it('should remove item by id', () => {
      const { result } = renderHook(() => useCartStore());
      const secondProduct: Product = {
        id: 2,
        title: 'Second Product',
        price: 19.99,
      };
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(secondProduct);
        result.current.removeItem(mockProduct.id);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].id).toBe(2);
    });

    it('should do nothing when removing non-existent item', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        const initialState = [...result.current.items];
        result.current.removeItem(999); // Non-existent ID
        
        expect(result.current.items).toEqual(initialState);
      });
    });
  });

  describe('clearCart', () => {
    it('should remove all items from cart', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem({ ...mockProduct, id: 2 });
        result.current.clearCart();
      });

      expect(result.current.items).toEqual([]);
    });
  });

  describe('selectors', () => {
    it('should calculate total count correctly', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(mockProduct); // Quantity 2 for first product
        result.current.addItem({ ...mockProduct, id: 2 }); // Second product
      });

      // Calculate total count manually
      const totalCount = result.current.items.reduce((sum, item) => sum + item.qty, 0);
      expect(totalCount).toBe(3);
    });

    it('should calculate total price correctly', () => {
      const { result } = renderHook(() => useCartStore());
      
      act(() => {
        result.current.addItem(mockProduct);
        result.current.addItem(mockProduct); // 2 * 9.99 = 19.98
        result.current.addItem({ ...mockProduct, id: 2, price: 5.00 }); // 5.00
      });

      // Calculate total price manually
      const totalPrice = result.current.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );
      expect(totalPrice).toBeCloseTo(24.98, 2);
    });
  });
});