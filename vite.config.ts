import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const tunnelHosts = ['.ngrok-free.dev', '.ngrok.io'];

export default defineConfig({
  plugins: [tailwindcss(), sveltekit()],
  server: {
    allowedHosts: tunnelHosts
  },
  preview: {
    allowedHosts: tunnelHosts
  }
});
