const mysql = require('mysql2/promise');
const config = require('../config');

let pool;

/**
 * Inisialisasi connection pool MySQL
 */
function getPool() {
  if (!pool) {
    pool = mysql.createPool(config.db);
  }
  return pool;
}

/**
 * Jalankan query dengan parameterized values (mencegah SQL Injection)
 * @param {string} sql - Query SQL dengan placeholder `?`
 * @param {Array} params - Array parameter
 * @returns {Promise<[Array, FieldPacket[]]>}
 */
async function query(sql, params = []) {
  const connection = getPool();
  return connection.execute(sql, params);
}

/**
 * Jalankan beberapa query dalam satu transaksi
 * @param {Function} callback - Fungsi yang menerima connection
 */
async function transaction(callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Periksa koneksi database
 */
async function testConnection() {
  try {
    const [rows] = await query('SELECT 1 AS connected');
    return rows[0].connected === 1;
  } catch (err) {
    throw new Error(`Koneksi database gagal: ${err.message}`);
  }
}

module.exports = { query, transaction, testConnection, getPool };

