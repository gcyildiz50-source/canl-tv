const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

const CHANNELS = [
  { name: "TRT 1", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT 2", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Haber", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Spor", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Spor 2", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Çocuk", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Müzik", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Belgesel", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Avaz", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Kurdî", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Arabi", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT World", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT Türk", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT EBA İlkokul", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT EBA Ortaokul", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "TRT EBA Lise", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8", category: "Canlı TV" },
  { name: "Film Detective (Canlı Sinema)", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8", category: "Canlı TV" },

  { name: "Haber Global Canlı", url: "https://www.youtube.com/@HaberGlobal/live", category: "YouTube Canlı" },
  { name: "NTV Canlı", url: "https://www.youtube.com/@NTV/live", category: "YouTube Canlı" },
  { name: "CNN Türk Canlı", url: "https://www.youtube.com/@cnnturk/live", category: "YouTube Canlı" },
  { name: "A Haber Canlı", url: "https://www.youtube.com/@ahaber/live", category: "YouTube Canlı" },
  { name: "Halk TV Canlı", url: "https://www.youtube.com/@halktv/live", category: "YouTube Canlı" },
  { name: "Sözcü TV Canlı", url: "https://www.youtube.com/@SozcuTelevizyonu/live", category: "YouTube Canlı" },
  { name: "TV100 Canlı", url: "https://www.youtube.com/@tv100/live", category: "YouTube Canlı" },
  { name: "Habertürk TV Canlı", url: "https://www.youtube.com/@HaberturkTV/live", category: "YouTube Canlı" },
  { name: "DMAX Türkiye Canlı", url: "https://www.youtube.com/@DMAXTurkiye/live", category: "YouTube Canlı" },
  { name: "TLC Türkiye Canlı", url: "https://www.youtube.com/@TLCTurkiye/live", category: "YouTube Canlı" },

  { name: "Türkçe Dublaj Yabancı Dizi Kuşağı", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM", category: "Diziler" },
  { name: "Türkçe Dublaj Kore Dizileri (K-Drama)", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM", category: "Diziler" },
  { name: "En Sevilen Kore Dizileri", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal", category: "Diziler" },
  { name: "N Kuşağı Yabancı Diziler", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I", category: "Diziler" },
  { name: "Türkçe Dublaj Yabancı Filmler", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW", category: "Diziler" },
  { name: "TRT & tabii Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL_p9S9y_9H_084C2N7N8n5fC_mK-i25l3", category: "Diziler" }
];

const users = {};

io.on('connection', (socket) => {
  users[socket.id] = {
    id: socket.id,
    name: 'İzleyici ' + socket.id.substring(0, 4),
    joinedAt: Date.now(),
    channel: 'Henüz seçilmedi'
  };

  io.emit('users_update', Object.values(users));

  socket.on('set_name', (name) => {
    if (users[socket.id] && name && name.trim()) {
      users[socket.id].name = name.trim().substring(0, 20);
      io.emit('users_update', Object.values(users));
    }
  });

  socket.on('change_channel', (channelName) => {
    if (users[socket.id] && channelName) {
      users[socket.id].channel = channelName;
      io.emit('users_update', Object.values(users));
    }
  });

  socket.on('chat_message', (msg) => {
    if (users[socket.id] && msg && msg.trim()) {
      io.emit('chat_message', {
        user: users[socket.id].name,
        text: msg.trim().substring(0, 300),
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }
  });

  socket.on('disconnect', () => {
    delete users[socket.id];
    io.emit('users_update', Object.values(users));
  });
});

app.get('/api/channels', (req, res) => {
  res.json(CHANNELS);
});

app.get('/', (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Canlı TV & Dizi Merkezi</title>
<script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
<script src="/socket.io/socket.io.js"></script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
  body { background: #0f172a; color: #f8fafc; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
  header { background: #1e293b; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; }
  header h1 { font-size: 18px; color: #38bdf8; }
  .stats { display: flex; gap: 12px; font-size: 13px; }
  .badge { background: #0f172a; padding: 5px 10px; border-radius: 6px; border: 1px solid #334155; }
  .badge span { color: #34d399; font-weight: bold; }
  .main { display: flex; flex: 1; overflow: hidden; }
  .sidebar-left { width: 290px; background: #1e293b; border-right: 1px solid #334155; display: flex; flex-direction: column; padding: 10px; }
  .cats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 8px; }
  .cat-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; padding: 7px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
  .cat-btn.active { background: #0284c7; color: #fff; border-color: #38bdf8; }
  .search-box { width: 100%; padding: 8px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #fff; margin-bottom: 8px; font-size: 13px; }
  .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; padding-right: 4px; }
  .ch-item { background: #0f172a; padding: 9px 11px; border-radius: 6px; cursor: pointer; border: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
  .ch-item:hover, .ch-item.active { background: #1d4ed8; border-color: #60a5fa; }
  .ch-tag { font-size: 10px; background: #334155; padding: 2px 6px; border-radius: 4px; color: #e2e8f0; }
  .add-box { margin-top: 8px; padding-top: 8px; border-top: 1px solid #334155; display: flex; flex-direction: column; gap: 5px; }
  .add-box input, .add-box select { padding: 6px; border-radius: 5px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
  .btn-row { display: flex; gap: 5px; }
  .btn-add { flex: 1; background: #10b981; color: #fff; border: none; padding: 7px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }
  .btn-m3u { flex: 1; background: #3b82f6; color: #fff; border: none; padding: 7px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }
  .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
  .video-wrap { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; }
  video, iframe { width: 100%; height: 100%; border: none; }
  .now-playing { background: #1e293b; padding: 10px 15px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; font-size: 14px; font-weight: bold; }
  .sidebar-right { width: 290px; background: #1e293b; border-left: 1px solid #334155; display: flex; flex-direction: column; padding: 10px; }
  .panel-title { font-size: 13px; font-weight: bold; color: #38bdf8; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid #334155; }
  .users-list { height: 150px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
  .user-card { background: #0f172a; padding: 6px 8px; border-radius: 5px; font-size: 12px; border: 1px solid #334155; }
  .user-top { display: flex; justify-content: space-between; font-weight: bold; color: #f8fafc; }
  .user-time { color: #34d399; }
  .user-ch { color: #94a3b8; font-size: 11px; margin-top: 2px; }
  .chat-messages { flex: 1; overflow-y: auto; background: #0f172a; border-radius: 6px; padding: 8px; display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; border: 1px solid #334155; font-size: 12px; }
  .msg { line-height: 1.4; word-break: break-word; }
  .msg b { color: #38bdf8; }
  .msg small { color: #64748b; font-size: 10px; }
  .chat-form { display: flex; flex-direction: column; gap: 5px; }
  .chat-form input { padding: 7px; border-radius: 5px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
  .chat-send-row { display: flex; gap: 5px; }
  .chat-send-row input { flex: 1; }
  .chat-send-row button { background: #0284c7; color: #fff; border: none; padding: 0 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }
</style>
</head>
<body>
<header>
  <h1>Canlı TV & Dizi Merkezi</h1>
  <div class="stats">
    <div class="badge">İçerideki Kişi: <span id="onlineCount">1</span></div>
    <div class="badge">İzleme Süren: <span id="myTimer">0 dk 0 sn</span></div>
  </div>
</header>

<div class="main">
  <div class="sidebar-left">
    <div class="cats">
      <button class="cat-btn active" onclick="filterCat('Tümü', this)">Tümü</button>
      <button class="cat-btn" onclick="filterCat('Canlı TV', this)">Canlı TV</button>
      <button class="cat-btn" onclick="filterCat('YouTube Canlı', this)">YouTube Canlı</button>
      <button class="cat-btn" onclick="filterCat('Diziler', this)">Diziler</button>
    </div>
    <input type="text" class="search-box" id="searchInput" placeholder="Kanal veya dizi ara..." oninput="renderChannels()">
    <div class="channel-list" id="channelList"></div>

    <div class="add-box">
      <input type="text" id="newName" placeholder="Kanal veya Dizi Adı">
      <select id="newCat">
        <option value="Canlı TV">Canlı TV</option>
        <option value="YouTube Canlı">YouTube Canlı</option>
        <option value="Diziler">Diziler</option>
      </select>
      <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Linki">
      <div class="btn-row">
        <button class="btn-add" onclick="addChannel()">+ Ekle</button>
        <button class="btn-m3u" onclick="document.getElementById('m3uFile').click()">M3U Yükle</button>
        <input type="file" id="m3uFile" accept=".m3u,.m3u8" style="display:none" onchange="loadM3U(event)">
      </div>
    </div>
  </div>

  <div class="player-area">
    <div class="video-wrap">
      <video id="videoPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" style="display:none" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
    <div class="now-playing">
      <span id="currentTitle">Kanal Seçiniz</span>
      <span id="statusText" style="color:#34d399; font-size:12px;">Hazır</span>
    </div>
  </div>

  <div class="sidebar-right">
    <div class="panel-title">Odadaki İzleyiciler & Süreleri</div>
    <div class="users-list" id="usersList"></div>

    <div class="panel-title">Canlı Sohbet</div>
    <div class="chat-messages" id="chatMessages"></div>
    <div class="chat-form">
      <input type="text" id="userNameInput" placeholder="Adınız (Örn: İzleyici)" onchange="updateUserName()">
      <div class="chat-send-row">
        <input type="text" id="chatInput" placeholder="Mesaj yazın..." onkeypress="if(event.key==='Enter') sendMessage()">
        <button onclick="sendMessage()">Gönder</button>
      </div>
    </div>
  </div>
</div>

<script>
  const defaultChannels = ${JSON.stringify(CHANNELS)};
  let customChannels = [];
  try {
    const saved = localStorage.getItem('custom_tv_channels_v2');
    if (saved) customChannels = JSON.parse(saved);
  } catch (e) {}

  let allChannels = [...defaultChannels, ...customChannels];
  let currentCat = 'Tümü';
  let activeUrl = '';
  let hls = null;
  let onlineUsers = [];
  const startTime = Date.now();

  let socket = null;
  try {
    if (typeof io !== 'undefined') {
      socket = io();
      socket.on('users_update', (list) => {
        onlineUsers = list;
        document.getElementById('onlineCount').textContent = list.length;
        renderUsers();
      });
      socket.on('chat_message', (data) => {
        const box = document.getElementById('chatMessages');
        const div = document.createElement('div');
        div.className = 'msg';
        div.innerHTML = '<b>' + escapeHtml(data.user) + ':</b> ' + escapeHtml(data.text) + ' <small>(' + data.time + ')</small>';
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
      });
    }
  } catch (e) {}

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatDuration(ms) {
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return mins + ' dk ' + secs + ' sn';
  }

  setInterval(() => {
    document.getElementById('myTimer').textContent = formatDuration(Date.now() - startTime);
    renderUsers();
  }, 1000);

  function renderUsers() {
    const listEl = document.getElementById('usersList');
    listEl.innerHTML = '';
    onlineUsers.forEach(u => {
      const card = document.createElement('div');
      card.className = 'user-card';
      card.innerHTML = '<div class="user-top"><span>' + escapeHtml(u.name) + '</span><span class="user-time">' + formatDuration(Date.now() - u.joinedAt) + '</span></div><div class="user-ch">İzliyor: ' + escapeHtml(u.channel) + '</div>';
      listEl.appendChild(card);
    });
  }

  function filterCat(cat, btn) {
    currentCat = cat;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderChannels();
  }

  function renderChannels() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const listEl = document.getElementById('channelList');
    listEl.innerHTML = '';

    allChannels.forEach(ch => {
      if (currentCat !== 'Tümü' && ch.category !== currentCat) return;
      if (q && !ch.name.toLowerCase().includes(q)) return;

      const div = document.createElement('div');
      div.className = 'ch-item' + (ch.url === activeUrl ? ' active' : '');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = ch.name;
      const tagSpan = document.createElement('span');
      tagSpan.className = 'ch-tag';
      tagSpan.textContent = ch.category;

      div.appendChild(nameSpan);
      div.appendChild(tagSpan);
      div.onclick = () => playChannel(ch);
      listEl.appendChild(div);
    });
  }

  function getYoutubeEmbed(url) {
    if (url.includes('list=')) {
      const listId = url.split('list=')[1].split('&')[0];
      return 'https://www.youtube.com/embed/videoseries?list=' + listId + '&autoplay=1';
    }
    if (url.includes('watch?v=')) {
      const vid = url.split('watch?v=')[1].split('&')[0];
      return 'https://www.youtube.com/embed/' + vid + '?autoplay=1';
    }
    if (url.includes('youtu.be/')) {
      const vid = url.split('youtu.be/')[1].split('?')[0];
      return 'https://www.youtube.com/embed/' + vid + '?autoplay=1';
    }
    if (url.includes('/@') && url.includes('/live')) {
      const handle = url.split('/@')[1].split('/')[0];
      return 'https://www.youtube.com/embed/live_stream?channel=' + handle + '&autoplay=1';
    }
    return null;
  }

  function playChannel(ch) {
    activeUrl = ch.url;
    document.getElementById('currentTitle').textContent = ch.name;
    document.getElementById('statusText').textContent = 'Bağlanıyor...';
    renderChannels();

    if (socket) socket.emit('change_channel', ch.name);

    const video = document.getElementById('videoPlayer');
    const yt = document.getElementById('ytPlayer');

    if (hls) {
      hls.destroy();
      hls = null;
    }

    if (ch.url.includes('youtube.com') || ch.url.includes('youtu.be')) {
      video.pause();
      video.style.display = 'none';
      yt.style.display = 'block';
      const embedUrl = getYoutubeEmbed(ch.url);
      if (embedUrl) {
        yt.src = embedUrl;
        document.getElementById('statusText').textContent = 'YouTube Yayını';
      } else {
        window.open(ch.url, '_blank');
      }
      return;
    }

    yt.src = '';
    yt.style.display = 'none';
    video.style.display = 'block';

    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(ch.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
        document.getElementById('statusText').textContent = 'Canlı Yayın';
      });
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          document.getElementById('statusText').textContent = 'Yayın Hatası';
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = ch.url;
      video.play().catch(() => {});
      document.getElementById('statusText').textContent = 'Canlı Yayın';
    }
  }

  function addChannel() {
    const name = document.getElementById('newName').value.trim();
    const category = document.getElementById('newCat').value;
    const url = document.getElementById('newUrl').value.trim();
    if (!name || !url) return;

    const item = { name, category, url };
    customChannels.push(item);
    allChannels.push(item);
    localStorage.setItem('custom_tv_channels_v2', JSON.stringify(customChannels));

    document.getElementById('newName').value = '';
    document.getElementById('newUrl').value = '';
    renderChannels();
  }

  function loadM3U(event) {
    const file = event.target.files[0];
    if (!file) return;
    const category = document.getElementById('newCat').value;
    const reader = new FileReader();
    reader.onload = (e) => {
      const lines = e.target.result.split(String.fromCharCode(10));
      let tempName = '';
      lines.forEach(line => {
        const clean = line.trim();
        if (clean.startsWith('#EXTINF:')) {
          const parts = clean.split(',');
          tempName = parts[parts.length - 1].trim() || 'Kanal';
        } else if (clean.startsWith('http')) {
          const item = { name: tempName || 'Canlı Kanal', category, url: clean };
          customChannels.push(item);
          allChannels.push(item);
          tempName = '';
        }
      });
      localStorage.setItem('custom_tv_channels_v2', JSON.stringify(customChannels));
      renderChannels();
    };
    reader.readAsText(file);
  }

  function updateUserName() {
    const val = document.getElementById('userNameInput').value.trim();
    if (socket && val) socket.emit('set_name', val);
  }

  function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (socket && text) {
      socket.emit('chat_message', text);
      input.value = '';
    }
  }

  renderChannels();
</script>
</body>
</html>`;
  res.send(html);
});

server.listen(PORT, () => {
  console.log('Sunucu calisiyor: ' + PORT);
});
