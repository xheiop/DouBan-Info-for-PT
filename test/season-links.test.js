import { describe, expect, it, vi } from 'vitest';

const resolveSeason = vi.fn();
const renderGenericDetail = vi.fn();
vi.mock('../src/detail/season', () => ({ resolveSeason }));
vi.mock('../src/detail/native', () => ({ renderGenericDetail }));
const { getSiteAdapter } = await import('../src/sites');

const links = { link: 'https://movie.douban.com/subject/1', titleLink: 'https://www.themoviedb.org/tv/9' };

describe('剧集换季后的链接', () => {
  it('换到其他季时，链接都指向那一季的豆瓣条目', async () => {
    resolveSeason.mockResolvedValue({ doubanId: '2', doubanData: { chineseTitle: '第二季' }, switched: true });
    await getSiteAdapter({}).renderDetail({ chineseTitle: '第一季' }, links);
    expect(renderGenericDetail).toHaveBeenLastCalledWith({ chineseTitle: '第二季' }, {
      link: 'https://movie.douban.com/subject/2',
      titleLink: 'https://movie.douban.com/subject/2',
    });
  });

  it('没有换季时沿用入口算好的链接', async () => {
    resolveSeason.mockResolvedValue({ doubanId: '1', doubanData: { chineseTitle: '电影' }, switched: false });
    await getSiteAdapter({}).renderDetail({ chineseTitle: '电影' }, links);
    expect(renderGenericDetail).toHaveBeenLastCalledWith({ chineseTitle: '电影' }, links);
  });
});
