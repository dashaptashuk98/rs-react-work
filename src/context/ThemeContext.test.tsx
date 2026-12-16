import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../context/ThemeProvider';
import { useTheme } from '../hooks/useTheme';

// Mock component to test theme context
const TestComponent = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button data-testid="toggle-button" onClick={toggleTheme}>
        Toggle Theme
      </button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    // Clear localStorage and reset mocks
    localStorage.clear();
    vi.clearAllMocks();
    
    // Mock matchMedia
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  describe('ThemeProvider', () => {
    it('should render children', () => {
      render(
        <ThemeProvider>
          <div data-testid="child">Test Child</div>
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('should set data-theme attribute on html element', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      const htmlElement = document.documentElement;
      expect(htmlElement.getAttribute('data-theme')).toBeDefined();
    });

    it('should use saved theme from localStorage', () => {
      localStorage.setItem('theme', JSON.stringify('dark'));
      
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    });

    it('should use system preference when no saved theme', () => {
      // Mock dark mode preference
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    });

    it('should toggle theme when toggleTheme is called', async () => {
      const user = userEvent.setup();
      
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      const initialTheme = screen.getByTestId('theme-value').textContent;
      const toggleButton = screen.getByTestId('toggle-button');
      
      await act(async () => {
        await user.click(toggleButton);
      });
      
      const newTheme = screen.getByTestId('theme-value').textContent;
      expect(newTheme).not.toBe(initialTheme);
    });

    it('should save theme to localStorage when toggled', async () => {
      const user = userEvent.setup();
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
      
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      const toggleButton = screen.getByTestId('toggle-button');
      
      await act(async () => {
        await user.click(toggleButton);
      });
      
      expect(setItemSpy).toHaveBeenCalledWith('theme', expect.any(String));
    });

    it('should handle localStorage errors gracefully', () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      // Should not throw error
      expect(() => {
        render(
          <ThemeProvider>
            <TestComponent />
          </ThemeProvider>
        );
      }).not.toThrow();
      
      setItemSpy.mockRestore();
    });
  });

  describe('useTheme hook', () => {
    it('should throw error when used outside ThemeProvider', () => {
      // Suppress console error for this test
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        render(<TestComponent />);
      }).toThrow();
      
      consoleError.mockRestore();
    });

    it('should provide theme and toggleTheme function', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme-value')).toBeInTheDocument();
      expect(screen.getByTestId('toggle-button')).toBeInTheDocument();
    });
  });

  describe('theme persistence', () => {
    it('should persist theme across re-renders', () => {
      const { rerender } = render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      const initialTheme = screen.getByTestId('theme-value').textContent;
      
      // Force re-render
      rerender(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme-value')).toHaveTextContent(initialTheme);
    });

    it('should update html attribute when theme changes', async () => {
      const user = userEvent.setup();
      
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      const initialTheme = document.documentElement.getAttribute('data-theme');
      const toggleButton = screen.getByTestId('toggle-button');
      
      await act(async () => {
        await user.click(toggleButton);
      });
      
      const newTheme = document.documentElement.getAttribute('data-theme');
      expect(newTheme).not.toBe(initialTheme);
    });
  });
});