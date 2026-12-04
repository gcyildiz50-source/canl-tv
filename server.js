const express = require('express');
const https = require('https');
const http = require('http');
const app = express();
const PORT = process.env.PORT || 3000;

// M3U8 CORS engelini aşmak için dahili Proxy
app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');
  const client = targetUrl.startsWith('https') ? https : http;
  client.get(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (streamRes) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (streamRes.headers['content-type']) {
      res.setHeader('Content-Type', streamRes.headers['content-type']);
    }
    if (targetUrl.includes('.m3u8')) {
      let body = '';
      streamRes.on('data', chunk => body += chunk);
      streamRes.on('end', () => {
        const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);
        const rewritten = body.replace(/^(?!#)(.+\.m3u8.*|.+\.ts.*)$/gm, (match) => {
          const fullUrl = match.startsWith('http') ? match : baseUrl + match;
          return '/proxy?url=' + encodeURIComponent(fullUrl);
        });
        res.send(rewritten);
      });
    } else {
      streamRes.pipe(res);
    }
  }).on('error', () => res.status(500).send('Yayın hatası'));
});

const defaultChannels = [
  // Resmi M3U8 Canlı TV Kanalları
  { id: 1, name: "TRT 1", time: "20:00", viewers: 12, type: "m3u8", url: "https://trt.com.tr" },
  { id: 2, name: "Kanal D", time: "20:00", viewers: 18, type: "m3u8", url: "https://daioncdn.net" },
  { id: 3, name: "Show TV", time: "20:00", viewers: 15, type: "m3u8", url: "https://daioncdn.net" },
  { id: 4, name: "Star TV", time: "20:00", viewers: 9, type: "m3u8", url: "https://daioncdn.net" },
  { id: 5, name: "TV8", time: "20:00", viewers: 24, type: "m3u8", url: "https://daioncdn.net" },
  { id: 6, name: "Habertürk", time: "21:00", viewers: 7, type: "m3u8", url: "https://daioncdn.net" },
  { id: 7, name: "TRT Spor", time: "20:00", viewers: 11, type: "m3u8", url: "https://trt.com.tr" },
  { id: 8, name: "TRT Spor Yıldız", time: "20:00", viewers: 4, type: "m3u8", url: "https://trt.com.tr" },
  { id: 9, name: "HT Spor", time: "21:00", viewers: 6, type: "m3u8", url: "https://daioncdn.net" },
  { id: 10, name: "TRT Çocuk", time: "18:00", viewers: 8, type: "m3u8", url: "https://trt.com.tr" },
  { id: 11, name: "TRT Belgesel", time: "21:00", viewers: 5, type: "m3u8", url: "https://trt.com.tr" },

  // Senin Verdiğin Çalışan 7/24 Diziler
  { id: 12, name: "Kiraz Mevsimi (7/24)", time: "7/24", viewers: 14, type: "youtube", url: "https://youtube.com" },
  { id: 13, name: "Yeşil Deniz (7/24)", time: "7/24", viewers: 10, type: "youtube", url: "https://youtube.com" },
  { id: 14, name: "Kardeş Payı (7/24)", time: "7/24", viewers: 19, type: "youtube", url: "https://youtube.com" },
  { id: 15, name: "Erkenci Kuş (7/24)", time: "7/24", viewers: 16, type: "youtube", url: "https://youtube.com" },
  { id: 16, name: "7 Numara (7/24)", time: "7/24", viewers: 13, type: "youtube", url: "https://youtube.com" },
  { id: 17, name: "Taşacak Bu Deniz (7/24)", time: "7/24", viewers: 11, type: "youtube", url: "https://youtube.com" }
];

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CanlıTV - Yayın, Favoriler ve Canlı Akış</title>
  <script src="https://jsdelivr.net"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }
    body { background: #0d1117; color: #e6edf3; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    .navbar { background: #161b22; border-bottom: 1px solid #30363d; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 20px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-btns { display: flex; gap: 8px; }
    .btn { border: none; padding: 7px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 13px; color: #fff; }
    .btn-green { background: #238636; }
    .btn-blue { background: #1f6feb; }
    .btn-red { background: #da3633; }
    .layout { display: grid; grid-template-columns: 270px 1fr 290px; flex: 1; overflow: hidden; }
    .left-panel { background: #161b22; border-right: 1px solid #30363d; overflow-y: auto; padding: 10px; }
    .ch-card { background: #1c2128; border: 1px solid #30363d; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: 0.15s; }
    .ch-card:hover { border-color: #58a6ff; }
    .ch-card.active { background: #1f2937; border-color: #58a6ff; }
    .ch-title { font-size: 14px; font-weight: 600; color: #fff; }
    .ch-sub { font-size: 11px; color: #8b949e; margin-top: 3px; }
    .ch-actions { display: flex; align-items: center; gap: 8px; }
    .icon-btn { background: none; border: none; color: #8b949e; cursor: pointer; font-size: 15px; }
    .icon-btn.fav { color: #e3b341; }
    .center-panel { padding: 18px; display: flex; flex-direction: column; overflow-y: auto; background: #0d1117; }
    .video-box { width: 100%; aspect-ratio: 16/9; background: #000; border-radius: 10px; overflow: hidden; border: 1px solid #30363d; position: relative; }
    video, iframe { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .info-bar { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; }
    .info-title { font-size: 20px; font-weight: 700; }
    .info-sub { font-size: 12px; color: #8b949e; margin-top: 4px; }
    .right-panel { background: #161b22; border-left: 1px solid #30363d; display: flex; flex-direction: column; padding: 14px; }
    .chat-header { font-size: 15px; font-weight: 600; padding-bottom: 10px; border-bottom: 1px solid #30363d; }
    .chat-box { flex: 1; overflow-y: auto; padding: 10px 0; font-size: 13px; color: #c9d1d9; }
    .chat-msg { margin-bottom: 8px; background: #1c2128; padding: 7px 10px; border-radius: 6px; }
    .chat-input { display: flex; gap: 6px; padding-top: 10px; border-top: 1px solid #30363d; }
    .chat-input input { flex: 1; background: #0d1117; border: 1px solid #30363d; color: #fff; padding: 8px; border-radius: 6px; font-size: 13px; }
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.75); display: flex; align-items: center; justify-content: center; z-index: 50; }
    .modal-box { background: #161b22; border: 1px solid #30363d; padding: 20px; border-radius: 10px; width: 360px; display: flex; flex-direction: column; gap: 10px; }
    .modal-box input { background: #0d1117; border: 1px solid #30363d; color: #fff; padding: 9px; border-radius: 6px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; overflow-y: auto; } body { overflow: auto; height: auto; } }
  </style>
</head>
<body>
  <div class="navbar">
    <div class="logo">📺 CanlıTV</div>
    <div class="nav-btns">
      <button class="btn btn-green" onclick="openModal()">+ Yeni Ekle</button>
    </div>
  </div>

  <div class="layout">
    <div class="left-panel" id="channelList"></div>

    <div class="center-panel">
      <div class="video-box">
        <video id="hlsPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
      </div>
      <div class="info-bar">
        <div>
          <div class="info-title" id="activeTitle">TRT 1</div>
          <div class="info-sub" id="activeSub">Bildirim Saati: 20:00 (Kalıcı Hafıza Aktif)</div>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:13px; color:#8b949e;" id="activeViewers">👁 12 izlenme</span>
          <button class="btn btn-blue" onclick="toggleCurrentFav()">★ Favoriye Ekle</button>
        </div>
      </div>
    </div>

    <div class="right-panel">
      <div class="chat-header">💬 Oda Sohbeti</div>
      <div class="chat-box" id="chatBox"></div>
      <div class="chat-input">
        <input type="text" id="msgInput" placeholder="Mesaj yaz..." onkeydown="if(event.key==='Enter') sendMsg()">
        <button class="btn btn-red" onclick="sendMsg()">Gönder</button>
      </div>
    </div>
  </div>

  <div class="modal hidden" id="addModal">
    <div class="modal-box">
      <h3>Yeni Kanal veya Dizi Ekle</h3>
      <input type="text" id="newTitle" placeholder="Kanal / Dizi Adı (Örn: Medcezir)">
      <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki">
      <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:6px;">
        <button class="btn" style="background:#30363d" onclick="closeModal()">İptal</button>
        <button class="btn btn-green" onclick="saveNewChannel()">Kalıcı Kaydet</button>
      </div>
    </div>
  </div>

  <script>
    const builtIn = ${JSON.stringify(defaultChannels)};
    let customList = JSON.parse(localStorage.getItem('canlitv_custom_v1') || '[]');
    let favIds = JSON.parse(localStorage.getItem('canlitv_favs_v1') || '[]');
    let channels = [...builtIn, ...customList];
    let currentChannel = channels[0];
    let hls = null;

    function formatStream(rawUrl) {
