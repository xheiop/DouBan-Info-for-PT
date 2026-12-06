import path from 'path';
import { defineConfig } from 'vitest/config';
import { siteConfigPlugin } from './scripts/site-config';

// 单测不走 vite.config.ts：monkey 插件会改写入口、注入 GM API，与测试环境无关
export default defineConfig({
  plugins: [siteConfigPlugin()],
  // 与 vite.config.ts 一致：源码里的 @/ 指向 src/
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.js'],
  },
});
