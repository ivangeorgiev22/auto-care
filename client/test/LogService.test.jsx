import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import LogService from '../src/components/LogService/LogService.jsx'
import { editService } from '../src/apiService/serviceApi.js'

vi.mock('../src/apiService/serviceApi.js', () => ({ addService: vi.fn(), editService: vi.fn() }))

const vehicles = [{ id: 1, year: 2019, make: 'Test', model: 'Hatch' }]
const services = [{
  id: 7, vehicleId: 1, serviceType: 'Brakes', date: '2025-03-01T12:00:00.000Z',
  mileage: 30000, cost: 60, notes: 'front pads',
}]

describe('LogService', () => {
  it('prefills an existing record and saves it', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/logService?vehicleId=1&edit=7']}>
        <LogService vehicles={vehicles} services={services} fetchServices={vi.fn()} fetchVehicles={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByPlaceholderText('Enter mileage...').value).toBe('30000')
    expect(screen.getByPlaceholderText('Additional details...').value).toBe('front pads')
    await user.click(screen.getByRole('button', { name: 'Update Service' }))

    expect(editService).toHaveBeenCalledWith('7', expect.objectContaining({ date: '2025-03-01', mileage: 30000 }))
  })
})
