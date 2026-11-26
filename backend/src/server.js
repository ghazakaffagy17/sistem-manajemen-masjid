require('dotenv').config();
const app = require('./app');
const config = require('./config');
const { testConnection } = require('./database/db');

async function start() {
  try {
    console.log('🔌 Memeriksa koneksi database MySQL...');
    await testConnection();
    console.log('✅ Koneksi database berhasil.\n');

    const server = app.listen(config.port, () => {
      console.log('═══════════════════════════════════════════════');
      console.log('  🕌  MASJID HUB BACKEND API');
      console.log('═══════════════════════════════════════════════');
      console.log(`  Env     : ${config.env}`);
      console.log(`  Port    : ${config.port}`);
      console.log(`  API URL : http://localhost:${config.port}/api`);
      console.log(`  Health  : http://localhost:${config.port}/health`);
      console.log('═══════════════════════════════════════════════\n');
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Error: Port ${config.port} sedang digunakan oleh proses lain (EADDRINUSE).`);
        console.error(`💡 Solusi: Hentikan proses yang berjalan di port ${config.port} dengan perintah:`);
        console.error(`   lsof -ti :${config.port} | xargs kill -9\n`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', err);
        process.exit(1);
      }
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`\n⚠️  Menerima sinyal ${signal}. Menutup server...`);
      server.close(() => {
        console.log('✅ Server berhasil dimatikan.');
        process.exit(0);
      });
      setTimeout(() => {
        console.error('⛔ Timeout — force exit.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (err) {
    console.error('❌ Gagal memulai server:', err.message);
    console.error('\n📌 Pastikan:');
    console.error('  1. File .env sudah dikonfigurasi (copy dari .env.example)');
    console.error('  2. MySQL berjalan dan dapat diakses');
    console.error('  3. Database sudah dibuat (jalankan: npm run migrate)\n');
    process.exit(1);
  }
}

start();

