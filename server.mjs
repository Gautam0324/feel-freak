import net from 'net';
import { spawn } from 'child_process';
import dotenv from 'dotenv';
dotenv.config();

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
    shell: true,
    env: { ...process.env, PORT: String(targetPort) }
  });

  // Background traffic simulation is strictly disabled in production
  // Only enabled if explicitly opted-in in local dev via ENABLE_SYNTHETIC_TRAFFIC=true
  if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_SYNTHETIC_TRAFFIC === 'true') {
    console.log(`\x1b[36m⚡ Starting automated traffic streamer in development mode...\x1b[0m\n`);
    const trafficProc = spawn('npx', ['tsx', 'scripts/traffic-stream.ts'], {
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, PORT: String(targetPort) }
    });

    trafficProc.on('error', (err) => {
      console.error('\x1b[31m⚠️ Traffic streamer failed to launch:\x1b[0m', err.message);
    });
  }

  // Optionally launch mobile app bundler alongside web server if START_MOBILE=true
  let mobileProc = null;
  if (process.env.START_MOBILE === 'true') {
    console.log(`\x1b[35m📱 Starting FeelFreak Mobile App bundler...\x1b[0m\n`);
    mobileProc = spawn('npx', ['expo', 'start'], {
      cwd: './mobile',
      stdio: 'inherit',
      shell: true,
      env: { ...process.env }
    });

    mobileProc.on('error', (err) => {
      console.error('\x1b[31m⚠️ Mobile bundler failed to launch:\x1b[0m', err.message);
    });
  }

  const cleanExit = (code) => {
    if (trafficProc) {
      try {
        trafficProc.kill('SIGINT');
      } catch (e) {}
    }
    if (mobileProc) {
      try {
        mobileProc.kill('SIGINT');
      } catch (e) {}
    }
    process.exit(code || 0);
  };

  process.on('SIGINT', () => cleanExit(0));
  process.on('SIGTERM', () => cleanExit(0));

  proc.on('exit', (code) => {
    cleanExit(code);
  });
}

run().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
