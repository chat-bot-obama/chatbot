import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
	server: {open: true,
		proxy: {"/api": "http://localhost:3001"},
	},
	resolve: {preserveSymlinks: true},
	plugins: [react()],
	base: './'
})