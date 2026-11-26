/**
 * Database Migration Runner
 * Menjalankan migration secara berurutan berdasarkan nama file
 * 
 * Jalankan: node src/database/migrate.js
 * Rollback: node src/database/migrate.js rollback
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const config = require('../config');

const MIGRATIONS_DIR = path.join(__dirname, '../../migrations');

async function getConnection() {
  return mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    multipleStatements: true,
  });
}

async function ensureMigrationsTable(conn) {
  await conn.execute(`CREATE DATABASE IF NOT EXISTS \`${config.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.execute(`USE \`${config.db.database}\``);
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      run_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function getApplied(conn) {
  const [rows] = await conn.execute('SELECT name FROM _migrations ORDER BY id ASC');
  return rows.map((r) => r.name);
}

async function runMigrations() {
  const conn = await getConnection();
  try {
    await ensureMigrationsTable(conn);
    const applied = await getApplied(conn);
    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    let count = 0;
    for (const file of files) {
      if (applied.includes(file)) continue;
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      console.log(`▶ Menjalankan migration: ${file}`);
      await conn.query(sql);
      await conn.execute('INSERT INTO _migrations (name) VALUES (?)', [file]);
      count++;
      console.log(`  ✅ Berhasil`);
    }

    if (count === 0) console.log('Tidak ada migration baru yang perlu dijalankan.');
    else console.log(`\n✅ ${count} migration berhasil dijalankan.`);
  } finally {
    await conn.end();
  }
}

async function rollbackLast() {
  console.log('⚠️  Rollback: Drop dan recreate database (hati-hati di production!)');
  const conn = await getConnection();
  try {
    await conn.execute(`DROP DATABASE IF EXISTS \`${config.db.database}\``);
    console.log(`✅ Database '${config.db.database}' dihapus. Jalankan migrate ulang untuk membuatnya kembali.`);
  } finally {
    await conn.end();
  }
}

const isRollback = process.argv[2] === 'rollback';
(isRollback ? rollbackLast() : runMigrations()).catch((err) => {
  console.error('❌ Migration gagal:', err.message);
  process.exit(1);
});

