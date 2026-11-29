import { defineConfig } from 'vite';
import monkey, { cdn } from 'vite-plugin-monkey';
import siteConfig from './scripts/site-config.js';

const { siteConfigPlugin, loadSiteConfigs, collectMatches } = siteConfig;

export default defineConfig({
  plugins: [
    siteConfigPlugin(),
    monkey({
      entry: 'src/index.js',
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
        downloadURL:
          'https://github.com/techmovie/DouBan-Info-for-PT/raw/main/dist/douban-info-for-pt.user.js',
        updateURL:
          'https://github.com/techmovie/DouBan-Info-for-PT/raw/main/dist/douban-info-for-pt.user.js',
        license: 'MIT',
        connect: [
          'movie.douban.com',
          'www.douban.com',
          'api.douban.com',
          // 列表页悬浮面板的海报，浏览器拦下外链图片时由脚本自己拉取
          '*.doubanio.com',
          // TMDB 兜底数据源；图片 CDN（image.tmdb.org）走 <img> 直连，不需要 connect
          'api.themoviedb.org',
        ],
      },
      build: {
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
    outDir: './dist',
  },
});
