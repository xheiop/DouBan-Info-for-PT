// ==UserScript==
// @name            douban-info-for-pt
// @name:en         douban-info-for-pt
// @namespace       https://github.com/techmovie/DouBan-Info-for-PT
// @version         1.12.0
// @author          birdplane
// @description     在PT站电影详情页展示部分中文信息
// @description:en  Display some Chinese information on the PT site movie details page
// @license         MIT
// @source          git@github.com:techmovie/DouBan-Info-for-PT.git
// @downloadURL     https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download/douban-info-for-pt.user.js
// @updateURL       https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download/douban-info-for-pt.meta.js
// @match           *://aither.cc/torrents/*
// @match           *://alpharatio.cc/torrents.php*
// @match           *://anthelion.me/torrents.php*
// @match           *://anthelion.me/requests.php?action=view&id=*
// @match           *://anthelion.me/top10.php*
// @match           *://avistaz.to/torrent/*
// @match           *://beyond-hd.me/torrents
// @match           *://beyond-hd.me/torrents?*
// @match           *://beyond-hd.me/torrents/*
// @match           *://beyond-hd.me/library/title/*
// @match           *://bluebird-hd.org/browse.php*
// @match           *://bluebird-hd.org/details.php*
// @match           *://blutopia.cc/torrents
// @match           *://blutopia.cc/torrents?*
// @match           *://blutopia.cc/torrents/*
// @match           *://broadcasthe.net/torrents.php*
// @match           *://broadcasthe.net/series.php?id=*
// @match           *://eiga.moi/torrents/*
// @match           *://eiga.moi/torrents
// @match           *://eiga.moi/torrents?*
// @match           *://filelist.io/browse.php*
// @match           *://filelist.io/details.php?id=*
// @match           *://hd-space.org/index.php?page=torrents*
// @match           *://hd-space.org/index.php?page=torrent-details*
// @match           *://hd-torrents.org/torrents.php*
// @match           *://hd-torrents.org/details.php?id=*
// @match           *://hdbits.org/browse.php*
// @match           *://hdbits.org/details.php?id=*
// @match           *://hdbits.org/requests/show_request?id=*
// @match           *://hdf.world/torrents.php*
// @match           *://iptorrents.com/torrent.php?id=*
// @match           *://www.iptorrents.com/torrent.php?id=*
// @match           *://iptorrents.com/t
// @match           *://iptorrents.com/t?*
// @match           *://www.iptorrents.com/t
// @match           *://www.iptorrents.com/t?*
// @match           *://karagarga.in/details.php?id=*
// @match           *://passthepopcorn.me/
// @match           *://passthepopcorn.me/?*
// @match           *://passthepopcorn.me/index.php*
// @match           *://passthepopcorn.me/torrents.php*
// @match           *://passthepopcorn.me/torrents.php?id=*
// @match           *://passthepopcorn.me/requests.php?action=view&id=*
// @match           *://passthepopcorn.me/top10.php*
// @match           *://privatehd.to/torrent/*
// @match           *://secret-cinema.pw/torrents.php?id=*
// @match           *://shadowthein.net/browse.php*
// @match           *://shadowthein.net/details.php?id=*
// @match           *://www.torrentleech.org/torrent/*
// @match           *://www.torrentleech.org/torrents/browse*
// @require         https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js
// @connect         movie.douban.com
// @connect         www.douban.com
// @connect         api.douban.com
// @connect         *.doubanio.com
// @connect         api.themoviedb.org
// @connect         www.omdbapi.com
// @grant           GM_addStyle
// @grant           GM_deleteValue
// @grant           GM_getValue
// @grant           GM_listValues
// @grant           GM_openInTab
// @grant           GM_registerMenuCommand
// @grant           GM_setValue
// @grant           GM_xmlhttpRequest
// ==/UserScript==

(g=>{if(typeof GM_addStyle=="function"){GM_addStyle(g);return}const t=document.createElement("style");t.textContent=g,document.head.append(t)})(' .col-container .fix-col,.ll{float:left}#douban-wrapper #content{background-image:url(data:image/png;base64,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);background-repeat:no-repeat;height:325px;min-height:auto;padding:10px;width:750px}#douban-wrapper #content h1{font-size:20px}#douban-wrapper #content .grid{border-radius:9px;height:325px;width:750px}#douban-wrapper #content .grid .grid-col1{width:225px}#douban-wrapper #content .grid .grid-col2{height:277px;overflow:hidden;padding:24px 18px;width:254px}#douban-wrapper #content .grid .grid-col3{height:100%;width:18px}#douban-wrapper #content .grid .grid-col4{font-size:14px;padding:27px 14px 0 12px;width:190px}#douban-wrapper #content .picture-douban-wrapper{background-position:50%;background-size:cover;border-bottom-left-radius:9px;border-top-left-radius:9px;height:325px;width:225px}#douban-wrapper #content .main-title h1,#douban-wrapper #content .sub-title h2{display:-webkit-box;-webkit-line-clamp:2;line-height:1.2;max-height:2.5em;overflow:hidden;word-break:break-all;-webkit-box-orient:vertical}#douban-wrapper #content .main-title h1{color:#000;font-size:30px;font-weight:500}#douban-wrapper #content .sub-title{margin-top:9px}#douban-wrapper #content .sub-title h2{color:#adadad;font-size:18px;font-weight:400}#douban-wrapper #content .baseinfo{color:#000;display:-webkit-box;font-size:16px;font-weight:400;letter-spacing:1px;-webkit-line-clamp:5;line-height:25px;margin-top:18px;overflow:hidden;word-break:break-all;-webkit-box-orient:vertical}#douban-wrapper #content .line-wrap{background-image:url(data:image/png;base64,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);background-size:contain;height:100%;position:relative;width:18px}#douban-wrapper #content .douban-icon{font-size:0}#douban-wrapper #content .douban-icon>span{border:1px solid #41be57;display:inline-block;font-size:14px;text-align:center}#douban-wrapper #content .douban-icon .icon-pt1{background-color:#41be57;border-bottom-left-radius:4px;border-top-left-radius:4px;color:#fff;height:24px;line-height:24px;width:24px}#douban-wrapper #content .douban-icon .icon-pt2{background:#fff;border-bottom-right-radius:4px;border-top-right-radius:4px;color:#3ba94d;height:24px;line-height:24px;width:69px}#douban-wrapper #content .score-container .rating_self{clear:none;margin-top:15px;overflow:hidden}#douban-wrapper #content .score-container .rating_self .rating_num{color:#000;font-size:48px;font-weight:400;line-height:1;padding:0}#douban-wrapper #content .score-container .rating_self .rating_right{float:left;padding-left:10px;padding-top:5px}#douban-wrapper #content .score-container .rating_self .rating_right .ll{float:none}#douban-wrapper #content .score-container .rating_self .rating_right .rating_sum{color:#3b3b3b}#douban-wrapper #content .score-container .rating_self .rating_right .rating_sum .rating_people,#douban-wrapper #content .score-container .rating_self .rating_right .rating_sum .rating_people:hover,#douban-wrapper #content .score-container .rating_self .rating_right .rating_sum .rating_people:link,#douban-wrapper #content .score-container .rating_self .rating_right .rating_sum .rating_people:visited{background:none;color:#3b3b3b}#douban-wrapper #content .score-container .ratings-on-weight{margin-top:10px;min-height:1px}#douban-wrapper #content .score-container .ratings-on-weight .item{line-height:1.5}#douban-wrapper #content .score-container .ratings-on-weight .item .starstop{color:#3b3b3b;float:none;margin-right:0}#douban-wrapper #content .score-container .ratings-on-weight .item>div,#douban-wrapper #content .score-container .ratings-on-weight .item>span{display:inline-block}#douban-wrapper #content .score-container .ratings-on-weight .item .power{background:#faa032;border-radius:3px;height:6px;vertical-align:middle}#douban-wrapper #content .bottom-row{align-items:center;display:flex;justify-content:space-between}#douban-wrapper #content .bottom-row .rating-betterthan{color:#1c1c1c;font-size:14px;line-height:21px;width:117px}#douban-wrapper #content .bottom-row .rating-betterthan .number{color:#41be57;font-size:14px}#douban-wrapper #content .bottom-row .qr-code{height:64px;overflow:hidden;width:64px}#douban-wrapper #content .bottom-row .qr-code img{height:100%;width:100%}.contentlayout.douban-info{display:flex;justify-content:space-around}.contentlayout.douban-info .detail{flex:1}.detail .title{font-size:26px;font-weight:600;margin-bottom:20px}.detail .title a{text-decoration:none}.movie-detail{display:flex;justify-content:space-between}.movie-detail .synopsis{width:60%}.movie-detail .movieinfo{margin-right:20px;max-width:30%}.icon-pt1{font-size:14px;display:inline-block;text-align:center;border:1px solid #41be57;background-color:#41be57;color:#fff;border-top-left-radius:4px;border-bottom-left-radius:4px;width:24px;height:24px;line-height:24px}.ant .icon-pt1{border-radius:4px}.icon-pt2{display:inline-block;text-align:center;border:1px solid #41be57;color:#3ba94d;background:#fff;border-top-right-radius:4px;border-bottom-right-radius:4px;width:69px;height:24px;line-height:24px;font-size:14px}.douban-dom{display:flex;cursor:pointer}.douban-dom{text-align:left}#douban-wrapper *{box-sizing:content-box}#douban-wrapper .clearfix:after{content:".";display:block;height:0;clear:both;visibility:hidden}#douban-wrapper .clearfix{zoom:1;display:inline-block;_height:1px}#douban-wrapper .clearfix{height:1%}#douban-wrapper .clearfix{display:block}#douban-wrapper .rating_per{color:#111}#douban-wrapper .grid{overflow:initial}.content-rounded #douban-wrapper div{margin-left:0}#douban-wrapper #content .douban-icon .icon-pt1{background-image:none}#douban-wrapper h2,#douban-wrapper h1{border:none;background-image:none;background-color:transparent;text-shadow:none;padding:0;margin:0;line-height:normal}#douban-wrapper .grid-col5{font-size:14px;padding:27px 14px 0 12px;width:190px;overflow-y:auto;height:277px;width:calc(100% - 795px)}.bigstar50:after{width:100%}.bigstar45:after{width:90%}.bigstar40:after{width:80%}.bigstar35:after{width:70%}.bigstar30:after{width:60%}.bigstar25:after{width:50%}.bigstar20:after{width:40%}.bigstar15:after{width:30%}.bigstar10:after{width:20%}.bigstar05:after{width:10%}.bigstar00:after{width:0}.bigstar00,.bigstar05,.bigstar10,.bigstar15,.bigstar20,.bigstar25,.bigstar30,.bigstar35,.bigstar40,.bigstar45,.bigstar50{background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PHBhdGggZmlsbC1vcGFjaXR5PSIuMTIiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0ibTUuNDg2LjU0IDEuMDAzIDIuNTY0YS4zMS4zMSAwIDAgMCAuMjcyLjE5OGwyLjc0OC4xNjJhLjUyMS41MjEgMCAwIDEgLjMuOTI0TDcuNjgxIDYuMTMzYS4zMS4zMSAwIDAgMC0uMTA0LjMyMWwuNjk1IDIuNjY0YS41MjEuNTIxIDAgMCAxLS43ODUuNTdMNS4xNjkgOC4yMDVhLjMxLjMxIDAgMCAwLS4zMzggMEwyLjUxMyA5LjY5YS41MjEuNTIxIDAgMCAxLS43ODUtLjU3bC42OTUtMi42NjVhLjMxLjMxIDAgMCAwLS4xMDQtLjMyTC4xOSA0LjM4N2EuNTIxLjUyMSAwIDAgMSAuMy0uOTI0bDIuNzQ4LS4xNjJhLjMxLjMxIDAgMCAwIC4yNzItLjE5OEw0LjUxNC41NGEuNTIxLjUyMSAwIDAgMSAuOTcyIDAiLz48L3N2Zz4=);background-repeat:repeat-x;background-size:auto 100%;height:15px;margin:1px 0 5px;overflow:hidden;position:relative;width:75px}.bigstar00:after,.bigstar05:after,.bigstar10:after,.bigstar15:after,.bigstar20:after,.bigstar25:after,.bigstar30:after,.bigstar35:after,.bigstar40:after,.bigstar45:after,.bigstar50:after{background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PHBhdGggZmlsbD0iI2Y5MCIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJtNS40ODYuNTQgMS4wMDMgMi41NjRhLjMxLjMxIDAgMCAwIC4yNzIuMTk4bDIuNzQ4LjE2MmEuNTIxLjUyMSAwIDAgMSAuMy45MjRMNy42ODEgNi4xMzNhLjMxLjMxIDAgMCAwLS4xMDQuMzIxbC42OTUgMi42NjRhLjUyMS41MjEgMCAwIDEtLjc4NS41N0w1LjE2OSA4LjIwNWEuMzEuMzEgMCAwIDAtLjMzOCAwTDIuNTEzIDkuNjlhLjUyMS41MjEgMCAwIDEtLjc4NS0uNTdsLjY5NS0yLjY2NWEuMzEuMzEgMCAwIDAtLjEwNC0uMzJMLjE5IDQuMzg3YS41MjEuNTIxIDAgMCAxIC4zLS45MjRsMi43NDgtLjE2MmEuMzEuMzEgMCAwIDAgLjI3Mi0uMTk4TDQuNTE0LjU0YS41MjEuNTIxIDAgMCAxIC45NzIgMCIvPjwvc3ZnPg==);background-repeat:repeat-x;background-size:auto 100%;content:"";height:100%;left:0;position:absolute;top:0}.bigstar00+span.rating_num,.bigstar05+span.rating_num,.bigstar10+span.rating_num,.bigstar15+span.rating_num,.bigstar20+span.rating_num,.bigstar25+span.rating_num,.bigstar30+span.rating_num,.bigstar35+span.rating_num,.bigstar40+span.rating_num,.bigstar45+span.rating_num,.bigstar50+span.rating_num{font-size:16px;line-height:1}#douban-wrapper .summary{padding-top:10px;color:#000;line-height:25px;letter-spacing:1px;word-break:break-all;font-weight:400}#douban-wrapper{width:100%!important}.douban-dom>div{width:100%}#douban-wrapper #content{background-image:none!important;background:#fff;padding:0!important;width:calc(100% - 20px)!important}#douban-wrapper #content .grid{width:100%!important}.bhd #douban-wrapper ::-webkit-scrollbar-track{background-color:#fff}.bhd #douban-wrapper ::-webkit-scrollbar-thumb{background-color:#ddd}.btn #douban-wrapper .grid-col1,.hdb #douban-wrapper .grid-col1,.hdt #douban-wrapper .grid-col1,.sc #douban-wrapper .grid-col1,.bb #douban-wrapper .grid-col1{display:none}.btn #douban-wrapper .grid-col5,.hdt #douban-wrapper .grid-col5,.hdb #douban-wrapper .grid-col5,.sc #douban-wrapper .grid-col5,.bb #douban-wrapper .grid-col5{width:calc(100% - 570px)}.douban-title-blu{color:#2196f3;font-size:inherit;font-weight:700;margin-left:8px;white-space:nowrap}.douban-title-hdb{margin-left:6px}.douban-title-line{margin:5px 0;font:700 16px tahoma,helvetica,sans-serif;text-align:center;color:#fff}.douban-title-line .douban-title-link{color:#fff;text-decoration:none}.douban-title-line .douban-title-link:hover{text-decoration:underline}.douban-summary-tab-text{line-height:1.6}.douban-title-bhd{margin-left:5px}.douban-rating-group{float:right;max-width:100%;display:flex;flex-direction:column;align-items:flex-start;row-gap:6px}.cblock-innercontent span:has(img[src*=starbig]){font-size:13px!important;white-space:nowrap}.cblock-innercontent span:has(img[src*="date.png"]){white-space:nowrap}[data-douban-list-site=BHD] .douban-list-title{margin-top:6px}.douban-list-title{display:block;text-align:left}.douban-list-title-box{display:flex;flex-direction:column;align-items:flex-start}[data-douban-list-page] .librarydiv:not(.douban-list-popup){display:none!important}[data-douban-list-page]:not([data-douban-list-site=HDF]) #overDiv,[data-douban-list-page]:not([data-douban-list-site=HDF]) .tooltip{display:none!important}[data-douban-list-page][data-douban-list-site=HDB] .browse_imdb_poster,[data-douban-list-page][data-douban-list-site=IPT] #torrents a.hv .tTip{display:none!important}.douban-card-inner .douban-card-head{height:30px;box-sizing:border-box;padding:0 10px;display:flex;align-items:center;background:var(--torrent-card-head-bg, #1c1c1c);border-bottom:1px solid #3c3c3c}.douban-card-inner .douban-card-rating{color:#fff;font-size:12px;font-weight:700}.douban-card-inner .douban-card-rating--none{color:#878787;font-weight:400}.douban-card-inner .douban-card-star{color:#ffb800;margin-right:4px}.douban-card-inner .douban-card-body{display:flex;align-items:flex-start;gap:12px;box-sizing:border-box;height:calc(100% - 30px);padding:10px}.douban-card-inner .douban-card-poster-cell{flex:0 0 120px;width:120px}.douban-card-inner .douban-card-info{flex:1;min-width:0;text-align:left}.douban-card-inner .douban-card-title-line{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}.douban-card-inner .douban-card-title{color:#fff;font-size:16px;font-weight:700}.douban-card-inner .douban-card-title:hover{color:var(--color-light-blue, #42a5f5)}.douban-card-inner .douban-card-year{color:#878787;font-size:13px}.douban-card-inner .douban-card-rule{height:1px;margin:8px 0;background:#3c3c3c}.douban-card-inner .douban-card-summary{max-height:118px;overflow-y:auto;color:#ddd;font-size:13px;text-align:left}.douban-card-inner .douban-card-countries{margin-top:8px;color:#878787;font-size:12px}.douban-card-inner .douban-card-sep{margin:auto 6px}.douban-card-inner .douban-card-genres{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px}.douban-card-inner .douban-card-genre{padding:2px 10px;border-radius:9999px;background:rgba(255,255,255,.1);color:#eee;font-size:12px}.douban-ant-title{display:block;text-align:left}#top10 .top10title{height:auto!important;min-height:70px!important;overflow:visible!important}.douban-ant-top10-title{display:block;margin-top:4px}.top10ratings .top10douban{width:16px!important;height:16px!important;vertical-align:middle} ');

(function ($) {
  'use strict';

  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  const PT_SITE = { "aither.cc": { "url": "https://aither.cc", "host": "aither.cc", "siteName": "Aither", "poster": "#meta-poster", "imdb": '.badge-user a[href*="imdb.com/title"]:nth-child(1)', "insertDomSelector": ".torrent-buttons", "doubanContainerDom": '<div class="movie-wrapper"><div class="movie-overlay" style="background-color: rgba(81, 51, 40, 0.75);"></div><div class="douban-dom" style="position: relative;z-index: 2;"></div></div>' }, "alpharatio.cc": { "url": "https://alpharatio.cc", "host": "alpharatio.cc", "siteName": "AR", "imdb": 'a[href*="imdb.com/title"]', "titleDom": "span.size6", "addTitleAfter": "span.size6", "addTitleHtml": '<br><a class="douban-title-link douban-title-ar" style="color:#008000;" href="{link}" target="_blank" rel="noreferrer" title="{title}"><span class="size6">{title}</span></a>', "replaceOverviewLabel": "PLOT", "addLinkButtonAfter": 'a[href*="themoviedb.org"]', "addLinkButtonHtml": ' <a rel="noreferrer" target="_blank" href="{link}"><img class="scale_image" src="data:image/png;base64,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" alt="Douban" title="Douban"></a>', "imdbRating": { "layout": "none" }, "listPage": { "path": "^/torrents\\.php$", "excludeQuery": "[?&]id=", "titleLink": 'a[href*="torrentid="]', "row": "tr.torrent", "idPattern": ["[?&]torrentid=(\\d+)", "[?&]id=(\\d+)"], "imdbTagPattern": "taglist=(tt\\d+)", "popupTheme": "card" } }, "anthelion.me": { "url": "https://anthelion.me", "host": "anthelion.me", "siteName": "ANT", "adapter": "ant", "siteType": "gazelle", "imdb": { "request": '.layout a[href*="imdb.com/title"]:first', "torrent": '.torrent_ratings a[href*="imdb.com/title"]:first' }, "listPage": { "path": "^/torrents\\.php$", "excludeQuery": "[?&]id=", "titleLink": '.group_info > a[href*="torrents.php?id="]', "row": "tr.group", "idPattern": "torrents\\.php\\?id=(\\d+)", "titleYear": "bracket", "popupTheme": "card" }, "top10": { "path": "^/top10\\.php$", "layout": "ant", "titleLink": '.top10title a[href*="torrents.php?id="]', "row": "td.top10main", "idPattern": "torrents\\.php\\?id=(\\d+)", "posterLink": ".top10posterwrapper > a", "posterImg": "img.top10poster", "preferNativePoster": true, "titleYear": "bracket", "popupTheme": "card", "popupWidth": 380 } }, "avistaz.to": { "url": "https://avistaz.to", "host": "avistaz.to", "siteName": "AvistaZ", "imdb": '.movie-details .badge-extra a[href*="imdb.com/title"]:first', "titleDom": ".title .torrent-filename", "poster": ".movie-poster img", "insertDomSelector": ".movie-poster", "doubanContainerDom": '<div class="douban-dom" style="justify-content: flex-start;"></div>' }, "beyond-hd.me": { "url": "https://beyond-hd.me", "host": "beyond-hd.me", "siteName": "BHD", "imdb": '.movie-details a[href*="imdb.com/title"]:nth-child(1)', "titleDom": ".dotborder td:contains(Name) + td", "addTitleAfter": "h1.bhd-title-h1 a.beta-link-blend", "addTitleHtml": '<a class="douban-title-link douban-title-bhd" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": ".movie-overview", "replaceRating": '.badge-meta[title="IMDb Rating"]', "replaceRatingHtml": '<span class="badge-meta" title="豆瓣评分"><a rel="noreferrer" href="{link}" target="_blank"><span class="movie-rating-stars"><span class="douban-badge-icon">豆</span></span> {score}</a></span>', "imdbRating": { "layout": "badge", "target": '.badge-meta[title="IMDb Rating"] a' }, "addLinkButtonAfter": ".badge-meta:has(.fa-tv-retro)", "addLinkButtonHtml": '<span class="badge-meta"><a rel="noreferrer" href="{link}" title="Douban" target="_blank" class="beta-link-blend"> DOUBAN</a></span>', "addDarkLinkButtonAfter": ".badge-meta:has(.fa-tv-retro)", "addDarkLinkButtonHtml": '<span class="badge-meta class-base"><span class="class-base">DOUBAN</span></span>', "listPage": { "path": "^/torrents/?$", "titleLink": "a.torrent-name" } }, "bluebird-hd.org": { "url": "https://bluebird-hd.org", "host": "bluebird-hd.org", "siteName": "BlueBird", "adapter": "bluebird", "imdb": 'a[href*="imdb.com/title/"]', "titleDom": ".share42init", "imdbRating": { "layout": "none" }, "listPage": { "path": "^/browse\\.php$", "titleLink": 'td[valign="top"] > table > tbody > tr > td > a[href*="details.php?id="][href*="hit=1"]', "row": 'td[valign="top"]', "idPattern": "details\\.php\\?id=(\\d+)", "popupTheme": "card", "titleLinkTo": "site", "titleStyleFrom": "span", "ratingAfter": 'a[href*="imdb.com/title/"]' } }, "blutopia.cc": { "url": "https://blutopia.cc", "host": "blutopia.cc", "siteName": "BLU", "imdb": '.meta__imdb a[href*="imdb.com/title"]:nth-child(1)', "titleDom": ".torrent__name", "addTitleInside": "h1.meta__title", "addTitleHtml": '<a class="douban-title-link douban-title-blu" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": "p.meta__description", "replaceRating": "li.work__rating", "replaceRatingHtml": '<li class="work__rating"><a href="{link}" target="_blank" rel="noreferrer" title="豆瓣评分 {votes}人评价"><span class="work__rating-text">豆瓣 {score}</span></a></li>', "addLinkButtonAfter": "ul.meta__ids li.meta__imdb", "addLinkButtonHtml": '<li class="meta__douban"><a class="meta-id-tag" href="{link}" title="Douban" target="_blank" rel="noreferrer"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAARCAYAAACilZ5PAAAEHElEQVR42s2Wy29VVRTGf2uffe7j9N5a+uZRCgJpMLUVkdAUhCYycuCMARP/AU30HzBiYkIiE00U49DEGF8JAxONAyOIaGKICgIRMbQX5EJf3F7u+55z9nLQYhwg9Bg17GRnD85e63z723t96xMOHvTGpq4dFl9eUKcdOAQQHqyhGFSM1DTUN86dGDrsjT+fP2zz/kuu6dLovw9a/iadJPuNoAiOtM3bff3rS8ijb020xeDhkCTZjJh7fne6nDB0IdZYjBhEhNjFqCpOHZ7xEARFV8u7YlB1xFYMPpqMZ6eORti4556MnyF0If1BH7eaJWrtGqELyafyWM+SsRmq7Sqhi0gZf3Xgl08pYjB2JWJVsEWEZtRipGcrh0YP0orbyF0iU16Kd396n5mlAs+OH+LS4mUuLf7G/uE9bOvZwpnij6S8NKqOjy8eR1WTvniVsWMTiaKcOjr8gN6gh1bcxv8LWwKELiLrZ5kuzTA5tJs9GyewxuIbn7RN83v5Ohk/TegierLdnCp8y2eXvyCXyuHUrRqHTVps1niUmmWCVMCLE88xW53DMwYFVJXeoIejp1+nHjaYLhXoznZTbpXpC3oZyPVTDWvM1xcpVorkUjkuzv+CNTYx6za5LoGqY21ukFJjiVdPvUZXqhMFamGdI0+9TF/Qy43KLP25PnYMjmGM4cqtaXzj49SRT+fY1bmTjQ9tYLY2x/VKMbFa2X8qc7HGrMsPsn94L93ZNSjK7WaF3qCXWB3WWBbrizTjFqVqCYcSuYjIRRgxLDXL5FIdlJtlrNj/AbhC2maYLhX4ee4Ce4YmmF6aQRC2bxjh7Ox5ipUbZP0M1ys3WagvUKzcJPCzBH6WcrOM7/m0ouX6KJSvISIrd7n6YZLjVkCZrc7y0fnj5NN53jv7AW9+/w5GDF9Nn2S+tkAravNI7wiPr32MXet3smXNZmar8wzk+tnWvZXJod2MDmxnfGCUdtxeAf8fMu7U0ZXpYlPXMPWwjhFhatM+glTAtp4t1MM644OjlFsVzhR/4MLcJF8XTvPEuh3UwxrPjDxNoXyVb65+h2c8vrxykrX5QSIXJevIY8cm3Gp13IihFtY4sHmKJ4f30o5bRC7CMx6BHxC7mEbUpMMP+PTXz0l7KTZ1DeNQZkoFMjbNgYenWKjfInIRxepNPjz/CZ2pTmKNE128jL09oUme1502HroI0JVmBs7FiAhGlqXRikc+naMRNsn4GZpRkzCOcOrI2DRZP4sVj3Lr9n3tw11AYNURJvEqiuIbn5SXuu++etjAiKGxsqZtCkFw6qi1ayiKJ16yAlvxKsaIHrEd1iQxWMqySbrXVNU/mbyz3jFXAJ54yWVQENthjRE94s0Gk6f61i0Z8WUHrBiuB9WPe1J1DXf03ImNr/wBwjPs2VghyRoAAAAASUVORK5CYII=" alt="Douban" title="Douban"></a></li>', "imdbRating": { "layout": "none" }, "listPage": { "path": "^/torrents/?$", "titleLink": "a.torrent-search--list__name", "popupTheme": "card" } }, "broadcasthe.net": { "url": "https://broadcasthe.net", "host": "broadcasthe.net", "siteName": "BTN", "imdb": '.stats td a[href*="imdb.com/title"]', "titleDom": "h2:first", "addTitleLineAfter": "img#banner", "addTitleLineHtml": '<div class="douban-title-line"><a class="douban-title-link" target="_blank" rel="noreferrer" href="{link}" title="{title}">{title} {nativeTitle}</a></div>', "addSummaryTab": "#tabs", "addSummaryTabIcon": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARCAYAAAA7bUf6AAACh0lEQVR42o2SvWvUWRSGn3M//CVjSCaChQbNLCqioCgoxhhxkXW3EHYLS/0TVKx2RVAQKzuLmNJOEBEVwRQGxUYk6ILFqohhk4iLC4lhNJmZ/D7uPRYmE+Mg+sLlVuflfc95BGDHpT2btGQuqfIzgXZQ4ZsSxdIQ4aHU46lnp0Zfy87Bvo3By4hNbCXWA4ryPQmCKVlCGiZsrodMFAZtYivFXJ5nIeNHlIaUfC7PXWIrURh0EQ5KI+p8TP25A6cZWL+XqBEjpmVYNSJieDH1kj/vnfWhHjTCQSeCB4ga6e1aR6W8/oeSLJQWEbxsH+pTQSi0oDPppCvpJA85kdgybMTgjWc2naWafsCJQ1EcgKIkdgXvZt+xb90eft98mDaXYI0DFBBCLJgvUu68usuN57dZVeqmiAHgs8lSZ2Xr6i3s7+3n1fRrFEVEUFUEYXfPJsZm/kW5tSzhchOULGTkMefw1SNU04+0uzYaxTzlpJOXJ/4mC1kLBu7r3s44vPEMH7tJEQP1vE7Jl3DG4o3HGde6qy+reOMZr04y+t9TpmrTqEZ2rd2JamSqNs3o2yeMVyfxxqO6lEa2D/XplyRmIcMaS6Xcy4bun7j46wX+uneW8eokk9U3pCElccm3TYwYalmNgd5+rvwx1BL7zP3zXPvnBuW2LsLCZQBk2+W+TAQHyCJ0K32JA5UBvPUIn68TUR69ecz7+gzOuMXlqiqFM/DAlNxvxVyRi8EbMdTyOtef32oysviv9KWmgUZy1+F8rBUPnFGOhzSMuA5bCfXQrNXdVl7ItqQYY/O8rsP6kIYJqxy3/w+/nVnzS8+wGjYg0rNAsSiK6vLXxMlKg6gjphGPPjs5OvYJRYI+gaJ9V4UAAAAASUVORK5CYII=", "replaceRating": 'tr:has(b:contains("TVDB Rating"))', "replaceRatingHtml": "<tr><td><b>DouBan Rating:</b></td><td>{score}</td></tr>", "replaceRatingPosition": "after", "addLinkButtonAfter": 'a[href*="thetvdb.com"]', "addLinkButtonHtml": ' <a target="_blank" rel="noreferrer" href="{link}"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACT0lEQVR42oWTv2sUQRzFP9/Z2du93J5GLRJJkAO1sfAHCElnlIhgJSgICpapQkgriGCaWFrE/Aci2AgKQUkTRYSgSGwkqGDQRM4faDTn7d3uzn4tjpy5GPTBNDNvHu99540AHL4xsF+7zA2QIXEUAWFrqHrEoHNSz8cXxuffyJGpwX3Ol1kbeJV4LSbXnH9BxFAsF3FNt+SletLmolM2sJXGWjPtLff4kV9Ct7CwvtdwTT7+qKZBuVBxWTplVcyJZi3RbWHk3z1/m+3hNv6H07fO+u++L2nghSesCL6IkOUZi19fs7O4A6cO2eRBUTzxyPKMOG1gxAiivhycHlQBnOZkuWPP9n4CG6CabwiiiBiaWZMPP5cxYrBiURS7ns8aS+JSJo5fYaD/6JbW55efc+nuCKEf4tQBtATW4dRRDiKerbxg4tEk3WE3AKuNVa4eu0w5iHDqULR9x24edetQEaRNXJ+Htggd6BAwxlBLfjHQd5R7F+78HWHlOcaYzl4cnB7UPzVTess9lIMyjSTm6tBlACbmJgn9kLWkRrX2qeOFOgQ84/Gp9pnrw9c4d+AMRb8IQJzGPH7/lJH7Y+wKu3Eb2mpVSUWwgKgqUaHEqy+LzC09IXEJAvhegYXqS7psuHEEqkomh24OPjAleyqrZamYVqnqSZ3EpYhIm2mNR1SIUBTNSW1k/fxX9tAaZdQ13ayNvIqrO1SVUqFEJJuaqNr+aDbyfNd0S54y6lVnlr/tHu6bUcNeRPpQrKKiqnSslnnFk5hcZ02cX1wYm3/7G0f0F7GPR+eKAAAAAElFTkSuQmCC" border="0" width="16" height="16" alt="Douban" title="Douban"></a>', "listPage": { "path": "^/torrents\\.php$", "excludeQuery": "[?&]id=", "titleLink": 'a[title="View Torrent"]', "row": "tr.torrent", "idPattern": ["[?&]torrentid=(\\d+)", "[?&]id=(\\d+)"], "releaseName": "div.nobr span[title]", "popupTheme": "card" } }, "eiga.moi": { "url": "https://eiga.moi", "host": "eiga.moi", "siteName": "ACM", "imdb": '.meta__imdb a[href*="imdb.com/title"]:nth-child(1)', "titleDom": ".torrent__name", "addTitleInside": "h1.meta__title", "addTitleHtml": '<a class="douban-title-link douban-title-acm" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": "p.meta__description", "replaceRating": "li.work__rating", "replaceRatingHtml": '<li class="work__rating"><a href="{link}" target="_blank" rel="noreferrer" title="豆瓣评分 {votes}人评价"><span class="work__rating-text">豆瓣 {score}</span></a></li>', "addLinkButtonAfter": "ul.meta__ids li.meta__imdb", "addLinkButtonHtml": '<li class="meta__douban"><a class="meta-id-tag" href="{link}" title="Douban" target="_blank" rel="noreferrer"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAARCAYAAACilZ5PAAAEHElEQVR42s2Wy29VVRTGf2uffe7j9N5a+uZRCgJpMLUVkdAUhCYycuCMARP/AU30HzBiYkIiE00U49DEGF8JAxONAyOIaGKICgIRMbQX5EJf3F7u+55z9nLQYhwg9Bg17GRnD85e63z723t96xMOHvTGpq4dFl9eUKcdOAQQHqyhGFSM1DTUN86dGDrsjT+fP2zz/kuu6dLovw9a/iadJPuNoAiOtM3bff3rS8ijb020xeDhkCTZjJh7fne6nDB0IdZYjBhEhNjFqCpOHZ7xEARFV8u7YlB1xFYMPpqMZ6eORti4556MnyF0If1BH7eaJWrtGqELyafyWM+SsRmq7Sqhi0gZf3Xgl08pYjB2JWJVsEWEZtRipGcrh0YP0orbyF0iU16Kd396n5mlAs+OH+LS4mUuLf7G/uE9bOvZwpnij6S8NKqOjy8eR1WTvniVsWMTiaKcOjr8gN6gh1bcxv8LWwKELiLrZ5kuzTA5tJs9GyewxuIbn7RN83v5Ohk/TegierLdnCp8y2eXvyCXyuHUrRqHTVps1niUmmWCVMCLE88xW53DMwYFVJXeoIejp1+nHjaYLhXoznZTbpXpC3oZyPVTDWvM1xcpVorkUjkuzv+CNTYx6za5LoGqY21ukFJjiVdPvUZXqhMFamGdI0+9TF/Qy43KLP25PnYMjmGM4cqtaXzj49SRT+fY1bmTjQ9tYLY2x/VKMbFa2X8qc7HGrMsPsn94L93ZNSjK7WaF3qCXWB3WWBbrizTjFqVqCYcSuYjIRRgxLDXL5FIdlJtlrNj/AbhC2maYLhX4ee4Ce4YmmF6aQRC2bxjh7Ox5ipUbZP0M1ys3WagvUKzcJPCzBH6WcrOM7/m0ouX6KJSvISIrd7n6YZLjVkCZrc7y0fnj5NN53jv7AW9+/w5GDF9Nn2S+tkAravNI7wiPr32MXet3smXNZmar8wzk+tnWvZXJod2MDmxnfGCUdtxeAf8fMu7U0ZXpYlPXMPWwjhFhatM+glTAtp4t1MM644OjlFsVzhR/4MLcJF8XTvPEuh3UwxrPjDxNoXyVb65+h2c8vrxykrX5QSIXJevIY8cm3Gp13IihFtY4sHmKJ4f30o5bRC7CMx6BHxC7mEbUpMMP+PTXz0l7KTZ1DeNQZkoFMjbNgYenWKjfInIRxepNPjz/CZ2pTmKNE128jL09oUme1502HroI0JVmBs7FiAhGlqXRikc+naMRNsn4GZpRkzCOcOrI2DRZP4sVj3Lr9n3tw11AYNURJvEqiuIbn5SXuu++etjAiKGxsqZtCkFw6qi1ayiKJ16yAlvxKsaIHrEd1iQxWMqySbrXVNU/mbyz3jFXAJ54yWVQENthjRE94s0Gk6f61i0Z8WUHrBiuB9WPe1J1DXf03ImNr/wBwjPs2VghyRoAAAAASUVORK5CYII="></a></li>', "imdbRating": { "layout": "none" }, "listPage": { "path": "^/torrents/?$", "titleLink": "a.torrent-search--list__name", "popupTheme": "card" } }, "filelist.io": { "url": "https://filelist.io", "host": "filelist.io", "siteName": "FL", "imdb": '.cblock-innercontent div a[href*="imdb.com/title"]:first', "titleDom": ".cblock-header h4", "addTitleBefore": '.cblock-innercontent span[style*="padding-left:25px"]', "addTitleHtml": '<a class="douban-title-link douban-title-fl" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": '.cblock-innercontent span[style*="padding-left:25px"]', "replaceRating": '.cblock-innercontent span:has(img[src*="starbig"])', "replaceRatingPosition": "before", "ratingSourceLabel": "IMDb", "replaceRatingHtml": '<span style="font-size:18px;float:right;margin-right:12px;"><img src="/styles/images/starbig.png" alt="豆瓣评分" style="position:relative;bottom:2px;"> 豆瓣 {score}</span>', "addLinkButtonAfter": '.cblock-innercontent a:has(img[src*="imdb.png"])', "addLinkButtonHtml": ' <a href="{link}" target="_blank" rel="noreferrer"><img src="data:image/png;base64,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" alt="Douban" title="Douban"></a>', "imdbRating": { "layout": "none" }, "listPage": { "path": "^/browse\\.php$", "titleLink": '.torrentrow a[href*="details.php?id="]', "row": "div.torrentrow", "idPattern": "[?&]id=(\\d+)", "titleAttr": "title", "popupTheme": "card" } }, "hd-space.org": { "url": "https://hd-space.org", "host": "hd-space.org", "siteName": "HDS", "imdb": '#imdb a[href*="imdb.com/title"]', "titleDom": "#imdb td.header a", "addTitleInside": "#imdb td.header b a", "addTitleHtml": '<a class="douban-title-link" style="color:inherit; text-decoration: underline;" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceRating": '#imdb tr:has(b:contains("Rating:"))', "replaceRatingPosition": "after", "renameRatingLabel": "IMDB Rating:", "starFullHtml": '<span class="star" style="background-image: url(https://hd-space.org/imdbphp/imgs/star_boxed_full.png); background-repeat: no-repeat; display: inline-block; width: 8px; height: 16px; background-position: 0px 0px; cursor: default;"></span><span class="star" style="background-image: url(https://hd-space.org/imdbphp/imgs/star_boxed_full.png); background-repeat: no-repeat; display: inline-block; width: 9px; height: 16px; background-position: -8px 0px; cursor: default;"></span>', "starEmptyHtml": '<span class="star" style="background-image: url(https://hd-space.org/imdbphp/imgs/star_boxed_empty.png); background-repeat: no-repeat; display: inline-block; width: 8px; height: 16px; background-position: 0px 0px; cursor: default;"></span><span class="star" style="background-image: url(https://hd-space.org/imdbphp/imgs/star_boxed_empty.png); background-repeat: no-repeat; display: inline-block; width: 9px; height: 16px; background-position: -8px 0px; cursor: default;"></span>', "replaceRatingHtml": '<tr><td class="lista"><b>DouBan Rating:</b></td><td class="lista"><a href="{link}" target="_blank" rel="noreferrer" title="豆瓣评分 {votes}人评价" style="text-decoration:none">{stars}<span style="color:#999;font-size:12px;font-weight:bold">{score}/10{votesText}</span></a></td></tr>', "imdbRating": { "layout": "labelTable", "target": "#imdb tr", "mergeVotesRow": true }, "replaceOverview": '#imdb tr:has(b:contains("Plot:")) > td + td', "listPage": { "path": "^/index\\.php$", "query": "[?&]page=torrents(?:&|$)", "titleLink": 'a[href*="page=torrent-details"]', "row": "tr", "idPattern": "id=([0-9a-f]{40})", "popupTheme": "card" } }, "hd-torrents.org": { "url": "https://hd-torrents.org", "host": "hd-torrents.org", "siteName": "HDT", "imdb": '.imdbnew2 a[href*="imdb.com/title"]:first', "documentTitleStrip": "HD-Torrents\\.org\\s*-", "addTitleAfter": '.imdbnew2 a[href*="imdb.com/title"]', "addTitleHtml": '<strong><font color="black"> <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAIAAAD3UuoiAAAB/0lEQVR4nHWTPWhUQRDHZ3b3vUu4u9wlohIT9RA/CitLsRYsxMJKucI2YB2tLRS1UMQijViIiBY2FmKlFioEYhMRMa2gJuTOJN69d+/tzozs3b13H8Fhi2WY/4+Z2f/i2vv5IDAiAkOhFExOKKWGcz6EoZOKcyPFiGitM1oZY4IcRAzlIr79FN182DAGmAcCo9E6uXRhaqFebW6T0ZiDmMA4J0pLDhKBOJb5/WahXi0VEaFf3RVAO+KDB4JWm4XBZRJEcE4MEzB5fT8LEEVwrBb+2eL7j5vOCYtPKuUFF8+VT5+a/L3pAo15r4ieMA4C8OOQg69ryefVzqPbs6kVZpmpmOt3Nz6uxJfPV5iARnb0f5Cwn9wEyAJJ6gd3JGGACpHZ1/NuEJEQDXbUA8Ud3jut9s3oxVvrpaJihtSK1nC8Frb9gmSsI6JdO+pFFMnZM6VqWS/e2Xh2b+7EkfDKtZ/lorpan17fJBD/TGMdqR4oP0QAAo0mr35LQFAr/LASvX7Xevnmb20u/PI9+fHL9qcbPbj84lBYGPjIkeypmAdPGk9fbRdCDAw6knbELDBVUp1ETh4tLN2YjRNRmTEQMU0sLj8/PAwSAIXQiji1vtQbEkH7t0cibwQEqJT1mLPTxJrWjjNB14hZCIDWOKF7tywpYrIfs7NlBzbtkpx1/wDkbTxzYNS8TAAAAABJRU5ErkJggg==" border="0"> </font></strong><a class="douban-title-link douban-title-hdt" href="{link}" target="_blank" rel="noreferrer" title="{title}"><font size="3"><b>{title}</b></font></a>', "replaceOverviewLabel": "Plot:", "replaceRating": '.imdbnew2 img[src*="ratings/"]', "ratingRewriteHtml": '<strong><font color="black">IMDB：</font></strong>{siteScore}/10<strong><font color="black">（Votes: {siteVotesComma}）</font></strong>', "removeRatingVotes": '.imdbnew2 strong:has(> font:contains("Votes"))', "replaceRatingHtml": '<br><strong><font color="black">豆瓣: </font></strong>{score}/10 <strong><font color="black">（Votes: {votesComma}）</font></strong>', "listPage": { "path": "^/torrents\\.php$", "titleLink": 'a[href*="details.php?id="]', "row": "tr", "idPattern": "id=([0-9a-f]{40})", "popupTheme": "card" } }, "hdbits.org": { "url": "https://hdbits.org", "host": "hdbits.org", "siteName": "HDB", "imdb": { "movie": ".contentlayout h1 a", "tv": "#details .showlinks li:nth-child(2) a", "tvRequest": ".lottery_table2 .showlinks li:nth-child(2) a" }, "titleDom": "table.contentlayout h1", "addTitleInside": "table.contentlayout h1", "addTitleHtml": '<a class="douban-title-link douban-title-hdb" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": '#plotcell tr:has(th:contains("Plot")) + tr > td', "replaceRating": '#imdbinfo tr:has(th:contains("Rating"))', "renameRatingLabel": "IMDB Rating", "replaceRatingHtml": "<tr><th>DouBan Rating</th><td>{score} ({votesComma} votes)</td></tr>", "replaceRatingPosition": "after", "imdbRating": { "layout": "thTable", "target": "#imdbinfo tr" }, "listPage": { "path": "^/browse\\.php$", "titleLink": "td.browse_td_name_cell b a", "idPattern": "[?&]id=(\\d+)", "ratingAfter": 'a[data-imdb-link*="imdb.com/title/"]', "ratingDoubanOnly": true, "popupTheme": "card" } }, "hdf.world": { "url": "https://hdf.world", "host": "hdf.world", "siteName": "HDF", "imdb": 'a[href*="imdb.com/title"]', "titleDom": "h2", "addTitleAfter": 'h2 span[dir="ltr"]', "addTitleHtml": ' <a class="douban-title-link" style="color: #36F69F; text-decoration: none;" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceOverview": '#plotcell tr:has(th:contains("Synopsis")) + tr > td', "replaceOverviewLabel": "Synopsis", "replaceRating": '.torrent_description a[href*="wikipedia.org"]', "replaceRatingPosition": "before", "replaceRatingHtml": '<a href="{link}" target="_blank" rel="noreferrer" title="豆瓣评分"><img class="scale_image" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgNjAiIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzAwNzcyMiIvPjx0ZXh0IHg9IjYwIiB5PSI0MyIgZm9udC1mYW1pbHk9IlBpbmdGYW5nIFNDLEhpcmFnaW5vIFNhbnMgR0IsTWljcm9zb2Z0IFlhSGVpLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMzIiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSIjZmZmZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj7osYbnk6M8L3RleHQ+PC9zdmc+" width="62" height="30" alt="Douban"></a> : <strong>{score}</strong>/10 | ', "imdbRating": { "layout": "strongAfterLink", "target": '.torrent_description a[href*="imdb.com/title"]' }, "addLinkButtonAfter": '.db-links-container-details a[href*="imdb.com/title"]', "addLinkButtonHtml": '<a href="{link}" target="_blank" rel="noreferrer" class="tooltip db-link db-link-copy" title="Douban"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgNjAiIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIHJ4PSIxMiIgZmlsbD0iIzAwNzcyMiIvPjx0ZXh0IHg9IjYwIiB5PSI0MyIgZm9udC1mYW1pbHk9IlBpbmdGYW5nIFNDLEhpcmFnaW5vIFNhbnMgR0IsTWljcm9zb2Z0IFlhSGVpLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMzIiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSIjZmZmZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj7osYbnk6M8L3RleHQ+PC9zdmc+" alt="Douban"></a>', "listPage": { "path": "^/torrents\\.php$", "excludeQuery": "[?&]id=", "titleLink": '.group_info a[href*="torrents.php?id="]', "row": "tr.group", "idPattern": "[?&]id=(\\d+)", "releaseName": ".group_info", "linkButtonAfter": '.db-links-container a[href*="imdb.com/title"]', "popupTheme": "card" } }, "iptorrents.com": { "url": "https://iptorrents.com", "host": "iptorrents.com", "siteName": "IPT", "imdb": '.main td a[href*="imdb.com/title"]', "titleDom": ".tt", "addTitleInside": ".tt", "addTitleHtml": '<a class="douban-title-link" style="color:inherit" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>', "replaceRating": ".imdb-voters", "groupRating": true, "replaceRatingHtml": '<div class="douban-voters rbox" title="豆瓣评分 {score} / 10, {votes} votes" style="padding-right:25px;font-size:12px"><a class="rsrc" href="{link}" target="_blank" rel="noreferrer nofollow" style="background:#007722;color:#fff">豆瓣</a>{score} / 10<div class="imdb-rating" style="width:{scoreWidth}"></div><div class="rvotes">{votesComma} votes</div></div>', "replaceOverview": '.main tr:has(td:contains("Plot")) > td + td', "addLinkButtonAfter": '.main td:has(a[href*="imdb.com/title"]) a[href*="imdb.com/title"]', "addLinkButtonHtml": ' <a class="douban-ipt-btn" href="{link}" target="_blank" rel="noreferrer nofollow" style="display:inline-flex;align-items:center;gap:5px;background:#007722;color:#fff;padding:6px 14px;border-radius:5px;text-decoration:none;font-weight:700;font-size:13px;border:1px solid #005c1b;transition:background .15s,color .15s" onmouseover="this.style.background=\'#005c1b\'" onmouseout="this.style.background=\'#007722\'">豆瓣</a>', "listPage": { "path": "^/t$", "titleLink": '#torrents a[href*="/t/"]', "row": "tr", "idPattern": "/t/(\\d+)", "titleTextStrip": ".tTip", "popupTheme": "card" } }, "karagarga.in": { "url": "https://karagarga.in", "host": "karagarga.in", "siteName": "KG", "imdb": 'td a[href*="imdb.com/title"]:first', "insertDomSelector": ".outer h1~table:first", "doubanContainerDom": '<div class="douban-dom kg" style="width:1100px;padding-top:20px;"></div>' }, "passthepopcorn.me": { "url": "https://passthepopcorn.me", "host": "passthepopcorn.me", "siteName": "PTP", "adapter": "ptp", "siteType": "gazelle", "imdb": { "request": '#request-table a[href*="imdb.com/title"]:first', "torrent": "#imdb-title-link" }, "top10": { "path": "^/top10\\.php$", "browsePath": "^/torrents\\.php$", "layout": "ptp", "homePath": "^/(?:index\\.php)?$" } }, "privatehd.to": { "url": "https://privatehd.to", "host": "privatehd.to", "siteName": "PHD", "imdb": '.movie-details .badge-extra a[href*="imdb.com/title"]:first', "titleDom": ".title .torrent-filename", "poster": ".movie-poster img", "insertDomSelector": ".movie-poster", "doubanContainerDom": '<div class="douban-dom" style="justify-content: flex-start;"></div>' }, "secret-cinema.pw": { "url": "https://secret-cinema.pw", "host": "secret-cinema.pw", "siteName": "SC", "imdb": '.torrent_row a[href*="imdb.com/title"]:first', "insertDomSelector": ".linkbox:first", "doubanContainerDom": '<div class="douban-dom sc"></div>' }, "shadowthein.net": { "url": "http://shadowthein.net", "host": "shadowthein.net", "siteName": "iTS", "imdb": '.IMDBtable a[href*="imdb.com/title"]:first', "titleDom": "h1:first", "addTitleAfter": '.IMDBtable tr:has(td:contains("Title:")) b', "addTitleHtml": ' <a class="douban-title-link" style="color:inherit;font-weight:bold;" href="{link}" target="_blank" rel="noreferrer" title="{title}">{title}</a>{year}', "addTitleYearFrom": '.IMDBtable tr:has(td:contains("Released:")) td + td', "replaceRating": '.IMDBtable tr:has(td:contains("Rating:"))', "replaceRatingPosition": "after", "renameRatingLabel": "IMDB Rating:", "replaceRatingHtml": '<tr><td>DouBan Rating:</td><td><a href="{link}" target="_blank" rel="noreferrer" title="豆瓣评分 {votes}人评价" style="color:darkorange">{score}/10{votesText}</a></td></tr>', "imdbRating": { "layout": "labelTable", "target": ".IMDBtable tr" }, "replaceOverview": '.IMDBtable tr:has(td:contains("Plot:")) > td + td', "addLinkButtonAfter": '.IMDBtable tr:has(td:contains("Link:")) a', "addLinkButtonHtml": ' <a href="redir.php?{link}" style="color:darkorange">{link}</a>', "listPage": { "path": "^/browse\\.php$", "titleLink": 'a[href*="/details.php?id="]', "row": "tr", "idPattern": "[?&]id=(\\d+)", "titleAttr": "output", "popupTheme": "card" } }, "www.torrentleech.org": { "url": "https://www.torrentleech.org", "host": "torrentleech.org", "siteName": "TL", "adapter": "tl", "imdb": '.imdb-info a[href*="imdb.com/title"]', "titleDom": "#torrentnameid", "listPage": { "path": "^/torrents/browse", "titleLink": '.td-name .name a[href*="/torrent/"]', "row": "tr.torrent", "idPattern": "/torrent/(\\d+)", "titleTextStrip": ".label", "popupTheme": "card" } } };
  const host = location.host;
  const CURRENT_SITE_INFO = PT_SITE[host] || PT_SITE[host.replace(/^www\./, "")] || null;
  const DOUBAN_API_URL = "https://api.douban.com/v2/movie";
  const DOUBAN_SUGGEST_URL = "https://movie.douban.com/j/subject_suggest";
  const DOUBAN_WEB_SEARCH_URL = "https://www.douban.com/search?cat=1002";
  const getDoubanSubjectUrl = (doubanId) => "https://movie.douban.com/subject/".concat(doubanId);
  const getImdbId = () => {
    var _a, _b;
    const imdbConfig = CURRENT_SITE_INFO.imdb;
    const selectors = typeof imdbConfig === "object" ? Object.values(imdbConfig) : [imdbConfig];
    const selector = selectors.find((item) => $(item)[0]);
    const imdbLink = selector ? $(selector).attr("href") : "";
    return (_b = (_a = /tt\d+/.exec(imdbLink || "")) == null ? void 0 : _a[0]) != null ? _b : "";
  };
  const getTorrentTitle = () => {
    const { titleDom, documentTitleStrip } = CURRENT_SITE_INFO;
    if (documentTitleStrip) {
      return document.title.replace(new RegExp(documentTitleStrip, "ig"), "").trim();
    }
    return titleDom ? $(titleDom).text() : "";
  };
  const containsChinese = (text) => /[\u4e00-\u9fa5]/.test(text || "");
  const HTML_ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  const escapeHtml = (text) => String(text != null ? text : "").replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
  const fillPlaceholder = (template, name, value) => template.replace(
    new RegExp("\\{".concat(name, "\\}"), "g"),
    () => escapeHtml(value)
  );
  const numberToChinese = (num) => {
    const digits = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const value = parseInt(String(num), 10);
    if (!value || value < 1) {
      return "";
    }
    if (value >= 100) {
      return String(value);
    }
    if (value < 10) {
      return digits[value];
    }
    if (value === 10) {
      return "十";
    }
    if (value < 20) {
      return "十".concat(digits[value - 10]);
    }
    const tens = digits[Math.floor(value / 10)];
    const ones = value % 10 ? digits[value % 10] : "";
    return "".concat(tens, "十").concat(ones);
  };
  const stripSeasonSuffix = (title) => (title || "").replace(/\s*第[一二三四五六七八九十百\d]+季.*$/, "").trim();
  const titleKey = (title) => String(title || "").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+/g, "");
  const normalizeTitle = (title) => String(title || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
  const LEGACY_EMPTY_SUMMARY = "暂无相关剧情介绍";
  const hasChineseText = (text) => !!text && text !== LEGACY_EMPTY_SUMMARY && containsChinese(text);
  const LOG_PREFIX = "[douban-info-for-pt]";
  const logError = (...args) => console.log(LOG_PREFIX, ...args);
  const createRequestGate = (interval) => {
    let nextSlot = 0;
    return async () => {
      const now = Date.now();
      const slot = Math.max(now, nextSlot);
      nextSlot = slot + interval;
      if (slot > now) {
        await new Promise((resolve) => setTimeout(resolve, slot - now));
      }
    };
  };
  function gmFetch(url, options = {}) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest(__spreadProps(__spreadValues({
        method: "GET",
        url,
        responseType: "json"
      }, options), {
        onload: (res) => {
          const { statusText, status, response } = res;
          if (status !== 200) {
            reject(Object.assign(new Error(statusText || String(status)), { status }));
          } else {
            resolve(response);
          }
        },
        ontimeout: () => {
          reject(new Error("timeout"));
        },
        onerror: (error) => {
          reject(error);
        }
      }));
    });
  }
  const SEPARATOR = "/";
  const DAY = 24 * 60 * 60 * 1e3;
  const isExpired = (entry, ttl, now) => !!entry && typeof entry.updateTime === "number" && now - entry.updateTime >= ttl;
  const createStore = (namespace, ttl) => {
    const prefix = "".concat(namespace).concat(SEPARATOR);
    const prunedAtKey = "".concat(namespace, "#prunedAt");
    let ready = false;
    const migrateLegacy = () => {
      const legacy = GM_getValue(namespace);
      if (legacy === void 0) {
        return;
      }
      if (legacy && typeof legacy === "object") {
        Object.entries(legacy).forEach(([key, value]) => {
          if (GM_getValue(prefix + key) === void 0) {
            GM_setValue(prefix + key, value);
          }
        });
      }
      GM_deleteValue(namespace);
    };
    const pruneIfDue = (now) => {
      const prunedAt = GM_getValue(prunedAtKey) || 0;
      if (now - prunedAt < DAY) {
        return;
      }
      GM_listValues().filter((key) => key.startsWith(prefix)).forEach((key) => {
        if (isExpired(GM_getValue(key), ttl, now)) {
          GM_deleteValue(key);
        }
      });
      GM_setValue(prunedAtKey, now);
    };
    const ensureReady = () => {
      if (ready) {
        return;
      }
      ready = true;
      try {
        migrateLegacy();
        pruneIfDue(Date.now());
      } catch (error) {
        logError(error);
      }
    };
    return {
      get(key) {
        ensureReady();
        return GM_getValue(prefix + key);
      },
      set(key, value) {
        ensureReady();
        GM_setValue(prefix + key, value);
      }
    };
  };
  const EMPTY_MEDIA_INFO = {
    doubanId: "",
    title: "",
    originalTitle: "",
    year: "",
    subtype: "",
    summary: "",
    poster: "",
    posterFallback: "",
    rating: 0,
    votes: 0,
    ratingSource: "",
    genres: [],
    countries: [],
    directors: [],
    languages: [],
    aka: [],
    casts: [],
    runtime: "",
    episodesCount: 0,
    tmdbId: "",
    tmdbUrl: "",
    mediaType: "",
    titleSource: ""
  };
  const createMediaInfo = (fields = {}) => __spreadValues(__spreadValues({}, EMPTY_MEDIA_INFO), fields);
  const toList = (value) => {
    if (Array.isArray(value)) {
      return value.map((item) => String(item != null ? item : "").trim()).filter(Boolean);
    }
    return String(value != null ? value : "").split(" / ").map((item) => item.trim()).filter(Boolean);
  };
  const toNumber = (value) => parseFloat(String(value != null ? value : "").replace(/,/g, "")) || 0;
  const toInteger = (value) => parseInt(String(value != null ? value : "").replace(/,/g, ""), 10) || 0;
  const normalizeMediaInfo = (data) => {
    var _a, _b, _c, _d, _e;
    if (!data || typeof data !== "object") {
      return null;
    }
    const raw = data;
    const doubanRating = toNumber(raw.average);
    const rating = toNumber(raw.rating) || doubanRating;
    let ratingSource = raw.ratingSource || "";
    if (!ratingSource && rating) {
      ratingSource = "douban";
    }
    const episodesCount = toInteger(raw.episodesCount) || toInteger(raw.episodes);
    return createMediaInfo({
      doubanId: String(raw.doubanId || raw.id || ""),
      title: raw.chineseTitle || raw.title || "",
      originalTitle: raw.originalTitle || raw.original_title || "",
      year: String(raw.year || ""),
      subtype: raw.subtype || (episodesCount ? "tv" : ""),
      summary: raw.summary || "",
      poster: raw.poster || "",
      posterFallback: raw.posterFallback || raw.posterRaw || "",
      rating,
      votes: toInteger(raw.votes),
      ratingSource,
      genres: toList((_a = raw.genres) != null ? _a : raw.genre),
      countries: toList((_b = raw.countries) != null ? _b : raw.region),
      directors: toList((_c = raw.directors) != null ? _c : raw.director),
      languages: toList((_d = raw.languages) != null ? _d : raw.language),
      aka: toList(raw.aka),
      casts: toList((_e = raw.casts) != null ? _e : raw.cast),
      runtime: raw.runtime || "",
      episodesCount,
      tmdbId: raw.tmdbId || "",
      tmdbUrl: raw.tmdbUrl || "",
      mediaType: raw.mediaType || "",
      titleSource: raw.titleSource || ""
    });
  };
  const isSeries = (info) => {
    var _a;
    return (info == null ? void 0 : info.subtype) === "tv" || ((_a = info == null ? void 0 : info.episodesCount) != null ? _a : 0) > 0;
  };
  const formatRating = (rating) => rating > 0 ? Number(rating).toFixed(1) : "";
  const joinList = (list) => (list || []).join(" / ");
  const DOUBAN_DETAIL_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1e3;
  const doubanDetailCache = createStore("ids_v2", DOUBAN_DETAIL_CACHE_EXPIRE_TIME);
  const findDoubanIdBySuggest = async (imdbId) => {
    var _a;
    try {
      const results = await gmFetch("".concat(DOUBAN_SUGGEST_URL, "?q=").concat(encodeURIComponent(imdbId)), {
        responseType: "json"
      });
      return Array.isArray(results) && ((_a = results[0]) == null ? void 0 : _a.id) || "";
    } catch (error) {
      logError(error);
      return "";
    }
  };
  const findDoubanIdByWebSearch = async (imdbId) => {
    var _a, _b;
    try {
      const html = await gmFetch("".concat(DOUBAN_WEB_SEARCH_URL, "&q=").concat(encodeURIComponent(imdbId)), {
        responseType: "text"
      });
      const doc = new DOMParser().parseFromString(html, "text/html");
      const href = ((_a = doc.querySelector(".result-list .result h3 a")) == null ? void 0 : _a.href) || "";
      return ((_b = decodeURIComponent(href).match(/subject\/(\d+)/)) == null ? void 0 : _b[1]) || "";
    } catch (error) {
      logError(error);
      return "";
    }
  };
  const fetchDoubanApi = (path) => {
    return gmFetch("".concat(DOUBAN_API_URL).concat(path), {
      data: encodeURI("apikey=0ab215a8b1977939201640fa14c66bab"),
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    });
  };
  const getLargePoster = (url = "") => {
    return url.replace(/s(_ratio_poster|pic)/g, "l$1").replace(/img\d/, "img9");
  };
  const fromDoubanSubject = (data) => {
    var _a, _b, _c;
    const images = data.images || {};
    const posterUrl = images.large || images.medium || images.small || "";
    const rating = parseFloat(String((_a = data.rating) == null ? void 0 : _a.average)) || 0;
    return createMediaInfo({
      doubanId: String(data.id || ""),
      title: data.title || "",
      originalTitle: data.original_title || "",
      year: String(data.year || ""),
      subtype: data.subtype || "",
      summary: (data.summary || "").trim(),
      // 接口给的海报实际是小图，换成大图才清晰；原地址留作加载失败时的回退
      poster: getLargePoster(posterUrl),
      posterFallback: posterUrl,
      rating,
      votes: parseInt(String((_c = data.ratings_count) != null ? _c : (_b = data.rating) == null ? void 0 : _b.numRaters), 10) || 0,
      ratingSource: rating ? "douban" : "",
      genres: (data.genres || []).filter(Boolean),
      countries: (data.countries || []).filter(Boolean),
      directors: (data.directors || []).map((item) => (item == null ? void 0 : item.name) || "").filter(Boolean),
      aka: (data.aka || []).filter(Boolean),
      casts: (data.casts || []).map((item) => (item == null ? void 0 : item.name) || "").filter(Boolean),
      episodesCount: parseInt(String(data.episodes_count), 10) || 0
    });
  };
  const fetchDoubanInfoFromPage = async (doubanId, imdbId = "") => {
    try {
      const html = await gmFetch(getDoubanSubjectUrl(doubanId), {
        responseType: "text"
      });
      if (!html) {
        return null;
      }
      const info = __spreadProps(__spreadValues({}, parseDoubanSubjectPage(html)), { doubanId: String(doubanId) });
      if (imdbId && !isSeries(info)) {
        doubanDetailCache.set(imdbId, __spreadProps(__spreadValues({}, info), { updateTime: Date.now() }));
      }
      return info;
    } catch (error) {
      logError(error);
      return null;
    }
  };
  const fetchChineseTitleById = async (doubanId) => {
    var _a;
    try {
      const { title = "" } = (_a = await fetchDoubanApi("/subject/".concat(doubanId))) != null ? _a : {};
      return containsChinese(title) ? stripSeasonSuffix(title) : "";
    } catch (error) {
      logError(error);
      return "";
    }
  };
  const fetchDoubanInfoByImdb = async (imdbId) => {
    var _a, _b, _c, _d, _e;
    try {
      const data = (_a = await fetchDoubanApi("/imdb/".concat(imdbId))) != null ? _a : {};
      const { title = "", attrs = {}, image = "", summary = "", rating = {}, alt_title: altTitle = "", mobile_link: mobileLink } = data;
      if (!mobileLink) {
        throw new Error("豆瓣API未返回条目");
      }
      const doubanId = (_c = (_b = mobileLink.match(/subject\/(\d+)/)) == null ? void 0 : _b[1]) != null ? _c : "";
      let chineseTitle = title;
      if (!containsChinese(title) && !/^\d+$/.test(title)) {
        chineseTitle = altTitle ? altTitle.split("/")[0].trim() : await fetchChineseTitleById(doubanId) || title;
      }
      const score = parseFloat(String(rating.average)) || 0;
      const episodesCount = parseInt(String((_d = attrs.episodes) == null ? void 0 : _d[0]), 10) || 0;
      const info = createMediaInfo({
        doubanId,
        title: chineseTitle,
        originalTitle: containsChinese(title) ? "" : title,
        year: String(((_e = attrs.year) == null ? void 0 : _e[0]) || ""),
        subtype: episodesCount ? "tv" : "movie",
        summary,
        poster: getLargePoster(image),
        posterFallback: image,
        // 未开分的条目返回 0 或 0.0
        rating: score,
        votes: parseInt(String(rating.numRaters), 10) || 0,
        ratingSource: score ? "douban" : "",
        genres: attrs.movie_type || [],
        countries: attrs.country || [],
        directors: attrs.director || [],
        languages: attrs.language || [],
        aka: altTitle.split("/").map((item) => item.trim()).filter(Boolean),
        casts: attrs.cast || [],
        runtime: (attrs.movie_duration || []).join(" / "),
        episodesCount
      });
      if (!isSeries(info)) {
        doubanDetailCache.set(imdbId, __spreadProps(__spreadValues({}, info), { updateTime: Date.now() }));
      }
      return info;
    } catch (error) {
      logError(error);
      return null;
    }
  };
  const fetchDoubanInfoById = async (doubanId) => {
    try {
      const data = await fetchDoubanApi("/subject/".concat(doubanId));
      if (!(data == null ? void 0 : data.id)) {
        throw new Error("豆瓣API未返回条目");
      }
      return fromDoubanSubject(data);
    } catch (error) {
      logError(error);
      return null;
    }
  };
  const fetchDoubanInfoBySearch = async (imdbId) => {
    const doubanId = await findDoubanIdBySuggest(imdbId) || await findDoubanIdByWebSearch(imdbId);
    return doubanId ? fetchDoubanInfoFromPage(doubanId, imdbId) : null;
  };
  const parseDoubanSubjectPage = (domString) => {
    var _a, _b, _c, _d;
    const dom = new DOMParser().parseFromString(domString, "text/html");
    const chineseTitle = $("title", dom).text().replace("(豆瓣)", "").trim();
    const ldJson = $('head > script[type="application/ld+json"]', dom).html();
    if (!ldJson) {
      throw new Error("豆瓣条目页面解析失败，可能触发了豆瓣安全验证");
    }
    const jsonData = JSON.parse(ldJson.replace(/(\r\n|\n|\r|\t)/gm, ""));
    const textAfterLabel = (label) => {
      var _a2, _b2, _c2;
      const labelNode = Array.from(dom.querySelectorAll("#info span.pl")).find((node) => {
        var _a3;
        return (_a3 = node.textContent) == null ? void 0 : _a3.includes(label);
      });
      return (_c2 = (_b2 = (_a2 = labelNode == null ? void 0 : labelNode.nextSibling) == null ? void 0 : _a2.nodeValue) == null ? void 0 : _b2.trim()) != null ? _c2 : "";
    };
    const score = parseFloat(String((_a = jsonData.aggregateRating) == null ? void 0 : _a.ratingValue)) || 0;
    const posterUrl = jsonData.image || "";
    const introductionDom = $('#link-report > span.all.hidden,#link-report-intra > [property="v:summary"], #link-report > [property="v:summary"]', dom);
    const summary = introductionDom.text().split("\n").map((line) => line.trim()).filter(Boolean).join("\n");
    const genres = $('#info span[property="v:genre"]', dom).toArray().map((node) => (node.textContent || "").trim());
    const episodesCount = parseInt(textAfterLabel("集数"), 10) || 0;
    return createMediaInfo({
      doubanId: ((_c = (_b = jsonData.url) == null ? void 0 : _b.match(/subject\/(\d+)/)) == null ? void 0 : _c[1]) || "",
      title: chineseTitle,
      year: (jsonData.datePublished || "").slice(0, 4),
      subtype: episodesCount ? "tv" : "movie",
      summary,
      poster: getLargePoster(posterUrl),
      posterFallback: posterUrl,
      rating: score,
      votes: parseInt(String((_d = jsonData.aggregateRating) == null ? void 0 : _d.ratingCount), 10) || 0,
      ratingSource: score ? "douban" : "",
      genres,
      // 「美国 / 墨西哥」这类文本拆成数组
      countries: textAfterLabel("制片国家/地区").split(" / ").map((item) => item.trim()).filter(Boolean),
      directors: (jsonData.director || []).map((item) => item.name).filter(Boolean),
      casts: (jsonData.actor || []).map((item) => item.name).filter(Boolean),
      languages: textAfterLabel("语言").split(" / ").map((item) => item.trim()).filter(Boolean),
      // 又名按首字（母）排序
      aka: textAfterLabel("又名").split(" / ").map((item) => item.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b)),
      // 剧集取单集片长，电影取片长
      runtime: textAfterLabel("单集片长") || $('#info span[property="v:runtime"]', dom).text().trim(),
      // 剧集才有「集数」一栏，用来判断要不要按种子标题换季
      episodesCount
    });
  };
  const matchTrailingYear = (text = "") => String(text).match(/\(\s*((?:19|20)\d{2})\s*\)\s*$/);
  const parseTitleForCompare = (text = "") => {
    const raw = String(text).trim();
    const year = matchTrailingYear(raw);
    const withoutYear = year ? raw.slice(0, raw.length - year[0].length) : raw;
    return {
      key: titleKey(withoutYear),
      year: year ? year[1] : ""
    };
  };
  const isSameTitle = (left, right) => {
    const a = parseTitleForCompare(left);
    const b = parseTitleForCompare(right);
    if (!a.key || !b.key || a.key !== b.key) {
      return false;
    }
    return !a.year || !b.year || a.year === b.year;
  };
  const appendYearToTitleLink = (link, yearMatch) => {
    if (!link || !yearMatch || matchTrailingYear(link.textContent)) {
      return;
    }
    link.appendChild(document.createTextNode(" (".concat(yearMatch[1], ")")));
  };
  const dedupeTitleHtml = (titleHtml, siteTitleText) => {
    const holder = document.createElement("div");
    holder.innerHTML = titleHtml;
    const kept = holder.querySelector(".douban-title-link");
    const keptText = ((kept == null ? void 0 : kept.textContent) || "").trim();
    const siteText = (siteTitleText || "").trim();
    if (!kept || !keptText || !siteText || !isSameTitle(keptText, siteText)) {
      return { html: titleHtml, duplicated: false };
    }
    appendYearToTitleLink(kept, matchTrailingYear(siteText));
    return { html: holder.innerHTML, duplicated: true };
  };
  const dedupePrependedTitle = (hostSelector, chineseTitle) => {
    const host2 = $(hostSelector).first()[0];
    if (!host2 || !chineseTitle) {
      return;
    }
    const textNode = Array.from(host2.childNodes).find((node) => {
      var _a;
      return node.nodeType === 3 && ((_a = node.textContent) == null ? void 0 : _a.trim());
    });
    const siteText = ((textNode == null ? void 0 : textNode.textContent) || "").trim();
    if (!siteText || !isSameTitle(siteText, chineseTitle)) {
      return;
    }
    appendYearToTitleLink(host2.querySelector('a[target="_blank"]'), matchTrailingYear(siteText));
    textNode == null ? void 0 : textNode.remove();
  };
  const renderDoubanCard = async (doubanInfo, doubanLink) => {
    var _a, _b, _c;
    const { doubanContainerDom, insertDomSelector, poster } = CURRENT_SITE_INFO;
    let htmlData = "";
    try {
      htmlData = await gmFetch("".concat(doubanLink, "/output_card"), {
        responseType: "text"
      });
    } catch (error) {
      logError(error);
      return;
    }
    htmlData = String(htmlData || "").replace(/wrapper/g, "douban-wrapper").replace(/<script[\s\S]*?<\/script>/g, "").replace(/(html,)body,/, "$1");
    const headDom = (_a = htmlData.match(/<head>([\s\S]+)<\/head>/)) == null ? void 0 : _a[1];
    const bodyDom = (_b = htmlData.match(/<body>([\s\S]+)<\/body>/)) == null ? void 0 : _b[1];
    if (!headDom || !bodyDom) {
      logError("豆瓣卡片页面解析失败，可能触发了豆瓣安全验证");
      return;
    }
    const div = document.createElement("div");
    div.insertAdjacentHTML("beforeend", headDom.replace(/<link.+?>/g, ""));
    div.insertAdjacentHTML("beforeend", bodyDom);
    $(insertDomSelector || "").before(doubanContainerDom || "");
    $(".douban-dom").append(div).attr("douban-link", doubanLink);
    $(".douban-dom .grid-col4").after('\n  <div class="fix-col grid-col3">\n  <div class="line-wrap">\n  </div>\n  </div>\n  <div class="fix-col grid-col5"></div>');
    $(".douban-dom .grid-col5").html('<div class="summary">'.concat(escapeHtml((doubanInfo == null ? void 0 : doubanInfo.summary) || "暂无简介"), "</div>"));
    const posterImg = (doubanInfo == null ? void 0 : doubanInfo.poster) || $(poster || "").attr("src") || "";
    const posterStyle = (_c = $(".picture-douban-wrapper").attr("style")) == null ? void 0 : _c.replace(/\(.+\)/, "(".concat(posterImg, ")"));
    $(".picture-douban-wrapper").attr("style", posterStyle != null ? posterStyle : null);
    $(".douban-dom").click(() => {
      GM_openInTab(doubanLink);
    });
  };
  const getDetailRating = (info, doubanLink, { tmdbFallback = true } = {}) => {
    if (!info || !(info.rating > 0)) {
      return null;
    }
    const score = formatRating(info.rating);
    if (info.ratingSource !== "tmdb") {
      return { source: "douban", label: "豆瓣", score, votes: info.votes, link: doubanLink };
    }
    if (tmdbFallback && info.tmdbUrl) {
      return { source: "tmdb", label: "TMDB", score, votes: info.votes, link: info.tmdbUrl };
    }
    return null;
  };
  const formatThousands = (value) => {
    const text = String(value != null ? value : "").replace(/,/g, "").trim();
    if (!text) {
      return "";
    }
    const number = Number(text);
    return Number.isFinite(number) ? number.toLocaleString("en-US") : text;
  };
  const addTitleLine = (doubanData, titleLink) => {
    const { addTitleLineAfter, addTitleLineHtml } = CURRENT_SITE_INFO;
    const chineseTitle = doubanData.title;
    if (!addTitleLineAfter || !addTitleLineHtml || !chineseTitle) {
      return false;
    }
    const anchor = document.querySelector(addTitleLineAfter);
    if (!anchor) {
      return false;
    }
    const host2 = (anchor.closest("h2") || anchor).parentNode;
    if (!host2 || !host2.parentNode || document.querySelector(".douban-title-line")) {
      return true;
    }
    const rawTitle = (document.title.split(" :: ")[0] || "").trim();
    const titleYear = rawTitle.match(/\((\d{4})\)\s*$/);
    const nativeTitle = rawTitle.replace(/\s*\(\d{4}\)\s*$/, "");
    const airedRow = Array.prototype.find.call(
      document.querySelectorAll("tr"),
      (row) => /First Aired/i.test(row.textContent)
    );
    const airedYear = airedRow && airedRow.textContent.match(/\b(?:19|20)\d{2}\b/);
    const year = airedYear && airedYear[0] || titleYear && titleYear[1] || "";
    const titleDuplicated = isSameTitle(chineseTitle, nativeTitle);
    const titleText = titleDuplicated && year && !matchTrailingYear(chineseTitle) ? "".concat(chineseTitle, " (").concat(year, ")") : chineseTitle;
    let titleHtml = fillPlaceholder(addTitleLineHtml, "link", titleLink);
    titleHtml = fillPlaceholder(titleHtml, "title", titleText);
    titleHtml = fillPlaceholder(titleHtml, "nativeTitle", titleDuplicated ? "" : year ? "".concat(nativeTitle, " (").concat(year, ")") : nativeTitle).replace(/\s+<\/a>/, "</a>");
    const wrapper = document.createElement("div");
    wrapper.innerHTML = titleHtml;
    host2.parentNode.insertBefore(wrapper.firstChild, host2.nextSibling);
    return true;
  };
  const addDoubanSummaryTab = (doubanData) => {
    const { addSummaryTab, addSummaryTabIcon } = CURRENT_SITE_INFO;
    const summary = hasChineseText(doubanData.summary) ? doubanData.summary : "";
    if (!addSummaryTab || !summary) {
      return false;
    }
    const tabs = document.querySelector(addSummaryTab);
    if (!tabs) {
      return false;
    }
    const panelId = "douban-summary-panel";
    if (document.getElementById(panelId)) {
      return true;
    }
    const nav = tabs.querySelector("ul.ui-tabs-nav");
    if (!nav) {
      return false;
    }
    const li = document.createElement("li");
    li.className = "ui-state-default ui-corner-left";
    li.innerHTML = '<a href="#'.concat(panelId, '" target="_self" title="豆瓣简介"><img src="').concat(addSummaryTabIcon, '" width="17" height="17" alt="Douban"></a>');
    nav.insertBefore(li, nav.firstChild);
    const panel = document.createElement("div");
    panel.id = panelId;
    panel.className = "ui-tabs-panel ui-widget-content ui-corner-bottom ui-tabs-hide";
    const text = document.createElement("div");
    text.className = "douban-summary-tab-text";
    text.textContent = summary;
    panel.appendChild(text);
    tabs.appendChild(panel);
    const nativeLis = Array.prototype.filter.call(nav.children, (item) => item !== li);
    const nativePanels = Array.prototype.filter.call(tabs.querySelectorAll(".ui-tabs-panel"), (item) => item !== panel);
    nativeLis.forEach((item) => item.classList.remove("ui-tabs-selected", "ui-state-active"));
    nativePanels.forEach((item) => item.classList.add("ui-tabs-hide"));
    li.classList.add("ui-tabs-selected", "ui-state-active");
    panel.classList.remove("ui-tabs-hide");
    const anchor = li.querySelector("a");
    anchor.addEventListener("click", (event) => {
      event.preventDefault();
      nativeLis.forEach((item) => item.classList.remove("ui-tabs-selected", "ui-state-active"));
      nativePanels.forEach((item) => item.classList.add("ui-tabs-hide"));
      li.classList.add("ui-tabs-selected", "ui-state-active");
      panel.classList.remove("ui-tabs-hide");
    });
    nativeLis.forEach((item) => {
      const nativeAnchor = item.querySelector("a");
      if (nativeAnchor) {
        nativeAnchor.addEventListener("click", () => {
          setTimeout(() => {
            li.classList.remove("ui-tabs-selected", "ui-state-active");
            panel.classList.add("ui-tabs-hide");
          }, 0);
        });
      }
    });
    return true;
  };
  const NATIVE_FUSION_FIELDS = [
    "addTitleAfter",
    "addTitleBefore",
    "addTitleInside",
    "addTitleLineAfter",
    "addSummaryTab",
    "replaceOverview",
    "replaceOverviewLabel"
  ];
  const usesNativeFusion = () => NATIVE_FUSION_FIELDS.some((field) => CURRENT_SITE_INFO[field]);
  const findTitleTextNode = (host2) => {
    var _a;
    return ((_a = host2.lastChild) == null ? void 0 : _a.nodeType) === 3 ? host2.lastChild : Array.from(host2.childNodes).find((node) => {
      var _a2;
      return node.nodeType === 3 && ((_a2 = node.textContent) == null ? void 0 : _a2.trim());
    });
  };
  const insertTitleInside = (host2, link, duplicated) => {
    var _a;
    const textNode = findTitleTextNode(host2);
    const titleParent = textNode && textNode.nodeType === 3 ? textNode.parentNode : null;
    if (duplicated) {
      if (host2.tagName === "A") {
        (_a = host2.parentNode) == null ? void 0 : _a.insertBefore(link, host2.nextSibling);
        host2.remove();
      } else if (textNode && titleParent) {
        titleParent.insertBefore(link, textNode.nextSibling);
        textNode.remove();
      } else {
        host2.appendChild(link);
      }
      return;
    }
    if (!textNode || !titleParent) {
      host2.appendChild(link);
      return;
    }
    const yearMatched = (textNode.textContent || "").match(/^([\s\S]*?)(\s*\(\d{4}\)\s*)$/);
    if (yearMatched) {
      textNode.textContent = "".concat(yearMatched[1].replace(/\s+$/, ""), " ");
      titleParent.insertBefore(link, textNode.nextSibling);
      titleParent.insertBefore(document.createTextNode(" ".concat(yearMatched[2].trim())), link.nextSibling);
      return;
    }
    let after = textNode;
    if (!/\s$/.test(textNode.textContent || "")) {
      const space = document.createTextNode(" ");
      titleParent.insertBefore(space, textNode.nextSibling);
      after = space;
    }
    titleParent.insertBefore(link, after.nextSibling);
  };
  const insertChineseTitle$1 = (chineseTitle, titleLink) => {
    const { addTitleAfter, addTitleBefore, addTitleInside, addTitleHtml, addTitleYearFrom } = CURRENT_SITE_INFO;
    if (!addTitleHtml || !chineseTitle) {
      return false;
    }
    const yearSource = addTitleYearFrom ? $(addTitleYearFrom).first().text() : "";
    const yearMatched = yearSource.match(/\b(?:19|20)\d{2}\b/);
    let titleHtml = fillPlaceholder(addTitleHtml, "link", titleLink);
    titleHtml = fillPlaceholder(titleHtml, "title", chineseTitle);
    titleHtml = fillPlaceholder(titleHtml, "year", yearMatched ? " (".concat(yearMatched[0], ")") : "");
    const siteTitleText = $(addTitleInside || addTitleAfter || addTitleBefore || "").first().text();
    const { html: mergedTitleHtml, duplicated } = dedupeTitleHtml(titleHtml, siteTitleText);
    if (addTitleInside) {
      const host2 = $(addTitleInside).first()[0];
      if (!host2) {
        return false;
      }
      insertTitleInside(host2, $(mergedTitleHtml)[0], duplicated);
      return true;
    }
    const $titleAnchor = $(addTitleAfter || addTitleBefore || "").first();
    if (!$titleAnchor.length) {
      return false;
    }
    if (addTitleAfter) {
      $titleAnchor.after(mergedTitleHtml);
    } else {
      $titleAnchor.before(mergedTitleHtml);
    }
    if (duplicated) {
      $titleAnchor.remove();
    }
    return true;
  };
  const replaceOverviewText = (summary) => {
    const { replaceOverview } = CURRENT_SITE_INFO;
    const $overview = replaceOverview && summary ? $(replaceOverview).first() : $();
    if (!$overview.length) {
      return false;
    }
    const original = $overview.text().trim();
    $overview.text(summary).attr("title", original);
    return true;
  };
  const nextTextNode = (node) => {
    var _a;
    let current = node;
    while (current && !(current.nodeType === 3 && ((_a = current.textContent) == null ? void 0 : _a.trim()))) {
      current = current.nextSibling;
    }
    return current;
  };
  const replaceOverviewAfterLabel = (summary) => {
    const { replaceOverviewLabel } = CURRENT_SITE_INFO;
    if (!replaceOverviewLabel || !summary) {
      return false;
    }
    const label = Array.from(document.querySelectorAll("font,strong,b,span,td")).find((element) => {
      var _a;
      return element.children.length === 0 && ((_a = element.textContent) == null ? void 0 : _a.trim()) === replaceOverviewLabel;
    });
    if (!label) {
      return false;
    }
    let node = nextTextNode(label.nextSibling);
    if (!node && label.parentElement && label.parentElement !== document.body) {
      node = nextTextNode(label.parentElement.nextSibling);
    }
    if (!node) {
      return false;
    }
    node.textContent = " ".concat(summary, " ");
    return true;
  };
  const rewriteSiteRating = ($rating) => {
    const { ratingRewriteHtml, removeRatingVotes } = CURRENT_SITE_INFO;
    const ratingNode = $rating[0];
    let siteScore = ratingNode.getAttribute("alt") || "";
    const ratingTrailing = ratingNode.nextSibling;
    if (!siteScore && (ratingTrailing == null ? void 0 : ratingTrailing.nodeType) === 3) {
      siteScore = (ratingTrailing.textContent || "").trim();
    }
    siteScore = siteScore.replace(/\/\s*10\s*$/, "").trim();
    let siteVotes = "";
    const votesLabel = removeRatingVotes ? $(removeRatingVotes).first()[0] : null;
    const votesText = votesLabel == null ? void 0 : votesLabel.nextSibling;
    if ((votesLabel == null ? void 0 : votesLabel.parentNode) && (votesText == null ? void 0 : votesText.nodeType) === 3 && /\d/.test(votesText.textContent || "")) {
      const votesParent = votesLabel.parentNode;
      const afterLabel = votesText.nextSibling;
      siteVotes = (votesText.textContent || "").trim().replace(/,/g, "");
      votesParent.removeChild(votesText);
      votesParent.removeChild(votesLabel);
      if ((afterLabel == null ? void 0 : afterLabel.nodeType) === 1 && afterLabel.nodeName === "BR") {
        votesParent.removeChild(afterLabel);
      }
    }
    let rewrittenHtml = fillPlaceholder(ratingRewriteHtml || "", "siteScore", siteScore);
    rewrittenHtml = fillPlaceholder(rewrittenHtml, "siteVotes", siteVotes);
    rewrittenHtml = fillPlaceholder(rewrittenHtml, "siteVotesComma", formatThousands(siteVotes));
    const $rewritten = $(rewrittenHtml);
    $rewritten.insertBefore($rating);
    $rating.remove();
    if ((ratingTrailing == null ? void 0 : ratingTrailing.nodeType) === 3 && ratingTrailing.parentNode) {
      ratingTrailing.parentNode.removeChild(ratingTrailing);
    }
    return $rewritten;
  };
  const labelSiteRating = ($rating) => {
    const { renameRatingLabel, ratingSourceLabel } = CURRENT_SITE_INFO;
    if (renameRatingLabel) {
      const $label = $rating.find("th, td").filter((index, element) => /^\s*Rating\b/i.test(element.textContent || "")).first();
      const $bold = $label.find("b, strong").first();
      if ($bold.length) {
        $bold.text(renameRatingLabel);
      } else if ($label.length) {
        $label.text(renameRatingLabel);
      }
    }
    if (ratingSourceLabel) {
      $rating.find("img").first().after(" ".concat(ratingSourceLabel));
    }
  };
  const buildRatingHtml = (score, votes, doubanLink) => {
    const { replaceRatingHtml, starFullHtml, starEmptyHtml } = CURRENT_SITE_INFO;
    const numericScore = /^\d+(?:\.\d+)?$/.test(String(score)) ? parseFloat(score) : 0;
    let ratingHtml = fillPlaceholder(replaceRatingHtml || "", "link", doubanLink);
    ratingHtml = fillPlaceholder(ratingHtml, "score", score);
    ratingHtml = fillPlaceholder(ratingHtml, "scorePercent", "".concat(Math.round(numericScore * 10), "%"));
    ratingHtml = fillPlaceholder(ratingHtml, "scoreWidth", "".concat(Math.round(numericScore * 20), "px"));
    ratingHtml = fillPlaceholder(ratingHtml, "votesComma", formatThousands(votes));
    ratingHtml = fillPlaceholder(ratingHtml, "votesText", votes > 0 ? "（".concat(votes, " votes）") : "");
    if (starFullHtml && starEmptyHtml) {
      const fullStars = Math.max(0, Math.min(10, Math.round(parseFloat(score))));
      const stars = Array.from({ length: 10 }, (_, star) => star < fullStars ? starFullHtml : starEmptyHtml).join("");
      ratingHtml = ratingHtml.replace(/\{stars\}/g, () => stars);
    }
    return fillPlaceholder(ratingHtml, "votes", votes);
  };
  const insertRating = (score, votes, doubanLink) => {
    const { replaceRating, replaceRatingHtml, replaceRatingPosition, ratingRewriteHtml, groupRating } = CURRENT_SITE_INFO;
    let $rating = replaceRating && score && replaceRatingHtml ? $(replaceRating).first() : $();
    if (!$rating.length) {
      return false;
    }
    if (ratingRewriteHtml) {
      $rating = rewriteSiteRating($rating);
    }
    labelSiteRating($rating);
    const ratingHtml = buildRatingHtml(score, votes, doubanLink);
    if (groupRating) {
      const $group = $('<div class="douban-rating-group"></div>');
      $group.insertBefore($rating.first());
      $group.append($rating).append(ratingHtml);
    } else if (replaceRatingPosition === "before") {
      $rating.first().before(ratingHtml);
    } else {
      $rating.last().after(ratingHtml);
    }
    return true;
  };
  const addLinkButton = (doubanLink) => {
    const { addLinkButtonAfter, addLinkButtonHtml } = CURRENT_SITE_INFO;
    const $button = addLinkButtonAfter && addLinkButtonHtml ? $(addLinkButtonAfter).first() : $();
    if (!$button.length) {
      return false;
    }
    $button.after(fillPlaceholder(addLinkButtonHtml || "", "link", doubanLink));
    return true;
  };
  const replaceNativeInfo = (doubanData, doubanLink, titleLink = doubanLink) => {
    if (!doubanData || document.documentElement.dataset.doubanInserted) {
      return;
    }
    const summary = hasChineseText(doubanData.summary) ? doubanData.summary : "";
    const results = [
      // 横幅下方新增中文片名行，横幅保持站点原样（如 BTN 顶部 TVDB 横幅）
      addTitleLine(doubanData, titleLink),
      insertChineseTitle$1(doubanData.title, titleLink),
      replaceOverviewText(summary),
      replaceOverviewAfterLabel(summary),
      // 站点评分模板是豆瓣样式的，只插豆瓣评分；TMDB 兜底的评分不放进来，免得冒充豆瓣
      insertRating(doubanData.ratingSource === "douban" ? formatRating(doubanData.rating) : "", doubanData.votes, doubanLink),
      // Series Summary：以原生 tab 形式融入豆瓣简介（豆图标 + 中文简介）
      addDoubanSummaryTab(doubanData),
      addLinkButton(doubanLink)
    ];
    if (results.some(Boolean)) {
      document.documentElement.dataset.doubanInserted = "1";
    }
  };
  const addDarkLinkButton = () => {
    const { addDarkLinkButtonAfter, addDarkLinkButtonHtml } = CURRENT_SITE_INFO;
    if (!addDarkLinkButtonAfter || !addDarkLinkButtonHtml) {
      return;
    }
    const $button = $(addDarkLinkButtonAfter).first();
    if ($button.length) {
      $button.after(addDarkLinkButtonHtml);
    }
  };
  const renderGenericDetail = async (info, { link, titleLink = link }) => {
    if (usesNativeFusion()) {
      replaceNativeInfo(info, link, titleLink);
    } else {
      await renderDoubanCard(info, link);
    }
  };
  const TMDB_API_URL = "https://api.themoviedb.org/3";
  const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";
  const TMDB_POSTER_SIZE = "w500";
  const TMDB_API_KEY_STORAGE = "tmdb_api_key";
  const TMDB_CACHE_KEY = "tmdb_v1";
  const TMDB_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1e3;
  const TMDB_REQUEST_INTERVAL = 100;
  const TMDB_RETRY_DELAY = 1500;
  const TMDB_ZH_REGIONS = ["CN", "HK", "TW"];
  const getTmdbApiKey = () => String(GM_getValue(TMDB_API_KEY_STORAGE) || "").trim();
  const isV4Token = (key) => /^eyJ/i.test(String(key || "").trim());
  const setTmdbApiKey = (key) => GM_setValue(TMDB_API_KEY_STORAGE, String(key || "").trim());
  const hasTmdbApiKey = () => !!getTmdbApiKey();
  const waitTmdbRequestSlot = createRequestGate(TMDB_REQUEST_INTERVAL);
  const tmdbCache = createStore(TMDB_CACHE_KEY, TMDB_CACHE_EXPIRE_TIME);
  const tmdbMissKeys = /* @__PURE__ */ new Set();
  const isTmdbError = (data) => !data || typeof data !== "object" || "status_code" in data;
  const isRetryableTmdbError = (error) => {
    if ((error == null ? void 0 : error.tmdbStatusCode) !== void 0) {
      return error.tmdbStatusCode === 25;
    }
    const status = Number(error == null ? void 0 : error.status) || 0;
    return !status || status === 429 || status >= 500;
  };
  const fetchTmdbApi = async (path, allowRetry = true) => {
    if (!hasTmdbApiKey()) {
      return null;
    }
    await waitTmdbRequestSlot();
    try {
      const key = getTmdbApiKey();
      const options = { responseType: "json" };
      let url = "".concat(TMDB_API_URL).concat(path);
      if (isV4Token(key)) {
        options.headers = { Authorization: "Bearer ".concat(key) };
      } else {
        const sep = path.includes("?") ? "&" : "?";
        url += "".concat(sep, "api_key=").concat(encodeURIComponent(key));
      }
      const data = await gmFetch(url, options);
      if (isTmdbError(data)) {
        throw Object.assign(new Error((data == null ? void 0 : data.status_message) || "TMDB 请求失败"), { tmdbStatusCode: data == null ? void 0 : data.status_code });
      }
      return data;
    } catch (error) {
      logError("TMDB", error);
      if (!allowRetry || !isRetryableTmdbError(error)) {
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, TMDB_RETRY_DELAY));
      return fetchTmdbApi(path, false);
    }
  };
  const pickChineseTranslation = (translations) => {
    const zh = (translations || []).filter((item) => item.iso_639_1 === "zh" && item.data);
    for (const region of TMDB_ZH_REGIONS) {
      const hit = zh.find((item) => item.iso_3166_1 === region);
      if (hit) {
        return hit.data;
      }
    }
    return null;
  };
  const chineseFrom = (translated, original) => {
    const fromTranslation = (translated || "").trim();
    if (fromTranslation) {
      return fromTranslation;
    }
    return containsChinese(original) ? String(original).trim() : "";
  };
  const normalizeTmdbMovie = (data) => {
    var _a;
    const zh = pickChineseTranslation((_a = data.translations) == null ? void 0 : _a.translations);
    return {
      mediaType: "movie",
      tmdbId: String(data.id),
      title: chineseFrom(zh == null ? void 0 : zh.title, data.title),
      year: (data.release_date || "").slice(0, 4),
      summary: chineseFrom(zh == null ? void 0 : zh.overview, data.overview),
      poster: data.poster_path ? "".concat(TMDB_IMAGE_URL, "/").concat(TMDB_POSTER_SIZE).concat(data.poster_path) : "",
      rating: parseFloat(String(data.vote_average)) || 0,
      votes: parseInt(String(data.vote_count), 10) || 0,
      webUrl: "https://www.themoviedb.org/movie/".concat(data.id)
    };
  };
  const normalizeTmdbTv = (data) => {
    var _a;
    const zh = pickChineseTranslation((_a = data.translations) == null ? void 0 : _a.translations);
    return {
      mediaType: "tv",
      tmdbId: String(data.id),
      title: chineseFrom(zh == null ? void 0 : zh.name, data.name),
      year: (data.first_air_date || "").slice(0, 4),
      summary: chineseFrom(zh == null ? void 0 : zh.overview, data.overview),
      poster: data.poster_path ? "".concat(TMDB_IMAGE_URL, "/").concat(TMDB_POSTER_SIZE).concat(data.poster_path) : "",
      rating: parseFloat(String(data.vote_average)) || 0,
      votes: parseInt(String(data.vote_count), 10) || 0,
      webUrl: "https://www.themoviedb.org/tv/".concat(data.id)
    };
  };
  const findTmdbId = async (imdbId) => {
    var _a, _b, _c, _d;
    if (!imdbId) {
      return null;
    }
    const data = await fetchTmdbApi("/find/".concat(encodeURIComponent(imdbId), "?external_source=imdb_id&language=zh-CN"));
    if (!data) {
      return null;
    }
    if ((_a = data.movie_results) == null ? void 0 : _a.length) {
      return { mediaType: "movie", tmdbId: String(data.movie_results[0].id) };
    }
    if ((_b = data.tv_results) == null ? void 0 : _b.length) {
      return { mediaType: "tv", tmdbId: String(data.tv_results[0].id) };
    }
    const season = (_c = data.tv_season_results) == null ? void 0 : _c[0];
    const episode = (_d = data.tv_episode_results) == null ? void 0 : _d[0];
    if (season == null ? void 0 : season.show_id) {
      return { mediaType: "tv", tmdbId: String(season.show_id) };
    }
    if (episode == null ? void 0 : episode.show_id) {
      return { mediaType: "tv", tmdbId: String(episode.show_id) };
    }
    return null;
  };
  const getTmdbDetail = async (mediaType, tmdbId) => {
    const path = mediaType === "movie" ? "/movie/".concat(tmdbId) : "/tv/".concat(tmdbId);
    const data = await fetchTmdbApi("".concat(path, "?language=zh-CN&append_to_response=translations,external_ids"));
    if (!data) {
      return null;
    }
    return mediaType === "movie" ? normalizeTmdbMovie(data) : normalizeTmdbTv(data);
  };
  const getTmdbInfo = async (imdbId) => {
    if (!hasTmdbApiKey() || !imdbId) {
      return null;
    }
    const cacheKey = "imdb:".concat(imdbId);
    const cached = tmdbCache.get(cacheKey);
    if ((cached == null ? void 0 : cached.info) && Date.now() - cached.updateTime < TMDB_CACHE_EXPIRE_TIME) {
      return cached.info;
    }
    if (tmdbMissKeys.has(cacheKey)) {
      return null;
    }
    const found = await findTmdbId(imdbId);
    if (!found) {
      tmdbMissKeys.add(cacheKey);
      return null;
    }
    const info = await getTmdbDetail(found.mediaType, found.tmdbId);
    if (!info) {
      tmdbMissKeys.add(cacheKey);
      return null;
    }
    tmdbCache.set(cacheKey, { info, updateTime: Date.now() });
    return info;
  };
  const pickTmdbSearchHit = (results, query, year, latin, kind) => {
    const list = Array.isArray(results) ? results : [];
    return list.find((item) => {
      const itemYear = (item.release_date || item.first_air_date || "").slice(0, 4);
      if (year && itemYear !== String(year)) {
        return false;
      }
      if (!latin) {
        return true;
      }
      const names = kind === "tv" ? [item.name, item.original_name] : [item.title, item.original_title];
      return names.some((name) => name && name.length > 2 && normalizeTitle(name) === normalizeTitle(query));
    }) || null;
  };
  const searchTmdbByTitle = async (title, year, mediaType) => {
    const kind = mediaType === "tv" ? "tv" : "movie";
    const query = String(title || "").trim();
    if (!query) {
      return null;
    }
    const latin = /^[\x20-\x7e]+$/.test(query);
    const years = kind === "tv" && year && latin ? [year, ""] : [year || ""];
    for (const itemYear of years) {
      const params = ["query=".concat(encodeURIComponent(query)), "language=zh-CN"];
      if (itemYear) {
        params.push(kind === "tv" ? "first_air_date_year=".concat(encodeURIComponent(itemYear)) : "year=".concat(encodeURIComponent(itemYear)));
      }
      const data = await fetchTmdbApi("/search/".concat(kind, "?").concat(params.join("&")));
      const hit = pickTmdbSearchHit(data == null ? void 0 : data.results, query, itemYear, latin, kind);
      if (hit) {
        return { mediaType: kind, tmdbId: String(hit.id) };
      }
    }
    return null;
  };
  const getTmdbInfoByTitle = async (title, year, mediaType) => {
    if (!hasTmdbApiKey() || !title) {
      return null;
    }
    const cacheKey = "title:".concat(normalizeTitle(title), "|").concat(year || "", "|").concat(mediaType || "");
    const cached = tmdbCache.get(cacheKey);
    if ((cached == null ? void 0 : cached.info) && Date.now() - cached.updateTime < TMDB_CACHE_EXPIRE_TIME) {
      return cached.info;
    }
    if (tmdbMissKeys.has(cacheKey)) {
      return null;
    }
    const found = await searchTmdbByTitle(title, year, mediaType);
    if (!found) {
      tmdbMissKeys.add(cacheKey);
      return null;
    }
    const info = await getTmdbDetail(found.mediaType, found.tmdbId);
    if (!info) {
      tmdbMissKeys.add(cacheKey);
      return null;
    }
    tmdbCache.set(cacheKey, { info, updateTime: Date.now() });
    return info;
  };
  const getTmdbSeasonEpisodeCount = async (tmdbId, season) => {
    if (!hasTmdbApiKey() || !tmdbId || !season) {
      return 0;
    }
    const cacheKey = "season:".concat(tmdbId, ":").concat(season);
    const cached = tmdbCache.get(cacheKey);
    if (cached && Date.now() - cached.updateTime < TMDB_CACHE_EXPIRE_TIME) {
      return cached.count || 0;
    }
    const data = await fetchTmdbApi("/tv/".concat(encodeURIComponent(tmdbId), "/season/").concat(encodeURIComponent(season), "?language=zh-CN"));
    const count = Array.isArray(data == null ? void 0 : data.episodes) ? data.episodes.length : 0;
    tmdbCache.set(cacheKey, { count, updateTime: Date.now() });
    return count;
  };
  const getTmdbPoster = async (imdbId, title = "", year = "", mediaType = "") => {
    const info = imdbId && await getTmdbInfo(imdbId) || (title ? await getTmdbInfoByTitle(title, year, mediaType) : null);
    return (info == null ? void 0 : info.poster) || "";
  };
  const mergeTmdbInfo = async (info, imdbId, release = null) => {
    var _a, _b;
    const needTitle = !containsChinese(info == null ? void 0 : info.title);
    const needSummary = !hasChineseText(info == null ? void 0 : info.summary);
    const needPoster = !(info == null ? void 0 : info.poster);
    const needRating = !(((_a = info == null ? void 0 : info.rating) != null ? _a : 0) > 0);
    if (!needTitle && !needSummary && !needPoster && !needRating) {
      return info;
    }
    const searchTitle = (info == null ? void 0 : info.originalTitle) || ((_b = release == null ? void 0 : release.queries) == null ? void 0 : _b[0]) || (release == null ? void 0 : release.name) || "";
    const mediaType = (release == null ? void 0 : release.season) ? "tv" : (info == null ? void 0 : info.subtype) || "";
    const tmdb = imdbId && await getTmdbInfo(imdbId) || (searchTitle ? await getTmdbInfoByTitle(searchTitle, (info == null ? void 0 : info.year) || (release == null ? void 0 : release.year) || "", mediaType) : null);
    if (!tmdb) {
      return info || null;
    }
    const merged = info ? __spreadValues({}, info) : createMediaInfo();
    merged.titleSource = info ? "douban" : "";
    if (needTitle && tmdb.title) {
      merged.title = tmdb.title;
      merged.titleSource = "tmdb";
    }
    if (needSummary && tmdb.summary) {
      merged.summary = tmdb.summary;
    }
    if (needPoster && tmdb.poster) {
      merged.poster = tmdb.poster;
    }
    if (needRating && tmdb.rating) {
      merged.rating = tmdb.rating;
      merged.votes = tmdb.votes || 0;
      merged.ratingSource = "tmdb";
    }
    merged.tmdbUrl = tmdb.webUrl;
    merged.tmdbId = tmdb.tmdbId;
    merged.mediaType = tmdb.mediaType;
    return merged;
  };
  const registerTmdbMenu = () => {
    GM_registerMenuCommand("设置 TMDB API Key（豆瓣兜底）", () => {
      const input = window.prompt(
        "请输入 TMDB 的 API Read Access Token（v4，在 themoviedb.org/settings/api 申请）\n也兼容 v3 的 api_key，粘哪种都能用。\n留空并确定可清除已保存的 Key。保存后刷新页面生效。",
        getTmdbApiKey()
      );
      if (input === null) {
        return;
      }
      setTmdbApiKey(input);
      if (input.trim()) {
        window.alert("TMDB API Key 已保存，刷新页面后生效。");
      } else {
        window.alert("TMDB API Key 已清除，豆瓣兜底已关闭。");
      }
    });
  };
  const getCachedInfo = (imdbId) => {
    const cached = doubanDetailCache.get(imdbId);
    const expired = (cached == null ? void 0 : cached.updateTime) && Date.now() - cached.updateTime >= DOUBAN_DETAIL_CACHE_EXPIRE_TIME;
    const info = cached && !expired ? normalizeMediaInfo(cached) : null;
    return info && containsChinese(info.title) ? info : null;
  };
  const loadDoubanData = async (imdbId) => getCachedInfo(imdbId) || await fetchDoubanInfoByImdb(imdbId) || await fetchDoubanInfoBySearch(imdbId);
  const renderDetailPage = async (imdbId, adapter) => {
    try {
      const info = await mergeTmdbInfo(await loadDoubanData(imdbId), imdbId);
      if (!info) {
        throw new Error("没有找到影片条目");
      }
      const link = info.doubanId ? getDoubanSubjectUrl(info.doubanId) : info.tmdbUrl || "";
      const titleLink = info.titleSource === "tmdb" && info.tmdbUrl ? info.tmdbUrl : link;
      await adapter.renderDetail(info, { imdbId, link, titleLink });
    } catch (error) {
      logError(error);
      adapter.onDetailMissing();
      addDarkLinkButton();
    }
  };
  const RELEASE_TECH_PATTERN = new RegExp("\\b(?:".concat([
    "Blu-?Ray",
    "BRRip",
    "BDRip",
    "DVDRip",
    "DVD",
    "HDTV",
    "PDTV",
    "WEB-?DL",
    "WEB-?Rip",
    "REMUX",
    "UHD",
    "HDRip",
    "HDRIp",
    "PROPER",
    "REPACK",
    "COMPLETE",
    "AMZN",
    "NF",
    "HULU",
    "DSNP",
    "ATVP",
    "HMAX",
    "CRAV",
    "PCOK",
    "iTunes",
    "HEVC",
    "AVC",
    "x26[45]",
    "H26[45]",
    "VC-?1",
    "TrueHD",
    "DTS(?:-HD)?(?: ?MA)?",
    "DDP\\d?",
    "DD\\+?",
    "Atmos",
    "FLAC",
    "AAC",
    "EAC3",
    "LPCM",
    "OPUS",
    "HDR\\d*\\+?",
    "Do?Vi(?:sion)?\\d*",
    "DV\\d*",
    "SDR",
    "10bit",
    "8bit",
    // 分辨率只列真实出现过的档位（不按任意四位数匹配，避免吃掉片名里的 2049 这类数字），
    // 后缀 p/i 可选：HDS 写的是不带后缀的 2160
    "(?:480|576|720|1080|2160|4320)[pi]?",
    "\\d+x\\d+",
    // 混合版（HDT 的固定标签）；EXTENDED 这类版本词不列，片名本身可能带这些词
    "HYBRID",
    "[48]K",
    "S\\d{1,3}(?:E\\d{1,3})?(?:-E?\\d{1,3})?",
    "E\\d{1,3}"
  ].join("|"), ")"), "i");
  const RELEASE_SEASON_PATTERN = /S(\d{1,3})(?:[-\s]?E(\d{1,4})(?:[-\s]?E\d{1,3})*)?(?![a-z0-9])|Season\s+(\d{1,3})(?:\s+Episode\s+(\d{1,3}))?/i;
  const normalizeReleaseText = (rawTitle) => String(rawTitle || "").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\b([hx])[._]?(26[45])\b/gi, "$1$2").replace(/[._]+/g, " ").replace(/\s+/g, " ").trim();
  const matchSeasonEpisode = (text) => {
    var _a;
    const matched = text.match(RELEASE_SEASON_PATTERN);
    if (!matched) {
      return { season: 0, episode: 0, index: -1 };
    }
    return {
      season: parseInt(matched[1] || matched[3], 10),
      episode: parseInt(matched[2] || matched[4] || "0", 10),
      index: (_a = matched.index) != null ? _a : -1
    };
  };
  const parseSeasonNumber = (rawTitle) => matchSeasonEpisode(normalizeReleaseText(rawTitle)).season;
  const parseReleaseTitle = (rawTitle) => {
    var _a;
    const text = normalizeReleaseText(rawTitle);
    if (!text) {
      return null;
    }
    const tokens = text.split(" ");
    const toTokenIndex = (charIndex) => text.slice(0, charIndex).split(" ").length - 1;
    const { season, episode, index: seasonCharIndex } = matchSeasonEpisode(text);
    const seasonIndex = seasonCharIndex >= 0 ? toTokenIndex(seasonCharIndex) : -1;
    const techMatched = text.match(RELEASE_TECH_PATTERN);
    const techIndex = techMatched ? toTokenIndex((_a = techMatched.index) != null ? _a : 0) : tokens.length;
    let nameTokens = tokens.slice(0, seasonIndex >= 0 ? Math.min(seasonIndex, techIndex) : techIndex);
    let year = "";
    for (let index = nameTokens.length - 1; index > 0; index--) {
      const bareToken = nameTokens[index].replace(/^[[({<]+|[)\]}>:,;]+$/g, "");
      if (/^(?:19|20)\d{2}$/.test(bareToken)) {
        year = bareToken;
        nameTokens = nameTokens.slice(0, index);
        break;
      }
    }
    const name = nameTokens.join(" ").replace(/[\s\-–—:;,]+$/, "").trim();
    if (!name) {
      return null;
    }
    const akaParts = name.split(/\s+AKA\s+/i).map((part) => part.trim()).filter(Boolean);
    const queries = akaParts.flatMap((part) => {
      const slashParts = part.split(/\s*\/\s*/).map((item) => item.trim()).filter(Boolean);
      return slashParts.length > 1 && slashParts.some((item) => /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(item)) ? slashParts : [part];
    });
    return { name, queries, year, season, episode };
  };
  const formatListTitle = (subject, release, episodeCount = 0, bracketYear = false) => {
    const baseTitle = stripSeasonSuffix(subject.title);
    const year = release.year || subject.year || "";
    const yearText = year ? bracketYear ? " [".concat(year, "]") : " (".concat(year, ")") : "";
    if (!release.season) {
      return "".concat(baseTitle).concat(yearText);
    }
    const seasonText = "第".concat(numberToChinese(release.season), "季");
    if (release.episode) {
      return "".concat(baseTitle, " ").concat(seasonText, " 第").concat(release.episode, "集").concat(yearText);
    }
    if (episodeCount > 0) {
      return "".concat(baseTitle, " ").concat(seasonText, " 全").concat(episodeCount, "集").concat(yearText);
    }
    return "".concat(baseTitle, " ").concat(seasonText).concat(yearText);
  };
  const isSpecialSubject = (item) => /特典|OVA|特別篇|特别篇|短片|饭制|花絮/.test(item.title || "");
  const pickListSubject = (subjects, release, fuzzy = false) => {
    if (!subjects.length) {
      return null;
    }
    if (fuzzy) {
      return subjects.find((item) => release.year && String(item.year) === String(release.year)) || subjects[0];
    }
    const name = normalizeTitle(release.name);
    const aliasNames = (release.queries || []).map((query) => normalizeTitle(query)).filter((normalized) => normalized.length > 2 && normalized !== name);
    const yearHit = (item) => release.year && String(item.year) === String(release.year);
    const nonLatinHit = (item) => /[^\x20-\x7e]/.test(item.originalTitle || "");
    const nameHit = (item) => {
      const original = item.originalTitle || "";
      if (/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(original)) {
        return false;
      }
      const normalized = normalizeTitle(original);
      return normalized.length >= 2 && normalized === name || aliasNames.includes(normalized);
    };
    const seasonMarkers = release.season ? ["第".concat(release.season, "季"), "第".concat(numberToChinese(release.season), "季")] : [];
    const seasonHit = (item) => seasonMarkers.some((marker) => (item.title || "").includes(marker));
    const kindHit = (item) => release.season ? item.subtype !== "movie" : item.subtype !== "tv";
    const nameRelated = (item) => {
      const original = item.originalTitle || "";
      if (/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(original)) {
        return true;
      }
      const normalized = normalizeTitle(original);
      return normalized.length > 2 && (name.includes(normalized) || normalized.includes(name) || aliasNames.some((alias) => alias.includes(normalized) || normalized.includes(alias)));
    };
    const nameMatched = subjects.some(nameHit);
    if (release.season) {
      const seasonCandidates = subjects.filter((item) => kindHit(item) && !isSpecialSubject(item));
      const seasonOnly = seasonCandidates.filter(seasonHit);
      return subjects.find((item) => seasonHit(item) && nameHit(item)) || subjects.find((item) => seasonHit(item) && yearHit(item)) || (seasonOnly.length === 1 && nameRelated(seasonOnly[0]) ? seasonOnly[0] : null) || subjects.find((item) => nameHit(item) && kindHit(item)) || subjects.find((item) => yearHit(item) && kindHit(item)) || // 豆瓣把原始片名写成中文/日文时（如 妄想代理人），英文片名相等的条目只是同名电影，
      // 这时若剧集条目只有一条，它就是目标作品；有多条时区分不出是哪一季，保持原样。
      // 原始片名是拉丁文字却与资源片名无关的同样是别家剧集
      // （如 Road Wars 会搜回 1989 年的《战争之路》），不能要
      (nameMatched && seasonCandidates.length === 1 && nameRelated(seasonCandidates[0]) ? seasonCandidates[0] : null);
    }
    const titleHit = (item) => {
      if (nonLatinHit(item)) {
        return true;
      }
      const original = normalizeTitle(item.originalTitle);
      return original.length > 2 && name.includes(original);
    };
    return subjects.find((item) => nameHit(item) && kindHit(item) && yearHit(item)) || subjects.find((item) => nameHit(item) && kindHit(item)) || subjects.find((item) => nameHit(item)) || // 年份兜底：同年份、同类型，且原始片名对得上资源片名
    // （如 Parasite 2019 → 寄生虫、Dark Water 2002 → 鬼水怪谈）；
    // 原始片名是英文却与资源片名互不包含，说明是另一部片子，不能凭年份兜底
    // （如 What If Christmas 2026 不能错配成同年份的 What We Did at Christmas）
    subjects.find((item) => yearHit(item) && kindHit(item) && titleHit(item));
  };
  const isSameListSubject = (a, b) => {
    const titleA = stripSeasonSuffix((a == null ? void 0 : a.title) || "");
    const titleB = stripSeasonSuffix((b == null ? void 0 : b.title) || "");
    const sameTitle = !!titleA && titleA === titleB;
    const sameOriginal = !!(a == null ? void 0 : a.originalTitle) && !!(b == null ? void 0 : b.originalTitle) && normalizeTitle(a.originalTitle) === normalizeTitle(b.originalTitle);
    return sameTitle || sameOriginal;
  };
  const LIST_SEARCH_CACHE_KEY = "douban_list_v1";
  const LIST_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1e3;
  const BATCH_CONCURRENCY = 5;
  const LIST_REQUEST_INTERVAL = 400;
  const LIST_RETRY_DELAY = 1500;
  const waitListRequestSlot = createRequestGate(LIST_REQUEST_INTERVAL);
  const LIST_DETAIL_INTERVAL = 400;
  const waitListDetailSlot = createRequestGate(LIST_DETAIL_INTERVAL);
  const mergeListInfo = async (info, imdbId, release = null) => {
    var _a;
    if (!imdbId && !((_a = release == null ? void 0 : release.queries) == null ? void 0 : _a.length) && !(release == null ? void 0 : release.name)) {
      return info;
    }
    try {
      return await mergeTmdbInfo(info, imdbId, release) || info;
    } catch (error) {
      logError(error);
      return info;
    }
  };
  const fetchDoubanListApi = async (path, allowRetry = true, detailGate = false) => {
    await (detailGate ? waitListDetailSlot() : waitListRequestSlot());
    try {
      return await fetchDoubanApi(path);
    } catch (error) {
      if (!allowRetry || (error == null ? void 0 : error.status) === 404) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, LIST_RETRY_DELAY));
      return fetchDoubanListApi(path, false, detailGate);
    }
  };
  const listCache = createStore(LIST_SEARCH_CACHE_KEY, LIST_CACHE_EXPIRE_TIME);
  const searchDoubanSubjects = async (query) => {
    var _a;
    const cached = listCache.get(query);
    if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
      return (cached.subjects || []).map(normalizeMediaInfo).filter((item) => !!(item == null ? void 0 : item.doubanId));
    }
    try {
      const data = await fetchDoubanListApi("/search?q=".concat(encodeURIComponent(query)));
      const subjects = ((_a = data == null ? void 0 : data.subjects) != null ? _a : []).map(fromDoubanSubject).filter((item) => item.doubanId);
      subjects.forEach((item) => {
        if (item.poster) {
          listCache.set("poster:".concat(item.doubanId), { poster: item.poster, raw: item.posterFallback, updateTime: Date.now() });
        }
      });
      listCache.set(query, { subjects, updateTime: Date.now() });
      return subjects;
    } catch (error) {
      logError(error);
      return [];
    }
  };
  const getSubjectDetail = async (doubanId, imdbId = "", detailGate = false, release = null) => {
    if (!doubanId) {
      return null;
    }
    const cacheKey = "detail:".concat(doubanId);
    const cached = listCache.get(cacheKey);
    const applyTmdb = async (detail) => mergeListInfo(detail, imdbId, release);
    if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
      return applyTmdb(createMediaInfo(__spreadProps(__spreadValues({}, normalizeMediaInfo(cached.detail)), { doubanId: String(doubanId) })));
    }
    try {
      const data = await fetchDoubanListApi("/subject/".concat(doubanId), true, detailGate);
      if (!data || !data.id && !data.title) {
        return null;
      }
      const detail = fromDoubanSubject(data);
      detail.doubanId = String(doubanId);
      if (!detail.poster) {
        const cachedPoster = listCache.get("poster:".concat(doubanId)) || {};
        const posterUrl = cachedPoster.raw || cachedPoster.poster || "";
        detail.poster = getLargePoster(posterUrl);
        detail.posterFallback = posterUrl;
      }
      listCache.set(cacheKey, { detail, updateTime: Date.now() });
      return applyTmdb(detail);
    } catch (error) {
      logError(error);
      return null;
    }
  };
  const getSubjectByImdb = async (imdbId) => {
    var _a, _b;
    const cacheKey = "imdb:".concat(imdbId);
    const cached = listCache.get(cacheKey);
    if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
      return normalizeMediaInfo(cached.subject);
    }
    try {
      const { id: idUrl } = (_a = await fetchDoubanListApi("/imdb/".concat(imdbId))) != null ? _a : {};
      const doubanId = (_b = String(idUrl || "").match(/(?:movie|subject)\/(\d+)/)) == null ? void 0 : _b[1];
      if (!doubanId) {
        return null;
      }
      const detail = await getSubjectDetail(doubanId);
      if (!detail) {
        return { missing: true };
      }
      const subject = __spreadProps(__spreadValues({}, detail), { doubanId });
      listCache.set(cacheKey, { subject, updateTime: Date.now() });
      return subject;
    } catch (error) {
      logError(error);
      return null;
    }
  };
  const findSeasonSubject = async (subject, release, { searchUnmarked = false } = {}) => {
    var _a, _b;
    const season = (release == null ? void 0 : release.season) || 0;
    if (!release || season <= 1 || !(subject == null ? void 0 : subject.title)) {
      return subject;
    }
    const hitSeason = (_b = (_a = subject.title.match(/第(.+?)季/)) == null ? void 0 : _a[1]) != null ? _b : "";
    if (hitSeason === String(season) || hitSeason === numberToChinese(season) || !hitSeason && !searchUnmarked) {
      return subject;
    }
    const seasonSubject = pickListSubject(
      await searchDoubanSubjects("".concat(stripSeasonSuffix(subject.title), " 第").concat(season, "季")),
      release
    );
    return seasonSubject && isSameListSubject(seasonSubject, subject) ? seasonSubject : subject;
  };
  const resolveListSubject = async (release, imdbId = "") => {
    var _a;
    const queries = ((_a = release.queries) == null ? void 0 : _a.length) ? release.queries : [release.name || ""];
    let subject = null;
    for (const query of queries) {
      subject = pickListSubject(await searchDoubanSubjects(query), release);
      if (subject) {
        break;
      }
    }
    const yearMismatch = !release.season && !!release.year && !!(subject == null ? void 0 : subject.year) && String(subject.year) !== String(release.year);
    if (imdbId && (!subject || !containsChinese(stripSeasonSuffix(subject.title)) || yearMismatch)) {
      const imdbSubject = await getSubjectByImdb(imdbId);
      if (imdbSubject && "missing" in imdbSubject) {
        if (yearMismatch) {
          subject = null;
        }
      } else if (imdbSubject && containsChinese(stripSeasonSuffix(imdbSubject.title))) {
        subject = imdbSubject;
      }
    }
    if (!subject) {
      return null;
    }
    return findSeasonSubject(subject, release);
  };
  const getTmdbSeasonCount = async (merged, season) => {
    if (!(merged == null ? void 0 : merged.tmdbId) || merged.mediaType !== "tv" || !season) {
      return 0;
    }
    try {
      return await getTmdbSeasonEpisodeCount(merged.tmdbId, season) || 0;
    } catch (error) {
      logError(error);
      return 0;
    }
  };
  const getSubjectEpisodeCount = async (doubanId) => {
    if (!doubanId) {
      return 0;
    }
    const detail = await getSubjectDetail(doubanId);
    return (detail == null ? void 0 : detail.episodesCount) || 0;
  };
  const listResolveCache = /* @__PURE__ */ new Map();
  const resolveListEntry = async (release, imdbId) => {
    const key = [
      imdbId ? "imdb:".concat(imdbId) : "",
      "name:".concat(titleKey(release.name)),
      release.year || "",
      release.season || 0,
      release.episode || 0
    ].join("|");
    if (listResolveCache.has(key)) {
      return listResolveCache.get(key);
    }
    const pending = (async () => {
      const subject = await resolveListSubject(release, imdbId);
      const merged = await mergeListInfo(subject, imdbId, release);
      if (!merged || !containsChinese(stripSeasonSuffix(merged.title))) {
        return null;
      }
      const episodeCount = release.season ? merged.doubanId ? await getSubjectEpisodeCount(merged.doubanId) : await getTmdbSeasonCount(merged, release.season) : 0;
      if (release.episode && episodeCount > 0 && release.episode > episodeCount * 2 + 5) {
        return null;
      }
      return { merged, episodeCount };
    })();
    listResolveCache.set(key, pending);
    return pending;
  };
  const getListRating = (info, doubanId, tmdbFallback = true) => {
    const score = parseFloat(String(info.rating)) || 0;
    if (!score) {
      return null;
    }
    const value = score.toFixed(1);
    if (!doubanId || info.ratingSource === "tmdb") {
      if (!tmdbFallback) {
        return null;
      }
      return info.tmdbUrl ? { label: "TMDB", value, link: info.tmdbUrl } : null;
    }
    return { label: "豆瓣", value, link: getDoubanSubjectUrl(doubanId) };
  };
  const createBatchRunner = ({ collect, handle, concurrency }) => {
    let running = false;
    return async () => {
      if (running) {
        return;
      }
      running = true;
      try {
        let items = collect();
        while (items.length) {
          const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
            while (items.length) {
              await handle(items.shift());
            }
          });
          await Promise.all(workers);
          items = collect();
        }
      } finally {
        running = false;
      }
    };
  };
  const observeDomChanges = (callback, delay = 300) => {
    let timer;
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(callback, delay);
    }).observe(document.body, { childList: true, subtree: true });
  };
  const PTP_DOUBAN_RATING_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g transform="translate(32 32) scale(0.74) translate(-32 -32)"><g transform="translate(5 -5) rotate(13 32 32)"><rect x="10" y="17" width="44" height="30" rx="4" fill="#009845"/></g><path fill="#007722" d="M12 20h40a4 4 0 0 1 4 4v6a3.6 3.6 0 0 0 0 7.2v6a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-6a3.6 3.6 0 0 0 0-7.2v-6a4 4 0 0 1 4-4z"/><text x="32" y="41.2" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="18" font-weight="700" fill="#ffffff" letter-spacing="1">豆瓣</text></g></svg>'
  ));
  const PTP_TOP10_DOUBAN_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><g transform="translate(2.5 -2.5) rotate(13 16 16)"><rect x="5" y="8.5" width="22" height="15" rx="2" fill="#009845"/></g><path fill="#007722" d="M6 10h20a2 2 0 0 1 2 2v3a1.8 1.8 0 0 0 0 3.6v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a1.8 1.8 0 0 0 0-3.6v-3a2 2 0 0 1 2-2z"/><text x="16" y="20.4" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="9" font-weight="700" fill="#ffffff">豆瓣</text></svg>'
  ));
  const PTP_TMDB_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><rect x="3" y="6" width="26" height="20" rx="4" fill="#01b4e4"/><text x="16" y="18.2" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="7.6" font-weight="700" fill="#ffffff">TMDB</text></svg>'
  ));
  const TITLE_STYLE_PROPERTIES = [
    "fontSize",
    "color",
    "fontWeight",
    "fontFamily",
    "fontStyle",
    "lineHeight",
    "letterSpacing",
    "textTransform",
    "textDecoration"
  ];
  const copyTextStyle = (from, to) => {
    const style = getComputedStyle(from);
    TITLE_STYLE_PROPERTIES.forEach((property) => {
      to.style[property] = style[property];
    });
  };
  const findImdbIdIn = (scope) => {
    var _a, _b;
    const href = ((_a = scope == null ? void 0 : scope.querySelector('a[href*="imdb.com/title/"]')) == null ? void 0 : _a.getAttribute("href")) || "";
    return ((_b = href.match(/imdb\.com\/title\/(tt\d+)/)) == null ? void 0 : _b[1]) || "";
  };
  const ptpTop10Infos = /* @__PURE__ */ new Map();
  const getTop10GroupId = (link) => {
    var _a;
    return (((_a = link == null ? void 0 : link.getAttribute("href")) == null ? void 0 : _a.match(/torrents\.php\?id=(\d+)/)) || [])[1] || "";
  };
  const getTop10Year = (text) => (String(text || "").match(/((?:19|20)\d{2})/) || [])[1] || "";
  const insertTop10Title = (titleLink, text, parent, ref) => {
    parent.querySelectorAll(":scope > .douban-top10-title").forEach((node) => node.remove());
    const anchor = document.createElement("a");
    anchor.href = titleLink.getAttribute("href") || "#";
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.title = text;
    anchor.textContent = text;
    copyTextStyle(titleLink, anchor);
    const wrapper = document.createElement("div");
    wrapper.className = "douban-top10-title";
    wrapper.style.setProperty("display", "block", "important");
    wrapper.style.setProperty("white-space", "normal", "important");
    wrapper.appendChild(anchor);
    parent.insertBefore(wrapper, ref || null);
  };
  const addTop10CoverRating = (movie, rating) => {
    const host2 = movie.node.querySelector(".cover-movie-list__movie__rating-and-tags");
    if (!host2) {
      return;
    }
    const imdbLink = host2.querySelector("a.cover-movie-list__movie__rating");
    if (imdbLink && !imdbLink.dataset.doubanTop10ImdbLabel) {
      imdbLink.dataset.doubanTop10ImdbLabel = "1";
      imdbLink.textContent = "IMDb ".concat(imdbLink.textContent);
    }
    if (!rating) {
      return;
    }
    host2.querySelectorAll("a.douban-top10-rating").forEach((node) => node.remove());
    const anchor = document.createElement("a");
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.className = "cover-movie-list__movie__rating douban-top10-rating";
    anchor.href = rating.link;
    anchor.textContent = "".concat(rating.label, " ").concat(rating.value);
    if (imdbLink) {
      imdbLink.after(anchor);
    } else {
      host2.prepend(anchor);
    }
  };
  const addTop10ListRating = (movie, rating) => {
    const host2 = movie.node.querySelector(".basic-movie-list__movie__ratings-and-tags");
    if (!host2 || !rating) {
      return;
    }
    host2.querySelectorAll(".douban-top10-rating").forEach((node) => node.remove());
    const box = document.createElement("div");
    box.className = "basic-movie-list__movie__rating-container douban-top10-rating";
    const title = document.createElement("span");
    title.className = "basic-movie-list__movie__rating__title";
    const link = document.createElement("a");
    link.target = "_blank";
    link.rel = "noreferrer";
    link.href = rating.link;
    link.textContent = rating.label;
    title.appendChild(link);
    title.appendChild(document.createTextNode(": "));
    const value = document.createElement("span");
    value.className = "basic-movie-list__movie__rating__rating";
    value.textContent = String(rating.value);
    box.appendChild(title);
    box.appendChild(value);
    const boxes = Array.from(host2.querySelectorAll(".basic-movie-list__movie__rating-container"));
    const imdbBox = boxes.find((item) => item.querySelector('a[href*="imdb.com/title/"]'));
    if (imdbBox) {
      imdbBox.after(box);
    } else {
      host2.prepend(box);
    }
  };
  const addTop10HugeRating = (movie, rating, votes) => {
    const table = movie.node.querySelector(".huge-movie-list__movie__ratings");
    if (!table || !rating) {
      return;
    }
    table.querySelectorAll("tr.douban-top10-rating").forEach((node) => node.remove());
    const imdbRow = Array.from(table.querySelectorAll("tr")).find((row2) => row2.querySelector('a[href*="imdb.com/title/"]'));
    let row;
    if (imdbRow) {
      row = imdbRow.cloneNode(true);
      row.classList.add("douban-top10-rating");
    } else {
      row = document.createElement("tr");
      row.classList.add("douban-top10-rating");
      row.innerHTML = '<td colspan="1" class="nobr huge-movie-list__movie__ratings__icon-column" width="1%"><center><a class="rating"><img style="height: 32px; width: 32px;"></a></center></td><td class="nobr huge-movie-list__movie__ratings__votes-column" width="99%"><span class="rating"></span> <span class="mid">/</span> <span class="outof"> 10</span></td>';
    }
    const link = row.querySelector("a");
    if (!link) {
      return;
    }
    link.href = rating.link;
    link.target = "_blank";
    link.rel = "noreferrer";
    const img = row.querySelector("img");
    if (img) {
      img.src = rating.label === "TMDB" ? PTP_TMDB_ICON : PTP_TOP10_DOUBAN_ICON;
      img.title = rating.label === "TMDB" ? "TMDB" : "Douban";
      img.style.height = "32px";
      img.style.width = "32px";
    }
    const votesCell = row.querySelector("td.huge-movie-list__movie__ratings__votes-column");
    const valueNode = votesCell == null ? void 0 : votesCell.querySelector("span.rating");
    if (valueNode) {
      valueNode.textContent = String(rating.value);
    }
    const br = votesCell == null ? void 0 : votesCell.querySelector("br");
    if (br) {
      if (votes) {
        br.nextSibling.textContent = "(".concat(votes.toLocaleString("en-US"), " votes)");
      } else {
        br.nextSibling.textContent = "";
        br.remove();
      }
    }
    if (imdbRow) {
      imdbRow.after(row);
    } else {
      table.prepend(row);
    }
  };
  const applyTop10Tooltip = (titleLink) => {
    if (titleLink.classList.contains("douban-top10-tooltip-title")) {
      return;
    }
    const info = ptpTop10Infos.get(getTop10GroupId(titleLink));
    if (!info) {
      return;
    }
    titleLink.classList.add("douban-top10-tooltip-title");
    if (containsChinese(info.title)) {
      titleLink.textContent = info.title;
    }
    const tooltip = titleLink.closest(".qtip");
    const synopsis = tooltip == null ? void 0 : tooltip.querySelector(".movie-tooltip__synopsis");
    if (synopsis && info.summary) {
      synopsis.textContent = info.summary;
    }
    if (!info.rating) {
      return;
    }
    const ratings = tooltip == null ? void 0 : tooltip.querySelector(".movie-tooltip__ratings");
    if (!ratings) {
      return;
    }
    const box = document.createElement("div");
    box.className = "movie-tooltip__rating-container douban-top10-rating";
    const title = document.createElement("span");
    title.className = "movie-tooltip__rating__title";
    const link = document.createElement("a");
    link.target = "_blank";
    link.rel = "noreferrer";
    link.href = info.rating.link;
    link.textContent = info.rating.label;
    title.appendChild(link);
    title.appendChild(document.createTextNode(": "));
    const value = document.createElement("span");
    value.className = "movie-tooltip__rating__rating";
    value.textContent = String(info.rating.value);
    box.appendChild(title);
    box.appendChild(value);
    const imdbBox = ratings.querySelector(".movie-tooltip__rating-container");
    if (imdbBox) {
      imdbBox.after(box);
    } else {
      ratings.prepend(box);
    }
  };
  const refreshTop10Tooltips = () => {
    document.querySelectorAll(".qtip .movie-tooltip__title").forEach(applyTop10Tooltip);
  };
  const observeTop10Tooltips = () => {
    new MutationObserver(refreshTop10Tooltips).observe(document.body, { childList: true, subtree: true });
  };
  const collectTop10Movies = () => {
    const movies = [];
    document.querySelectorAll(".cover-movie-list__movie").forEach((node) => {
      var _a;
      const titleLink = node.querySelector(".cover-movie-list__movie__title");
      const groupId = getTop10GroupId(titleLink);
      if (node.dataset.doubanTop10 || !titleLink || !groupId) {
        return;
      }
      movies.push({
        node,
        view: "cover",
        titleLink,
        groupId,
        title: (titleLink.textContent || "").trim(),
        year: getTop10Year((_a = node.querySelector(".cover-movie-list__movie__year")) == null ? void 0 : _a.textContent),
        imdbId: findImdbIdIn(node),
        titleParent: titleLink.parentElement,
        titleRef: null
      });
    });
    document.querySelectorAll(".huge-movie-list__movie").forEach((node) => {
      var _a;
      const titleLink = node.querySelector(".huge-movie-list__movie__title");
      const groupId = getTop10GroupId(titleLink);
      if (node.dataset.doubanTop10 || !titleLink || !groupId) {
        return;
      }
      movies.push({
        node,
        view: "huge",
        titleLink,
        groupId,
        title: (titleLink.textContent || "").trim(),
        year: getTop10Year((_a = node.querySelector(".huge-movie-list__movie__year")) == null ? void 0 : _a.textContent),
        imdbId: findImdbIdIn(node),
        titleParent: node.querySelector(".huge-movie-list__movie__details"),
        titleRef: node.querySelector(".huge-movie-list__movie__tag-list")
      });
    });
    document.querySelectorAll(".basic-movie-list__details-row").forEach((node) => {
      var _a;
      const titleLink = node.querySelector(".basic-movie-list__movie__title");
      const groupId = getTop10GroupId(titleLink);
      if (node.dataset.doubanTop10 || !titleLink || !groupId) {
        return;
      }
      movies.push({
        node,
        view: "list",
        titleLink,
        groupId,
        title: (titleLink.textContent || "").trim(),
        year: getTop10Year((_a = node.querySelector(".basic-movie-list__movie__year")) == null ? void 0 : _a.textContent),
        imdbId: findImdbIdIn(node),
        titleParent: titleLink.closest("td"),
        titleRef: node.querySelector(".basic-movie-list__movie__ratings-and-tags")
      });
    });
    return movies;
  };
  const renderTop10Movie = (movie, data) => {
    var _a;
    if (movie.titleParent) {
      insertTop10Title(movie.titleLink, data.titleText, movie.titleParent, movie.titleRef);
    }
    if (movie.view === "cover") {
      addTop10CoverRating(movie, data.rating);
    } else if (movie.view === "huge") {
      addTop10HugeRating(movie, data.rating, data.votes);
      const synopsis = movie.node.querySelector(".huge-movie-list__movie__synopsis");
      if (synopsis && data.summary) {
        synopsis.textContent = data.summary;
      }
    } else if (movie.view === "list") {
      addTop10ListRating(movie, data.rating);
    } else if (movie.view === "home") {
      const title = (_a = movie.titleParent) == null ? void 0 : _a.querySelector(".douban-top10-title a");
      if (title) {
        title.style.fontWeight = getComputedStyle(movie.titleLink.querySelector("strong") || movie.titleLink).fontWeight;
      }
    }
    refreshTop10Tooltips();
  };
  const ptpTop10Pending = /* @__PURE__ */ new Map();
  const addToPtpTop10Movie = async (movie) => {
    movie.node.dataset.doubanTop10 = "1";
    if (ptpTop10Infos.has(movie.groupId)) {
      const cached = ptpTop10Infos.get(movie.groupId);
      if (cached) {
        renderTop10Movie(movie, cached);
      }
      return;
    }
    let pending = ptpTop10Pending.get(movie.groupId);
    if (!pending) {
      pending = (async () => {
        try {
          const parsed = parseReleaseTitle(movie.title) || {};
          const release = __spreadProps(__spreadValues({}, parsed), { year: movie.year || parsed.year || "" });
          const entry = await resolveListEntry(release, movie.imdbId);
          if (!entry) {
            return null;
          }
          const { merged } = entry;
          const detail = merged.doubanId ? await getSubjectDetail(merged.doubanId, movie.imdbId, true, release) : null;
          const info = detail || merged;
          const data2 = {
            title: merged.title,
            summary: hasChineseText(info.summary) ? info.summary : "",
            rating: getListRating(info, merged.doubanId),
            votes: parseInt(String(info.votes), 10) || 0,
            titleText: formatListTitle(merged, release, 0)
          };
          ptpTop10Infos.set(movie.groupId, data2);
          return data2;
        } catch (error) {
          logError(error);
          return null;
        }
      })();
      ptpTop10Pending.set(movie.groupId, pending);
    }
    const data = await pending;
    if (data) {
      renderTop10Movie(movie, data);
    }
  };
  const processTop10Movies = createBatchRunner({
    collect: collectTop10Movies,
    handle: addToPtpTop10Movie,
    concurrency: BATCH_CONCURRENCY
  });
  const observeTop10Movies = () => observeDomChanges(processTop10Movies);
  const addDoubanTitlesToPtpTop10 = async () => {
    observeTop10Movies();
    observeTop10Tooltips();
    await processTop10Movies();
  };
  const coverViewCache = /* @__PURE__ */ new Map();
  const readCoverViewMovies = (index) => {
    if (!/^\d+$/.test(index)) {
      return [];
    }
    const cached = coverViewCache.get(index);
    if (cached) {
      return cached;
    }
    const pattern = new RegExp("coverViewJsonData\\s*\\[\\s*".concat(index, "\\s*\\]\\s*=\\s*(\\{[^\\n]*\\})\\s*;"));
    let movies = [];
    for (const script of document.querySelectorAll("script:not([src])")) {
      const matched = (script.textContent || "").match(pattern);
      if (matched) {
        try {
          const parsed = JSON.parse(matched[1]);
          movies = Array.isArray(parsed == null ? void 0 : parsed.Movies) ? parsed.Movies : [];
        } catch (error) {
          movies = [];
        }
        break;
      }
    }
    if (movies.length) {
      coverViewCache.set(index, movies);
    }
    return movies;
  };
  const toImdbId = (value) => {
    var _a;
    const digits = (_a = String(value || "").match(/^(?:tt)?(\d+)$/i)) == null ? void 0 : _a[1];
    return digits ? "tt".concat(digits.padStart(7, "0")) : "";
  };
  const collectPtpHomeMovies = () => {
    const panel = document.querySelector("#last5t[data-coverviewindex]");
    if (!panel) {
      return [];
    }
    const metadata = readCoverViewMovies(panel.getAttribute("data-coverviewindex") || "");
    const movies = [];
    panel.querySelectorAll("table.last5-movies__table").forEach((table) => {
      var _a, _b;
      const rows = table.querySelectorAll("tr");
      const posters = ((_a = rows[0]) == null ? void 0 : _a.querySelectorAll("a.last5-movies__link")) || [];
      const titles = ((_b = rows[1]) == null ? void 0 : _b.querySelectorAll('a.l_movie[href*="torrents.php?id="]')) || [];
      titles.forEach((titleLink, i) => {
        const node = titleLink.closest("td");
        const groupId = getTop10GroupId(titleLink);
        if (!node || node.dataset.doubanTop10 || !groupId) {
          return;
        }
        const poster = posters[i];
        const entry = metadata[Number(poster == null ? void 0 : poster.getAttribute("data-coverviewjsonindex"))];
        const valid = entry && String(entry.GroupId) === groupId ? entry : null;
        const lineBreak = titleLink.nextElementSibling;
        movies.push({
          node,
          view: "home",
          titleLink,
          groupId,
          title: (valid == null ? void 0 : valid.Title) || (titleLink.textContent || "").trim(),
          year: String((valid == null ? void 0 : valid.Year) || "") || getTop10Year(poster == null ? void 0 : poster.getAttribute("title")),
          imdbId: toImdbId(valid == null ? void 0 : valid.ImdbId),
          // 片名插在原标题那一行的 <br> 之后
          titleParent: node,
          titleRef: (lineBreak == null ? void 0 : lineBreak.tagName) === "BR" ? lineBreak.nextSibling : titleLink.nextSibling
        });
      });
    });
    return movies;
  };
  const processPtpHomeMovies = createBatchRunner({
    collect: collectPtpHomeMovies,
    handle: addToPtpTop10Movie,
    concurrency: BATCH_CONCURRENCY
  });
  const addDoubanTitlesToPtpHome = async () => {
    observeTop10Tooltips();
    observeDomChanges(processPtpHomeMovies);
    await processPtpHomeMovies();
  };
  const matches = (pattern, text) => !!pattern && new RegExp(pattern).test(text);
  const isPtpTop10Page = ({ top10 }, { pathname, search }) => {
    if ((top10 == null ? void 0 : top10.layout) !== "ptp") {
      return false;
    }
    return matches(top10.path, pathname) || matches(top10.browsePath, pathname) && !/(?:[?&])id=/.test(search);
  };
  const isPtpHomePage = ({ top10 }, { pathname }) => (top10 == null ? void 0 : top10.layout) === "ptp" && matches(top10.homePath, pathname);
  const isAntTop10Page = ({ top10 }, { pathname }) => (top10 == null ? void 0 : top10.layout) === "ant" && matches(top10.path, pathname);
  const isListPage = ({ listPage }, { pathname, search }) => {
    if (!listPage || !matches(listPage.path, pathname)) {
      return false;
    }
    if (listPage.query && !matches(listPage.query, search)) {
      return false;
    }
    return !listPage.excludeQuery || !matches(listPage.excludeQuery, search);
  };
  const detectPage = (siteInfo, { pathname = "", search = "" } = {}) => {
    if (!siteInfo) {
      return { type: null, listConfig: {} };
    }
    const place = { pathname, search };
    const listConfig = siteInfo.top10 && matches(siteInfo.top10.path, pathname) ? siteInfo.top10 : siteInfo.listPage || {};
    let type = "detail";
    if (isAntTop10Page(siteInfo, place)) {
      type = "antTop10";
    } else if (isPtpTop10Page(siteInfo, place)) {
      type = "ptpTop10";
    } else if (isPtpHomePage(siteInfo, place)) {
      type = "ptpHome";
    } else if (isListPage(siteInfo, place)) {
      type = "list";
    }
    return { type, listConfig };
  };
  const getListPageConfig = () => detectPage(CURRENT_SITE_INFO, location).listConfig;
  const isBracketListYear = () => getListPageConfig().titleYear === "bracket";
  const isCardListPopup = () => getListPageConfig().popupTheme === "card";
  const POSTER_FETCH_TIMEOUT = 15e3;
  const readPosterAsDataUrl = async (body) => {
    let blob = body;
    try {
      if (typeof body === "string" || body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
        blob = new Blob([body], { type: "image/jpeg" });
      } else if (typeof Blob !== "undefined" && !(blob instanceof Blob) && typeof (blob == null ? void 0 : blob.arrayBuffer) === "function") {
        blob = new Blob([await blob.arrayBuffer()], { type: "image/jpeg" });
      }
      if (typeof Blob === "undefined" || !(blob instanceof Blob)) {
        return "";
      }
      const imageBlob = blob;
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve("");
        reader.readAsDataURL(imageBlob);
      });
    } catch (error) {
      return "";
    }
  };
  const fetchDoubanPoster = (url) => new Promise((resolve) => {
    if (!url) {
      resolve("");
      return;
    }
    let settled = false;
    const finish = (value) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };
    const timer = setTimeout(() => finish(""), POSTER_FETCH_TIMEOUT);
    const done = (value) => {
      clearTimeout(timer);
      finish(value);
    };
    const attempt = (responseType, allowRetry = true) => {
      try {
        GM_xmlhttpRequest({
          method: "GET",
          url,
          responseType,
          timeout: POSTER_FETCH_TIMEOUT,
          headers: { Referer: "https://movie.douban.com/" },
          onload: (res) => {
            if (res.status !== 200 || !res.response) {
              if (allowRetry) {
                attempt("arraybuffer", false);
                return;
              }
              done("");
              return;
            }
            readPosterAsDataUrl(res.response).then(done);
          },
          onerror: () => {
            if (allowRetry) {
              attempt("arraybuffer", false);
              return;
            }
            done("");
          },
          ontimeout: () => done("")
        });
      } catch (error) {
        if (allowRetry) {
          attempt("arraybuffer", false);
          return;
        }
        done("");
      }
    };
    attempt("blob");
  });
  const parseHoverPoster = (link) => {
    var _a;
    const hoverAttr = "".concat(link.getAttribute("onmouseover") || "", " ").concat(link.getAttribute("title") || "");
    const hoverPoster = (_a = hoverAttr.match(/\bsrc=\\?["']?([^"'\s>]+\.(?:jpe?g|png|webp))/i)) == null ? void 0 : _a[1];
    if (!hoverPoster) {
      return "";
    }
    try {
      return new URL(hoverPoster, location.href).href;
    } catch (error) {
      return hoverPoster;
    }
  };
  const getNativeListPoster = (link, row) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
    const posterImg = getListPageConfig().posterImg;
    if (posterImg) {
      const pagePoster = (_b = (_a = row || link.closest("tr")) == null ? void 0 : _a.querySelector(posterImg)) == null ? void 0 : _b.getAttribute("src");
      if (pagePoster) {
        return pagePoster;
      }
    }
    const libraryId = ((_c = link.closest("tr")) == null ? void 0 : _c.getAttribute("library")) || link.getAttribute("library") || "";
    const panelPoster = libraryId ? (_d = document.querySelector("#librarydiv".concat(libraryId, " img"))) == null ? void 0 : _d.getAttribute("src") : "";
    if (panelPoster) {
      return panelPoster;
    }
    const rowPoster = (_f = (_e = row || link.closest("tr")) == null ? void 0 : _e.querySelector(".torrent-search--list__poster-img")) == null ? void 0 : _f.getAttribute("src");
    if (rowPoster) {
      return rowPoster;
    }
    const cellPoster = (_h = (_g = row || link.closest("tr")) == null ? void 0 : _g.querySelector(".browse_imdb_poster img, .group_image img")) == null ? void 0 : _h.getAttribute("src");
    if (cellPoster) {
      return cellPoster;
    }
    const stashed = link.dataset.doubanListPoster || ((_i = link.closest("[data-douban-list-poster]")) == null ? void 0 : _i.dataset.doubanListPoster) || ((_k = (_j = row || link.closest("tr")) == null ? void 0 : _j.querySelector("[data-douban-list-poster]")) == null ? void 0 : _k.dataset.doubanListPoster) || "";
    return stashed || parseHoverPoster(link);
  };
  const listPosterCache = /* @__PURE__ */ new Map();
  const listPosterFetching = /* @__PURE__ */ new Map();
  const POSTER_RANK = { douban: 3, tmdb: 2, native: 1 };
  const loadListPoster = (img, urls, getTmdbPoster2) => {
    const [doubanLarge, doubanRaw, nativePoster] = urls;
    const candidates = [];
    const failed = /* @__PURE__ */ new Set();
    let current = "";
    let inFlight = 0;
    let fallbackStarted = false;
    const hide = () => {
      var _a;
      (_a = img.closest(".douban-list-poster-cell")) == null ? void 0 : _a.style.setProperty("display", "none");
    };
    const addCandidate = (url, source) => {
      if (url && !candidates.some((item) => item.url === url)) {
        candidates.push({ url, rank: POSTER_RANK[source], order: candidates.length });
      }
    };
    const bestCandidate = () => candidates.filter((item) => !failed.has(item.url)).sort((a, b) => b.rank - a.rank || a.order - b.order)[0];
    const track = (promise, source) => {
      inFlight += 1;
      Promise.resolve().then(() => promise()).catch(() => "").then((url) => {
        inFlight -= 1;
        addCandidate(url, source);
        update();
      });
    };
    const startFallback = () => {
      fallbackStarted = true;
      addCandidate(nativePoster, "native");
      if (doubanLarge) {
        track(() => {
          let fetching = listPosterFetching.get(doubanLarge);
          if (!fetching) {
            fetching = fetchDoubanPoster(doubanLarge).then((dataUrl) => {
              listPosterFetching.delete(doubanLarge);
              if (dataUrl) {
                listPosterCache.set(doubanLarge, dataUrl);
              }
              return dataUrl;
            });
            listPosterFetching.set(doubanLarge, fetching);
          }
          return fetching;
        }, "douban");
      }
      if (typeof getTmdbPoster2 === "function") {
        track(getTmdbPoster2, "tmdb");
      }
    };
    const update = () => {
      const next = bestCandidate();
      if (!next && !fallbackStarted) {
        startFallback();
        update();
        return;
      }
      if (!next) {
        if (!inFlight) {
          hide();
        }
        return;
      }
      if (next.url !== current) {
        current = next.url;
        img.src = next.url;
      }
    };
    img.addEventListener("error", () => {
      failed.add(current);
      update();
    });
    addCandidate(doubanLarge ? listPosterCache.get(doubanLarge) : "", "douban");
    addCandidate(doubanLarge, "douban");
    addCandidate(doubanRaw, "douban");
    update();
  };
  const LIST_POPUP_SHOW_DELAY = 700;
  const LIST_POPUP_HIDE_DELAY = 400;
  const LIST_POPUP_OFFSET_TOP = 299;
  const LIST_POPUP_OFFSET_LEFT = 2;
  const listPopup = { node: null, inner: null, showTimer: void 0, hideTimer: void 0, hoverLink: null };
  const hideListPopup = () => {
    clearTimeout(listPopup.showTimer);
    if (listPopup.node) {
      listPopup.node.style.display = "none";
    }
  };
  const positionListPopup = (node, link) => {
    var _a;
    const rect = link.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    let popupTop = top - LIST_POPUP_OFFSET_TOP;
    if (popupTop - window.scrollY < 0) {
      popupTop = top + (((_a = link.closest("tr")) == null ? void 0 : _a.offsetHeight) || rect.height) - 12;
    }
    node.style.top = "".concat(popupTop, "px");
    node.style.left = "".concat(Math.max(rect.left + window.scrollX - LIST_POPUP_OFFSET_LEFT, 0), "px");
  };
  const getListPopup = () => {
    if (!listPopup.node || !document.body.contains(listPopup.node)) {
      const node = document.createElement("div");
      node.className = "librarydiv douban-list-popup";
      node.setAttribute("style", "z-index: 99999; position: absolute; width: 680px; height: 300px; background: transparent; display: none;");
      const popupWidth = parseInt(String(getListPageConfig().popupWidth), 10);
      if (popupWidth > 0) {
        node.style.width = "".concat(popupWidth, "px");
      }
      const inner = document.createElement("div");
      if (isCardListPopup()) {
        inner.className = "douban-list-popup-inner douban-card-inner";
        inner.setAttribute("style", "width: ".concat(popupWidth > 0 ? popupWidth : 680, 'px; position: absolute; height: 290px; box-sizing: border-box; padding: 0; overflow: hidden; background: var(--torrent-card-bg, #272727); border: 1px solid #3c3c3c; border-radius: 6px; color: var(--torrent-row-fg, #ccc); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 13px; line-height: 1.46667;'));
      } else {
        inner.className = "libraryinner";
        inner.setAttribute("style", "width: 680px; position: absolute; height: 290px; border: 1px solid #343434; background-color: #242424; padding: 10px; border-radius: 2px;");
      }
      node.appendChild(inner);
      document.body.appendChild(node);
      node.addEventListener("mouseenter", () => clearTimeout(listPopup.hideTimer));
      node.addEventListener("mouseleave", () => {
        listPopup.hideTimer = setTimeout(hideListPopup, LIST_POPUP_HIDE_DELAY);
      });
      listPopup.node = node;
      listPopup.inner = inner;
    }
    return { node: listPopup.node, inner: listPopup.inner };
  };
  const buildCardPopupHtml = (detail, doubanUrl) => {
    const url = escapeHtml(doubanUrl);
    const ratingBar = detail.rating ? '<div class="douban-card-head"><span class="douban-card-rating" title="豆瓣评分"><span class="douban-card-star">&#9733;</span> '.concat(detail.rating.toFixed(1), "</span></div>") : '<div class="douban-card-head"></div>';
    const posterCell = detail.poster ? '<div class="douban-list-poster-cell douban-card-poster-cell"><a href="'.concat(url, '" target="_blank" rel="noreferrer"><img class="douban-list-poster" src="').concat(escapeHtml(detail.poster), '" referrerpolicy="unsafe-url" style="width: 110px !important; height: 164px !important; object-fit: cover; border-radius: 5px;"></a></div>') : "";
    const year = detail.year ? '<span class="douban-card-year">('.concat(escapeHtml(detail.year), ")</span>") : "";
    const summary = detail.summary ? '<div class="douban-card-summary">'.concat(escapeHtml(detail.summary), "</div>") : "";
    const countries = detail.countries.length ? '<div class="douban-card-countries">'.concat(detail.countries.map((country) => escapeHtml(country)).join('<span class="douban-card-sep">|</span>'), "</div>") : "";
    const genres = detail.genres.map((genre) => '<span class="douban-card-genre">'.concat(escapeHtml(genre), "</span>")).join("");
    return "".concat(ratingBar, '<div class="douban-card-body">').concat(posterCell, '<div class="douban-card-info">\n<div class="douban-card-title-line"><a class="douban-card-title" href="').concat(url, '" target="_blank" rel="noreferrer">').concat(escapeHtml(detail.title), "</a>").concat(year, '</div>\n<div class="douban-card-rule"></div>\n').concat(summary).concat(countries, '<div class="douban-card-genres">').concat(genres, "</div></div></div>");
  };
  const buildListPopupHtml = (detail, doubanUrl) => {
    if (isCardListPopup()) {
      return buildCardPopupHtml(detail, doubanUrl);
    }
    const url = escapeHtml(doubanUrl);
    const ratingRow = detail.rating ? '<div class="hd-table"><div class="bhd-td bhd-w100"><div class="rule-line" style="padding-bottom: 6px; margin-bottom: 12px;"><div class="button-holder"><div class="beta-td beta-w40 text-left"></div><div class="beta-td beta-w60 text-right"><h3 class="description_title class-standard" style="padding: 0; margin: 0; text-transform: uppercase; font-size: 12px;"><span class="badge-meta" title="豆瓣评分"><span class="movie-rating-stars"><i class="fal fa-star"></i></span> '.concat(detail.rating.toFixed(1), "</span></h3></div></div></div></div></div>") : "";
    const posterCell = detail.poster ? '<div class="beta-td text-left douban-list-poster-cell" style="width: 120px;"><a href="'.concat(url, '" target="_blank" rel="noreferrer"><img class="douban-list-poster" src="').concat(escapeHtml(detail.poster), '" referrerpolicy="unsafe-url" style="width: 110px !important; height: 164px !important; object-fit: cover;"></a></div>') : "";
    const yearCell = detail.year ? '<div class="beta-td text-right"><h3 class="beta-fix-desc-h3" style="margin: 0; padding: 0;"><a class="beta-link-blend" href="'.concat(url, '" target="_blank" rel="noreferrer" style="text-decoration: none !important; border-bottom: none; font-size: 16px;"><span class="text-bold">').concat(escapeHtml(detail.year), "</span></a></h3></div>") : "";
    const summary = detail.summary ? '<a href="'.concat(url, '" target="_blank" rel="noreferrer" class="beta-link-blend" style="display: block; max-height: 120px; overflow-y: auto;">').concat(escapeHtml(detail.summary), '</a><div style="margin-top: 12px;"></div>') : "";
    const countries = detail.countries.length ? '<div class="font-stat">'.concat(detail.countries.map((country) => escapeHtml(country)).join('<span style="margin: auto 6px;">|</span>'), "</div>") : "";
    const genres = detail.genres.map((genre) => '<span class="badge-meta beta-link-blend">'.concat(escapeHtml(genre), "</span>")).join("");
    return "".concat(ratingRow, '<div class="hd-table">').concat(posterCell, '<div class="beta-td text-right" style="vertical-align: top; text-align: right;">\n<div class="rule-line" style="text-align: right; width: 95%; margin: auto; padding-bottom: 6px;"><div class="bhd-table" style="width: 100%;">\n<div class="beta-td text-left" style="width: 80%;"><h3 class="beta-fix-desc-h3" style="margin: 0; padding: 0; font-size: 16px;"><a href="').concat(url, '" target="_blank" rel="noreferrer" style="color: #ffffff; font-weight: bold !important;"><span class="beta-link-big">').concat(escapeHtml(detail.title), "</span></a></h3></div>").concat(yearCell, '\n</div></div>\n<div style="margin-right: 0; margin-top: 6px; padding-top: 6px;"></div>\n<div style="font-size: 13px; color: #999999; text-align: left; width: 95%; margin: auto;">').concat(summary).concat(countries, '</div></div></div>\n<div class="beta-divider" style="padding-top: 12px; margin-top: 12px; font-size: 13px; margin-left: auto; margin-right: auto;"></div>\n<div style="width: 100%; text-align: right; margin-left: auto; margin-right: auto;">').concat(genres, "</div>");
  };
  const renderListPopup = (link, detail, doubanUrl, imdbId = "") => {
    var _a;
    const listPage = getListPageConfig();
    const nativePoster = getNativeListPoster(link, link.closest(listPage.row || "tr"));
    const popupDetail = nativePoster && (listPage.preferNativePoster || !detail.poster) ? __spreadProps(__spreadValues({}, detail), { poster: nativePoster, posterFallback: detail.posterFallback || detail.poster || "" }) : detail;
    const { node, inner } = getListPopup();
    inner.innerHTML = buildListPopupHtml(popupDetail, doubanUrl);
    const poster = inner.querySelector("img.douban-list-poster");
    if (poster) {
      const loadTmdbPoster = async () => {
        try {
          return await getTmdbPoster(imdbId, popupDetail.originalTitle, popupDetail.year, popupDetail.subtype) || "";
        } catch (error) {
          logError(error);
          return "";
        }
      };
      loadListPoster(poster, [popupDetail.poster, popupDetail.posterFallback, nativePoster], loadTmdbPoster);
    }
    positionListPopup(node, link);
    node.style.display = "block";
    (_a = node.animate) == null ? void 0 : _a.call(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  };
  const showListPopup = async (link, doubanId, doubanUrl, imdbId = "", release = null) => {
    const detail = doubanId ? await getSubjectDetail(doubanId, imdbId, true, release) : await mergeListInfo(null, imdbId, release);
    if (!detail || listPopup.hoverLink !== link) {
      return;
    }
    renderListPopup(link, detail, doubanUrl, imdbId);
  };
  const scheduleListPopup = (link, show) => {
    clearTimeout(listPopup.showTimer);
    listPopup.hoverLink = link;
    listPopup.showTimer = setTimeout(() => show(link), LIST_POPUP_SHOW_DELAY);
  };
  const bindListPopupTo = (links, show) => {
    links.forEach((link) => {
      const hoverPoster = parseHoverPoster(link);
      if (hoverPoster) {
        link.dataset.doubanListPoster = hoverPoster;
      }
      link.removeAttribute("onmouseover");
      link.removeAttribute("onmouseout");
      link.addEventListener("mouseenter", () => {
        clearTimeout(listPopup.hideTimer);
        scheduleListPopup(link, show);
      });
      link.addEventListener("mouseleave", (event) => {
        clearTimeout(listPopup.showTimer);
        const nextLink = links.find((item) => item === event.relatedTarget);
        if (nextLink) {
          if (listPopup.node && listPopup.node.style.display === "block") {
            listPopup.hoverLink = nextLink;
            positionListPopup(listPopup.node, nextLink);
          } else {
            scheduleListPopup(nextLink, show);
          }
          return;
        }
        if (listPopup.hoverLink === link) {
          listPopup.hoverLink = null;
        }
        listPopup.hideTimer = setTimeout(hideListPopup, LIST_POPUP_HIDE_DELAY);
      });
      link.addEventListener("click", hideListPopup);
    });
  };
  const bindListPopup = (links, doubanId, doubanUrl, imdbId = "", release = null) => {
    bindListPopupTo(links, (link) => showListPopup(link, doubanId, doubanUrl, imdbId, release));
  };
  const bindListPopupWithDetail = (links, detail, doubanUrl, imdbId = "") => {
    bindListPopupTo(links, (link) => renderListPopup(link, detail, doubanUrl, imdbId));
  };
  const RATING_CLASS = "douban-list-rating";
  const LINK_BUTTON_CLASS = "douban-list-link";
  const findInRow = (row, selector) => $(selector, row).first()[0] || null;
  const ratingDetailPending = /* @__PURE__ */ new Map();
  const getRatedInfo = async (merged, imdbId, release) => {
    if (merged.rating || !merged.doubanId) {
      return merged;
    }
    let pending = ratingDetailPending.get(merged.doubanId);
    if (!pending) {
      pending = getSubjectDetail(merged.doubanId, imdbId, false, release);
      ratingDetailPending.set(merged.doubanId, pending);
    }
    return await pending || merged;
  };
  const addListRating = async (row, merged, imdbId, release) => {
    const { ratingAfter, ratingDoubanOnly } = CURRENT_SITE_INFO.listPage || {};
    const reference = ratingAfter ? findInRow(row, ratingAfter) : null;
    if (!reference || row.querySelector(".".concat(RATING_CLASS))) {
      return;
    }
    const info = await getRatedInfo(merged, imdbId, release);
    const rating = getListRating(info, merged.doubanId, !ratingDoubanOnly);
    if (!rating || !reference.isConnected || row.querySelector(".".concat(RATING_CLASS))) {
      return;
    }
    const anchor = document.createElement("a");
    anchor.className = RATING_CLASS;
    anchor.href = rating.link;
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.textContent = "".concat(rating.label, ": ").concat(rating.value);
    copyTextStyle(reference, anchor);
    anchor.style.marginLeft = "6px";
    anchor.style.marginRight = "4px";
    reference.after(anchor);
  };
  const addListLinkButton = (row, doubanId) => {
    var _a;
    const { listPage, addLinkButtonHtml } = CURRENT_SITE_INFO;
    const reference = (listPage == null ? void 0 : listPage.linkButtonAfter) ? findInRow(row, listPage.linkButtonAfter) : null;
    if (!doubanId || !reference || ((_a = reference.parentElement) == null ? void 0 : _a.querySelector(".".concat(LINK_BUTTON_CLASS)))) {
      return;
    }
    const template = document.createElement("template");
    template.innerHTML = addLinkButtonHtml || "";
    const icon = template.content.querySelector("img");
    if (!icon) {
      return;
    }
    const link = document.createElement("a");
    link.className = "".concat(reference.className, " ").concat(LINK_BUTTON_CLASS).trim();
    link.href = getDoubanSubjectUrl(doubanId);
    link.target = "_blank";
    link.rel = "noreferrer noopener";
    link.title = "豆瓣";
    const image = icon.cloneNode(false);
    image.alt = "豆瓣";
    const referenceImage = reference.querySelector("img");
    if (referenceImage) {
      const style = getComputedStyle(referenceImage);
      ["width", "height", "objectFit", "verticalAlign"].forEach((property) => {
        if (style[property] && style[property] !== "auto") {
          image.style[property] = style[property];
        }
      });
    }
    link.appendChild(image);
    reference.after(link);
  };
  const GRID_STYLE_PROPERTIES = ["gridArea", "gridRow", "gridColumn"];
  const insertListTitle = (titleLink, titleText, doubanLink, doubanId, imdbId = "", release = null) => {
    var _a, _b, _c;
    const staleSibling = titleLink.nextElementSibling;
    if (staleSibling == null ? void 0 : staleSibling.classList.contains("douban-list-title")) {
      staleSibling.remove();
    }
    const wrapper = document.createElement("div");
    wrapper.className = "douban-list-title";
    wrapper.style.setProperty("display", "block", "important");
    wrapper.style.setProperty("text-align", "left", "important");
    const { titleLinkTo, titleStyleFrom } = CURRENT_SITE_INFO.listPage || {};
    const anchor = document.createElement("a");
    anchor.href = titleLinkTo === "site" ? titleLink.href : doubanLink;
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.title = titleText;
    anchor.textContent = titleText;
    copyTextStyle(titleStyleFrom && titleLink.querySelector(titleStyleFrom) || titleLink, anchor);
    wrapper.appendChild(anchor);
    const parent = titleLink.parentElement;
    if (/flex|grid/.test(getComputedStyle(parent).display)) {
      const oldBox = ((_a = titleLink.parentElement) == null ? void 0 : _a.classList.contains("douban-list-title-box")) ? titleLink.parentElement : null;
      if (oldBox) {
        (_b = oldBox.querySelector(".douban-list-title")) == null ? void 0 : _b.remove();
        oldBox.appendChild(wrapper);
        bindListPopup([titleLink, anchor], doubanId, doubanLink, imdbId, release);
        return;
      }
      const box = document.createElement("div");
      box.className = "douban-list-title-box";
      const titleStyle = getComputedStyle(titleLink);
      GRID_STYLE_PROPERTIES.forEach((property) => {
        if (titleStyle[property] && titleStyle[property] !== "auto") {
          box.style[property] = titleStyle[property];
        }
      });
      parent.insertBefore(box, titleLink);
      box.appendChild(titleLink);
      box.appendChild(wrapper);
      titleLink.style.gridArea = "auto";
    } else {
      let ref = titleLink;
      while (ref.nextSibling) {
        const next = ref.nextSibling;
        if (next.nodeType === 3) {
          ref = next;
          continue;
        }
        if (next.nodeType !== 1 || !/^inline(-block|-flex|-grid)?$/.test(getComputedStyle(next).display)) {
          break;
        }
        ref = next;
        if (ref.tagName === "BR") {
          break;
        }
      }
      if ((_c = ref.nextElementSibling) == null ? void 0 : _c.classList.contains("douban-list-title")) {
        ref.nextElementSibling.remove();
      }
      parent.insertBefore(wrapper, ref.nextSibling);
    }
    bindListPopup([titleLink, anchor], doubanId, doubanLink, imdbId, release);
  };
  const getListTitleImdbId = (link, row) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
    const dataImdbId = (row == null ? void 0 : row.getAttribute("data-imdb-id")) || ((_a = link.closest("[data-imdb-id]")) == null ? void 0 : _a.getAttribute("data-imdb-id")) || "";
    const imdbDigits = (dataImdbId.match(/^(?:tt)?(\d+)$/i) || [])[1];
    if (imdbDigits) {
      return "tt".concat(imdbDigits.padStart(7, "0"));
    }
    const rowImdb = (_d = (_c = (_b = row || link.closest("tr")) == null ? void 0 : _b.querySelector('a[href*="imdb.com/title/"]')) == null ? void 0 : _c.getAttribute("href")) == null ? void 0 : _d.match(/imdb\.com\/title\/(tt\d+)/);
    if (rowImdb) {
      return rowImdb[1];
    }
    const tagPattern = (_e = CURRENT_SITE_INFO.listPage) == null ? void 0 : _e.imdbTagPattern;
    if (tagPattern) {
      const tagLinks = Array.from(((_f = row || link.closest("tr")) == null ? void 0 : _f.querySelectorAll("a[href]")) || []);
      for (const tagLink of tagLinks) {
        const tagMatched = (_g = tagLink.getAttribute("href")) == null ? void 0 : _g.match(new RegExp(tagPattern));
        if (tagMatched == null ? void 0 : tagMatched[1]) {
          return tagMatched[1];
        }
      }
    }
    const dataImdbLink = (_j = (_i = (_h = row || link.closest("tr")) == null ? void 0 : _h.querySelector('[data-imdb-link*="imdb.com/title/"]')) == null ? void 0 : _i.getAttribute("data-imdb-link")) == null ? void 0 : _j.match(/imdb\.com\/title\/(tt\d+)/);
    if (dataImdbLink) {
      return dataImdbLink[1];
    }
    const libraryId = link.getAttribute("library");
    if (!libraryId || !/^\d+$/.test(libraryId)) {
      return "";
    }
    const panel = document.querySelector("#librarydiv".concat(libraryId));
    const matched = (_l = (_k = panel == null ? void 0 : panel.querySelector('a[href*="imdb.com/title/"]')) == null ? void 0 : _k.getAttribute("href")) == null ? void 0 : _l.match(/imdb\.com\/title\/(tt\d+)/);
    return (_m = matched == null ? void 0 : matched[1]) != null ? _m : "";
  };
  const DEFAULT_LIST_ID_PATTERN = /\/torrents\/(?:.+\.)?(\d+)(?:[/?#]|$)/;
  const getListTorrentId = (link, idPattern) => {
    const href = link.getAttribute("href") || "";
    const patterns = Array.isArray(idPattern) ? idPattern : [idPattern || DEFAULT_LIST_ID_PATTERN];
    for (const pattern of patterns) {
      const matched = href.match(new RegExp(pattern));
      if (matched == null ? void 0 : matched[1]) {
        return matched[1];
      }
    }
    return "";
  };
  const getListTitleText = (link, listPage, row) => {
    const fromAttr = listPage.titleAttr ? link.getAttribute(listPage.titleAttr) : "";
    if (fromAttr && fromAttr.trim()) {
      return fromAttr.trim();
    }
    if (listPage.releaseName && row) {
      const releaseNode = row.querySelector(listPage.releaseName);
      const release = (releaseNode == null ? void 0 : releaseNode.getAttribute("title")) || (releaseNode == null ? void 0 : releaseNode.textContent) || "";
      if (release.trim()) {
        return release.trim();
      }
    }
    if (listPage.titleTextStrip) {
      const clone = link.cloneNode(true);
      clone.querySelectorAll(listPage.titleTextStrip).forEach((node) => node.remove());
      const stripped = (clone.textContent || "").trim();
      if (stripped) {
        return stripped;
      }
    }
    return (link.textContent || "").trim();
  };
  const collectListTitleLinks = () => {
    const { listPage = {} } = CURRENT_SITE_INFO;
    const selector = listPage.titleLink || 'a[href*="/torrents/"]';
    const rowSelector = listPage.row || "tr";
    const groups = /* @__PURE__ */ new Map();
    Array.from(document.querySelectorAll(selector)).forEach((link) => {
      const id = getListTorrentId(link, listPage.idPattern);
      const text = getListTitleText(link, listPage, link.closest(rowSelector));
      if (!id || !text) {
        return;
      }
      if (!groups.has(id)) {
        groups.set(id, []);
      }
      groups.get(id).push({ link, text });
    });
    const titles = [];
    groups.forEach((items, id) => {
      if (items.some((item) => item.link.dataset.doubanListTitle)) {
        return;
      }
      const title = items.reduce((longest, item) => item.text.length > longest.text.length ? item : longest);
      const row = title.link.closest(rowSelector);
      titles.push(__spreadProps(__spreadValues({}, title), { id, imdbId: getListTitleImdbId(title.link, row), row, links: items }));
    });
    return titles;
  };
  const addDoubanTitleToList = async (item) => {
    const release = parseReleaseTitle(item.text);
    item.links.forEach(({ link }) => {
      link.dataset.doubanListTitle = "1";
    });
    if (!release) {
      return;
    }
    const entry = await resolveListEntry(release, item.imdbId);
    if (!entry) {
      return;
    }
    const { merged, episodeCount } = entry;
    const doubanId = merged.doubanId || "";
    const titleLink = merged.titleSource === "tmdb" && merged.tmdbUrl ? merged.tmdbUrl : getDoubanSubjectUrl(doubanId);
    insertListTitle(item.link, formatListTitle(merged, release, episodeCount), titleLink, doubanId, item.imdbId, release);
    if (item.row) {
      addListLinkButton(item.row, doubanId);
      await addListRating(item.row, merged, item.imdbId, release);
    }
  };
  const processListTitles = createBatchRunner({
    collect: collectListTitleLinks,
    handle: addDoubanTitleToList,
    concurrency: BATCH_CONCURRENCY
  });
  const observeListTitles = () => {
    if (document.documentElement.dataset.doubanListObserver) {
      return;
    }
    document.documentElement.dataset.doubanListObserver = "1";
    observeDomChanges(processListTitles);
  };
  const addDoubanTitlesToList = async () => {
    document.documentElement.dataset.doubanListPage = "1";
    document.documentElement.dataset.doubanListSite = CURRENT_SITE_INFO.siteName || "";
    observeListTitles();
    await processListTitles();
  };
  const collectAntListGroups = () => {
    const { listPage = {} } = CURRENT_SITE_INFO;
    const rowSelector = listPage.row || "tr.group";
    const groups = [];
    document.querySelectorAll(rowSelector).forEach((row) => {
      var _a, _b;
      if (row.dataset.doubanAntList) {
        return;
      }
      const info = row.querySelector(".group_info");
      const titleLink = info == null ? void 0 : info.querySelector('a[href*="torrents.php?id="]');
      const groupId = (((_a = titleLink == null ? void 0 : titleLink.getAttribute("href")) == null ? void 0 : _a.match(/id=(\d+)/)) || [])[1];
      if (!info || !titleLink || !groupId) {
        return;
      }
      groups.push({
        row,
        info,
        titleLink,
        groupId,
        title: (titleLink.textContent || "").trim(),
        // 年份与原片名同行，写在方括号里：「片名 [2026] [R] by 导演」
        year: pickAntYear((_b = titleLink.nextSibling) == null ? void 0 : _b.textContent),
        imdbId: getListTitleImdbId(titleLink, row),
        // 站点的悬浮窗挂在 img 上：data-cover / data-title / data-summary 三个属性
        // 都写在 img.browse_poster 上，外层的 <a> 反而没有。取带 data-cover 的那个
        // 节点，鼠标放上去 getCover 读到的才是换过的内容
        posterNode: row.querySelector(".poster_wrap [data-cover]")
      });
    });
    return groups;
  };
  const pickAntYear = (text) => {
    const value = String(text || "");
    return (value.match(/\[((?:19|20)\d{2})\]/) || value.match(/((?:19|20)\d{2})/) || [])[1] || "";
  };
  const findAntListTitleRef = (parent) => Array.from(parent.children).find((node) => node.classList.contains("tags") || node.classList.contains("browse_rating"));
  const insertAntListTitle = (titleLink, text, url) => {
    const parent = titleLink.parentElement;
    Array.from(parent.children).filter((node) => node.classList.contains("douban-ant-title")).forEach((node) => node.remove());
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.title = text;
    anchor.textContent = text;
    anchor.setAttribute("onmouseover", "getCover(event);");
    anchor.setAttribute("onmouseleave", "ungetCover()");
    copyTextStyle(titleLink, anchor);
    const wrapper = document.createElement("div");
    wrapper.className = "douban-ant-title";
    wrapper.style.setProperty("display", "block", "important");
    wrapper.style.setProperty("text-align", "left", "important");
    wrapper.appendChild(anchor);
    parent.insertBefore(wrapper, findAntListTitleRef(parent) || null);
    return anchor;
  };
  const insertAntListRating = (info, rating) => {
    info.querySelectorAll(".browse_rating.douban-ant-rating").forEach((node) => node.remove());
    if (!rating) {
      return;
    }
    const box = document.createElement("div");
    box.className = "browse_rating douban-ant-rating";
    const link = document.createElement("a");
    link.href = rating.link;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "".concat(rating.label, ":");
    box.appendChild(link);
    box.appendChild(document.createTextNode(" ".concat(rating.value)));
    const imdbBox = Array.from(info.querySelectorAll(".browse_rating")).find((item) => item.querySelector('a[href*="imdb.com/title/"]'));
    if (imdbBox) {
      imdbBox.after(box);
    } else {
      info.appendChild(box);
    }
  };
  const applyAntCoverData = (nodes, info) => {
    const title = info.title || "";
    const summary = hasChineseText(info.summary) ? info.summary : "";
    const cover = info.cover || "";
    if (!title && !summary && !cover) {
      return;
    }
    nodes.forEach((node) => {
      if (!node) {
        return;
      }
      if (title) {
        node.setAttribute("data-title", title);
      }
      if (summary) {
        node.setAttribute("data-summary", summary);
      }
      if (cover) {
        node.setAttribute("data-cover", cover);
      }
    });
  };
  const addDoubanInfoToAntListGroup = async (group) => {
    var _a;
    group.row.dataset.doubanAntList = "1";
    const release = parseReleaseTitle(group.title) || {};
    if (group.year) {
      release.year = group.year;
    }
    const entry = await resolveListEntry(release, group.imdbId);
    if (!entry) {
      return;
    }
    const { merged } = entry;
    const doubanId = merged.doubanId || "";
    const doubanUrl = getDoubanSubjectUrl(doubanId);
    const detail = doubanId ? await getSubjectDetail(doubanId, group.imdbId, true, release) : null;
    const info = detail || merged;
    const titleUrl = group.titleLink.getAttribute("href") || doubanUrl;
    const titleText = formatListTitle(merged, release, 0, isBracketListYear());
    const chineseTitle = insertAntListTitle(group.titleLink, titleText, titleUrl);
    insertAntListRating(group.info, getListRating(info, doubanId, false));
    applyAntCoverData([group.posterNode, group.titleLink, chineseTitle], {
      title: titleText,
      summary: info.summary,
      cover: ((_a = group.posterNode) == null ? void 0 : _a.getAttribute("data-cover")) || group.titleLink.getAttribute("data-cover") || ""
    });
  };
  const processAntListGroups = createBatchRunner({
    collect: collectAntListGroups,
    handle: addDoubanInfoToAntListGroup,
    concurrency: BATCH_CONCURRENCY
  });
  const observeAntList = () => {
    if (document.documentElement.dataset.doubanAntListObserver) {
      return;
    }
    document.documentElement.dataset.doubanAntListObserver = "1";
    observeDomChanges(processAntListGroups);
  };
  const addDoubanTitlesToAntList = async () => {
    observeAntList();
    await processAntListGroups();
  };
  const ANT_TOP10_DOUBAN_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><rect x="0" y="0" width="32" height="32" rx="6" fill="#007722"/><text x="16" y="23.5" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="20" font-weight="700" fill="#ffffff">豆</text></svg>'
  ));
  const collectAntTop10Movies = () => {
    const { top10 = {} } = CURRENT_SITE_INFO;
    const rowSelector = top10.row || "td.top10main";
    const movies = [];
    document.querySelectorAll(rowSelector).forEach((node) => {
      var _a, _b;
      if (node.dataset.doubanAntTop10) {
        return;
      }
      const titleLink = node.querySelector(top10.titleLink || '.top10title a[href*="torrents.php?id="]');
      const groupId = (((_a = titleLink == null ? void 0 : titleLink.getAttribute("href")) == null ? void 0 : _a.match(/id=(\d+)/)) || [])[1];
      if (!titleLink || !groupId) {
        return;
      }
      movies.push({
        node,
        titleLink,
        groupId,
        title: (titleLink.textContent || "").trim(),
        // 年份与原片名同行，写在方括号里：「Sense and Sensibility [2026]」
        year: pickAntYear((_b = node.querySelector(".top10title strong")) == null ? void 0 : _b.textContent),
        imdbId: findImdbIdIn(node),
        posterLink: node.querySelector(top10.posterLink || ".top10posterwrapper > a")
      });
    });
    return movies;
  };
  const insertAntTop10Title = (titleLink, text) => {
    const parent = titleLink.closest(".top10title") || titleLink.parentElement;
    Array.from(parent.children).filter((node) => node.classList.contains("douban-ant-top10-title")).forEach((node) => node.remove());
    const yearMatch = String(text).match(/\s*\[((?:19|20)\d{2})\]\s*$/);
    const titleText = yearMatch ? text.slice(0, yearMatch.index) : text;
    const yearText = yearMatch ? yearMatch[0].trim() : "";
    const anchor = document.createElement("a");
    anchor.href = titleLink.getAttribute("href") || "#";
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.title = text;
    anchor.textContent = titleText;
    const copyTitleStyle = (node) => copyTextStyle(titleLink, node);
    copyTitleStyle(anchor);
    const wrapper = document.createElement("div");
    wrapper.className = "douban-ant-top10-title";
    wrapper.style.setProperty("display", "block", "important");
    wrapper.style.setProperty("white-space", "normal", "important");
    wrapper.appendChild(anchor);
    if (yearText) {
      const year = document.createElement("span");
      year.textContent = " ".concat(yearText);
      copyTitleStyle(year);
      const strong = titleLink.closest("strong");
      const strongColor = strong ? getComputedStyle(strong).color : "";
      if (strongColor) {
        year.style.color = strongColor;
      }
      wrapper.appendChild(year);
    }
    const lineBreak = parent.querySelector(":scope > strong + br");
    if (lineBreak) {
      lineBreak.remove();
    }
    parent.insertBefore(wrapper, parent.querySelector(".top10tags"));
    return anchor;
  };
  const insertAntTop10Rating = (node, rating) => {
    const box = node.querySelector(".top10ratings");
    box == null ? void 0 : box.querySelectorAll("a.douban-ant-top10-rating").forEach((item) => item.remove());
    if (!box || !rating) {
      return;
    }
    const link = document.createElement("a");
    link.className = "top10rating douban-ant-top10-rating";
    link.href = rating.link;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.title = rating.label;
    const img = document.createElement("img");
    img.src = ANT_TOP10_DOUBAN_ICON;
    img.className = "top10douban";
    link.appendChild(img);
    link.appendChild(document.createTextNode(" ".concat(rating.value)));
    const imdbLink = Array.from(box.querySelectorAll("a")).find((item) => /imdb\.com\/title/.test(item.getAttribute("href") || ""));
    if (imdbLink) {
      imdbLink.after(link);
    } else {
      box.appendChild(link);
    }
    box.style.setProperty("white-space", "nowrap", "important");
  };
  const renderAntTop10Movie = (movie, data) => {
    const chineseTitle = insertAntTop10Title(movie.titleLink, data.titleText);
    insertAntTop10Rating(movie.node, data.rating);
    const links = [movie.posterLink, movie.titleLink, chineseTitle].filter((link) => !!link);
    if (links.length) {
      bindListPopupWithDetail(links, data.detail, data.doubanUrl, movie.imdbId);
    }
  };
  const antTop10Infos = /* @__PURE__ */ new Map();
  const antTop10Pending = /* @__PURE__ */ new Map();
  const addToAntTop10Movie = async (movie) => {
    movie.node.dataset.doubanAntTop10 = "1";
    if (antTop10Infos.has(movie.groupId)) {
      renderAntTop10Movie(movie, antTop10Infos.get(movie.groupId));
      return;
    }
    let pending = antTop10Pending.get(movie.groupId);
    if (!pending) {
      pending = (async () => {
        try {
          const parsed = parseReleaseTitle(movie.title) || {};
          const release = __spreadProps(__spreadValues({}, parsed), { year: movie.year || parsed.year || "" });
          const entry = await resolveListEntry(release, movie.imdbId);
          if (!entry) {
            return null;
          }
          const { merged } = entry;
          const doubanId = merged.doubanId || "";
          const detail = doubanId ? await getSubjectDetail(doubanId, movie.imdbId, true, release) : null;
          const info = detail || merged;
          const data2 = {
            doubanId,
            doubanUrl: getDoubanSubjectUrl(doubanId),
            release,
            titleText: formatListTitle(merged, release, 0, isBracketListYear()),
            // 评分不兜底：原站每一格自己就带着 TMDb 评分
            rating: getListRating(info, doubanId, false),
            detail: info
          };
          antTop10Infos.set(movie.groupId, data2);
          return data2;
        } catch (error) {
          logError(error);
          return null;
        }
      })();
      antTop10Pending.set(movie.groupId, pending);
    }
    const data = await pending;
    if (data) {
      renderAntTop10Movie(movie, data);
    }
  };
  const processAntTop10Movies = createBatchRunner({
    collect: collectAntTop10Movies,
    handle: addToAntTop10Movie,
    concurrency: BATCH_CONCURRENCY
  });
  const observeAntTop10Movies = () => observeDomChanges(processAntTop10Movies);
  const addDoubanTitlesToAntTop10 = async () => {
    observeAntTop10Movies();
    await processAntTop10Movies();
  };
  const resolveSeason = async (info) => {
    const unchanged = { doubanId: info.doubanId, doubanData: info, switched: false };
    if (!isSeries(info)) {
      return unchanged;
    }
    const torrentTitle = getTorrentTitle();
    const parsed = parseReleaseTitle(torrentTitle) || {};
    const release = __spreadProps(__spreadValues({}, parsed), {
      name: parsed.name || info.originalTitle || "",
      season: parseSeasonNumber(torrentTitle) || 1
    });
    const subject = await findSeasonSubject(info, release, { searchUnmarked: true });
    if (!(subject == null ? void 0 : subject.doubanId) || subject.doubanId === info.doubanId) {
      return unchanged;
    }
    const seasonData = await fetchDoubanInfoById(subject.doubanId) || await fetchDoubanInfoFromPage(subject.doubanId);
    return seasonData ? { doubanId: subject.doubanId, doubanData: seasonData, switched: true } : unchanged;
  };
  const renderPtpDetail = (data, { link, titleLink = link }) => {
    $(".page__title").prepend("<a target='_blank' href=\"".concat(escapeHtml(titleLink), '">[').concat(escapeHtml(data.title), "] </a>"));
    dedupePrependedTitle(".page__title", data.title);
    if (hasChineseText(data.summary)) {
      $("#synopsis-and-trailer #synopsis").text(data.summary);
    }
    $("#movieinfo").before('\n    <div class="panel">\n    <div class="panel__heading"><span class="panel__heading__title">电影信息</span></div>\n    <div class="panel__body">\n    <div><strong>导演:</strong> '.concat(escapeHtml(joinList(data.directors)), "</div>\n    <div><strong>类型:</strong> ").concat(escapeHtml(joinList(data.genres)), "</div>\n    <div><strong>制片国家/地区:</strong> ").concat(escapeHtml(joinList(data.countries)), "</div>\n    <div><strong>语言:</strong> ").concat(escapeHtml(joinList(data.languages)), "</div>\n    <div><strong>时长:</strong> ").concat(escapeHtml(data.runtime), "</div>\n    <div><strong>又名:</strong>  ").concat(escapeHtml(joinList(data.aka)), "</div>\n    </div>\n    </div>"));
    const rating = getDetailRating(data, link);
    if (rating) {
      const icon = rating.source === "douban" ? PTP_DOUBAN_RATING_ICON : PTP_TMDB_ICON;
      const iconTitle = rating.source === "douban" ? "Douban" : "TMDB";
      $("#movie-ratings-table tr").prepend(
        '<td colspan="1" style="width: 63px;"><center><a target="_blank" class="rating" href="'.concat(escapeHtml(rating.link), '" rel="noreferrer"><img src="').concat(icon, '" style="height:64px !important;width:64px !important;padding:0 !important;background:url(\'').concat(icon, '\') center / contain no-repeat;" title="').concat(iconTitle, '"></a></center></td>\n    <td style="width: 90px;"><span class="rating">').concat(escapeHtml(rating.score), '</span> <span class="mid">/</span> <span class="outof"> 10</span><br>(').concat(escapeHtml(formatThousands(rating.votes)), " votes)</td>")
      );
    }
    $(".main-column").prepend($("#movie-ratings-table").parent());
    normalizePtpRatingsTable();
    addPtpGroupNames();
  };
  const normalizePtpRatingsTable = () => {
    const $row = $("#movie-ratings-table tr:first");
    if (!$row.length) {
      return;
    }
    const cells = Array.from($row.children("td"));
    const starIndex = cells.findIndex((cell) => cell.id === "ptp_rating_td");
    const external = starIndex > 0 ? cells.slice(0, starIndex) : cells.slice(0, Math.max(0, cells.length - 2));
    const pairs = [];
    let iconWidth = 0;
    let valueWidth = 0;
    for (let i = 0; i + 1 < external.length; i += 2) {
      const icon = external[i];
      const value = external[i + 1];
      if (!icon.querySelector("img") || value.querySelector("img") || !value.querySelector(".rating")) {
        break;
      }
      pairs.push([icon, value]);
      iconWidth = Math.max(iconWidth, cellWidth($(icon)));
      valueWidth = Math.max(valueWidth, cellWidth($(value)));
    }
    if (!pairs.length || !iconWidth || !valueWidth) {
      return;
    }
    pairs.forEach(([icon, value]) => {
      icon.style.width = "".concat(iconWidth, "px");
      value.style.width = "".concat(valueWidth, "px");
    });
  };
  const cellWidth = ($cell) => {
    var _a, _b;
    return parseFloat((_b = (_a = $cell[0]) == null ? void 0 : _a.style) == null ? void 0 : _b.width) || $cell.width() || 0;
  };
  const addPtpGroupNames = () => {
    const table = document.querySelector("#torrent-table");
    if (table && typeof MutationObserver === "function" && !table.dataset.groupObserver) {
      table.dataset.groupObserver = "1";
      let timer;
      new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => addPtpGroupNames(), 300);
      }).observe(table, { childList: true, subtree: true });
    }
    $("#torrent-table a.torrent-info-link:not([data-group-name])").each(function() {
      const $link = $(this);
      const onclick = $link.attr("onclick") || "";
      const groupFromRow = String($link.parent().parent().data("releasegroup") || "").trim();
      let groupname = groupFromRow || groupFromTorrentId((onclick.match(/#torrent_(\d+)/) || [])[1] || "");
      if (!groupname && $link.text().split(" / ").includes("TBB")) {
        $link.html((index, html) => html.replace(" / TBB", ""));
        groupname = "TBB";
      }
      if (groupname) {
        const groupNode = $('<span style="font-weight:bold"></span>').text(groupname);
        $link.attr("data-group-name", groupname).append(" / ").append(groupNode);
      }
    });
  };
  const GROUP_FROM_FILENAME = /[-_]([A-Za-z0-9_[\]]{2,})\.(?:mkv|mp4|avi|m2ts|ts|vob|iso|mov|wmv|mpg|mpeg|flac|srt|idx|sub|ass|sup)$/i;
  const groupFromTorrentId = (torrentId) => {
    var _a, _b;
    if (!torrentId) {
      return "";
    }
    const infoRow = document.getElementById("torrent_".concat(torrentId));
    if (!infoRow) {
      return "";
    }
    const fileName = ((_b = (_a = infoRow.querySelector("#files_".concat(torrentId, " td"))) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || ((infoRow.textContent || "").match(/Complete name\s*:\s*(\S+)/) || [])[1] || "";
    return (fileName.match(GROUP_FROM_FILENAME) || [])[1] || "";
  };
  const getTrailerVideoId = (src) => {
    const url = String(src || "").trim();
    const matched = url.match(/youtube(?:-nocookie)?\.com\/(?:embed|v|shorts)\/([\w-]{6,})|youtu\.be\/([\w-]{6,})/i);
    if (matched) {
      return matched[1] || matched[2];
    }
    const tail = (url.split("/").pop() || "").replace(/\.html?$/i, "");
    return /^[\w-]{6,}$/.test(tail) ? tail : "";
  };
  const addPtpTrailerLink = (videoId) => {
    var _a;
    if (!videoId || document.querySelector("#ptp-trailer-link")) {
      return;
    }
    const link = document.createElement("a");
    link.id = "ptp-trailer-link";
    link.className = "linkbox__link";
    link.href = "https://www.youtube.com/watch?v=".concat(videoId);
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "[Trailer]";
    const subscribe = Array.from(document.querySelectorAll(".linkbox__link")).find((item) => /\[Subscribe\]/.test(item.textContent || ""));
    if (subscribe) {
      subscribe.after(document.createTextNode(" "), link);
    } else {
      (_a = document.querySelector(".linkbox")) == null ? void 0 : _a.appendChild(link);
    }
  };
  const removePtpSynopsisTrailer = () => {
    var _a;
    (_a = document.querySelector("#trailer")) == null ? void 0 : _a.remove();
    const toggle = document.querySelector("#toggletrailer");
    if (toggle) {
      const box = toggle.parentElement;
      toggle.remove();
      if (box && box !== document.body && !box.textContent.trim()) {
        box.remove();
      }
    }
  };
  const replacePtpTrailer = () => {
    var _a;
    const videoId = getTrailerVideoId((_a = document.querySelector("#trailer iframe")) == null ? void 0 : _a.getAttribute("src"));
    removePtpSynopsisTrailer();
    addPtpTrailerLink(videoId);
  };
  const ANT_DOUBAN_RATING_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100"><g transform="translate(6 -7) rotate(12 60 50)"><rect x="16" y="22" width="88" height="56" rx="5" fill="#009845"/></g><path fill="#007722" d="M16 22h88a5 5 0 0 1 5 5v17.5a5.5 5.5 0 0 0 0 11v17.5a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5v-17.5a5.5 5.5 0 0 0 0-11v-17.5a5 5 0 0 1 5-5z"/><text x="60" y="58.8" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="25" font-weight="700" fill="#ffffff" letter-spacing="1">豆瓣</text></svg>'
  ));
  const renderAntDetail = (data, { link, titleLink = link }) => {
    $(".header h2").prepend("<a target='_blank' href=\"".concat(escapeHtml(titleLink), '">[').concat(escapeHtml(data.title), "] </a>"));
    dedupePrependedTitle(".header h2", data.title);
    if (hasChineseText(data.summary)) {
      const synopsisDom = document.querySelector(".torrent_description .body, .box_request_desc .body");
      if (synopsisDom) {
        synopsisDom.textContent = data.summary;
      }
    }
    $(".box_details:first").before('\n    <div class="box box_details">\n      <div class="head"><strong></strong>电影信息</div>\n      <div class="pad">\n        <ul class="stats nobullet">\n          <li><strong>导演:</strong> '.concat(escapeHtml(joinList(data.directors)), "</li>\n          <li><strong>类型:</strong> ").concat(escapeHtml(joinList(data.genres)), "</li>\n          <li><strong>制片国家/地区:</strong> ").concat(escapeHtml(joinList(data.countries)), "</li>\n          <li><strong>语言:</strong> ").concat(escapeHtml(joinList(data.languages)), "</li>\n          <li><strong>时长:</strong> ").concat(escapeHtml(data.runtime), "</li>\n          <li><strong>又名:</strong>  ").concat(escapeHtml(joinList(data.aka)), "</li>\n        </ul>\n      </div>\n    </div>"));
    const rating = getDetailRating(data, link, { tmdbFallback: false });
    if (rating) {
      $(".box.torrent_ratings .body tr").prepend(
        '<td colspan="1">\n      <a target="_blank" href="'.concat(escapeHtml(rating.link), '" rel="noreferrer">\n        <img src="').concat(ANT_DOUBAN_RATING_ICON, '" style="width:50px;" title="Douban" />\n      </a>\n    </td>\n    <td>\n      <div id="doubanrating" style="display:inline">').concat(escapeHtml(rating.score), '</div> / 10 <br />\n      (<div id="doubanratingvotecount" style="display:inline">').concat(escapeHtml(formatThousands(rating.votes)), "</div>\n      votes)\n    </td>")
      );
    }
    $(".main_column").prepend($(".box.torrent_ratings"));
  };
  const TL_DOUBAN_RATING_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="40" height="20"><rect width="120" height="60" rx="12" fill="#007722"/><text x="60" y="42" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="32" font-weight="700" fill="#ffffff">豆瓣</text></svg>'
  ));
  const TL_TMDB_RATING_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="40" height="20"><rect width="120" height="60" rx="12" fill="#01b4e4"/><text x="60" y="41" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="30" font-weight="700" fill="#ffffff">TMDB</text></svg>'
  ));
  const renderTlDetail = (data, { link, titleLink = link }) => {
    var _a, _b;
    const chineseTitle = (data == null ? void 0 : data.title) || "";
    if (chineseTitle) {
      const titleDom = document.querySelector(".torrent-info-details h3");
      if (titleDom) {
        titleDom.textContent = "";
        titleDom.insertAdjacentHTML(
          "beforeend",
          '<a class="douban-title-link" href="'.concat(escapeHtml(titleLink), '" target="_blank" rel="noreferrer" title="').concat(escapeHtml(chineseTitle), '" style="color:inherit;text-decoration:none">').concat(escapeHtml(chineseTitle), "</a>")
        );
      }
    }
    const summary = (data == null ? void 0 : data.summary) || "";
    if (hasChineseText(summary)) {
      const summaryDom = document.querySelector(".torrent-summary p");
      if (summaryDom) {
        summaryDom.setAttribute("title", (summaryDom.textContent || "").trim());
        summaryDom.textContent = summary;
      }
    }
    const imdbInfo = document.querySelector(".imdb-info");
    if (!imdbInfo) {
      return;
    }
    (_a = imdbInfo.querySelector("#torrent_imdb_rating")) == null ? void 0 : _a.remove();
    const rateForm = imdbInfo.querySelector("#rate_torrent");
    if (rateForm) {
      const rateBox = rateForm.closest(".mt-10");
      if (rateBox && rateBox !== imdbInfo) {
        rateBox.remove();
      } else {
        rateForm.remove();
      }
    }
    const imdbIcon = imdbInfo.querySelector('a[href*="imdb.com/title"]');
    const imdbIconHtml = imdbIcon ? imdbIcon.outerHTML : "";
    const siteScoreHtml = ((_b = imdbInfo.querySelector("#tenBaseRating")) == null ? void 0 : _b.outerHTML) || "";
    const siteVotesDom = imdbInfo.querySelector("#numVotes");
    const siteVotesHtml = siteVotesDom ? "(".concat(siteVotesDom.outerHTML, ")") : "";
    const rating = getDetailRating(data, link);
    const groups = ['<span class="description">Rating: </span>'];
    if (imdbIconHtml && siteScoreHtml) {
      groups.push("".concat(imdbIconHtml, " ").concat(siteScoreHtml).concat(siteVotesHtml ? " ".concat(siteVotesHtml) : ""));
    }
    if (rating) {
      const icon = rating.source === "douban" ? TL_DOUBAN_RATING_ICON : TL_TMDB_RATING_ICON;
      const votes = formatThousands(rating.votes);
      groups.push(
        '<a href="'.concat(escapeHtml(rating.link), '" target="_blank" rel="noreferrer" title="').concat(rating.label, "评分 ").concat(escapeHtml(votes || 0), '人评价" style="text-decoration:none;margin-left:6px"><img src="').concat(icon, '" alt="').concat(rating.source === "douban" ? "Douban" : "TMDB", '" style="height:20px;vertical-align:middle"></a> <span style="font-weight:bold">').concat(escapeHtml(rating.score), "</span>/10 (").concat(escapeHtml(votes || 0), " Votes)")
      );
    }
    imdbInfo.innerHTML = '<p style="margin:0">'.concat(groups.join(" "), "</p>");
  };
  const OMDB_API_URL = "https://www.omdbapi.com/";
  const OMDB_API_KEY_STORAGE = "omdb_api_key";
  const OMDB_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1e3;
  const OMDB_REQUEST_TIMEOUT = 1e4;
  const omdbCache = createStore("omdb_v1", OMDB_CACHE_EXPIRE_TIME);
  const omdbPending = /* @__PURE__ */ new Map();
  const getOmdbApiKey = () => String(GM_getValue(OMDB_API_KEY_STORAGE) || "").trim();
  const hasOmdbApiKey = () => !!getOmdbApiKey();
  const requestOmdb = (url) => new Promise((resolve, reject) => {
    GM_xmlhttpRequest({
      method: "GET",
      url,
      responseType: "json",
      timeout: OMDB_REQUEST_TIMEOUT,
      onload: (response) => {
        let data = response.response;
        if (typeof data === "string") {
          try {
            data = JSON.parse(data);
          } catch (error) {
            data = null;
          }
        }
        resolve({ status: response.status, data: data && typeof data === "object" ? data : null });
      },
      ontimeout: () => reject(new Error("timeout")),
      onerror: () => reject(new Error("network"))
    });
  });
  const describeOmdbFailure = (status, data) => {
    const reason = String((data == null ? void 0 : data.Error) || "").toLowerCase();
    if (/limit|quota|too many/.test(reason) || status === 429) {
      return "OMDb 请求额度已用完或请求过于频繁。";
    }
    if (/invalid api key|invalid key/.test(reason)) {
      return "OMDb 返回密钥无效。请检查是否复制完整，以及是否已通过邮件激活。";
    }
    if (/no api key|api key required|unauthorized/.test(reason) || status === 401 || status === 403) {
      return "OMDb 拒绝授权（HTTP ".concat(status, "）。请检查密钥是否激活及脚本管理器跨域权限。");
    }
    if (/not found|incorrect imdb/.test(reason)) {
      return "OMDb 没有找到这部影片。";
    }
    if (status !== 200) {
      return "OMDb 返回 HTTP ".concat(status || "未知状态", "。");
    }
    if (reason) {
      return "OMDb 返回错误，可能是影片未收录或密钥不可用。";
    }
    return "OMDb 返回的数据格式无法识别。";
  };
  const parseOmdbRating = (data) => {
    const score = Number(data.imdbRating);
    const votesText = String(data.imdbVotes || "");
    return {
      score: score > 0 && score <= 10 ? score : 0,
      votes: /^\d[\d,]*$/.test(votesText) ? Number(votesText.replace(/,/g, "")) : 0
    };
  };
  const requestOmdbRating = async (imdbId, apiKey) => {
    try {
      const { status, data } = await requestOmdb("".concat(OMDB_API_URL, "?i=").concat(encodeURIComponent(imdbId), "&apikey=").concat(encodeURIComponent(apiKey)));
      if (status !== 200 || !data || data.Response !== "True" || data.imdbID && data.imdbID !== imdbId) {
        const reason = describeOmdbFailure(status, data);
        logError("OMDb：".concat(reason));
        return { ok: false, reason };
      }
      const rating = parseOmdbRating(data);
      if (!rating.score && !rating.votes) {
        return { ok: false, reason: "OMDb 已找到影片，但没有返回 IMDb 评分和人数。" };
      }
      if (rating.score && rating.votes) {
        omdbCache.set(imdbId, __spreadProps(__spreadValues({}, rating), { updateTime: Date.now() }));
      }
      return { ok: true, rating };
    } catch (error) {
      const reason = (error == null ? void 0 : error.message) === "timeout" ? "连接 OMDb 超时。" : "无法连接 OMDb，请检查网络或脚本管理器跨域权限。";
      logError("OMDb：".concat(reason));
      return { ok: false, reason };
    }
  };
  const fetchOmdbRating = async (imdbId, { force = false } = {}) => {
    const apiKey = getOmdbApiKey();
    if (!apiKey) {
      return { ok: false, reason: "尚未配置 OMDb API Key，请先在脚本菜单中设置。" };
    }
    if (!/^tt\d+$/.test(imdbId)) {
      return { ok: false, reason: "IMDb 编号格式不对（".concat(imdbId, "）。") };
    }
    const cached = omdbCache.get(imdbId);
    if (!force && (cached == null ? void 0 : cached.score) && cached.votes && Date.now() - cached.updateTime < OMDB_CACHE_EXPIRE_TIME) {
      return { ok: true, rating: { score: cached.score, votes: cached.votes } };
    }
    let pending = omdbPending.get(imdbId);
    if (!pending) {
      pending = requestOmdbRating(imdbId, apiKey).finally(() => omdbPending.delete(imdbId));
      omdbPending.set(imdbId, pending);
    }
    return pending;
  };
  const getOmdbRating = async (imdbId) => {
    const result = await fetchOmdbRating(imdbId);
    return result.ok ? result.rating : null;
  };
  const registerOmdbMenu = () => {
    GM_registerMenuCommand("设置 OMDb API Key（IMDb 评分）", () => {
      const input = window.prompt(
        "请输入 OMDb API Key（在 omdbapi.com/apikey.aspx 申请）。\n留空并确定可清除密钥，保存后刷新页面生效。",
        getOmdbApiKey()
      );
      if (input === null) {
        return;
      }
      GM_setValue(OMDB_API_KEY_STORAGE, input.trim());
      window.alert(input.trim() ? "OMDb API Key 已保存，刷新页面后生效。" : "OMDb API Key 已清除。");
    });
    GM_registerMenuCommand("检查 OMDb 连接与评分", async () => {
      const imdbId = getImdbId();
      if (!imdbId) {
        window.alert("当前页面没有找到 IMDb 编号，请在影片详情页运行检查。");
        return;
      }
      const result = await fetchOmdbRating(imdbId, { force: true });
      if (!result.ok) {
        window.alert("OMDb 查询未成功（".concat(imdbId, "）：\n").concat(result.reason));
        return;
      }
      const { score, votes } = result.rating;
      window.alert("OMDb 查询成功（".concat(imdbId, "）\nIMDb 评分：").concat(score ? score.toFixed(1) : "未提供", "\n评分人数：").concat(votes ? votes.toLocaleString("en-US") : "未提供"));
    });
  };
  const SITE_IMDB_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1e3;
  const siteImdbScores = createStore("bluebird_imdb", SITE_IMDB_EXPIRE_TIME);
  const IMDB_LINK = 'a[href*="imdb.com/title/"]';
  const imdbIdOf = (link) => {
    var _a, _b;
    return ((_b = (_a = link.getAttribute("href")) == null ? void 0 : _a.match(/\/title\/(tt\d+)/)) == null ? void 0 : _b[1]) || "";
  };
  const parseListScore = (link) => {
    var _a;
    const score = Number((_a = (link.textContent || "").match(/IMDb\s*:\s*(\d+(?:\.\d+)?)/i)) == null ? void 0 : _a[1]);
    return score > 0 && score <= 10 ? score : 0;
  };
  const rememberScore = (imdbId, score) => {
    var _a;
    if (imdbId && score && ((_a = siteImdbScores.get(imdbId)) == null ? void 0 : _a.score) !== score) {
      siteImdbScores.set(imdbId, { score, updateTime: Date.now() });
    }
  };
  const rememberListScores = (root = document) => {
    root.querySelectorAll(IMDB_LINK).forEach((link) => rememberScore(imdbIdOf(link), parseListScore(link)));
  };
  const watchListImdbScores = () => {
    rememberListScores();
    observeDomChanges(() => rememberListScores());
  };
  const getSiteImdbScore = async (imdbId, originalTitle) => {
    const cached = siteImdbScores.get(imdbId);
    if ((cached == null ? void 0 : cached.score) && Date.now() - cached.updateTime < SITE_IMDB_EXPIRE_TIME) {
      return cached.score;
    }
    if (!originalTitle) {
      return 0;
    }
    try {
      const response = await window.fetch("/browse.php?search=".concat(encodeURIComponent(originalTitle)), { credentials: "same-origin" });
      if (!response.ok) {
        return 0;
      }
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const matched = Array.from(page.querySelectorAll(IMDB_LINK)).find((link) => imdbIdOf(link) === imdbId);
      const score = matched ? parseListScore(matched) : 0;
      rememberScore(imdbId, score);
      return score;
    } catch (error) {
      logError(error);
      return 0;
    }
  };
  const IMDB_ICON = "data:image/svg+xml,".concat(encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="16" width="56" height="32" rx="4" fill="#f5c518"/><text x="32" y="39" text-anchor="middle" font-family="Arial Narrow,Arial,sans-serif" font-weight="900" font-size="22" fill="#111">IMDb</text></svg>'
  ));
  const ICON_STYLE = "width:64px;height:64px;vertical-align:middle";
  const RATING_LINK_STYLE = "display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none";
  const COUNTRY_NAMES = {
    США: "美国",
    Великобритания: "英国",
    Германия: "德国",
    Канада: "加拿大",
    Франция: "法国",
    Япония: "日本",
    Китай: "中国",
    Россия: "俄罗斯",
    Италия: "意大利",
    Испания: "西班牙",
    Австралия: "澳大利亚",
    Индия: "印度",
    "Южная Корея": "韩国"
  };
  const isBr = (node) => (node == null ? void 0 : node.nodeType) === 1 && node.tagName === "BR";
  const lineNodesAfter = (label) => {
    const nodes = [];
    let node = label.nextSibling;
    while (node && !isBr(node)) {
      nodes.push(node);
      node = node.nextSibling;
    }
    return { nodes, lineEnd: node };
  };
  const hasColon = (label) => /:\s*$/.test(label.textContent || "");
  const renameLabel$1 = (label, name) => {
    label.textContent = hasColon(label) ? "".concat(name, ":") : name;
  };
  const replaceLine = (label, name, value) => {
    const colon = hasColon(label) ? "" : ":";
    renameLabel$1(label, name);
    lineNodesAfter(label).nodes.forEach((node) => node.remove());
    label.after(document.createTextNode("".concat(colon, " ").concat(value)));
  };
  const lineText = (label) => lineNodesAfter(label).nodes.map((node) => node.textContent || "").join("").replace(/^\s*:\s*/, "").trim();
  const translateCountries = (label) => {
    lineNodesAfter(label).nodes.forEach((node) => {
      if (node.nodeType !== 3) {
        return;
      }
      node.nodeValue = (node.nodeValue || "").split(",").map((part) => {
        const match = part.match(/^(\s*:?\s*)(.*?)(\s*)$/);
        return match ? "".concat(match[1]).concat(COUNTRY_NAMES[match[2]] || match[2]).concat(match[3]) : part;
      }).join(",");
    });
  };
  const LINE_FIELDS = [
    { pattern: /^Год (?:выпуска|выхода)$/i, name: "年份", value: (info) => info.year },
    { pattern: /^(?:Страна|Выпущено)$/i, name: "制片国家/地区", value: (info) => joinList(info.countries), requireChinese: true },
    { pattern: /^Режисс[её]р$/i, name: "导演", value: (info) => joinList(info.directors), requireChinese: true },
    { pattern: /^Продолжительность$/i, name: "片长", value: (info) => info.runtime, requireChinese: true },
    { pattern: /^Жанр$/i, name: "类型", value: (info) => info.genres.join(", "), requireChinese: true },
    { pattern: /^О фильме$/i, name: "简介", value: (info) => info.summary, requireChinese: true },
    { pattern: /^Перевод$/i, name: "配音" },
    { pattern: /^Контейнер$/i, name: "封装格式" },
    { pattern: /^Видео$/i, name: "视频" },
    { pattern: /^Аудио$/i, name: "音频" },
    { pattern: /^Субтитры$/i, name: "字幕" },
    { pattern: /^Релиз от$/i, name: "发布组" }
  ];
  const insertChineseTitle = (host2, original, title) => {
    if (!original || !containsChinese(title) || host2.querySelector(".bluebird-chinese-title")) {
      return;
    }
    const { lineEnd } = lineNodesAfter(original);
    if (!lineEnd) {
      return;
    }
    const line = document.createElement("span");
    line.className = "bluebird-chinese-title";
    const bold = document.createElement("b");
    bold.textContent = "中文标题";
    line.append(bold, document.createTextNode(": ".concat(title)), document.createElement("br"));
    lineEnd.after(line);
  };
  const replaceCast = (label, casts) => {
    var _a, _b;
    if (!label) {
      return;
    }
    const images = label.nextElementSibling;
    const names = (images == null ? void 0 : images.tagName) === "DIV" && ((_a = images.nextElementSibling) == null ? void 0 : _a.tagName) === "BR" ? images.nextElementSibling.nextSibling : null;
    if (hasChineseText(casts) && (names == null ? void 0 : names.nodeType) === 3 && ((_b = names.textContent) == null ? void 0 : _b.trim())) {
      let node = label.nextSibling;
      while (node) {
        const next = node.nextSibling;
        node.remove();
        if (node === names) {
          break;
        }
        node = next;
      }
      label.after(document.createTextNode("".concat(hasColon(label) ? "" : ":", " ").concat(casts)));
    }
    renameLabel$1(label, "主演");
  };
  const renderImdbRating = (imdbLink, originalTitle) => {
    const imdbId = imdbIdOf(imdbLink);
    if (!imdbId) {
      return;
    }
    imdbLink.target = "_blank";
    imdbLink.rel = "noreferrer";
    imdbLink.style.cssText = RATING_LINK_STYLE;
    const icon = document.createElement("img");
    icon.alt = "IMDb";
    icon.style.cssText = ICON_STYLE;
    icon.src = IMDB_ICON;
    const value = document.createElement("span");
    imdbLink.replaceChildren(icon, value);
    let siteScore = 0;
    let omdbScore = 0;
    let omdbVotes = 0;
    const render = () => {
      const score = omdbScore || siteScore;
      value.textContent = score ? "".concat(score.toFixed(1), " / 10") : "暂无评分";
      if (omdbVotes) {
        value.append(document.createElement("br"), document.createTextNode("(".concat(formatThousands(omdbVotes), " votes)")));
      }
    };
    render();
    getOmdbRating(imdbId).then((rating) => {
      if (rating) {
        omdbScore = rating.score;
        omdbVotes = rating.votes;
        render();
      }
    });
    getSiteImdbScore(imdbId, originalTitle).then((score) => {
      siteScore = score;
      render();
    });
  };
  const renderBluebirdDetail = (info, { link }) => {
    const imdbLink = document.querySelector('a[href*="imdb.com/title/"]');
    const host2 = imdbLink == null ? void 0 : imdbLink.closest("td");
    if (!imdbLink || !host2) {
      return;
    }
    const labels = Array.from(host2.querySelectorAll("b, strong"));
    const findLabel = (pattern) => labels.find((node) => pattern.test((node.textContent || "").trim().replace(/:$/, "")));
    const original = findLabel(/^Оригинальное название$/i);
    const originalTitle = original ? lineText(original) : "";
    insertChineseTitle(host2, original, info.title);
    const russianTitle = findLabel(/^Название$/i);
    if (russianTitle) {
      renameLabel$1(russianTitle, "俄文标题");
    }
    if (original) {
      renameLabel$1(original, "原始标题");
    }
    const country = findLabel(/^(?:Страна|Выпущено)$/i);
    if (country) {
      translateCountries(country);
    }
    LINE_FIELDS.forEach(({ pattern, name, value, requireChinese }) => {
      const label = findLabel(pattern);
      if (!label) {
        return;
      }
      const text2 = (value == null ? void 0 : value(info)) || "";
      if (text2 && (!requireChinese || hasChineseText(text2))) {
        replaceLine(label, name, text2);
      } else {
        renameLabel$1(label, name);
      }
    });
    replaceCast(findLabel(/^В ролях$/i), joinList(info.casts));
    if (host2.querySelector(".bluebird-ratings")) {
      return;
    }
    const rating = getDetailRating(info, link);
    const bar = document.createElement("span");
    bar.className = "bluebird-ratings";
    bar.style.cssText = "display:inline-flex;align-items:center;gap:24px;flex-wrap:wrap;vertical-align:middle;font-size:14px;line-height:1.35";
    const group = document.createElement("a");
    group.href = (rating == null ? void 0 : rating.link) || link;
    group.target = "_blank";
    group.rel = "noreferrer";
    group.style.cssText = RATING_LINK_STYLE;
    const icon = document.createElement("img");
    icon.src = (rating == null ? void 0 : rating.source) === "tmdb" ? PTP_TMDB_ICON : PTP_DOUBAN_RATING_ICON;
    icon.alt = (rating == null ? void 0 : rating.label) || "豆瓣";
    icon.style.cssText = ICON_STYLE;
    const text = document.createElement("span");
    text.textContent = rating ? "".concat(rating.score, " / 10") : "暂无评分";
    if (rating && rating.votes > 0) {
      text.append(document.createElement("br"), document.createTextNode("(".concat(formatThousands(rating.votes), " votes)")));
    }
    group.append(icon, text);
    const kinopoisk = host2.querySelector('a[href*="kinopoisk.ru/level/"], a[href*="kinopoisk.ru/film/"]');
    imdbLink.before(bar);
    bar.append(imdbLink, group);
    if (rating) {
      kinopoisk == null ? void 0 : kinopoisk.remove();
    }
    renderImdbRating(imdbLink, originalTitle);
  };
  const resolveSeasonDetail = async (info, links) => {
    const season = await resolveSeason(info);
    if (!season.switched) {
      return { info: season.doubanData, links };
    }
    const link = getDoubanSubjectUrl(season.doubanId);
    return { info: season.doubanData, links: { link, titleLink: link } };
  };
  const defaultAdapter = {
    renderList: addDoubanTitlesToList,
    // 剧集先按种子标题定位对应季的条目，再按配置就地融合或插入豆瓣卡片。
    // renderGenericDetail 不等待：它的异常不走「没有影片条目」的兜底
    renderDetail: async (info, { link, titleLink }) => {
      const season = await resolveSeasonDetail(info, { link, titleLink });
      renderGenericDetail(season.info, season.links);
    },
    onDetailMissing: () => {
    }
  };
  const SITE_ADAPTERS = {
    // PTP 只有电影，直接插入站点页面
    ptp: {
      renderDetail: (info, { link, titleLink }) => {
        renderPtpDetail(info, { link, titleLink });
        replacePtpTrailer();
      },
      // 没有影片条目时，种子组名、预告片入口这些不依赖豆瓣数据的优化照常做
      onDetailMissing: () => {
        addPtpGroupNames();
        replacePtpTrailer();
      }
    },
    // ANT 只有电影；影片浏览页是站点专属布局：中文片名、豆瓣评分与悬浮窗数据三处就地融合
    ant: {
      renderList: addDoubanTitlesToAntList,
      renderDetail: (info, { link, titleLink }) => renderAntDetail(info, { link, titleLink })
    },
    // TL 详情页是站点专属布局：原片名替换 + 评分栏重建，见 renderTlDetail。
    // 剧集同样先按种子标题定位对应季的条目
    tl: {
      renderDetail: async (info, { link, titleLink }) => {
        const season = await resolveSeasonDetail(info, { link, titleLink });
        renderTlDetail(season.info, season.links);
      }
    },
    // BlueBird 详情页是一格俄文描述，按行换成中文；列表页走通用实现，另外记下每行的 IMDb 分数给详情页用。
    // 剧集同样先按种子标题定位对应季的条目
    bluebird: {
      renderList: () => {
        watchListImdbScores();
        return addDoubanTitlesToList();
      },
      renderDetail: async (info, { link, titleLink }) => {
        const season = await resolveSeasonDetail(info, { link, titleLink });
        renderBluebirdDetail(season.info, season.links);
      }
    }
  };
  const getSiteAdapter = (siteInfo) => __spreadValues(__spreadValues({}, defaultAdapter), (siteInfo == null ? void 0 : siteInfo.adapter) ? SITE_ADAPTERS[siteInfo.adapter] : {});
  const CHECKED = "omdbRatingChecked";
  const isChecked = (node) => !!node.dataset[CHECKED];
  const markChecked = (node) => {
    node.dataset[CHECKED] = "1";
  };
  const formatVotes = (votes) => votes.toLocaleString("en-US");
  const SCORE = "(?:10(?:\\.0+)?|[0-9](?:\\.\\d+)?)";
  const RATING_LABEL = /^(?:IMDB\s+)?Rating:?$/i;
  const createSupplement = (href, text) => {
    const link = document.createElement("a");
    link.className = "omdb-imdb-supplement";
    link.href = href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.style.cssText = "color:inherit;text-decoration:none";
    link.textContent = text;
    return link;
  };
  const missingParts = (rating, hasScore, hasVotes) => [
    !hasScore && rating.score ? "".concat(rating.score.toFixed(1), " / 10") : "",
    !hasVotes && rating.votes ? "(".concat(formatVotes(rating.votes), " votes)") : ""
  ].filter(Boolean);
  const imdbTitleUrl = (imdbId) => "https://www.imdb.com/title/".concat(imdbId, "/");
  const queryAll = (selector) => selector ? $(selector).toArray() : [];
  const queryFirst = (selector) => queryAll(selector)[0] || null;
  const findRatingRow = (rows, labelOf) => rows.find((row) => {
    var _a, _b;
    return RATING_LABEL.test(((_b = (_a = labelOf(row)) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "");
  });
  const renameLabel = (label) => {
    const name = CURRENT_SITE_INFO.renameRatingLabel;
    if (label && name) {
      (label.querySelector("b, strong") || label).textContent = name;
    }
  };
  const thTableLabel = (row) => row.querySelector("th");
  const prepareThTable = ({ target }) => {
    const row = findRatingRow(queryAll(target), thTableLabel);
    renameLabel(row && thTableLabel(row));
    return (row == null ? void 0 : row.querySelector("td")) || null;
  };
  const supplementThTable = async (config, imdbId) => {
    const cell = prepareThTable(config);
    if (!cell || isChecked(cell) || !hasOmdbApiKey()) {
      return;
    }
    markChecked(cell);
    const text = (cell.textContent || "").trim();
    const hasScore = new RegExp("^".concat(SCORE, "\\b")).test(text);
    const hasVotes = /[\d,]+\s+votes/i.test(text);
    if (hasScore && hasVotes) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    const parts = rating ? missingParts(rating, hasScore, hasVotes) : [];
    if (parts.length && cell.isConnected && !cell.querySelector(".omdb-imdb-supplement")) {
      cell.append(" ", createSupplement(imdbTitleUrl(imdbId), parts.join(" ")));
    }
  };
  const labelTableLabel = (row) => row.querySelector("td, th");
  const prepareLabelTable = ({ target }) => {
    const rows = queryAll(target);
    const row = findRatingRow(rows, labelTableLabel);
    renameLabel(row && labelTableLabel(row));
    return { rows, row };
  };
  const findScoreText = (cell) => {
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    const pattern = new RegExp("^\\s*".concat(SCORE, "\\s*(?:\\/\\s*10)?(?:\\s*[（(][\\d,]+\\s+votes[）)])?\\s*$"));
    while (walker.nextNode()) {
      if (pattern.test(walker.currentNode.textContent || "")) {
        return walker.currentNode;
      }
    }
    return null;
  };
  const formatLabelTable = async (config, imdbId) => {
    var _a, _b, _c, _d;
    const { rows, row } = prepareLabelTable(config);
    const cell = row == null ? void 0 : row.querySelectorAll("td")[1];
    if (!cell || isChecked(cell)) {
      return;
    }
    markChecked(cell);
    const votesRow = config.mergeVotesRow ? rows.find((item) => {
      var _a2, _b2;
      return /^Votes:$/i.test(((_b2 = (_a2 = labelTableLabel(item)) == null ? void 0 : _a2.textContent) == null ? void 0 : _b2.trim()) || "");
    }) : void 0;
    let votes = Number((((_a = votesRow == null ? void 0 : votesRow.querySelectorAll("td")[1]) == null ? void 0 : _a.textContent) || "").replace(/[^\d]/g, "")) || Number((_c = (_b = (cell.textContent || "").match(/[（(]([\d,]+)\s+votes/i)) == null ? void 0 : _b[1]) == null ? void 0 : _c.replace(/,/g, "")) || 0;
    if (votesRow) {
      votesRow.hidden = true;
      votesRow.style.display = "none";
    }
    let scoreText = findScoreText(cell);
    let score = Number((_d = ((scoreText == null ? void 0 : scoreText.textContent) || "").trim().match(/^\d+(?:\.\d+)?/)) == null ? void 0 : _d[0]) || 0;
    if (!scoreText) {
      scoreText = cell.appendChild(document.createTextNode(""));
    }
    const textNode = scoreText;
    const render = () => {
      textNode.textContent = score ? "".concat(score.toFixed(1), "/10").concat(votes ? "（".concat(votes, " votes）") : "") : "暂无评分";
    };
    render();
    if (score && votes) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    if (rating && cell.isConnected) {
      score = score || rating.score;
      votes = votes || rating.votes;
      render();
    }
  };
  const hasScoreText = (node) => new RegExp("(?:^|\\s)".concat(SCORE, "(?:\\s|$)")).test((node.textContent || "").trim());
  const supplementBadge = async ({ target }, imdbId) => {
    const node = queryFirst(target);
    if (!node || isChecked(node) || !hasOmdbApiKey()) {
      return;
    }
    markChecked(node);
    if (hasScoreText(node)) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    if ((rating == null ? void 0 : rating.score) && node.isConnected) {
      node.append(document.createTextNode(" ".concat(rating.score.toFixed(2))));
    }
  };
  const findStrongAfter = (link) => {
    let node = link == null ? void 0 : link.nextSibling;
    while (node && !(node.nodeType === 1 && node.tagName === "A")) {
      if (node.nodeType === 1 && node.tagName === "STRONG") {
        return node;
      }
      node = node.nextSibling;
    }
    return null;
  };
  const supplementStrongAfterLink = async ({ target }, imdbId) => {
    const node = findStrongAfter(queryFirst(target));
    if (!node || isChecked(node) || !hasOmdbApiKey()) {
      return;
    }
    markChecked(node);
    if (hasScoreText(node)) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    if ((rating == null ? void 0 : rating.score) && node.isConnected) {
      node.textContent = rating.score.toFixed(1);
    }
  };
  const supplementNearLink = async (imdbId) => {
    var _a;
    if (!hasOmdbApiKey()) {
      return;
    }
    const anchor = Array.from(document.querySelectorAll('a[href*="imdb.com/title/"]')).find((link) => (link.getAttribute("href") || "").includes(imdbId));
    if (!anchor || isChecked(anchor)) {
      return;
    }
    markChecked(anchor);
    const cell = anchor.closest("td");
    const nextCell = cell == null ? void 0 : cell.nextElementSibling;
    const pairedCell = (nextCell == null ? void 0 : nextCell.tagName) === "TD" && !nextCell.querySelector("img, a") && /\d/.test(nextCell.textContent || "") ? nextCell : null;
    const scope = anchor.closest(".imdb-info, .imdb-rating, .imdb_rating, .imdb-voters") || pairedCell || anchor.parentElement;
    if (!scope) {
      return;
    }
    const text = scope.textContent || "";
    const scoreNode = scope.querySelector('.rating, #tenBaseRating, [itemprop="ratingValue"]');
    const votesNode = scope.querySelector('#numVotes, [itemprop="ratingCount"], [itemprop="reviewCount"]');
    const hasScore = /\d+(?:\.\d+)?/.test((scoreNode == null ? void 0 : scoreNode.textContent) || "") || new RegExp("(?:imdb\\s*:?\\s*|\\b)".concat(SCORE, "\\s*\\/\\s*10\\b"), "i").test(text) || /imdb\s*:?\s*(?:10(?:\.0)?|[0-9]\.\d+)\b/i.test(text);
    const hasVotes = /\d/.test((votesNode == null ? void 0 : votesNode.textContent) || "") || /[\d,.]+\s*(?:votes|ratings|人评价|人評價)/i.test(text);
    if (hasScore && hasVotes) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    const parts = rating ? missingParts(rating, hasScore, hasVotes) : [];
    if (!parts.length || !anchor.isConnected || ((_a = anchor.parentElement) == null ? void 0 : _a.querySelector(".omdb-imdb-supplement"))) {
      return;
    }
    const supplement = createSupplement(anchor.href, "".concat(hasScore ? "" : "IMDb ").concat(parts.join(" ")));
    supplement.style.marginLeft = "6px";
    if (pairedCell) {
      pairedCell.append(" ", supplement);
    } else {
      anchor.after(supplement);
    }
  };
  const prepareImdbRating = () => {
    const config = CURRENT_SITE_INFO == null ? void 0 : CURRENT_SITE_INFO.imdbRating;
    if ((config == null ? void 0 : config.layout) === "thTable") {
      prepareThTable(config);
    } else if ((config == null ? void 0 : config.layout) === "labelTable") {
      prepareLabelTable(config);
    }
  };
  const supplementImdbRating = async (imdbId) => {
    const config = CURRENT_SITE_INFO == null ? void 0 : CURRENT_SITE_INFO.imdbRating;
    switch (config == null ? void 0 : config.layout) {
      case "none":
        return;
      case "thTable":
        return supplementThTable(config, imdbId);
      case "labelTable":
        return formatLabelTable(config, imdbId);
      case "badge":
        return supplementBadge(config, imdbId);
      case "strongAfterLink":
        return supplementStrongAfterLink(config, imdbId);
      default:
        return supplementNearLink(imdbId);
    }
  };
  const waitForImdbId = async (timeout = 15e3) => {
    const deadline = Date.now() + timeout;
    let imdbId = getImdbId();
    while (!imdbId && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      imdbId = getImdbId();
    }
    return imdbId;
  };
  (async () => {
    if (!CURRENT_SITE_INFO) {
      return;
    }
    registerTmdbMenu();
    registerOmdbMenu();
    const { type } = detectPage(CURRENT_SITE_INFO, location);
    if (type === "antTop10") {
      addDoubanTitlesToAntTop10();
      return;
    }
    if (type === "ptpTop10") {
      addDoubanTitlesToPtpTop10();
      return;
    }
    if (type === "ptpHome") {
      addDoubanTitlesToPtpHome();
      return;
    }
    const adapter = getSiteAdapter(CURRENT_SITE_INFO);
    if (type === "list") {
      adapter.renderList();
      return;
    }
    const imdbId = await waitForImdbId();
    if (!imdbId) {
      return;
    }
    prepareImdbRating();
    await renderDetailPage(imdbId, adapter);
    await supplementImdbRating(imdbId);
  })();

})(jQuery);