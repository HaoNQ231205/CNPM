const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
  try {
    // Connect without specifying database to create it
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true // Allow executing entire SQL file
    });

    console.log('Connected to MySQL. Initializing database...');
    
    const sqlPath = path.join(__dirname, 'database-mysql.sql');
    const sqlScript = fs.readFileSync(sqlPath, 'utf8');
    
    await connection.query(sqlScript);
    console.log('Database rental_management created and seeded successfully!');
    
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

initDb();
