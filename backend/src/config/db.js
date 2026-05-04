const mysql = require('mysql2/promise');
require('dotenv').config();

const poolPromise = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'rental_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
poolPromise.getConnection()
  .then(conn => {
    console.log('Connected to MySQL Database successfully');
    conn.release();
  })
  .catch(err => {
    console.error('MySQL Database Connection Failed! Bad Config: ', err);
  });

module.exports = {
  poolPromise
};
