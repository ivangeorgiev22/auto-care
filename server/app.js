const express = require('express');
const cors = require('cors');
const vehicleRouter = require('./routers/vehicleRouter.js');
const serviceRouter = require('./routers/serviceRouter.js');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json());

app.use('/vehicles', vehicleRouter);
app.use('/services', serviceRouter);

module.exports = app;
