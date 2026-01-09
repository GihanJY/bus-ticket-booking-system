const { Pool } = require('@neondatabase/serverless');
require('dotenv').config();

// The Pool allows for traditional transactions and multiple queries
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = {
  // Use this for single queries
  query: (text, params) => pool.query(text, params),
  // Use this for transactions
  getTransaction: () => pool.connect(), 
};