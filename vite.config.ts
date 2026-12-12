import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const githubPagesBase = '/AI-Social-Platform-Frontend/';

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS === 'true' ? githubPagesBase : '/',
});
