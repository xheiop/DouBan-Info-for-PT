import { describe, expect, it, vi } from 'vitest';

// 卡片读当前站点配置，模拟一个走豆瓣卡片的站点
vi.mock('../src/const', async (importOriginal) => ({
  ...(await importOriginal()),
  CURRENT_SITE_INFO: {
    siteName: 'KG',
    insertDomSelector: '#anchor',
    doubanContainerDom: '<div class="douban-dom"></div>',
    poster: '#site-poster',
  },
}));
const { renderDoubanCard } = await import('../src/detail/card');

const CARD = `<html><head><style>html,body,.wrapper{color:red}</style>
<script>
  window.__cardScript = 1;
</script></head><body><div class="wrapper"><div class="grid-col4"></div>
<div class="picture-wrapper" style="background-image:url(x.jpg)"></div></div></body></html>`;

const respond = (response, status = 200) => {
  GM_xmlhttpRequest.mockImplementation((options) => options.onload({ status, response }));
};

describe('renderDoubanCard', () => {
  it('插入卡片、简介与海报，去掉脚本', async () => {
    document.body.innerHTML = '<div id="anchor"></div>';
    respond(CARD);
    await renderDoubanCard({ summary: '<b>简介</b>', poster: 'p.jpg' }, 'https://movie.douban.com/subject/1');
    const card = document.querySelector('.douban-dom');
    expect(card.nextElementSibling.id).toBe('anchor');
    expect(card.innerHTML).not.toContain('__cardScript');
    expect(card.querySelector('.douban-wrapper')).not.toBeNull();
    expect(card.querySelector('.grid-col5 .summary').textContent).toBe('<b>简介</b>');
    expect(card.querySelector('.picture-douban-wrapper').getAttribute('style')).toContain('url(p.jpg)');
  });

  it('页面结构不对时不留空框', async () => {
    document.body.innerHTML = '<div id="anchor"></div>';
    respond('<html>载入中</html>');
    await renderDoubanCard({ summary: '' }, 'https://movie.douban.com/subject/1');
    expect(document.querySelector('.douban-dom')).toBeNull();
  });

  it('请求失败时不留空框', async () => {
    document.body.innerHTML = '<div id="anchor"></div>';
    respond('', 403);
    await renderDoubanCard({ summary: '' }, 'https://movie.douban.com/subject/1');
    expect(document.querySelector('.douban-dom')).toBeNull();
  });
});
