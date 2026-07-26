const mysql = require("mysql2/promise");
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "cdac",
  database: process.env.DB_NAME || "movie_booking",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
  .then(connection => {
    console.log("MySQL Connected successfully...");
    connection.release();
  })
  .catch(err => {
    console.error("Error connecting to MySQL:", err.message);
  });

module.exports = pool;