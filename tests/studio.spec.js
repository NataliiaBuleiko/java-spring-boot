import { test, expect } from '@playwright/test';
import { palettes } from '../src/palettes.js';

for (const palette of palettes) {
  test(`${palette.name} updates the swatch and both card faces`, async ({ page }) => {
    await page.goto('/');
    const swatches = page.locator('[data-palette]');
    await expect(swatches).toHaveCount(8);
    const button = page.getByRole('button', { name: `${palette.name} palette`, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-palette][aria-pressed=true]')).toHaveCount(1);
    const preview = page.locator('#card-preview');
    await expect(preview).toHaveAttribute('aria-label', `${palette.name} Beaconstone Vantage card, front, initials FA`);
    await expect(preview.locator('linearGradient[id$=bg] stop').first()).toHaveAttribute('stop-color', palette.light);
    await expect(button.locator('linearGradient[id$=bg] stop').first()).toHaveAttribute('stop-color', palette.light);
    await expect(page.locator('#design-title')).toContainText(palette.name);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(preview).toHaveAttribute('aria-label', `${palette.name} Beaconstone Vantage card, back, initials FA`);
    await expect(preview.locator('linearGradient[id$=bg] stop').nth(1)).toHaveAttribute('stop-color', palette.base);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const name of ['Rose', 'Copper', 'Ocean']) {
  test(`${name} persists and carries through approval and download`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: `${name} palette`, exact: true }).click();
    await page.getByLabel('Make your mark.').fill('abc');
    await page.getByRole('button', { name: 'Save draft', exact: true }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: `${name} palette`, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Make your mark.')).toHaveValue('ABC');
    await page.getByRole('button', { name: 'Review your design', exact: true }).click();
    await expect(page.locator('#review-palette')).toHaveText(name);
    await expect(page.locator('#review-initials')).toHaveText('ABC');
    await expect(page.getByRole('button', { name: 'Confirm design', exact: true })).toBeDisabled();
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Confirm design', exact: true }).click();
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download artwork', exact: true }).click();
    expect((await downloaded).suggestedFilename()).toBe(`beaconstone-vantage-${name.toLowerCase()}.svg`);
  });
}

test('keyboard selection, saved draft restoration and invalid initials', async ({ page }) => {
  await page.goto('/');
  const rose = page.getByRole('button', { name: 'Rose palette', exact: true });
  await rose.focus();
  await page.keyboard.press('Enter');
  await expect(rose).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page.getByRole('button', { name: 'Copper palette', exact: true }).click();
  await page.getByRole('button', { name: 'Saved designs', exact: true }).click();
  await page.getByRole('button', { name: 'Continue this design', exact: true }).click();
  await expect(rose).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Make your mark.').fill('1<>');
  await expect(page.getByRole('button', { name: 'Review your design', exact: true })).toBeDisabled();
  await expect(page.getByLabel('Make your mark.')).toHaveAttribute('aria-invalid', 'true');
});
