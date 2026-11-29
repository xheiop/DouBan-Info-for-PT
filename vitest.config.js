import { defineConfig } from 'vitest/config';
import siteConfig from './scripts/site-config.js';

// 单测不走 vite.config.js：monkey 插件会改写入口、注入 GM API，与测试环境无关
export default defineConfig({
  plugins: [siteConfig.siteConfigPlugin()],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.js'],
  },
});
