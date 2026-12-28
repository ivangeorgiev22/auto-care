import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import LogService from '../src/components/LogService/LogService.jsx'
import AddVehicle from '../src/components/AddVehicle/AddVehicle.jsx'
import VehicleDetails from '../src/components/VehicleDetails/VehicleDetails.jsx'
import { addService, editService } from '../src/apiService/serviceApi.js'
import { addVehicle, getVehicleById } from '../src/apiService/vehicleApi.js'

vi.mock('../src/apiService/serviceApi.js', () => ({ addService: vi.fn(), editService: vi.fn(), removeService: vi.fn() }))
vi.mock('../src/apiService/vehicleApi.js', () => ({ addVehicle: vi.fn(), getVehicleById: vi.fn(), removeVehicle: vi.fn() }))

const vehicles = [{ id: 1, year: 2019, make: 'Test', model: 'Hatch' }]
const record = {
  id: 7, vehicleId: 1, serviceType: 'Brakes', date: '2025-03-01T12:00:00.000Z',
  mileage: 30000, cost: 60, notes: '',
}
const never = () => new Promise(() => {})

afterEach(() => vi.useRealTimers())

function renderLog(url = '/logService?vehicleId=1') {
  const fetchServices = vi.fn()
  render(
    <MemoryRouter initialEntries={[url]}>
      <LogService vehicles={vehicles} services={[record]} fetchServices={fetchServices} fetchVehicles={vi.fn()} />
    </MemoryRouter>,
  )
  return { fetchServices }
}

async function fillRecord(user, cost = '10') {
  await user.selectOptions(screen.getAllByRole('combobox')[1], 'Brakes')
  await user.type(document.querySelector('input[type=date]'), '2025-03-01')
  await user.type(screen.getByPlaceholderText('Enter mileage...'), '100')
  await user.type(screen.getByPlaceholderText('Enter cost...'), cost)
}

async function fillVehicle(user) {
  const inputs = document.querySelectorAll('form input')
  for (const [index, value] of ['Test', 'Hatch', '2019', 'AB19 CDE'].entries()) {
    await user.type(inputs[index], value)
  }
}

describe('service form', () => {
  it('accepts a cost with pence', async () => {
    const user = userEvent.setup()
    renderLog()
    await fillRecord(user, '45.50')
    // jsdom does not enforce steps, so check the attribute; the browser test proves the behaviour.
    expect(screen.getByPlaceholderText('Enter cost...').getAttribute('step')).toBe('0.01')
    await user.click(screen.getByRole('button', { name: 'Log Service' }))

    expect(addService).toHaveBeenCalledWith(expect.objectContaining({ cost: '45.50' }))
  })

  it('does not allow a negative cost or mileage', () => {
    renderLog()
    expect(screen.getByPlaceholderText('Enter cost...').getAttribute('min')).toBe('0')
    expect(screen.getByPlaceholderText('Enter mileage...').getAttribute('min')).toBe('0')
  })

  it('links every label to its field', () => {
    renderLog()
    for (const label of ['Vehicle', 'Service Type', 'Date', 'Mileage', 'Cost (£)', 'Notes (optional)']) {
      screen.getByLabelText(label)
    }
  })

  it('creates one record when the button is clicked twice', async () => {
    vi.mocked(addService).mockImplementation(never)
    const user = userEvent.setup()
    renderLog()
    await fillRecord(user)
    await user.dblClick(screen.getByRole('button', { name: 'Log Service' }))

    expect(addService).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['a new record', '/logService?vehicleId=1', addService, 'Log Service'],
    ['an edit', '/logService?vehicleId=1&edit=7', editService, 'Update Service'],
  ])('keeps the form and explains when saving %s fails', async (_, url, save, button) => {
    vi.mocked(save).mockRejectedValue(new Error('500'))
    const user = userEvent.setup()
    const { fetchServices } = renderLog(url)
    if (save === addService) await fillRecord(user)
    await user.click(screen.getByRole('button', { name: button }))

    expect((await screen.findByRole('alert')).textContent).toMatch('Could not save')
    expect(screen.getByPlaceholderText('Enter mileage...').value).not.toBe('')
    expect(screen.getByRole('button', { name: button }).disabled).toBe(false)
    expect(fetchServices).not.toHaveBeenCalled()
  })
})

describe('add vehicle form', () => {
  it('allows years from 1886 to next year', () => {
    vi.setSystemTime(new Date('2030-06-15T12:00:00Z'))
    render(<AddVehicle onClose={vi.fn()} fetchVehicles={vi.fn()} />)
    const year = document.querySelector('input[type=number]')

    expect(year.getAttribute('min')).toBe('1886')
    expect(year.getAttribute('max')).toBe('2031')
  })

  it('links every label and names the close button', () => {
    render(<AddVehicle onClose={vi.fn()} fetchVehicles={vi.fn()} />)
    for (const label of ['Make', 'Model', 'Year', 'License Plate']) screen.getByLabelText(label)
    screen.getByRole('button', { name: 'Close' })
  })

  it('adds one vehicle when the button is clicked twice', async () => {
    vi.mocked(addVehicle).mockImplementation(never)
    const user = userEvent.setup()
    render(<AddVehicle onClose={vi.fn()} fetchVehicles={vi.fn()} />)
    await fillVehicle(user)
    await user.dblClick(screen.getByRole('button', { name: 'Add Vehicle' }))

    expect(addVehicle).toHaveBeenCalledTimes(1)
  })

  it('stays open and explains when saving fails', async () => {
    vi.mocked(addVehicle).mockRejectedValue(new Error('500'))
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<AddVehicle onClose={onClose} fetchVehicles={vi.fn()} />)
    await fillVehicle(user)
    await user.click(screen.getByRole('button', { name: 'Add Vehicle' }))

    expect((await screen.findByRole('alert')).textContent).toMatch('Could not save')
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('form input').value).toBe('Test')
  })
})

describe('vehicle page', () => {
  it('names its icon buttons', async () => {
    vi.mocked(getVehicleById).mockResolvedValue({ ...vehicles[0], licensePlate: 'AB19 CDE', Services: [record] })
    render(<MemoryRouter><VehicleDetails fetchVehicles={vi.fn()} fetchServices={vi.fn()} /></MemoryRouter>)

    for (const name of ['Delete vehicle', 'Edit service record', 'Delete service record']) {
      await screen.findByRole('button', { name })
    }
  })
})
