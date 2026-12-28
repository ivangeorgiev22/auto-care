import { describe, it, expect, vi, afterEach } from 'vitest'
import { addVehicle } from '../src/apiService/vehicleApi.js'
import { addService, editService } from '../src/apiService/serviceApi.js'

afterEach(() => vi.unstubAllGlobals())

describe('save requests', () => {
  it.each([
    ['addVehicle', () => addVehicle({})],
    ['addService', () => addService({})],
    ['editService', () => editService(1, {})],
  ])('%s rejects when the server refuses', async (_, save) => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })))
    await expect(save()).rejects.toThrow('500')
  })
})
