const { poolPromise, sql } = require('./src/config/db');

async function updateDb() {
  try {
    const pool = await poolPromise;
    // Check if columns exist first to avoid errors
    const checkQuery = `
      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID('users') AND name = 'otp_code'
      )
      BEGIN
        ALTER TABLE users ADD otp_code NVARCHAR(10);
        ALTER TABLE users ADD otp_expires_at DATETIME;
      END
    `;
    await pool.request().query(checkQuery);
    console.log('Database updated successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error updating DB:', err);
    process.exit(1);
  }
}

updateDb();
