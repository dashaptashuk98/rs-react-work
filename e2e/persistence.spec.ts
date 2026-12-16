import { test, expect } from '@playwright/test';

test.describe('Persistence across navigation and reloads', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Clear storage before each test
    await page.evaluate(() => {
      localStorage.clear();
    });
  });

  test('should persist cart items across page reload', async ({ page }) => {
    // Add product to cart
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Verify cart has item
    const cartCount = page.locator('h2:has-text("Cart")');
    await expect(cartCount).toContainText('Cart (1)');

    // Reload page
    await page.reload();

    // Verify cart still has item after reload
    await expect(cartCount).toContainText('Cart (1)');
  });

  test('should persist cleared cart state across reload', async ({ page }) => {
    // Add product and clear cart
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();
    
    const clearButton = page.locator('button:has-text("Clear")');
    await clearButton.click();

    // Verify cart is empty
    const cartEmpty = page.locator('.cart-empty');
    await expect(cartEmpty).toHaveText('Your cart is empty');

    // Reload page
    await page.reload();

    // Verify cart is still empty after reload
    await expect(cartEmpty).toHaveText('Your cart is empty');
  });

  test('should persist multiple items with quantities across reload', async ({ page }) => {
    // Add multiple products with different quantities
    const firstAddButton = page.locator('button:has-text("Add to cart")').first();
    await firstAddButton.click();
    await firstAddButton.click(); // Quantity 2
    
    const secondAddButton = page.locator('button:has-text("Add to cart")').nth(1);
    await secondAddButton.click(); // Quantity 1

    // Verify total count
    const cartCount = page.locator('h2:has-text("Cart")');
    await expect(cartCount).toContainText('Cart (3)');

    // Reload page
    await page.reload();

    // Verify cart still has 3 items total
    await expect(cartCount).toContainText('Cart (3)');

    // Verify individual quantities
    const qtyValues = page.locator('.qty-value');
    await expect(qtyValues).toHaveCount(2);
    
    const firstQty = await qtyValues.first().textContent();
    const secondQty = await qtyValues.nth(1).textContent();
    
    expect(firstQty).toBe('2');
    expect(secondQty).toBe('1');
  });

  test('should persist cart across navigation (if app has multiple routes)', async ({ page }) => {
    // This test assumes the app might have multiple routes in the future
    // For now, we'll test with current page navigation
    
    // Add product to cart
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Navigate away and back (simulate navigation)
    await page.goto('/');
    
    // Verify cart still has item
    const cartCount = page.locator('h2:has-text("Cart")');
    await expect(cartCount).toContainText('Cart (1)');
  });

  test('should not persist cart items after localStorage clear', async ({ page }) => {
    // Add product to cart
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Clear localStorage programmatically
    await page.evaluate(() => {
      localStorage.clear();
    });

    // Reload page
    await page.reload();

    // Verify cart is empty
    const cartEmpty = page.locator('.cart-empty');
    await expect(cartEmpty).toHaveText('Your cart is empty');
  });
});