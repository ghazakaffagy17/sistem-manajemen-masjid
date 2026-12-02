const fs = require('fs');
const net = require('net');
const path = require('path');
const { execSync } = require('child_process');

function readBackendEnv() {
  const envPath = path.join(__dirname, '..', 'backend', '.env');
  const result = { host: '127.0.0.1', port: 3306 };
  if (!fs.existsSync(envPath)) return result;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex < 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (key === 'DB_HOST' && value) result.host = value;
    if (key === 'DB_PORT' && value) {
      const parsed = parseInt(value, 10);
      if (Number.isFinite(parsed) && parsed > 0) result.port = parsed;
    }
  }
  return result;
}

function checkTcpPort(host, port, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

async function main() {
  const { host, port } = readBackendEnv();
  const alive = await checkTcpPort(host, port);
  if (alive) {
    console.log(`✅ MariaDB aktif di ${host}:${port}`);
    return;
  }

  console.log(`⚠️  MariaDB belum merespons di ${host}:${port}. Mencoba menyalakan service Homebrew...`);
  try {
    execSync('brew services start mariadb', { stdio: 'inherit' });
  } catch {
    console.error('❌ Gagal menjalankan `brew services start mariadb`.');
    console.error('💡 Pastikan MariaDB terinstal dan aktif sebelum menjalankan aplikasi.');
    process.exit(1);
  }

  for (let i = 0; i < 10; i += 1) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await checkTcpPort(host, port)) {
      console.log(`✅ MariaDB aktif di ${host}:${port}`);
      return;
    }
  }

  console.error(`❌ MariaDB masih tidak dapat dijangkau di ${host}:${port} setelah 10 detik.`);
  process.exit(1);
}

main();

