import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    define: {
      'import.meta.env.TOSS_CLIENT_KEY': JSON.stringify(env.TOSS_CLIENT_KEY),
      'import.meta.env.API_BASE_URL': JSON.stringify(env.API_BASE_URL),
    },
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: env.API_BASE_URL || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  };
});
