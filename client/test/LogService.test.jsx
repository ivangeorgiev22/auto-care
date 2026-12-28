import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import LogService from '../src/components/LogService/LogService.jsx'
import { addService, editService } from '../src/apiService/serviceApi.js'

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

function renderWithHistory(...entries) {
  render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <Routes>
        <Route path="/" element={<p>dashboard page</p>} />
        <Route path="/vehicles/:id" element={<p>vehicle page</p>} />
        <Route
          path="/logService"
          element={<LogService vehicles={vehicles} services={services} fetchServices={vi.fn()} fetchVehicles={vi.fn()} />}
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LogService Cancel', () => {
  it('discards an edit and returns to the previous page', async () => {
    const user = userEvent.setup()
    renderWithHistory('/vehicles/1', '/logService?vehicleId=1&edit=7')

    await user.type(screen.getByPlaceholderText('Additional details...'), ' changed')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(editService).not.toHaveBeenCalled()
    expect(addService).not.toHaveBeenCalled()
    screen.getByText('vehicle page')
  })

  it('does not create a record from a filled-in new form', async () => {
    const user = userEvent.setup()
    renderWithHistory('/vehicles/1', '/logService?vehicleId=1')

    await user.selectOptions(screen.getAllByRole('combobox')[1], 'Brakes')
    await user.type(document.querySelector('input[type=date]'), '2025-03-01')
    await user.type(screen.getByPlaceholderText('Enter mileage...'), '100')
    await user.type(screen.getByPlaceholderText('Enter cost...'), '10')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(addService).not.toHaveBeenCalled()
    screen.getByText('vehicle page')
  })

  it('goes to the dashboard when there is no previous page', async () => {
    const user = userEvent.setup()
    renderWithHistory('/logService')

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    screen.getByText('dashboard page')
  })

  it('still saves when Enter is pressed in a field', async () => {
    const user = userEvent.setup()
    renderWithHistory('/logService?vehicleId=1&edit=7')

    await user.type(screen.getByPlaceholderText('Enter mileage...'), '{Enter}')

    expect(editService).toHaveBeenCalledTimes(1)
  })
})
