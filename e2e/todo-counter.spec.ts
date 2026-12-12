import { expect, test } from '@playwright/test';

const viewports = [
  ['desktop', { width: 1280, height: 720 }],
  ['phone', { width: 375, height: 812 }],
] as const;

async function addTodo(page, text: string) {
  await page.getByRole('textbox', { name: 'Enter an activity..' }).fill(text);
  await page.getByRole('textbox', { name: 'Enter an activity..' }).press('Enter');
}

async function counterText(page) {
  return page.locator('body').evaluate(() => {
    const text = document.body.innerText;
    const match = text.match(/\b\d+ todos left\b/);
    return match ? match[0] : null;
  });
}

test.describe('todo counter', () => {
  for (const [name, viewport] of viewports) {
    test(`shows and updates the left count on ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('./');

      await expect.poll(() => counterText(page)).toBe('0 todos left');

      await addTodo(page, 'alpha');
      await expect.poll(() => counterText(page)).toBe('1 todos left');

      await addTodo(page, 'beta');
      await expect.poll(() => counterText(page)).toBe('2 todos left');

      await page.locator('li').filter({ hasText: 'alpha' }).locator('button.complete').click();
      await expect.poll(() => counterText(page)).toBe('1 todos left');

      await page.locator('li').filter({ hasText: 'beta' }).locator('button.remove').click();
      await expect.poll(() => counterText(page)).toBe('0 todos left');
    });
  }
});
