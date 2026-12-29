import { expect, test } from '@playwright/test';
import { addSource, nav, start } from './helpers';
const S = '/private/tmp/claude-501/s/801623181756/scratchpad/ceviri/';
test('turkce', async ({ page }) => {
    test.setTimeout(55000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await start(page);
    await addSource(page, 'xtream', { name: 'Demo Xtream', username: 'marketing', password: 'marketing' } as never);
    await nav(page, 'Settings');
    await page.locator('nav').first().waitFor();
    await page.evaluate(() => localStorage.setItem('iptvnator-tv-language', 'tr'));
    await page.reload();
    const left = new Set<string>();
    const topla = async (ad: string) => {
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${S}${ad}.png` });
        for (const t of await page.evaluate(() => {
            const o: string[] = []; const w = document.createTreeWalker(document.body, 4);
            while (w.nextNode()) { const e = w.currentNode.parentElement; if (e && e.getClientRects().length && w.currentNode.nodeValue!.trim()) o.push(w.currentNode.nodeValue!.trim()); }
            document.querySelectorAll('[aria-label]').forEach((e) => o.push('@' + e.getAttribute('aria-label'))); return o; })) left.add(ad + ': ' + t);
    };
    await topla('1-ana');
    for (const [i, id] of ['live', 'movies', 'series', 'favorites', 'history', 'search', 'sources', 'settings'].entries()) {
        const b = page.locator(`[data-focus="nav:${id}"]`);
        if (await b.count()) { await b.click(); await topla(`${i + 2}-${id}`); }
    }
    for (const c of await page.locator('[data-focus^="settings:category"], .settings-categories button, [aria-label="Ayar kategorileri"] button').all()) { await c.click(); await topla('ayar-' + (await c.innerText()).split('\n')[0].replace(/\W+/g, '')); }
    await page.locator('[data-focus="nav:series"]').click();
    await page.locator('.poster-card').first().click(); await topla('dizi');
    await page.locator('.episode').nth(1).focus(); await page.keyboard.press('Enter');
    await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(1);
    await topla('oynatici');
    require('fs').writeFileSync(S + 'gorunen.txt', [...left].join('\n'));
    await page.evaluate(() => localStorage.setItem('iptvnator-tv-language', 'en'));
    await page.reload();
    await nav(page, 'Settings');
    await page.getByRole('button', { name: /^Appearance/ }).click();
    await page.locator('[data-focus="settings:language:value"]').click();
    await page.getByRole('option', { name: 'Türkçe' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('[data-focus="nav:settings"]')).toContainText('Ayarlar');
    expect(errors).toEqual([]);
});
