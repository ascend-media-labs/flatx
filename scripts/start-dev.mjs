import { spawn } from 'node:child_process';

const server = spawn('npm', ['run', 'server'], { stdio: 'inherit', shell: true });
const client = spawn('npm', ['run', 'dev'], { stdio: 'inherit', shell: true });

const shutdown = () => {
  server.kill();
  client.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
