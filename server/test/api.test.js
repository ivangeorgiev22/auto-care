// Baseline: how the API behaves today. Only working behaviour is covered here.
import { createRequire } from 'node:module';
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';

const require = createRequire(import.meta.url);
const app = require('../app.js');
const db = require('../models/index.js');
const { resetTestDatabase } = require('./database-guard.js');

const vehicle = { make: 'Test', model: 'Hatch', year: 2019, licensePlate: 'AB19 CDE' };
const service = { serviceType: 'Oil Change', date: '2025-03-01', mileage: 30000, cost: 60, notes: 'seed' };

async function addVehicle() {
  await request(app).post('/vehicles').send(vehicle).expect(201);
  const { body } = await request(app).get('/vehicles').expect(200);
  return body[0];
}

async function addService(vehicleId) {
  await request(app).post('/services').send({ ...service, vehicleId }).expect(201);
  const { body } = await request(app).get('/services').expect(200);
  return body[0];
}

beforeEach(() => resetTestDatabase(db));
afterAll(() => db.sequelize.close());

describe('vehicles', () => {
  it('adds, lists and reads a vehicle', async () => {
    const res = await request(app).post('/vehicles').send(vehicle).expect(201);
    expect(res.body).toEqual({ msg: 'Vehicle Added Successfully!' });

    const list = await request(app).get('/vehicles').expect(200);
    expect(list.body).toEqual([expect.objectContaining({ ...vehicle, Services: [] })]);

    const one = await request(app).get(`/vehicles/${list.body[0].id}`).expect(200);
    expect(one.body).toMatchObject(vehicle);
  });

  it('deletes a vehicle and its service records', async () => {
    const { id } = await addVehicle();
    await addService(id);

    const res = await request(app).delete(`/vehicles/${id}`).expect(200);
    expect(res.body).toEqual({ msg: 'Vehicle Deleted Successfully!' });
    expect((await request(app).get('/vehicles')).body).toEqual([]);
    expect((await request(app).get('/services')).body).toEqual([]);
  });

  it('returns 404 for a vehicle that does not exist', async () => {
    await request(app).get('/vehicles/999').expect(404);
    await request(app).delete('/vehicles/999').expect(404);
  });
});

describe('services', () => {
  it('adds a record and lists it with its vehicle', async () => {
    const { id } = await addVehicle();
    const added = await addService(id);

    expect(added).toMatchObject({ ...service, date: '2025-03-01T00:00:00.000Z', vehicleId: id });
    expect(added.Vehicle).toMatchObject(vehicle);
  });

  it('edits and deletes a record', async () => {
    const { id } = await addVehicle();
    const added = await addService(id);

    await request(app).patch(`/services/${added.id}`).send({ mileage: 31000 }).expect(200);
    expect((await request(app).get('/services')).body[0].mileage).toBe(31000);

    await request(app).delete(`/services/${added.id}`).expect(200);
    expect((await request(app).get('/services')).body).toEqual([]);
  });

  it('returns 404 for a record that does not exist', async () => {
    await request(app).patch('/services/999').send({ mileage: 1 }).expect(404);
    await request(app).delete('/services/999').expect(404);
  });
});
