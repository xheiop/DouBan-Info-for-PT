// 构建期由 scripts/site-config.ts 的 Vite 插件生成：src/config/*.yaml 校验后按文件名（host）汇总
declare module 'virtual:site-config' {
  import type { SiteConfig } from './types/site-config';

  export const PT_SITE: Record<string, SiteConfig>;
}
