import { defineConfig } from 'vitest/config';

// 单测不走 vite.config.js：monkey 插件会改写入口、注入 GM API，与测试环境无关
export default defineConfig({
  test: {
    environment: 'happy-dom',
    globalSetup: ['./test/global-setup.js'],
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.js'],
  },
});
