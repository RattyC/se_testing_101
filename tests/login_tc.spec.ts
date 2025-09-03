import { test, expect } from '@playwright/test';

// Common selectors
const selectors = {
  username: '#user-name',
  password: '#password',
  loginBtn: '#login-button',
  error: '.error-message-container',
  inventoryList: '.inventory_list',
};

test.describe('Login Page - Test Cases TC-001..TC-006', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(selectors.username)).toBeVisible();
    await expect(page.locator(selectors.password)).toBeVisible();
  });

  test('TC-001 Input fields should display entered data', async ({ page }) => {
    await page.locator(selectors.username).fill('standard_user');
    await page.locator(selectors.password).fill('secret_sauce');

    await expect(page.locator(selectors.username)).toHaveValue('standard_user');
    await expect(page.locator(selectors.password)).toHaveValue('secret_sauce');
  });

  test('TC-002 Should show error if login without username', async ({ page }) => {
    await page.locator(selectors.password).fill('secret_sauce');
    await page.locator(selectors.loginBtn).click();

    const error = page.locator(selectors.error);
    await expect(error).toBeVisible();
    await expect(error).toContainText('Username is required');
  });

  test('TC-003 Should show error if login without password', async ({ page }) => {
    await page.locator(selectors.username).fill('standard_user');
    await page.locator(selectors.loginBtn).click();

    const error = page.locator(selectors.error);
    await expect(error).toBeVisible();
    await expect(error).toContainText('Password is required');
  });

  test('TC-004 Should show error if both fields are blank', async ({ page }) => {
    await page.locator(selectors.loginBtn).click();

    const error = page.locator(selectors.error);
    await expect(error).toBeVisible();
    // SauceDemo reports username required when both blank
    await expect(error).toContainText('Username is required');
  });

  for (const validUser of [
    { username: 'standard_user', password: 'secret_sauce' },
    { username: 'problem_user', password: 'secret_sauce' },
    { username: 'performance_glitch_user', password: 'secret_sauce' },
  ]) {
    test(`TC-005 Should login successfully with valid credentials: ${validUser.username}`,
      async ({ page }) => {
        await page.locator(selectors.username).fill(validUser.username);
        await page.locator(selectors.password).fill(validUser.password);
        await page.locator(selectors.loginBtn).click();

        await expect(page).toHaveURL(/inventory\.html/);
        await expect(page.locator(selectors.inventoryList)).toBeVisible();
      }
    );
  }

  for (const invalid of [
    {
      title: 'locked_out_user should show locked out message',
      username: 'locked_out_user',
      password: 'secret_sauce',
      expected: 'Sorry, this user has been locked out.'
    },
    {
      title: 'unknown user should show invalid credentials message',
      username: 'testt_user',
      password: 'test_sauce',
      expected: 'Username and password do not match any user in this service'
    },
  ]) {
    test(`TC-006 Should fail login with error: ${invalid.title}`, async ({ page }) => {
      await page.locator(selectors.username).fill(invalid.username);
      await page.locator(selectors.password).fill(invalid.password);
      await page.locator(selectors.loginBtn).click();

      const error = page.locator(selectors.error);
      await expect(error).toBeVisible();
      await expect(error).toContainText(invalid.expected);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }
});

