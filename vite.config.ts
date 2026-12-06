import { defineConfig } from 'vite';
import path from 'path';
import monkey, { cdn } from 'vite-plugin-monkey';
import { siteConfigPlugin, loadSiteConfigs, collectMatches } from './scripts/site-config';

const RELEASE_DOWNLOAD_URL = 'https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download';

export default defineConfig({
  plugins: [
    siteConfigPlugin(),
    monkey({
      entry: 'src/index.ts',
      userscript: {
        name: {
          '': 'douban-info-for-pt',
          en: 'douban-info-for-pt',
        },
        description: {
          '': '在PT站电影详情页展示部分中文信息',
          en: 'Display some Chinese information on the PT site movie details page',
        },
        namespace: 'https://github.com/techmovie/DouBan-Info-for-PT',
        // 各站 YAML 里的 matches 汇总而来；新增站点只需要加一份 YAML
        match: collectMatches(loadSiteConfigs()),
        // 从 GitHub Release 分发：latest/download 固定跳转到最新正式版的附件。
        // 检查更新只拉只含头部的 .meta.js，有新版本才下载完整脚本
        downloadURL: `${RELEASE_DOWNLOAD_URL}/douban-info-for-pt.user.js`,
        updateURL: `${RELEASE_DOWNLOAD_URL}/douban-info-for-pt.meta.js`,
        license: 'MIT',
        connect: [
          'movie.douban.com',
          'www.douban.com',
          'api.douban.com',
          // 列表页悬浮面板的海报，浏览器拦下外链图片时由脚本自己拉取
          '*.doubanio.com',
          // TMDB 兜底数据源；图片 CDN（image.tmdb.org）走 <img> 直连，不需要 connect
          'api.themoviedb.org',
          // OMDb：补详情页缺的 IMDb 评分与人数（用户自己配 key 才会请求）
          'www.omdbapi.com',
        ],
      },
      build: {
        metaFileName: true,
        externalGlobals: {
          jquery: cdn.jsdelivr('jQuery', 'dist/jquery.min.js'),
        },
      },
      server: {
        mountGmApi: true,
      },
    }),
  ],
  build: {
    target: 'chrome58',
    // 产物不进仓库，由发版 workflow 上传到 GitHub Release。
    // dist/ 只留着给老版本用户过渡（见 dist/README.md），构建不再写那里
    outDir: './build',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
