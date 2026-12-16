import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useProductsStore } from './useProductsStore';

describe('useProductsStore', () => {
  beforeEach(() => {
    // Reset store and clear mocks before each test
    act(() => {
      useProductsStore.setState({
        items: [],
        isLoading: false,
        error: null,
      });
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty items array initially', () => {
      const { result } = renderHook(() => useProductsStore());
      expect(result.current.items).toEqual([]);
    });

    it('should have isLoading false initially', () => {
      const { result } = renderHook(() => useProductsStore());
      expect(result.current.isLoading).toBe(false);
    });

    it('should have error null initially', () => {
      const { result } = renderHook(() => useProductsStore());
      expect(result.current.error).toBe(null);
    });
  });

  describe('fetchProducts', () => {
    it('should set isLoading to true when starting fetch', async () => {
      const { result } = renderHook(() => useProductsStore());
      
      // Mock successful fetch
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([]),
      });

      act(() => {
        result.current.fetchProducts();
      });

      // isLoading should be true immediately
      expect(result.current.isLoading).toBe(true);
    });

    it('should set items and isLoading false on successful fetch', async () => {
      const { result } = renderHook(() => useProductsStore());
      const mockProducts = [
        { id: 1, title: 'Product 1', price: 9.99 },
        { id: 2, title: 'Product 2', price: 19.99 },
      ];

      // Mock successful fetch
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockProducts),
      });

      await act(async () => {
        await result.current.fetchProducts();
      });

      expect(result.current.items).toEqual(mockProducts);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
    });

    it('should set error and isLoading false on fetch failure', async () => {
      const { result } = renderHook(() => useProductsStore());
      const errorMessage = 'Network error';

      // Mock failed fetch
      globalThis.fetch = vi.fn().mockRejectedValue(new Error(errorMessage));

      await act(async () => {
        await result.current.fetchProducts();
      });

      expect(result.current.error).toBe(errorMessage);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.items).toEqual([]);
    });

    it('should set error on HTTP error response', async () => {
      const { result } = renderHook(() => useProductsStore());

      // Mock HTTP error response
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });

      await act(async () => {
        await result.current.fetchProducts();
      });

      expect(result.current.error).toContain('HTTP error: 404');
      expect(result.current.isLoading).toBe(false);
    });

    it('should clear previous error on new fetch attempt', async () => {
      const { result } = renderHook(() => useProductsStore());
      
      // First, set an error
      act(() => {
        useProductsStore.setState({ error: 'Previous error' });
      });

      // Mock successful fetch
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([]),
      });

      await act(async () => {
        await result.current.fetchProducts();
      });

      expect(result.current.error).toBe(null);
    });

    it('should handle non-Error exceptions', async () => {
      const { result } = renderHook(() => useProductsStore());

      // Mock fetch that throws non-Error
      globalThis.fetch = vi.fn().mockImplementation(() => {
        throw 'String error';
      });

      await act(async () => {
        await result.current.fetchProducts();
      });

      expect(result.current.error).toBe('Failed to load products');
    });
  });

  describe('state updates', () => {
    it('should update items directly', () => {
      const { result } = renderHook(() => useProductsStore());
      const newItems = [{ id: 1, title: 'New Product', price: 29.99 }];

      act(() => {
        useProductsStore.setState({ items: newItems });
      });

      expect(result.current.items).toEqual(newItems);
    });

    it('should update isLoading directly', () => {
      const { result } = renderHook(() => useProductsStore());

      act(() => {
        useProductsStore.setState({ isLoading: true });
      });

      expect(result.current.isLoading).toBe(true);
    });

    it('should update error directly', () => {
      const { result } = renderHook(() => useProductsStore());

      act(() => {
        useProductsStore.setState({ error: 'Test error' });
      });

      expect(result.current.error).toBe('Test error');
    });
  });
});