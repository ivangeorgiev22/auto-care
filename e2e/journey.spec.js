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
  await page.getByPlaceholder('Enter cost...').fill('45.50');
  await page.getByPlaceholder('Enter cost...').press('Enter');
  await expect(page.getByText('30,000 mi')).toBeVisible();
  await expect(page.getByText('£45.50')).toBeVisible();

  await page.getByRole('button', { name: 'Edit service record' }).click();
  await expect(page.getByPlaceholder('Enter mileage...')).toHaveValue('30000');
  await page.getByPlaceholder('Enter mileage...').fill('31000');
  await page.getByRole('button', { name: 'Update Service' }).click();
  await expect(page.getByText('31,000 mi')).toBeVisible();

  await page.getByRole('button', { name: 'Delete service record' }).click();
  await expect(page.getByText('No services logged yet.')).toBeVisible();

  await page.getByRole('button', { name: 'Delete vehicle' }).click();
  await expect(page).toHaveURL(/\/vehicles$/);
  await expect(page.getByText(plate)).toHaveCount(0);
});
