const express = require('express');
const https = require('https');
const http = require('http');
const app = express();
const PORT = process.env.PORT || 3000;

// M3U8 CORS ve Referer Engelini Aşan Sunucu Köprüsü (Proxy)
app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');

  const client = targetUrl.startsWith('https') ? https : http;
  const options = {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://zaplacanlitv.com'
    }
  };

  client.get(targetUrl, options, (proxyRes) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (targetUrl.includes('.m3u8')) {
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      let body = '';
      proxyRes.on('data', chunk => body += chunk);
      proxyRes.on('end', () => {
        const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);
        const rewritten = body.split('\n').map(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return line;
          const fullUrl = trimmed.startsWith('http') ? trimmed : baseUrl + trimmed;
          return '/proxy?url=' + encodeURIComponent(fullUrl);
        }).join('\n');
        res.send(rewritten);
      });
    } else {
      res.setHeader('Content-Type', proxyRes.headers['content-type'] || 'video/MP2T');
      proxyRes.pipe(res);
    }
  }).on('error', () => res.status(500).send('Yayın hatası'));
});

const defaultChannels = [
  // Ulusal M3U8 Kanallar
  { name: "TRT 1", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Show TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Star TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Beyaz TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Kanal 7", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT 2", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TV 360", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "DMAX", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TLC", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com" },

  // Senin Eklediğin 7/24 YouTube Dizileri
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://youtube.com" },

  // Haber M3U8 Kanallar
  { name: "TRT Haber", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "NTV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Habertürk TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TGRT Haber", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Bloomberg HT", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Haber Global", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Bengütürk TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com" },

  // Spor & Belgesel & Müzik
  { name: "TRT Spor", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT Spor Yıldız", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Tay TV", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TGRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Yaban TV", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT Müzik", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Kral TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "Tatlıses TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT EBA İlkokul", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT EBA Ortaokul", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com" },
  { name: "TRT EBA Lise", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com" }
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
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
    body { background: #0f1014; color: #fff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 19px; color: #e50914; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 12px; border-radius: 6px; width: 220px; outline: none; }
    .main { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 320px; background: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .cats { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 5px 11px; border-radius: 15px; cursor: pointer; font-size: 12px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: bold; }
    .list { flex: 1; overflow-y: auto; padding: 10px; }
    .item { padding: 10px 12px; margin-bottom: 6px; background: #1c1f28; border-radius: 7px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
    .item:hover { background: #282c38; }
    .item.active { background: #e50914; color: #fff; }
    .badge { font-size: 11px; background: rgba(255,255,255,0.12); padding: 2px 7px; border-radius: 10px; }
    .del-btn { background: #000; border: none; color: #ff6b6b; padding: 2px 6px; border-radius: 4px; cursor: pointer; font-size: 11px; margin-left: 5px; }
    .player { flex: 1; background: #000; display: flex; flex-direction: column; }
    video, iframe { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-box { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 6px; }
    .add-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 7px; border-radius: 5px; font-size: 12px; }
    .add-box button { background: #e50914; color: #fff; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-weight: bold; }
    @media (max-width: 768px) {
      .main { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; }
      .player { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>📺 CANLI TV & 7/24 DİZİ</h1>
    <div class="search-box">
      <input type="text" id="search" placeholder="Kanal veya dizi ara..." onkeyup="render()">
    </div>
  </header>
  <div class="main">
    <div class="sidebar">
      <div class="cats">
        <button class="cat-btn active" onclick="setCat('Tümü', this)">Tümü</button>
        <button class="cat-btn" onclick="setCat('Ulusal', this)">Ulusal</button>
        <button class="cat-btn" onclick="setCat('Dizi', this)">Diziler</button>
        <button class="cat-btn" onclick="setCat('Haber', this)">Haber</button>
        <button class="cat-btn" onclick="setCat('Spor', this)">Spor</button>
        <button class="cat-btn" onclick="setCat('Belgesel', this)">Belgesel</button>
        <button class="cat-btn" onclick="setCat('Müzik', this)">Müzik</button>
      </div>
      <div class="list" id="channelList"></div>
      <div class="add-box">
        <input type="text" id="newName" placeholder="Yeni Kanal / Dizi Adı">
        <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki">
        <button onclick="addNew()">+ Kalıcı Olarak Ekle</button>
      </div>
    </div>
    <div class="player">
      <video id="hlsVideo" controls autoplay playsinline></video>
      <iframe id="ytFrame" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>
const builtIn = ${JSON.stringify(defaultChannels)};
let custom = [];
try {
const raw = JSON.parse(localStorage.getItem('kalici_kanallar_v3') || '[]');
if (Array.isArray(raw)) custom = raw;
} catch (e) { custom = []; }
let channels = [...builtIn, ...custom];
let currentCat = 'Tümü';
let activeUrl = builtIn[0].url;
let hls = null;
  <script>
