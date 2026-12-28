import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import MyVehicles from '../src/components/MyVehicles/MyVehicles.jsx'
import { addVehicle } from '../src/apiService/vehicleApi.js'

vi.mock('../src/apiService/vehicleApi.js', () => ({ addVehicle: vi.fn() }))

describe('MyVehicles', () => {
  it('adds a vehicle through the modal, refreshes and closes', async () => {
    const user = userEvent.setup()
    const fetchVehicles = vi.fn()
    const { container } = render(
      <MemoryRouter><MyVehicles vehicles={[]} fetchVehicles={fetchVehicles} /></MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: '+ Add Vehicle' }))
    const inputs = container.querySelectorAll('form input')
    for (const [index, value] of ['Test', 'Hatch', '2019', 'AB19 CDE'].entries()) {
      await user.type(inputs[index], value)
    }
    await user.click(screen.getByRole('button', { name: 'Add Vehicle' }))

    expect(addVehicle).toHaveBeenCalledWith({ make: 'Test', model: 'Hatch', year: '2019', licensePlate: 'AB19 CDE' })
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Add Vehicle' })).toBeNull())
    expect(fetchVehicles).toHaveBeenCalled()
  })
})
