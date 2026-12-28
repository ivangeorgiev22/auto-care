const { test, expect } = require('@playwright/test');

const API = 'http://127.0.0.1:3100';

test('Cancel leaves the record unchanged', async ({ page, request }, testInfo) => {
  const plate = `CANCEL ${testInfo.project.name}`;
  await request.post(`${API}/vehicles`, { data: { make: 'Test', model: 'Cancel', year: 2019, licensePlate: plate } });
  const vehicle = (await (await request.get(`${API}/vehicles`)).json()).find((v) => v.licensePlate === plate);
  await request.post(`${API}/services`, {
    data: { serviceType: 'Brakes', date: '2025-03-01', mileage: 30000, cost: 60, notes: 'original', vehicleId: vehicle.id },
  });

  try {
    await page.goto(`/vehicles/${vehicle.id}`);
    await page.getByText('30,000 mi').locator('xpath=../..').getByRole('button').first().click();
    await expect(page.getByPlaceholder('Additional details...')).toHaveValue('original');
    await page.getByPlaceholder('Additional details...').fill('should be discarded');

    const writes = [];
    page.on('request', (r) => ['POST', 'PATCH'].includes(r.method()) && writes.push(r.method()));
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page).toHaveURL(new RegExp(`/vehicles/${vehicle.id}$`));
    await expect(page.getByText('original')).toBeVisible();
    const saved = await (await request.get(`${API}/vehicles/${vehicle.id}`)).json();
    expect(saved.Services).toEqual([expect.objectContaining({ notes: 'original' })]);
    expect(writes).toEqual([]);
  } finally {
    await request.delete(`${API}/vehicles/${vehicle.id}`);
  }
});
