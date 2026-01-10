const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const poolConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

if (isProduction) {
  // CONNECTION FOR GOOGLE CLOUD RUN
  // This uses the Unix socket path provided by the Cloud SQL instance
  // The path format is: /cloudsql/PROJECT_ID:REGION:INSTANCE_ID
  poolConfig.host = `/cloudsql/${process.env.DB_SOCKET_PATH || 'bus-ticket-booking-483720:us-central1:bus-booking-db'}`;
} else {
  // CONNECTION FOR LOCAL DEVELOPMENT
  poolConfig.host = process.env.DB_HOST || '127.0.0.1';
  poolConfig.port = process.env.DB_PORT || 5432;
}

const pool = new Pool(poolConfig);

// Helpful for debugging connection issues
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  getTransaction: () => pool.connect(),
};