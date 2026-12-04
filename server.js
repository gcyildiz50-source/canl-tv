const express = require('express');
const https = require('https');
const http = require('http');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

const defaultChannels = [
  {
    "name": "TRT EBA Tv Lise",
    "category": "Eğitim",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ebatv-lise/playlist.m3u8"
  },
  {
    "name": "TRT Eba TV Ortaokul",
    "category": "Eğitim",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ebatv-ortaokul/playlist.m3u8"
  },
  {
    "name": "TRT EBA TV İlkokul",
    "category": "Eğitim",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ebatv-ilkokul/playlist.m3u8"
  },
  {
    "name": "TRT 1",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trt1/playlist.m3u8"
  },
  {
    "name": "Show Tv",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/show-tv/playlist.m3u8"
  },
  {
    "name": "Star Tv",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/star-tv/playlist.m3u8"
  },
  {
    "name": "Beyaz Tv",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/beyaz-tv/playlist.m3u8"
  },
  {
    "name": "Kanal 7",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal7/playlist.m3u8"
  },
  {
    "name": "Tgrt Haber",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tgrt-haber/playlist.m3u8"
  },
  {
    "name": "TRT Haber",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trt-haber/playlist.m3u8"
  },
  {
    "name": "NTV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ntv/playlist.m3u8"
  },
  {
    "name": "Habertürk Tv",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/haberturktv/playlist.m3u8"
  },
  {
    "name": "Bloomberg HT",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/bloomberght/playlist.m3u8"
  },
  {
    "name": "Bengütürk Tv",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/benguturktv/playlist.m3u8"
  },
  {
    "name": "24 TV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/24tv/playlist.m3u8"
  },
  {
    "name": "Haber Global",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/haberglobal/playlist.m3u8"
  },
  {
    "name": "Dmax",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/dmax/playlist.m3u8"
  },
  {
    "name": "TLC Tv",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tlctv/playlist.m3u8"
  },
  {
    "name": "TRT Belgesel",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trtbelgesel/playlist.m3u8"
  },
  {
    "name": "TGRT Belgesel",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tgrtbelgesel/playlist.m3u8"
  },
  {
    "name": "Yaban TV",
    "category": "Belgesel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/yabantv/playlist.m3u8"
  },
  {
    "name": "AV TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/avtv/playlist.m3u8"
  },
  {
    "name": "Kanal 7 Avrupa",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal7-avrupa/playlist.m3u8"
  },
  {
    "name": "Euro Star",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/eurostar/playlist.m3u8"
  },
  {
    "name": "Cine5 TV",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/cine5tv/playlist.m3u8"
  },
  {
    "name": "Akit Tv",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/akittv/playlist.m3u8"
  },
  {
    "name": "TRT 2",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trt2/playlist.m3u8"
  },
  {
    "name": "Tv 360",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tv360/playlist.m3u8"
  },
  {
    "name": "Uçankuş Tv",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ucankustv/playlist.m3u8"
  },
  {
    "name": "TV5",
    "category": "Ulusal",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tv5/playlist.m3u8"
  },
  {
    "name": "TRT Spor",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trtspor/playlist.m3u8"
  },
  {
    "name": "TRT Spor2",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trtspor2/playlist.m3u8"
  },
  {
    "name": "Tay Tv",
    "category": "Spor",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/taytv/playlist.m3u8"
  },
  {
    "name": "Köy TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/koy-tv/playlist.m3u8"
  },
  {
    "name": "Türk Haber TV",
    "category": "Haber",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/turk-haber-tv/playlist.m3u8"
  },
  {
    "name": "TRT Müzik Tv",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/trtmuzik/playlist.m3u8"
  },
  {
    "name": "Kral Tv",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kraltv/playlist.m3u8"
  },
  {
    "name": "Tatlıses TV",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tatlises-tv/playlist.m3u8"
  },
  {
    "name": "Arabesk TV",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/arabesk-tv/playlist.m3u8"
  },
  {
    "name": "Bursa AS TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/astv/playlist.m3u8"
  },
  {
    "name": "Mersin Sun RTV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/sun-rtv/playlist.m3u8"
  },
  {
    "name": "Torba TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/torbatv/playlist.m3u8"
  },
  {
    "name": "Yol TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/yoltv/playlist.m3u8"
  },
  {
    "name": "Büyük Alanya TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/buyuk-alanya-tv/playlist.m3u8"
  },
  {
    "name": "Kanal A Alanya",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal-a-alanya/playlist.m3u8"
  },
  {
    "name": "Dim TV Antalya",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/dim-tv-antalya/playlist.m3u8"
  },
  {
    "name": "Bartın TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/bartin-tv/playlist.m3u8"
  },
  {
    "name": "ART Amasya TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/art-amasya-tv/playlist.m3u8"
  },
  {
    "name": "Alanya ATV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/alanya-atv/playlist.m3u8"
  },
  {
    "name": "Plus Music TV",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/plus-music-tv/playlist.m3u8"
  },
  {
    "name": "Manisa TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/manisa-tv/playlist.m3u8"
  },
  {
    "name": "Milyon TV",
    "category": "Müzik",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/milyon-tv/playlist.m3u8"
  },
  {
    "name": "Kanal 68",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal68/playlist.m3u8"
  },
  {
    "name": "Kanal V",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal-v/playlist.m3u8"
  },
  {
    "name": "TV 41",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tv41/playlist.m3u8"
  },
  {
    "name": "Kanal 26",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal26/playlist.m3u8"
  },
  {
    "name": "Deniz Postası TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/deniz-postasi-tv/playlist.m3u8"
  },
  {
    "name": "Alanya Postası Web TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/alanya-postasi-tv/playlist.m3u8"
  },
  {
    "name": "TvA Adana",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tva-adana/playlist.m3u8"
  },
  {
    "name": "Afyon Türk TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/afyon-turk-tv/playlist.m3u8"
  },
  {
    "name": "Kon Tv HD",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kon-tv-hd/playlist.m3u8"
  },
  {
    "name": "Kanal 34",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanal-34/playlist.m3u8"
  },
  {
    "name": "Artvin Medya TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/artvin-medya-tv/playlist.m3u8"
  },
  {
    "name": "ER TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/ertv/playlist.m3u8"
  },
  {
    "name": "Anadolu RTV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/anadolu-rtv/playlist.m3u8"
  },
  {
    "name": "Refahiye TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/refahiyetv/playlist.m3u8"
  },
  {
    "name": "TGRT EU",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/tgrteu/playlist.m3u8"
  },
  {
    "name": "Lalegül TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/lalegultv/playlist.m3u8"
  },
  {
    "name": "Ada TV",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/adatv/playlist.m3u8"
  },
  {
    "name": "Kıbrıs Güneş Tv",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kibris-gunes-tv/playlist.m3u8"
  },
  {
    "name": "Kanal T",
    "category": "Yerel",
    "type": "m3u8",
    "url": "https://zaplacanlitv.com/kanalt/playlist.m3u8"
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
  }
];

// CORS ve Referer engelini aşan yerleşik M3U8 Proxy
app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');

  try {
    const parsedUrl = new URL(targetUrl);
    const client = parsedUrl.protocol === 'https:' ? https : http;
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': parsedUrl.origin + '/',
        'Origin': parsedUrl.origin
      }
    };

    const proxyReq = client.request(options, (proxyRes) => {
      if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
        const redirectUrl = new URL(proxyRes.headers.location, targetUrl).href;
        return res.redirect('/proxy?url=' + encodeURIComponent(redirectUrl));
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      const contentType = proxyRes.headers['content-type'] || '';

      if (targetUrl.includes('.m3u8') || contentType.includes('mpegurl') || contentType.includes('m3u8')) {
        let body = '';
        proxyRes.setEncoding('utf8');
        proxyRes.on('data', chunk => body += chunk);
        proxyRes.on('end', () => {
          const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);
          const rewritten = body.split('\n').map(line => {
            const trimmed = line.trim();
            if (!trimmed) return line;
            if (trimmed.startsWith('#')) {
              return trimmed.replace(/URI="([^"]+)"/g, (match, uri) => {
                const abs = uri.startsWith('http') ? uri : new URL(uri, baseUrl).href;
                return 'URI="/proxy?url=' + encodeURIComponent(abs) + '"';
              });
            }
            const absUrl = trimmed.startsWith('http') ? trimmed : new URL(trimmed, baseUrl).href;
            return '/proxy?url=' + encodeURIComponent(absUrl);
          }).join('\n');
          res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
          res.send(rewritten);
        });
      } else {
        if (contentType) res.setHeader('Content-Type', contentType);
        proxyRes.pipe(res);
      }
    });

    proxyReq.on('error', (err) => {
      if (!res.headersSent) res.status(502).send('Akış hatası: ' + err.message);
    });
    proxyReq.end();
  } catch (e) {
    res.status(400).send('Geçersiz URL');
  }
});

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV & 7/24 Dizi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background: #0f1014; color: #fff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; gap: 10px; }
    header h1 { font-size: 18px; color: #e50914; white-space: nowrap; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 12px; border-radius: 6px; width: 220px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 340px; background: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 11px; border-radius: 15px; cursor: pointer; font-size: 12px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }
    .channel-item { padding: 10px 12px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-size: 14px; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-right { display: flex; align-items: center; gap: 6px; }
    .channel-badge { font-size: 11px; background: rgba(255,255,255,0.12); padding: 2px 7px; border-radius: 10px; }
    .del-btn { background: rgba(0,0,0,0.45); border: none; color: #ff8080; padding: 2px 7px; border-radius: 4px; cursor: pointer; font-size: 11px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe, video { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-panel { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 7px; }
    .add-panel input { background: #222530; border: 1px solid #333745; color: #fff; padding: 7px 10px; border-radius: 5px; font-size: 13px; }
    .btn-row { display: flex; gap: 6px; }
    .add-panel button { flex: 1; background: #e50914; color: #fff; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }
    .add-panel button.sec-btn { background: #2c303d; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>📺 CANLI TV & 7/24 DİZİ</h1>
    <div class="search-box">
      <input type="text" id="searchInput" placeholder="Kanal veya dizi ara..." onkeyup="renderChannels()">
    </div>
  </header>

  <div class="main-container">
    <div class="sidebar">
      <div class="categories">
        <button class="cat-btn active" onclick="filterCat('Tümü', this)">Tümü</button>
        <button class="cat-btn" onclick="filterCat('Ulusal', this)">Ulusal</button>
        <button class="cat-btn" onclick="filterCat('Dizi', this)">Diziler</button>
        <button class="cat-btn" onclick="filterCat('Haber', this)">Haber</button>
        <button class="cat-btn" onclick="filterCat('Spor', this)">Spor</button>
        <button class="cat-btn" onclick="filterCat('Belgesel', this)">Belgesel</button>
        <button class="cat-btn" onclick="filterCat('Müzik', this)">Müzik</button>
        <button class="cat-btn" onclick="filterCat('Eğitim', this)">Eğitim</button>
        <button class="cat-btn" onclick="filterCat('Yerel', this)">Yerel</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Kanal veya Dizi Adı">
        <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki Yapıştır">
        <div class="btn-row">
          <button onclick="addCustomChannel()">+ Kalıcı Kaydet</button>
          <button class="sec-btn" onclick="exportChannels()">Yedeği İndir</button>
        </div>
      </div>
    </div>
    <div class="player-area">
      <video id="hlsPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <script>
    const builtInChannels = ${JSON.stringify(defaultChannels)};
    let savedChannels = JSON.parse(localStorage.getItem('kaliciKanallar_v3') || '[]');
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[3] ? builtInChannels[3].url : builtInChannels[0].url;
    let hlsInstance = null;

    function detectTypeAndFormat(url) {
      if (url.includes('.m3u8')) return { type: 'm3u8', url: url };
      if (url.includes('/embed/')) return { type: 'youtube', url: url };
      let videoId = '';
      if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
      else if (url.includes('youtube.com/live/')) videoId = url.split('youtube.com/live/')[1].split('?')[0];
      else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
      return videoId
        ? { type: 'youtube', url: 'https://www.youtube.com/embed/' + videoId }
        : { type: 'youtube', url: url };
    }

    function playStream(ch) {
      activeUrl = ch.url;
      const videoEl = document.getElementById('hlsPlayer');
      const ytEl = document.getElementById('ytPlayer');

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      if (ch.type === 'm3u8' || ch.url.includes('.m3u8')) {
        ytEl.src = '';
        ytEl.classList.add('hidden');
        videoEl.classList.remove('hidden');
        const streamSrc = '/proxy?url=' + encodeURIComponent(ch.url);

        if (Hls.isSupported()) {
          hlsInstance = new Hls();
          hlsInstance.loadSource(streamSrc);
          hlsInstance.attachMedia(videoEl);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
            videoEl.play().catch(() => {});
          });
        } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = streamSrc;
          videoEl.play().catch(() => {});
        }
      } else {
        videoEl.pause();
        videoEl.src = '';
        videoEl.classList.add('hidden');
        ytEl.classList.remove('hidden');
        ytEl.src = ch.url + (ch.url.includes('?') ? '&autoplay=1' : '?autoplay=1');
      }
      renderChannels();
    }

    function filterCat(cat, btn) {
      currentCategory = cat;
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderChannels();
    }

    function renderChannels() {
      const list = document.getElementById('channelList');
      const query = document.getElementById('searchInput').value.toLowerCase();
      list.innerHTML = '';

      allChannels.forEach((ch) => {
        const matchCat = currentCategory === 'Tümü' || ch.category === currentCategory;
        const matchSearch = ch.name.toLowerCase().includes(query);
        if (matchCat && matchSearch) {
          const div = document.createElement('div');
          div.className = 'channel-item' + (ch.url === activeUrl ? ' active' : '');

          const titleSpan = document.createElement('span');
          titleSpan.textContent = ch.name;

          const rightDiv = document.createElement('div');
          rightDiv.className = 'channel-right';

          const badge = document.createElement('span');
          badge.className = 'channel-badge';
          badge.textContent = ch.category;
          rightDiv.appendChild(badge);

          if (ch.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'del-btn';
            delBtn.textContent = 'Sil';
            delBtn.onclick = (e) => {
              e.stopPropagation();
              savedChannels = savedChannels.filter(item => item.url !== ch.url);
              localStorage.setItem('kaliciKanallar_v3', JSON.stringify(savedChannels));
              allChannels = [...builtInChannels, ...savedChannels];
              renderChannels();
            };
            rightDiv.appendChild(delBtn);
          }

          div.appendChild(titleSpan);
          div.appendChild(rightDiv);
          div.onclick = () => playStream(ch);
          list.appendChild(div);
        }
      });
    }

    function addCustomChannel() {
      const name = document.getElementById('newName').value.trim();
      const rawUrl = document.getElementById('newUrl').value.trim();
      if (!name || !rawUrl) return alert('Lütfen isim ve link girin.');
      const parsed = detectTypeAndFormat(rawUrl);
      const newObj = { name, category: 'Dizi', type: parsed.type, url: parsed.url, isCustom: true };
      savedChannels.push(newObj);
      localStorage.setItem('kaliciKanallar_v3', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      playStream(newObj);
    }

    function exportChannels() {
      const blob = new Blob([JSON.stringify(savedChannels, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ekledigim_kanallar_yedek.json';
      a.click();
    }

    const startCh = builtInChannels[3] || builtInChannels[0];
    playStream(startCh);
  </script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
