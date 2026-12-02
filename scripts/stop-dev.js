const { execSync } = require('child_process');

const TARGET_PORTS = [
  { port: 3001, label: 'Backend (Express)' },
  { port: 5173, label: 'Frontend (Vite)' },
];

function getListeningPids(port) {
  try {
    const out = execSync(`lsof -ti tcp:${port} -sTCP:LISTEN`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out
      .split(/\s+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((pid) => Number.isFinite(pid) && pid > 0);
  } catch {
    return [];
  }
}

function stopPort({ port, label }) {
  const pids = getListeningPids(port);
  if (pids.length === 0) {
    console.log(`ℹ️  ${label} di port ${port} tidak sedang berjalan.`);
    return;
  }

  for (const pid of pids) {
    try {
      process.kill(pid, 'SIGTERM');
      console.log(`🛑 Menghentikan ${label} (PID ${pid}) pada port ${port}.`);
    } catch (err) {
      console.warn(`⚠️  Tidak dapat menghentikan PID ${pid} pada port ${port}: ${err.message}`);
    }
  }
}

for (const target of TARGET_PORTS) {
  stopPort(target);
}
console.log('✅ Server aplikasi dihentikan. Service MariaDB (port 3306) tetap dibiarkan berjalan.');

