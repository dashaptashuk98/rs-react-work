import { test, expect } from "@playwright/test";

test.describe("Cart functionality", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Clear cart before each test
    await page.evaluate(() => {
      localStorage.removeItem("cart-storage");
    });
  });

  test("should add product to cart and update cart count", async ({ page }) => {
    // Find and click first "Add to cart" button
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Verify cart shows item count
    const cartCount = page.locator('h2:has-text("Cart")');
    await expect(cartCount).toContainText("Cart (1)");
  });

  test("should increment quantity when adding same product multiple times", async ({
    page,
  }) => {
    const addButton = page.locator('button:has-text("Add to cart")').first();

    // Add product twice
    await addButton.click();
    await addButton.click();

    // Verify cart shows 2 items
    const cartCount = page.locator('h2:has-text("Cart")');
    await expect(cartCount).toContainText("Cart (2)");

    // Verify quantity controls show 2
    const qtyValue = page.locator(".qty-value").first();
    await expect(qtyValue).toHaveText("2");
  });

  test("should decrement quantity and remove item at zero", async ({
    page,
  }) => {
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Find and click decrement button
    const decrementButton = page
      .locator('button[aria-label="Decrease quantity"]')
      .first();
    await decrementButton.click();

    // Verify cart is empty
    const cartEmpty = page.locator(".cart-empty");
    await expect(cartEmpty).toHaveText("Your cart is empty");
  });

  test("should remove item directly with remove button", async ({ page }) => {
    const addButton = page.locator('button:has-text("Add to cart")').first();
    await addButton.click();

    // Find and click remove button
    const removeButton = page.locator('button[aria-label^="Remove"]').first();
    await removeButton.click();

    // Verify cart is empty
    const cartEmpty = page.locator(".cart-empty");
    await expect(cartEmpty).toHaveText("Your cart is empty");
  });

  test("should clear entire cart with clear button", async ({ page }) => {
    // Add multiple products
    const addButtons = page.locator('button:has-text("Add to cart")');
    const count = await addButtons.count();

    // Add first product and wait for cart to update
    await addButtons.first().click();
    await expect(page.locator('h2:has-text("Cart")')).toContainText("Cart (1)");

    // Add second product and wait for cart to update
    await addButtons.nth(1).click();
    await expect(page.locator('h2:has-text("Cart")')).toContainText("Cart (2)");

    // Wait for clear button to be visible - it should appear when cart has items
    // Try different selectors to find the clear button
    const clearButton = page.locator('button:has-text("Clear")');
    await expect(clearButton).toBeVisible();

    // Click clear button
    await clearButton.click();

    // Verify cart is empty
    const cartEmpty = page.locator(".cart-empty");
    await expect(cartEmpty).toHaveText("Your cart is empty");
  });

  test("should calculate correct totals", async ({ page }) => {
    // Add first product
    const firstAddButton = page
      .locator('button:has-text("Add to cart")')
      .first();
    await firstAddButton.click();

    // Get price of first product
    const firstPriceText = await page.locator(".price").first().textContent();
    const firstPrice = parseFloat(firstPriceText?.replace("$", "") || "0");

    // Add second product
    const secondAddButton = page
      .locator('button:has-text("Add to cart")')
      .nth(1);
    await secondAddButton.click();

    // Get price of second product
    const secondPriceText = await page.locator(".price").nth(1).textContent();
    const secondPrice = parseFloat(secondPriceText?.replace("$", "") || "0");

    const expectedTotal = firstPrice + secondPrice;

    // Verify total price
    const totalElement = page.locator(".cart-total strong");
    const totalText = await totalElement.textContent();
    const total = parseFloat(totalText?.replace("$", "") || "0");

    expect(total).toBeCloseTo(expectedTotal, 2);
  });
});
