const app = require('./app.js');
const db = require('./models/index.js')

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

(async () => {
  try {
    await db.sequelize.authenticate();
    console.log('Postgres Connected');
    await db.sequelize.sync();
    console.log('Models synced successfully');
    app.listen(PORT, HOST, (error) => {
      if (error) {
        console.error('Server failed to start', error);
        process.exit(1);
      }
      console.log(`Server listening on http://${HOST}:${PORT}`);
    })

  } catch (error) {
    console.error('Connection failed', error);
  }
})();
