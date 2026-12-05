const express = require('express');
const https = require('https');
const http = require('http');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');

  try {
    const parsedUrl = new URL(targetUrl);
    const client = parsedUrl.protocol === 'https:' ? https : http;

    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': parsedUrl.origin + '/',
        'Origin': parsedUrl.origin
      }
    };

    const proxyReq = client.request(options, (proxyRes) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      if (proxyRes.headers['content-type']) {
        res.setHeader('Content-Type', proxyRes.headers['content-type']);
      }
      res.writeHead(proxyRes.statusCode || 200);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', () => {
      res.status(500).send('Yayın bağlantısı kurulamadı');
    });

    proxyReq.end();
  } catch (e) {
    res.status(400).send('Geçersiz URL');
  }
});

const defaultChannels = [
  {
    "name": "TRT 1",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://tv-trt1.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "ATV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8"
  },
  {
    "name": "Show TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://ciner-live.daioncdn.net/showtv/showtv_720p.m3u8"
  },
  {
    "name": "Kanal D",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3"
  },
  {
    "name": "Star TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://dogus-live.daioncdn.net/startv/startv_720p.m3u8"
  },
  {
    "name": "TV8",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://tv8-live.daioncdn.net/tv8/tv8_720p.m3u8"
  },
  {
    "name": "Kanal 7",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://kanal7-live.daioncdn.net/kanal7/kanal7.m3u8"
  },
  {
    "name": "Beyaz TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv.m3u8"
  },
  {
    "name": "360 TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8"
  },
  {
    "name": "A2 TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8"
  },
  {
    "name": "TRT 2",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://tv-trt2.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "TRT Haber",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://tv-trthaber.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "A Haber",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8"
  },
  {
    "name": "Habertürk",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8"
  },
  {
    "name": "Halk TV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://halktv-live.daioncdn.net/halktv/halktv.m3u8"
  },
  {
    "name": "24 TV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8"
  },
  {
    "name": "Bengütürk TV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://tv.ensonhaber.com/benguturk/benguturk.m3u8"
  },
  {
    "name": "TRT Spor",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://tv-trtspor1.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "TRT Spor Yıldız",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://tv-trtspor2.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "A Spor",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8"
  },
  {
    "name": "HT Spor",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web"
  },
  {
    "name": "TRT Çocuk",
    "category": "Çocuk",
    "type": "m3u8",
    "url": "https://tv-trtcocuk.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "Baby TV",
    "category": "Çocuk",
    "type": "m3u8",
    "url": "https://saran-live.ercdn.net/babytv/index.m3u8"
  },
  {
    "name": "TRT Belgesel",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://tv-trtbelgesel.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "TRT Müzik",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://tv-trtmuzik.medya.trt.com.tr/master_720.m3u8"
  },
  {
    "name": "Kral Pop TV",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://dogus-live.daioncdn.net/kralpoptv/kralpoptv_720p.m3u8"
  },
  {
    "name": "Kiraz Mevsimi (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/zVMWX2TAHJE"
  },
  {
    "name": "Yeşil Deniz (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/DKbXb7x38_Y"
  },
  {
    "name": "Kardeş Payı (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/eYeu4VUkhYc"
  },
  {
    "name": "Erkenci Kuş (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/OZ_YM_w-jWQ"
  },
  {
    "name": "7 Numara (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/rS5dHYQsSxs"
  },
  {
    "name": "Taşacak Bu Deniz (7/24)",
    "category": "Dizi",
    "type": "youtube",
    "url": "https://www.youtube.com/embed/MVjIaSmOs3g"
  },
  {
    "name": "Action Movies (7/24 Aksiyon)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://amg01076-lightningintern-actionmovies-rakuten-07381.amagi.tv/playlist/amg01076-lightningintern-actionmovies-rakuten/playlist.m3u8"
  },
  {
    "name": "Sci-Fi & Fantasy Movies (Bilim Kurgu)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://amg01076-lightningintern-scififantasy-rakuten-28179.amagi.tv/playlist/amg01076-lightningintern-scififantasy-rakuten/playlist.m3u8"
  },
  {
    "name": "Comedy Movies (7/24 Komedi)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://amg01076-lightningintern-comedymovies-rakuten-79029.amagi.tv/playlist/amg01076-lightningintern-comedymovies-rakuten/playlist.m3u8"
  },
  {
    "name": "Horror & Thriller (Korku & Gerilim)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://amg01076-lightningintern-horrormovies-rakuten-82103.amagi.tv/playlist/amg01076-lightningintern-horrormovies-rakuten/playlist.m3u8"
  },
  {
    "name": "Rakuten Top Movies (Popüler Filmler)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://rakuten-topmovies-1-eu.rakuten.wurl.tv/playlist.m3u8"
  },
  {
    "name": "Rakuten Family Movies (Aile Filmleri)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://rakuten-family-1-eu.rakuten.wurl.tv/playlist.m3u8"
  },
  {
    "name": "FilmRise Action (Aksiyon & Macera)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=50"
  },
  {
    "name": "FilmRise Sci-Fi (Bilim Kurgu)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=52"
  },
  {
    "name": "Cinevault Classics (Klasik Sinema)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://cinevault-classics-1-us.plex.wurl.tv/playlist.m3u8"
  },
  {
    "name": "Dark Matter TV (Korku & Bilim Kurgu)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://darkmatter-plex.amagi.tv/playlist.m3u8"
  },
  {
    "name": "TokuSHOUTsu (Aksiyon & Anime)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "https://tokushoutsu-plex.amagi.tv/playlist.m3u8"
  },
  {
    "name": "BBC First (Yabancı Dizi)",
    "category": "Yabancı Dizi & Film",
    "type": "m3u8",
    "url": "http://88.212.15.29/live/bbc_first/index.m3u8"
  }
];

const htmlPage = "<!DOCTYPE html>\n<html lang=\"tr\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Canl\u0131 TV, Yerli & Yabanc\u0131 Dizi/Film</title>\n  <script src=\"https://cdn.jsdelivr.net/npm/hls.js@latest\"></script>\n  <style>\n    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }\n    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }\n    header { background-color: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }\n    header h1 { font-size: 18px; color: #e50914; }\n    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 12px; border-radius: 6px; width: 220px; outline: none; }\n    .main-container { display: flex; flex: 1; overflow: hidden; }\n    .sidebar { width: 350px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }\n    .categories { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }\n    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 11px; border-radius: 15px; cursor: pointer; font-size: 12px; white-space: nowrap; }\n    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }\n    .cat-btn.foreign { border: 1px solid #e50914; color: #ff6b6b; }\n    .cat-btn.foreign.active { background: #e50914; color: #fff; }\n    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }\n    .channel-item { padding: 10px 12px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }\n    .channel-item:hover { background: #282c38; }\n    .channel-item.active { background: #e50914; color: #fff; }\n    .channel-right { display: flex; align-items: center; gap: 6px; }\n    .channel-badge { font-size: 10px; background: rgba(255,255,255,0.12); padding: 2px 7px; border-radius: 10px; white-space: nowrap; }\n    .del-btn { background: rgba(0,0,0,0.45); border: none; color: #ff8080; padding: 2px 7px; border-radius: 4px; cursor: pointer; font-size: 11px; }\n    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }\n    iframe, video { width: 100%; height: 100%; border: none; background: #000; }\n    .hidden { display: none !important; }\n    .add-panel { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 6px; }\n    .add-row { display: flex; gap: 6px; }\n    .add-panel input, .add-panel select, .add-panel textarea { background: #222530; border: 1px solid #333745; color: #fff; padding: 7px; border-radius: 5px; font-size: 12px; width: 100%; }\n    .btn-row { display: flex; gap: 6px; }\n    .btn-primary { flex: 1; background: #e50914; color: #fff; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }\n    .btn-secondary { background: #2c3140; color: #fff; border: none; padding: 8px 10px; border-radius: 5px; cursor: pointer; font-size: 12px; }\n    .status-bar { position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.75); color: #fff; padding: 5px 10px; border-radius: 5px; font-size: 12px; z-index: 10; pointer-events: none; }\n    @media (max-width: 768px) {\n      .main-container { flex-direction: column-reverse; }\n      .sidebar { width: 100%; height: 55%; }\n      .player-area { height: 45%; }\n    }\n  </style>\n</head>\n<body>\n  <header>\n    <h1>\ud83d\udcfa CANLI TV & YABANCI D\u0130Z\u0130/F\u0130LM</h1>\n    <div class=\"search-box\">\n      <input type=\"text\" id=\"searchInput\" placeholder=\"Kanal, dizi veya film ara...\" onkeyup=\"renderChannels()\">\n    </div>\n  </header>\n\n  <div class=\"main-container\">\n    <div class=\"sidebar\">\n      <div class=\"categories\">\n        <button class=\"cat-btn active\" onclick=\"filterCat('T\u00fcm\u00fc', this)\">T\u00fcm\u00fc</button>\n        <button class=\"cat-btn foreign\" onclick=\"filterCat('Yabanc\u0131 Dizi & Film', this)\">\ud83c\udfac Yabanc\u0131 Dizi & Film</button>\n        <button class=\"cat-btn\" onclick=\"filterCat('Ulusal', this)\">Ulusal</button>\n        <button class=\"cat-btn\" onclick=\"filterCat('Dizi', this)\">Yerli Dizi</button>\n        <button class=\"cat-btn\" onclick=\"filterCat('Haber', this)\">Haber</button>\n        <button class=\"cat-btn\" onclick=\"filterCat('Spor', this)\">Spor</button>\n        <button class=\"cat-btn\" onclick=\"filterCat('\u00c7ocuk', this)\">\u00c7ocuk</button>\n      </div>\n      <div class=\"channel-list\" id=\"channelList\"></div>\n      <div class=\"add-panel\">\n        <div id=\"singleBox\">\n          <div class=\"add-row\" style=\"margin-bottom:6px;\">\n            <input type=\"text\" id=\"newName\" placeholder=\"Kanal / Film / Dizi Ad\u0131\">\n            <select id=\"newCat\" style=\"width:135px;\">\n              <option value=\"Yabanc\u0131 Dizi & Film\">Yabanc\u0131 Dizi & Film</option>\n              <option value=\"Dizi\">Yerli Dizi</option>\n              <option value=\"Ulusal\">Ulusal TV</option>\n              <option value=\"Haber\">Haber</option>\n              <option value=\"Spor\">Spor</option>\n            </select>\n          </div>\n          <input type=\"text\" id=\"newUrl\" placeholder=\"YouTube veya .m3u8 Linki\">\n        </div>\n        <div id=\"bulkBox\" class=\"hidden\">\n          <textarea id=\"bulkM3u\" rows=\"3\" placeholder=\"#EXTM3U metnini buraya yap\u0131\u015ft\u0131r\u0131n...\"></textarea>\n        </div>\n        <div class=\"btn-row\">\n          <button class=\"btn-primary\" id=\"saveBtn\" onclick=\"handleSave()\">+ Kal\u0131c\u0131 Ekle</button>\n          <button class=\"btn-secondary\" id=\"toggleModeBtn\" onclick=\"toggleAddMode()\">Toplu M3U</button>\n        </div>\n      </div>\n    </div>\n    <div class=\"player-area\">\n      <div class=\"status-bar\" id=\"statusBar\">Haz\u0131r</div>\n      <video id=\"hlsPlayer\" controls autoplay playsinline></video>\n      <iframe id=\"ytPlayer\" class=\"hidden\" allow=\"autoplay; encrypted-media; fullscreen\" allowfullscreen></iframe>\n    </div>\n  </div>\n\n  <script>\n    const builtInChannels = __CHANNELS_DATA__;\n    let savedChannels = [];\n    try {\n      const oldData = JSON.parse(localStorage.getItem('myPermanentChannels_v4') || '[]');\n      const newData = JSON.parse(localStorage.getItem('myPermanentChannels_v5') || '[]');\n      savedChannels = newData.length > 0 ? newData : oldData;\n    } catch (e) {\n      savedChannels = [];\n    }\n\n    let allChannels = [...builtInChannels, ...savedChannels];\n    let currentCategory = 'T\u00fcm\u00fc';\n    let activeUrl = builtInChannels[0].url;\n    let hlsInstance = null;\n    let isBulkMode = false;\n\n    function cleanUrl(raw) {\n      return raw.trim().replace(/#all$/i, '');\n    }\n\n    function detectTypeAndFormat(raw) {\n      const url = cleanUrl(raw);\n      if (url.includes('.m3u8')) {\n        return { type: 'm3u8', url: url };\n      }\n      if (url.includes('/embed/')) return { type: 'youtube', url: url };\n      let videoId = '';\n      if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];\n      else if (url.includes('youtube.com/live/')) videoId = url.split('youtube.com/live/')[1].split('?')[0];\n      else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];\n      return videoId\n        ? { type: 'youtube', url: 'https://www.youtube.com/embed/' + videoId }\n        : { type: 'youtube', url: url };\n    }\n\n    function playStream(ch) {\n      activeUrl = ch.url;\n      const videoEl = document.getElementById('hlsPlayer');\n      const ytEl = document.getElementById('ytPlayer');\n      const statusBar = document.getElementById('statusBar');\n      statusBar.textContent = 'Y\u00fckleniyor: ' + ch.name;\n\n      if (hlsInstance) {\n        hlsInstance.destroy();\n        hlsInstance = null;\n      }\n\n      if (ch.type === 'm3u8' || ch.url.includes('.m3u8')) {\n        ytEl.src = '';\n        ytEl.classList.add('hidden');\n        videoEl.classList.remove('hidden');\n\n        const loadHls = (streamUrl, triedProxy) => {\n          if (Hls.isSupported()) {\n            if (hlsInstance) hlsInstance.destroy();\n            hlsInstance = new Hls();\n            hlsInstance.loadSource(streamUrl);\n            hlsInstance.attachMedia(videoEl);\n            hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {\n              statusBar.textContent = 'Canl\u0131: ' + ch.name;\n              videoEl.play().catch(function() {});\n            });\n            hlsInstance.on(Hls.Events.ERROR, function (event, data) {\n              if (data.fatal && !triedProxy) {\n                statusBar.textContent = 'Alternatif ba\u011flant\u0131 deneniyor: ' + ch.name;\n                loadHls('/proxy?url=' + encodeURIComponent(ch.url), true);\n              } else if (data.fatal) {\n                statusBar.textContent = 'Yay\u0131n \u015fu an kapal\u0131: ' + ch.name;\n              }\n            });\n          } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {\n            videoEl.src = streamUrl;\n            statusBar.textContent = 'Canl\u0131: ' + ch.name;\n            videoEl.play().catch(function() {});\n          }\n        };\n\n        loadHls(ch.url, false);\n      } else {\n        videoEl.pause();\n        videoEl.src = '';\n        videoEl.classList.add('hidden');\n        ytEl.classList.remove('hidden');\n        statusBar.textContent = '7/24 Yay\u0131n: ' + ch.name;\n        ytEl.src = ch.url + (ch.url.includes('?') ? '&autoplay=1' : '?autoplay=1');\n      }\n      renderChannels();\n    }\n\n    function filterCat(cat, btn) {\n      currentCategory = cat;\n      const buttons = document.querySelectorAll('.cat-btn');\n      for (let i = 0; i < buttons.length; i++) {\n        buttons[i].classList.remove('active');\n      }\n      btn.classList.add('active');\n      renderChannels();\n    }\n\n    function renderChannels() {\n      const list = document.getElementById('channelList');\n      const query = document.getElementById('searchInput').value.toLowerCase();\n      list.innerHTML = '';\n\n      for (let i = 0; i < allChannels.length; i++) {\n        const ch = allChannels[i];\n        const matchCat = currentCategory === 'T\u00fcm\u00fc' || ch.category === currentCategory;\n        const matchSearch = ch.name.toLowerCase().indexOf(query) !== -1;\n\n        if (matchCat && matchSearch) {\n          const div = document.createElement('div');\n          div.className = 'channel-item' + (ch.url === activeUrl ? ' active' : '');\n\n          const titleSpan = document.createElement('span');\n          titleSpan.textContent = ch.name;\n\n          const rightDiv = document.createElement('div');\n          rightDiv.className = 'channel-right';\n\n          const badge = document.createElement('span');\n          badge.className = 'channel-badge';\n          badge.textContent = ch.category;\n          rightDiv.appendChild(badge);\n\n          if (ch.isCustom) {\n            const delBtn = document.createElement('button');\n            delBtn.className = 'del-btn';\n            delBtn.textContent = 'Sil';\n            delBtn.onclick = (function(targetUrl) {\n              return function(e) {\n                e.stopPropagation();\n                savedChannels = savedChannels.filter(function(item) { return item.url !== targetUrl; });\n                localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));\n                allChannels = [...builtInChannels, ...savedChannels];\n                renderChannels();\n              };\n            })(ch.url);\n            rightDiv.appendChild(delBtn);\n          }\n\n          div.appendChild(titleSpan);\n          div.appendChild(rightDiv);\n          div.onclick = (function(channelObj) {\n            return function() { playStream(channelObj); };\n          })(ch);\n          list.appendChild(div);\n        }\n      }\n    }\n\n    function toggleAddMode() {\n      isBulkMode = !isBulkMode;\n      const singleBox = document.getElementById('singleBox');\n      const bulkBox = document.getElementById('bulkBox');\n      const toggleBtn = document.getElementById('toggleModeBtn');\n      const saveBtn = document.getElementById('saveBtn');\n\n      if (isBulkMode) {\n        singleBox.classList.add('hidden');\n        bulkBox.classList.remove('hidden');\n        toggleBtn.textContent = 'Tek Ekle';\n        saveBtn.textContent = '+ Listeyi Aktar';\n      } else {\n        bulkBox.classList.add('hidden');\n        singleBox.classList.remove('hidden');\n        toggleBtn.textContent = 'Toplu M3U';\n        saveBtn.textContent = '+ Kal\u0131c\u0131 Ekle';\n      }\n    }\n\n    function handleSave() {\n      if (!isBulkMode) {\n        const name = document.getElementById('newName').value.trim();\n        const cat = document.getElementById('newCat').value;\n        const rawUrl = document.getElementById('newUrl').value.trim();\n        if (!name || !rawUrl) {\n          alert('L\u00fctfen isim ve link girin.');\n          return;\n        }\n        const parsed = detectTypeAndFormat(rawUrl);\n        const newObj = { name: name, category: cat, type: parsed.type, url: parsed.url, isCustom: true };\n        savedChannels.push(newObj);\n        localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));\n        allChannels = [...builtInChannels, ...savedChannels];\n        document.getElementById('newName').value = '';\n        document.getElementById('newUrl').value = '';\n        playStream(newObj);\n      } else {\n        const text = document.getElementById('bulkM3u').value;\n        const lines = text.split(/\\r?\\n/);\n        let currentName = '';\n        let addedCount = 0;\n\n        for (let i = 0; i < lines.length; i++) {\n          const line = lines[i].trim();\n          if (line.indexOf('#EXTINF:') === 0) {\n            const commaIdx = line.lastIndexOf(',');\n            currentName = commaIdx !== -1 ? line.substring(commaIdx + 1).trim() : 'Kanal';\n          } else if (line.indexOf('http') === 0) {\n            const cleaned = cleanUrl(line);\n            const exists = allChannels.some(function(c) { return c.url === cleaned; });\n            if (!exists) {\n              const parsed = detectTypeAndFormat(cleaned);\n              savedChannels.push({\n                name: currentName || 'Yeni Kanal',\n                category: 'Yabanc\u0131 Dizi & Film',\n                type: parsed.type,\n                url: parsed.url,\n                isCustom: true\n              });\n              addedCount++;\n            }\n            currentName = '';\n          }\n        }\n\n        if (addedCount > 0) {\n          localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));\n          allChannels = [...builtInChannels, ...savedChannels];\n          document.getElementById('bulkM3u').value = '';\n          renderChannels();\n          alert(addedCount + ' yeni kanal Yabanc\u0131 Dizi & Film listesine eklendi!');\n        } else {\n          alert('Ge\u00e7erli veya yeni bir link bulunamad\u0131.');\n        }\n      }\n    }\n\n    renderChannels();\n    playStream(builtInChannels[0]);\n  </script>\n</body>\n</html>".replace('__CHANNELS_DATA__', JSON.stringify(defaultChannels));

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(htmlPage);
});

app.listen(PORT, () => {
  console.log('Sunucu aktif:', PORT);
});
