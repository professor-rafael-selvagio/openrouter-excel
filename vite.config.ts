import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function getHttpsConfig() {
  const certDir = path.join(os.homedir(), '.office-addin-dev-certs');
  const certPath = path.join(certDir, 'localhost.crt');
  const keyPath = path.join(certDir, 'localhost.key');

  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    return {
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath),
    };
  }

  console.warn(
    '[openrouter-excel] Certificados HTTPS de desenvolvimento não encontrados em ~/.office-addin-dev-certs. Execute "npm run install:excel" para gerar e confiar no certificado local.'
  );
  return undefined;
}

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    https: getHttpsConfig(),
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        taskpane: resolve(__dirname, 'taskpane.html'),
        commands: resolve(__dirname, 'commands.html'),
      },
    },
  },
});
