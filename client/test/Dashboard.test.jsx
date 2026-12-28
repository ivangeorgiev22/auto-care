import { describe, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import Dashboard from '../src/components/Dashboard/Dashboard.jsx'

const vehicle = { id: 1, licensePlate: 'AB19 CDE', Services: [] }
const record = {
  id: 1, serviceType: 'Brakes', date: '2025-03-01T00:00:00.000Z',
  mileage: 30000, cost: 60, notes: 'front pads', Vehicle: vehicle,
}

describe('Dashboard', () => {
  it('shows recent activity', () => {
    render(<Dashboard vehicles={[vehicle]} services={[record]} />)
    screen.getByText('AB19 CDE')
    screen.getByText('Brakes')
    screen.getByText('£60.00')
  })

  it('shows an empty state', () => {
    render(<Dashboard vehicles={[]} services={[]} />)
    screen.getByText('No services logged yet.')
  })
})
