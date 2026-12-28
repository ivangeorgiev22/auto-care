const { test, expect } = require('@playwright/test');

test('add, log, edit and delete', async ({ page }, testInfo) => {
  const plate = `E2E ${testInfo.project.name}`;
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/vehicles');
  await page.getByRole('button', { name: '+ Add Vehicle' }).click();
  const inputs = page.locator('form input');
  for (const [index, value] of ['Test', 'Hatch', '2019', plate].entries()) {
    await inputs.nth(index).fill(value);
  }
  await page.getByRole('button', { name: 'Add Vehicle', exact: true }).click();
  await page.getByText(plate).click();

  await page.getByRole('button', { name: '+ Log Service' }).click();
  await page.locator('select').nth(1).selectOption('Oil Change');
  await page.locator('input[type=date]').fill('2025-03-01');
  await page.getByPlaceholder('Enter mileage...').fill('30000');
  await page.getByPlaceholder('Enter cost...').fill('60');
  await page.getByRole('button', { name: 'Log Service' }).click();
  await expect(page.getByText('30,000 mi')).toBeVisible();

  const rowButtons = page.getByText('30,000 mi').locator('xpath=../..').getByRole('button');
  await rowButtons.first().click();
  await expect(page.getByPlaceholder('Enter mileage...')).toHaveValue('30000');
  await page.getByPlaceholder('Enter mileage...').fill('31000');
  await page.getByRole('button', { name: 'Update Service' }).click();
  await expect(page.getByText('31,000 mi')).toBeVisible();

  await page.getByText('31,000 mi').locator('xpath=../..').getByRole('button').last().click();
  await expect(page.getByText('No services logged yet.')).toBeVisible();

  await page.locator('button.bg-red-500').click();
  await expect(page).toHaveURL(/\/vehicles$/);
  await expect(page.getByText(plate)).toHaveCount(0);
});
