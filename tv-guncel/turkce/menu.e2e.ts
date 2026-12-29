import { expect, test } from '@playwright/test';
import { addSource, nav, start } from './helpers';
test('Left on the first card opens the menu and Right returns', async ({ page }) => {
    await start(page);
    await addSource(page, 'xtream', { name: 'Demo Xtream', username: 'marketing', password: 'marketing' } as never);
    await nav(page, 'Home');
    const cards = page.locator('.rail').last().locator('button');
    const home = page.locator('[data-focus="nav:home"]');
    await cards.nth(2).focus();
    await page.keyboard.press('ArrowLeft'); await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowLeft'); await expect(cards.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowLeft'); await expect(home).toBeFocused();
    await page.keyboard.press('ArrowRight'); await expect(cards.nth(0)).toBeFocused();
    // Basili tutma ilk kartta durur
    await cards.nth(2).focus();
    await page.keyboard.down('ArrowLeft');
    for (let i = 0; i < 8; i++) { await page.waitForTimeout(90); await page.keyboard.down('ArrowLeft'); }
    await page.keyboard.up('ArrowLeft'); await expect(cards.nth(0)).toBeFocused();
    // Baska sayfaya gecince eski karta donmez
    await page.keyboard.press('ArrowLeft'); await expect(home).toBeFocused();
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    await expect(page.locator('[data-focus="nav:movies"]')).toHaveAttribute('aria-current', 'page');
});
