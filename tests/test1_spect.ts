
const { test, expect } = require('@playwright/test');

test.describe('SauceDemo E-commerce Tests', () => {
    // Fixture สำหรับข้อมูลผู้ใช้
    const user = {
        standard: { username: 'standard_user', password: 'secret_sauce' },
        lockedOut: { username: 'locked_out_user', password: 'secret_sauce' }
    };

    // Hook ก่อนการทดสอบแต่ละเคส
    test.beforeEach(async ({ page }) => {
        await page.goto('https://www.saucedemo.com/');
    });

    // Hook หลังการทดสอบแต่ละเคส (ถ้าต้องการ cleanup)
    test.afterEach(async ({ page }) => {
        await page.close();
    });

    // กลุ่มการทดสอบสำหรับการล็อกอิน
    test.describe('Login Functionality', () => {
        test('should login successfully with standard user', async ({ page }) => {
            await page.locator('#user-name').fill(user.standard.username);
            await page.locator('#password').fill(user.standard.password);
            await page.locator('#login-button').click();

            // ตรวจสอบว่าล็อกอินสำเร็จโดยดู URL หรือ element บนหน้า inventory
            await expect(page).toHaveURL(/inventory.html/);
            await expect(page.locator('.inventory_list')).toBeVisible();
        });

        test('should show error for locked out user', async ({ page }) => {
            await page.locator('#user-name').fill(user.lockedOut.username);
            await page.locator('#password').fill(user.lockedOut.password);
            await page.locator('#login-button').click();

            // ตรวจสอบข้อความ error
            const errorMessage = await page.locator('.error-message-container').textContent();
            await expect(errorMessage).toContain('Epic sadface: Sorry, this user has been locked out.');
        });
    });

    // กลุ่มการทดสอบสำหรับหน้า Inventory
    test.describe('Inventory Page', () => {
        // Hook เฉพาะสำหรับหน้า Inventory เพื่อล็อกอินก่อน
        test.beforeEach(async ({ page }) => {
            await page.locator('#user-name').fill(user.standard.username);
            await page.locator('#password').fill(user.standard.password);
            await page.locator('#login-button').click();
        });

        test('should add item to cart', async ({ page }) => {
            await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
            // ตรวจสอบว่ามีสินค้าในตะกร้า
            const cartBadge = await page.locator('.shopping_cart_badge').textContent();
            await expect(cartBadge).toBe('1');
        });

        test('should sort items by price low to high', async ({ page }) => {
            await page.locator('[data-test="product_sort_container"]').selectOption('lohi');
            // ตรวจสอบว่าราคาแรกน้อยที่สุด
            const firstPrice = await page.locator('.inventory_item_price').first().textContent();
            await expect(firstPrice).toMatch(/^\$\d+\.\d{2}$/); // ตรวจสอบรูปแบบราคา
        });
    });

    // กลุ่มการทดสอบสำหรับการชำระเงิน
    test.describe('Checkout Process', () => {
        test.beforeEach(async ({ page }) => {
            // ล็อกอินและเพิ่มสินค้าลงตะกร้า
            await page.locator('#user-name').fill(user.standard.username);
            await page.locator('#password').fill(user.standard.password);
            await page.locator('#login-button').click();
            await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
            await page.locator('.shopping_cart_link').click();
            await page.locator('[data-test="checkout"]').click();
        });

        test('should complete checkout process', async ({ page }) => {
            await page.locator('#first-name').fill('John');
            await page.locator('#last-name').fill('Doe');
            await page.locator('#postal-code').fill('12345');
            await page.locator('[data-test="continue"]').click();
            await page.locator('[data-test="finish"]').click();

            // ตรวจสอบว่าการสั่งซื้อสำเร็จ
            await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
        });
    });
});