const { Sequelize } = require('sequelize');
const db = {};

const sequelize = new Sequelize(
  process.env.DB_NAME || 'auto_care',
  process.env.DB_USER || 'ivangeorgiev',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    port: Number(process.env.DB_PORT) || 5432
  }
);

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Vehicle = require('./vehicleModel.js')(sequelize,Sequelize);
db.Service = require('./serviceModel.js')(sequelize,Sequelize);

db.Vehicle.hasMany(db.Service, {
  foreignKey: 'vehicleId',
  onDelete: 'CASCADE'
});

db.Service.belongsTo(db.Vehicle, {
  foreignKey: 'vehicleId'
});

module.exports = db;