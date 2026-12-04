const express = require('express');
const http = require('http');
const https = require('https');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

// M3U8 CORS Engelini Aşan Sunucu Köprüsü (Proxy)
app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL eksik');

  try {
    const parsedUrl = new URL(targetUrl);
    const client = parsedUrl.protocol === 'https:' ? https : http;

    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': parsedUrl.origin + '/',
        'Origin': parsedUrl.origin
      }
    };

    client.get(targetUrl, options, (streamRes) => {
      if (streamRes.statusCode >= 300 && streamRes.statusCode < 400 && streamRes.headers.location) {
        const redirectUrl = new URL(streamRes.headers.location, targetUrl).toString();
        return res.redirect('/proxy?url=' + encodeURIComponent(redirectUrl));
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      const contentType = streamRes.headers['content-type'] || '';

      if (targetUrl.includes('.m3u8') || contentType.includes('mpegurl')) {
        let body = '';
        streamRes.setEncoding('utf8');
        streamRes.on('data', chunk => body += chunk);
        streamRes.on('end', () => {
          const rewritten = body.split('\n').map(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) {
              if (trimmed.includes('URI="')) {
                return trimmed.replace(/URI="([^"]+)"/g, (match, uri) => {
                  const abs = new URL(uri, targetUrl).toString();
                  return `URI="/proxy?url=${encodeURIComponent(abs)}"`;
                });
              }
              return line;
            }
            const absUrl = new URL(trimmed, targetUrl).toString();
            return '/proxy?url=' + encodeURIComponent(absUrl);
          }).join('\n');

          res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
          res.send(rewritten);
        });
      } else {
        if (contentType) res.setHeader('Content-Type', contentType);
        streamRes.pipe(res);
      }
    }).on('error', () => {
      res.status(500).send('Yayın alınamadı');
    });
  } catch (e) {
    res.status(400).send('Geçersiz URL');
  }
});

const defaultChannels = [
  // Resmi M3U8 Canlı TV Kanalları (Proxy üzerinden engelsiz çalışır)
  { name: "TRT 1 HD", category: "Ulusal", type: "m3u8", url: "https://trt.com.tr" },
  { name: "TRT 2 HD", category: "Ulusal", type: "m3u8", url: "https://trt.com.tr" },
  { name: "Show TV HD", category: "Ulusal", type: "m3u8", url: "https://daioncdn.net" },
  { name: "Star TV HD", category: "Ulusal", type: "m3u8", url: "https://daioncdn.net" },
  { name: "TV8 HD", category: "Ulusal", type: "m3u8", url: "https://daioncdn.net" },
  { name: "Kanal 7 HD", category: "Ulusal", type: "m3u8", url: "https://daioncdn.net" },
  { name: "Habertürk TV", category: "Haber", type: "m3u8", url: "https://daioncdn.net" },
  { name: "Halk TV", category: "Haber", type: "m3u8", url: "https://daioncdn.net" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://mncdn.com" },
  { name: "TRT Spor HD", category: "Spor", type: "m3u8", url: "https://trt.com.tr" },
  { name: "TRT Spor Yıldız", category: "Spor", type: "m3u8", url: "https://trt.com.tr" },
  { name: "HT Spor HD", category: "Spor", type: "m3u8", url: "https://daioncdn.net" },
  { name: "TRT Müzik", category: "Müzik", type: "m3u8", url: "https://trt.com.tr" },
  { name: "Kral Pop TV", category: "Müzik", type: "m3u8", url: "https://daioncdn.net" },

  // Senin Verdiğin Çalışan 7/24 YouTube Dizileri
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" }
];

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV & 7/24 Dizi</title>
  <script src="https://jsdelivr.net"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background-color: #16181f; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 20px; color: #e50914; letter-spacing: 0.5px; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 14px; border-radius: 6px; width: 240px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 330px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 12px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 12px; border-radius: 16px; cursor: pointer; font-size: 13px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }
    .channel-item { padding: 11px 14px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: 0.2s; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-right { display: flex; align-items: center; gap: 6px; }
    .channel-badge { font-size: 11px; background: rgba(255,255,255,0.12); padding: 2px 8px; border-radius: 10px; }
    .del-btn { background: rgba(0,0,0,0.4); border: none; color: #ff8080; padding: 2px 7px; border-radius: 4px; cursor: pointer; font-size: 12px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe, video { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-panel { padding: 12px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 8px; }
    .add-panel input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px; border-radius: 5px; font-size: 13px; }
    .add-panel button { background: #e50914; color: #fff; border: none; padding: 9px; border-radius: 5px; cursor: pointer; font-weight: bold; }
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
        <button class="cat-btn" onclick="filterCat('Müzik', this)">Müzik</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Kanal veya Dizi Adı">
        <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki">
        <button onclick="addCustomChannel()">+ Kalıcı Olarak Ekle</button>
      </div>
    </div>
    <div class="player-area">
      <video id="hlsPlayer" controls autoplay muted playsinline></video>
      <iframe id="ytPlayer" class="hidden" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <script>
    const builtInChannels = ${JSON.stringify(defaultChannels)};
    let savedChannels = JSON.parse(localStorage.getItem('myPermanentChannels_v3') || '[]');
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[0].url;
    let hlsInstance = null;

    function detectTypeAndFormat(url) {
      if (url.includes('.m3u8')) {
