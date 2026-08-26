import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        // 配置页面的入口，Vite 打包时会以此为依据
        main: resolve(__dirname, 'index.html'),
        table: resolve(__dirname, 'table.html'),
      },
    },
  },
});