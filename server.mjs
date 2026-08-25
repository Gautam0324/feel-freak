import net from 'net';
import { spawn } from 'child_process';

const DEFAULT_PORT = parseInt(process.env.PORT || '3000', 10);
const MAX_PORT_ATTEMPTS = 50;

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        resolve(false);
      }
    });
    server.once('listening', () => {
      server.close(() => resolve(true));
    });
    server.listen(port);
  });
}

async function findAvailablePort(startPort) {
  for (let p = startPort; p < startPort + MAX_PORT_ATTEMPTS; p++) {
    const free = await isPortAvailable(p);
    if (free) return p;
  }
  throw new Error(`Could not find an available port starting from ${startPort}`);
}

async function run() {
  const mode = process.argv[2] || 'dev';
  const targetPort = await findAvailablePort(DEFAULT_PORT);

  if (targetPort !== DEFAULT_PORT) {
    console.log(`\x1b[33m⚠️ Port ${DEFAULT_PORT} was in use. Automatically switching to next available port: ${targetPort}\x1b[0m`);
  }

  const nextArgs = mode === 'dev'
    ? ['dev', '--turbopack', '-p', String(targetPort)]
    : ['start', '-p', String(targetPort)];

  console.log(`\x1b[32m🚀 Starting Next.js (${mode}) on port http://localhost:${targetPort}\x1b[0m\n`);

  const proc = spawn('npx', ['next', ...nextArgs], {
    stdio: 'inherit',
    env: { ...process.env, PORT: String(targetPort) }
  });

  proc.on('exit', (code) => {
    process.exit(code || 0);
  });
}

run().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
