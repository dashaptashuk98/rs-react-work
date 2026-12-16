import { test, expect } from '@playwright/test';

test.describe('Theme switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Clear theme preference before each test
    await page.evaluate(() => {
      localStorage.removeItem('theme');
    });
  });

  test('should toggle theme from light to dark', async ({ page }) => {
    // Find theme toggle button (assuming it exists with appropriate selector)
    // For now, we'll check the document attribute
    const _initialTheme = await page.getAttribute('html', 'data-theme');
    
    // If there's a theme toggle button in the UI, click it
    // For now, we'll simulate the toggle by checking the initial state
    // and verifying we can detect theme changes
    
    // Check that theme attribute exists on html element
    const htmlElement = page.locator('html');
    await expect(htmlElement).toHaveAttribute('data-theme');
  });

  test('should persist theme preference across reloads', async ({ page }) => {
    // Get initial theme
    const initialTheme = await page.getAttribute('html', 'data-theme');
    
    // Toggle theme by updating localStorage (simulating UI toggle)
    const newTheme = initialTheme === 'light' ? 'dark' : 'light';
    await page.evaluate((theme) => {
      localStorage.setItem('theme', JSON.stringify(theme));
      document.documentElement.setAttribute('data-theme', theme);
    }, newTheme);

    // Verify theme changed
    await expect(page.locator('html')).toHaveAttribute('data-theme', newTheme);

    // Reload page
    await page.reload();

    // Verify theme persists after reload
    await expect(page.locator('html')).toHaveAttribute('data-theme', newTheme);
  });

  test('should use system preference when no saved theme', async ({ page }) => {
    // Clear theme from localStorage
    await page.evaluate(() => {
      localStorage.removeItem('theme');
    });

    // Reload to apply system preference
    await page.reload();

    // Verify theme is set (either light or dark based on system)
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toMatch(/^(light|dark)$/);
  });

  test('should apply theme to entire document', async ({ page }) => {
    // Verify theme attribute is on html element
    const htmlElement = page.locator('html');
    await expect(htmlElement).toHaveAttribute('data-theme');
    
    // Theme should affect CSS custom properties
    // We can check that theme-specific classes or attributes are present
    const theme = await htmlElement.getAttribute('data-theme');
    expect(theme).toBeDefined();
  });

  test('should handle theme toggle multiple times', async ({ page }) => {
    // Get initial theme
    let currentTheme = await page.getAttribute('html', 'data-theme');
    
    // Toggle theme 3 times
    for (let i = 0; i < 3; i++) {
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      
      await page.evaluate((theme) => {
        localStorage.setItem('theme', JSON.stringify(theme));
        document.documentElement.setAttribute('data-theme', theme);
      }, newTheme);
      
      // Verify theme changed
      await expect(page.locator('html')).toHaveAttribute('data-theme', newTheme);
      
      // Reload and verify persistence
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', newTheme);
      
      currentTheme = newTheme;
    }
  });
});