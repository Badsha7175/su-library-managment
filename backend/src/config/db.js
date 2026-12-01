const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'su_library',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// কানেকশন টেস্ট
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Connected to XAMPP MySQL Database (su_library)');
    connection.release();
  } catch (err) {
    console.error('Database connection failed:', err.message);
  }
})();

module.exports = pool;