import { describe, expect, it } from 'vitest';
import { escapeHtml, fillPlaceholder } from '../src/core/text';
import { renderPtpDetail } from '../src/sites/ptp/detail';
import { createMediaInfo } from '../src/media/model';

const EVIL = '<img src=x onerror="window.__xss=1">';

describe('escapeHtml', () => {
  it('转义五个 HTML 特殊字符', () => {
    expect(escapeHtml('<a href="x">\'&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });

  it('空值返回空串，非字符串转成字符串', () => {
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(8.5)).toBe('8.5');
    expect(escapeHtml(['张三', '李四'])).toBe('张三,李四');
  });
});

describe('fillPlaceholder', () => {
  it('替换全部同名占位符并转义', () => {
    expect(fillPlaceholder('<a title="{title}">{title}</a>', 'title', 'A "B"'))
      .toBe('<a title="A &quot;B&quot;">A &quot;B&quot;</a>');
  });

  it('值里的 $& 不被当成替换模式', () => {
    expect(fillPlaceholder('[{title}]', 'title', 'Rock $& Roll $1')).toBe('[Rock $&amp; Roll $1]');
  });

  it('不碰其他占位符', () => {
    expect(fillPlaceholder('{link} {stars}', 'link', 'u')).toBe('u {stars}');
  });
});

describe('renderPtpDetail', () => {
  const render = (data) => {
    document.body.innerHTML = `
      <h2 class="page__title">Titanic (1997)</h2>
      <div class="main-column">
        <div><table id="movie-ratings-table"><tr><td>IMDb</td></tr></table></div>
        <div id="synopsis-and-trailer"><div id="synopsis">English synopsis</div></div>
        <div id="movieinfo"></div>
      </div>`;
    renderPtpDetail(createMediaInfo({
      title: '泰坦尼克号',
      summary: '中文简介',
      directors: ['詹姆斯·卡梅隆'],
      genres: ['剧情', '爱情'],
      countries: ['美国'],
      languages: ['英语'],
      runtime: '194分钟',
      aka: ['铁达尼号'],
      rating: 9.5,
      votes: 2000000,
      ratingSource: 'douban',
      ...data,
    }), { link: 'https://movie.douban.com/subject/1292722' });
  };

  it('电影信息面板结构完整：标题栏与正文都在 panel 里', () => {
    render({});
    const panel = document.querySelector('#movieinfo').previousElementSibling;
    expect(panel.className).toBe('panel');
    expect(panel.querySelector('.panel__heading .panel__heading__title').textContent).toBe('电影信息');
    const body = Array.from(panel.children).find(child => child.className === 'panel__body');
    expect(body.children).toHaveLength(6);
    expect(body.lastElementChild.textContent).toBe('又名:  铁达尼号');
    expect(document.querySelector('#synopsis').textContent).toBe('中文简介');
  });

  it('外部数据里的标签按文本显示，不会生成元素', () => {
    render({ title: EVIL, directors: [EVIL], aka: [EVIL] });
    expect(document.querySelectorAll('img[src="x"]')).toHaveLength(0);
    expect(document.querySelector('.page__title a').textContent).toBe(`[${EVIL}] `);
    expect(document.querySelector('.panel__body').textContent).toContain(EVIL);
  });
});
