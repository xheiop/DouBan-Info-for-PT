// 快照测试用的最小页面，按各站 YAML 配置里的选择器构造，不是站点的真实存档
// 各站的最小页面：只放配置里选择器会命中的结构
export const PAGES = {
  'alpharatio.cc': `<div><span class="size6">Titanic</span></div>
    <a href="https://www.imdb.com/title/tt0120338/">IMDb</a> <a href="https://www.themoviedb.org/movie/597">TMDB</a>
    <div><span><span class="size4">PLOT</span></span> An English plot. <br></div>`,
  'broadcasthe.net': `<title>Titanic :: BroadcasTheNet</title>
    <div><h2><img id="banner" src="b.jpg"></h2></div><div class="play"></div>
    <table><tr><td>First Aired</td><td>1997-12-19</td></tr>
    <tr><td><b>TVDB Rating</b></td><td>8.0</td></tr></table>
    <a href="https://thetvdb.com/x">TVDB</a>
    <div id="tabs"><ul class="ui-tabs-nav"><li class="ui-tabs-selected ui-state-active"><a href="#log">Log</a></li></ul>
    <div id="log" class="ui-tabs-panel">log</div></div>`,
  'eiga.moi': `<h1 class="meta__title">Titanic (1997)</h1><p class="meta__description">English overview</p>
    <ul><li class="work__rating">IMDb 7.9</li></ul><ul class="meta__ids"><li class="meta__imdb"><a href="https://www.imdb.com/title/tt0120338/">IMDb</a></li></ul>`,
  'beyond-hd.me': `<h1 class="bhd-title-h1"><a class="beta-link-blend">Titanic</a></h1>
    <div class="movie-overview">English overview</div>
    <span class="badge-meta" title="IMDb Rating">7.9</span>
    <span class="badge-meta"><i class="fa-tv-retro"></i>TV</span>`,
  'hd-torrents.org': `<div class="imdbnew2"><a href="https://www.imdb.com/title/tt0120338/">Titanic</a><br>
    <img src="/ratings/7.png" alt="7.9/10">&nbsp;&nbsp;7.9/10<br>
    <strong><font color="black">Votes:</font></strong> 1,234,567<br>
    <font>Plot:</font> An English plot.</div>`,
  'filelist.io': `<div class="cblock-innercontent"><div><a href="https://www.imdb.com/title/tt0120338/"><img src="/imdb.png"></a></div>
    <span><img src="/starbig.png"> 7.9</span>
    <span style="padding-left:25px">English overview</span></div>`,
  'blutopia.cc': `<h1 class="meta__title">Titanic</h1><p class="meta__description">English overview</p>
    <ul><li class="work__rating">7.9</li></ul><ul class="meta__ids"><li class="meta__imdb"><a href="https://www.imdb.com/title/tt0120338/">IMDb</a></li></ul>`,
  'hdbits.org': `<table class="contentlayout"><tr><td><h1>Titanic 1997 1080p BluRay</h1></td></tr></table>
    <table id="imdbinfo"><tr><th><b>Rating:</b></th><td>7.9</td></tr></table>
    <table id="plotcell"><tr><th>Plot</th></tr><tr><td>English plot</td></tr></table>`,
  'hdf.world': `<h2><span dir="ltr">Titanic</span></h2>
    <table id="plotcell"><tr><th>Synopsis</th></tr><tr><td>English synopsis</td></tr></table>
    <div class="torrent_description"><a href="https://en.wikipedia.org/x">Wiki</a></div>
    <div class="db-links-container-details"><a href="https://www.imdb.com/title/tt0120338/">IMDb</a></div>`,
  'iptorrents.com': `<div class="tt">Titanic (1997)<div class="imdb-voters">7.9</div></div>
    <table class="main"><tr><td>Plot</td><td>English plot</td></tr>
    <tr><td><a href="https://www.imdb.com/title/tt0120338/">IMDb</a></td></tr></table>`,
  'hd-space.org': `<table id="imdb"><tr><td class="header"><b><a href="/x">Titanic</a></b></td></tr>
    <tr><td><b>Rating:</b></td><td>7.9</td></tr>
    <tr><td><b>Plot:</b></td><td>English plot</td></tr>
    <tr><td><a href="https://www.imdb.com/title/tt0120338/">IMDb</a></td></tr></table>`,
  'shadowthein.net': `<table class="IMDBtable"><tr><td>Title:</td><td><b>Titanic</b></td></tr>
    <tr><td>Released:</td><td>19 December 1997</td></tr>
    <tr><td>Rating:</td><td>7.9</td></tr>
    <tr><td>Plot:</td><td>English plot</td></tr>
    <tr><td>Link:</td><td><a href="https://www.imdb.com/title/tt0120338/">imdb</a></td></tr></table>`,
};

// 详情页流程用到的其他站点页面
export const DETAIL_PAGES = {
  ptp: `<div class="linkbox"><a class="linkbox__link">[Subscribe]</a></div>
    <h2 class="page__title">Titanic (1997)</h2>
    <div class="main-column"><div><table id="movie-ratings-table"><tr>
      <td style="width:75px"><a class="rating"><img src="i.png"></a></td><td style="width:116px"><span class="rating">7.9</span></td>
    </tr></table></div>
    <div id="synopsis-and-trailer"><div id="synopsis">English</div>
      <span><a id="toggletrailer">(Hide trailer)</a></span><div id="trailer"><iframe src="https://www.youtube.com/embed/abcdefg1234"></iframe></div></div>
    <div id="movieinfo"></div>
    <table id="torrent-table"><tr data-releasegroup="GRP"><td><a class="torrent-info-link">1080p / x264</a></td></tr></table></div>`,
  ant: `<div class="header"><h2>Titanic [1997]</h2></div><div class="main_column">
    <div class="box box_details"></div>
    <div class="torrent_description"><div class="body">English synopsis</div></div>
    <div class="box torrent_ratings"><div class="body"><table><tr><td>TMDb</td><td>7.9</td></tr></table></div></div></div>`,
  tl: `<div id="torrentnameid">The Boys 2019 S04 1080p WEB-DL</div>
    <div class="torrent-info-details"><h3>Titanic</h3></div>
    <div class="torrent-summary"><p>English summary</p></div>
    <div class="imdb-info"><a href="https://www.imdb.com/title/tt0120338/"><img id="imdbImg"></a>
      <span id="tenBaseRating">7.9</span> <span id="numVotes">1,234</span>
      <div id="torrent_imdb_rating">stars</div><div class="mt-10"><form id="rate_torrent"></form></div></div>`,
  kg: '<div class="outer"><h1>Titanic</h1><table><tr><td>torrent info</td></tr></table><img id="site-poster" src="kg.jpg"></div>',
};
// BHD 剧集详情页：种子标题在 .dotborder 的 Name 一行
export const BHD_SERIES_PAGE = `<table class="dotborder"><tr><td>Name</td><td>The Boys 2019 S04 2160p AMZN WEB-DL</td></tr></table>
  <h1 class="bhd-title-h1"><a class="beta-link-blend">The Boys</a></h1>
  <div class="movie-overview">English overview</div>
  <span class="badge-meta" title="IMDb Rating">8.7</span>
  <span class="badge-meta"><i class="fa-tv-retro"></i>TV</span>`;
