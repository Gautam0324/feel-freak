module.exports = {
  apps: [
    {
      name: 'feelfreak-web',
      script: 'server.mjs',
      args: 'start',
      cwd: './',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      watch: false,
      autorestart: true,
      max_memory_restart: '1G',
    },
    {
      name: 'feelfreak-mobile',
      script: 'npx',
      args: 'expo start --host lan',
      cwd: './mobile',
      env: {
        NODE_ENV: 'production',
      },
      watch: false,
      autorestart: true,
      max_memory_restart: '800M',
    },
  ],
};

