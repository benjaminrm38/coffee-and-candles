import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:demo` genera dist-demo/index.html: un único archivo con todo dentro (sin servidor ni red),
// pensado para publicarlo como demostración enlazable. El resto de compilaciones son las normales.
export default defineConfig(({ mode }) => {
  const staticDemo = mode === 'static'
  return {
    plugins: [react(), ...(staticDemo ? [viteSingleFile()] : [])],
    build: staticDemo ? { outDir: 'dist-demo' } : {},
    test: {
      include: ['tests/**/*.test.{js,jsx}'],
      environment: 'node',
    },
  }
})
