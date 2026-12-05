const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

const CHANNELS = [
  { name: "TRT 1", category: "Canlı TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Canlı TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Canlı TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor", category: "Canlı TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Canlı TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Çocuk", category: "Canlı TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Canlı TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Belgesel", category: "Canlı TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Avaz", category: "Canlı TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Kurdî", category: "Canlı TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Canlı TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT World", category: "Canlı TV", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Canlı TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA İlkokul", category: "Canlı TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "Canlı TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "Canlı TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },
  { name: "Film Detective (Canlı Sinema)", category: "Canlı TV", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" },

  { name: "Haber Global Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=6BX-NUzBSp8" },
  { name: "NTV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=XEJM4Hcgd3M" },
  { name: "CNN Türk Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "A Haber Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=acwBho1jfE0" },
  { name: "Halk TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=ZSWPj9VcBUQ" },
  { name: "Sözcü TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },
  { name: "TV100 Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=6g_DvD8e2T0" },
  { name: "Habertürk TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=RNVNlJSUFoE" },
  { name: "DMAX Türkiye Kuşağı", category: "YouTube Canlı", url: "https://www.youtube.com/playlist?list=PLq5A3W0n4dM6g5sL4-N4eW1z8H5y3k2Q1" },
  { name: "TLC Türkiye Kuşağı", category: "YouTube Canlı", url: "https://www.youtube.com/playlist?list=PL4fGSI1pDJn5k2Q1x8H5y3L4-N4eW1z8" },

  { name: "Türkçe Dublaj Yabancı Dizi Kuşağı", category: "Diziler", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM" },
  { name: "Türkçe Dublaj Kore Dizileri (K-Drama)", category: "Diziler", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
  { name: "En Sevilen Kore Dizileri", category: "Diziler", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
  { name: "N Kuşağı Yabancı Diziler", category: "Diziler", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
  { name: "Yabancı Filmler (Türkçe Dublaj)", category: "Diziler", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
  { name: "Sicilyalılar Çetesi (Türkçe Dublaj)", category: "Diziler", url: "https://www.youtube.com/watch?v=SXMRBa5rDt0" }
];

const users = new Map();

io.on('connection', (socket) => {
  const defaultName = 'İzleyici_' + Math.floor(100 + Math.random() * 900);
  users.set(socket.id, {
    id: socket.id,
    name: defaultName,
    joinedAt: Date.now(),
    watching: 'Henüz seçilmedi'
  });

  const broadcastUsers = () => {
    io.emit('usersUpdate', {
      count: users.size,
      list: Array.from(users.values())
    });
  };

  broadcastUsers();

  socket.on('setName', (newName) => {
    const u = users.get(socket.id);
    if (u && newName && newName.trim()) {
      u.name = newName.trim().slice(0, 24);
      broadcastUsers();
    }
  });

  socket.on('watching', (channelName) => {
    const u = users.get(socket.id);
    if (u && channelName) {
      u.watching = channelName;
      broadcastUsers();
    }
  });

  socket.on('chatMessage', (msg) => {
    const u = users.get(socket.id);
    if (u && msg && msg.trim()) {
      io.emit('chatMessage', {
        name: u.name,
        text: msg.trim().slice(0, 300),
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }
  });

  socket.on('disconnect', () => {
    users.delete(socket.id);
    broadcastUsers();
  });
});

app.get('/api/channels', (req, res) => {
  res.json(CHANNELS);
});

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Canlı TV & Dizi Merkezi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js"></script>
  <script src="/socket.io/socket.io.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, sans-serif; }
    body { background: #0b111e; color: #e2e8f0; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    header { background: #131c31; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; flex-wrap: wrap; gap: 8px; }
    header h1 { font-size: 18px; color: #38bdf8; }
    .stats { display: flex; gap: 10px; font-size: 13px; }
    .badge { background: #1e293b; padding: 5px 10px; border-radius: 6px; border: 1px solid #334155; }
    .badge span { color: #38bdf8; font-weight: bold; }
    .main { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 280px; background: #111827; border-right: 1px solid #1e293b; display: flex; flex-direction: column; padding: 10px; }
    .cats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 8px; }
    .cats button { background: #1e293b; color: #cbd5e1; border: none; padding: 7px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
    .cats button.active { background: #0284c7; color: #fff; }
    #searchInput { width: 100%; padding: 8px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #fff; margin-bottom: 8px; font-size: 13px; }
    #channelList { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; padding-right: 4px; }
    .ch-item { background: #1e293b; padding: 9px 10px; border-radius: 6px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-size: 13px; border: 1px solid transparent; }
    .ch-item:hover { background: #273549; }
    .ch-item.active { border-color: #38bdf8; background: #172554; }
    .ch-cat { font-size: 10px; background: #0f172a; padding: 2px 6px; border-radius: 4px; color: #94a3b8; }
    .add-box { margin-top: 8px; padding-top: 8px; border-top: 1px solid #1e293b; display: flex; flex-direction: column; gap: 5px; }
    .add-box input, .add-box select { padding: 6px 8px; border-radius: 5px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
    .add-btns { display: flex; gap: 5px; }
    .add-btns button { flex: 1; padding: 7px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; color: #fff; }
    .btn-add { background: #10b981; }
    .btn-m3u { background: #3b82f6; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    .player-wrap { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; }
    video, iframe { width: 100%; height: 100%; border: none; background: #000; }
    #ytPlayer { display: none; }
    .now-bar { background: #131c31; padding: 8px 14px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; border-top: 1px solid #1e293b; }
    .right-panel { width: 290px; background: #111827; border-left: 1px solid #1e293b; display: flex; flex-direction: column; }
    .users-box { height: 42%; border-bottom: 1px solid #1e293b; padding: 10px; display: flex; flex-direction: column; }
    .panel-title { font-size: 13px; font-weight: bold; color: #38bdf8; margin-bottom: 6px; }
    #userList { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
    .user-row { background: #1e293b; padding: 6px 8px; border-radius: 5px; }
    .user-top { display: flex; justify-content: space-between; font-weight: bold; color: #f8fafc; }
    .user-time { color: #34d399; }
    .user-watch { color: #94a3b8; font-size: 11px; margin-top: 2px; }
    .chat-box { flex: 1; padding: 10px; display: flex; flex-direction: column; overflow: hidden; }
    #chatMessages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; font-size: 12px; }
    .msg { background: #1e293b; padding: 6px 8px; border-radius: 6px; word-break: break-word; }
    .msg-head { display: flex; justify-content: space-between; font-size: 11px; color: #38bdf8; margin-bottom: 2px; }
    .chat-inputs { display: flex; flex-direction: column; gap: 5px; }
    .chat-inputs input { padding: 7px; border-radius: 5px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
    .chat-row { display: flex; gap: 5px; }
    .chat-row input { flex: 1; }
    .chat-row button { background: #0284c7; color: #fff; border: none; padding: 0 12px; border-radius: 5px; cursor: pointer; font-weight: bold; }
    @media (max-width: 900px) {
      body { height: auto; overflow-y: auto; }
      .main { flex-direction: column; overflow: visible; }
      .sidebar, .right-panel { width: 100%; }
      .player-wrap { height: 260px; }
      #channelList { max-height: 240px; }
      .users-box { height: 160px; }
      .chat-box { height: 260px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV & Dizi Merkezi</h1>
    <div class="stats">
      <div class="badge">İçerideki Kişi: <span id="liveCount">1</span></div>
      <div class="badge">İzleme Süren: <span id="myTimer">0 dk 0 sn</span></div>
    </div>
  </header>

  <div class="main">
    <div class="sidebar">
      <div class="cats">
        <button class="active" data-cat="Tümü">Tümü</button>
        <button data-cat="Canlı TV">Canlı TV</button>
        <button data-cat="YouTube Canlı">YouTube Canlı</button>
        <button data-cat="Diziler">Diziler</button>
      </div>
      <input type="text" id="searchInput" placeholder="Kanal veya dizi ara..." />
      <div id="channelList"></div>

      <div class="add-box">
        <input type="text" id="newName" placeholder="Kanal veya Dizi Adı" />
        <select id="newCat">
          <option value="Canlı TV">Canlı TV</option>
          <option value="YouTube Canlı">YouTube Canlı</option>
          <option value="Diziler">Diziler</option>
        </select>
        <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Linki" />
        <div class="add-btns">
          <button class="btn-add" id="addBtn">+ Ekle</button>
          <button class="btn-m3u" id="m3uBtn">M3U Yükle</button>
          <input type="file" id="m3uFile" accept=".m3u,.m3u8,.txt" style="display:none" />
        </div>
      </div>
    </div>

    <div class="player-area">
      <div class="player-wrap">
        <video id="videoPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
      </div>
      <div class="now-bar">
        <span id="nowPlaying">Kanal Seçiniz</span>
        <span id="statusText">Hazır</span>
      </div>
    </div>

    <div class="right-panel">
      <div class="users-box">
        <div class="panel-title">Odadaki İzleyiciler & Süreleri</div>
        <div id="userList"></div>
      </div>
      <div class="chat-box">
        <div class="panel-title">Canlı Sohbet</div>
        <div id="chatMessages"></div>
        <div class="chat-inputs">
          <input type="text" id="nickInput" placeholder="Adınız (Örn: İzleyici)" />
          <div class="chat-row">
            <input type="text" id="msgInput" placeholder="Mesaj yazın..." />
            <button id="sendBtn">Gönder</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    let allChannels = [];
    let currentCat = 'Tümü';
    let currentUrl = '';
    let hls = null;
    const myJoinTime = Date.now();
    let onlineUsers = [];

    const videoEl = document.getElementById('videoPlayer');
    const ytEl = document.getElementById('ytPlayer');
    const listEl = document.getElementById('channelList');
    const nowEl = document.getElementById('nowPlaying');
    const statusEl = document.getElementById('statusText');

    function formatDuration(ms) {
      const totalSec = Math.max(0, Math.floor(ms / 1000));
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return mins + ' dk ' + secs + ' sn';
    }

    setInterval(() => {
      document.getElementById('myTimer').textContent = formatDuration(Date.now() - myJoinTime);
      renderUsers();
    }, 1000);

    function getSavedChannels() {
      try {
        return JSON.parse(localStorage.getItem('custom_tv_channels') || '[]');
      } catch (e) {
        return [];
      }
    }

    function saveCustomChannel(ch) {
      const saved = getSavedChannels();
      saved.push(ch);
      localStorage.setItem('custom_tv_channels', JSON.stringify(saved));
    }

    function renderChannels() {
      const q = document.getElementById('searchInput').value.toLowerCase().trim();
      listEl.innerHTML = '';
      const filtered = allChannels.filter(ch => {
        const matchCat = currentCat === 'Tümü' || ch.category === currentCat;
        const matchQ = !q || ch.name.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      filtered.forEach(ch => {
        const div = document.createElement('div');
        div.className = 'ch-item' + (ch.url === currentUrl ? ' active' : '');
        const nameSpan = document.createElement('span');
        nameSpan.textContent = ch.name;
        const catSpan = document.createElement('span');
        catSpan.className = 'ch-cat';
        catSpan.textContent = ch.category;
        div.appendChild(nameSpan);
        div.appendChild(catSpan);
        div.onclick = () => playChannel(ch);
        listEl.appendChild(div);
      });
    }

    function getYoutubeEmbed(url) {
      if (url.includes('playlist?list=')) {
        const listId = url.split('list=')[1].split('&')[0];
        return 'https://www.youtube.com/embed/videoseries?list=' + listId + '&autoplay=1';
      }
      if (url.includes('watch?v=')) {
        const vid = url.split('v=')[1].split('&')[0];
        return 'https://www.youtube.com/embed/' + vid + '?autoplay=1';
      }
      if (url.includes('youtu.be/')) {
        const vid = url.split('youtu.be/')[1].split('?')[0];
        return 'https://www.youtube.com/embed/' + vid + '?autoplay=1';
      }
      return null;
    }

    function playChannel(ch) {
      currentUrl = ch.url;
      nowEl.textContent = ch.name;
      renderChannels();
      if (socket) socket.emit('watching', ch.name);

      if (hls) {
        hls.destroy();
        hls = null;
      }

      const ytEmbed = getYoutubeEmbed(ch.url);
      if (ytEmbed) {
        videoEl.pause();
        videoEl.style.display = 'none';
        ytEl.style.display = 'block';
        ytEl.src = ytEmbed;
        statusEl.textContent = 'YouTube Oynatılıyor';
        return;
      }

      ytEl.src = '';
      ytEl.style.display = 'none';
      videoEl.style.display = 'block';
      statusEl.textContent = 'Bağlanıyor...';

      if (window.Hls && Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(ch.url);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          videoEl.play().catch(() => {});
          statusEl.textContent = 'Canlı Yayın';
        });
        hls.on(Hls.Events.ERROR, () => {
          statusEl.textContent = 'Yayın hatası';
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = ch.url;
        videoEl.play().catch(() => {});
        statusEl.textContent = 'Canlı Yayın';
      }
    }

    document.querySelectorAll('.cats button').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.cats button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCat = btn.dataset.cat;
        renderChannels();
      };
    });

    document.getElementById('searchInput').oninput = renderChannels;

    document.getElementById('addBtn').onclick = () => {
      const name = document.getElementById('newName').value.trim();
      const category = document.getElementById('newCat').value;
      const url = document.getElementById('newUrl').value.trim();
      if (!name || !url) return;
      const ch = { name, category, url };
      allChannels.push(ch);
      saveCustomChannel(ch);
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      renderChannels();
    };

    document.getElementById('m3uBtn').onclick = () => document.getElementById('m3uFile').click();
    document.getElementById('m3uFile').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const lines = ev.target.result.split(String.fromCharCode(10));
        const category = document.getElementById('newCat').value;
        let pendingName = '';
        lines.forEach(raw => {
          const line = raw.trim();
          if (line.startsWith('#EXTINF')) {
            const parts = line.split(',');
            pendingName = parts[parts.length - 1].trim() || 'Kanal';
          } else if (line.startsWith('http')) {
            const ch = { name: pendingName || 'M3U Kanalı', category, url: line };
            allChannels.push(ch);
            saveCustomChannel(ch);
            pendingName = '';
          }
        });
        renderChannels();
      };
      reader.readAsText(file);
    };

    let socket = null;
    if (window.io) {
      socket = io();
      socket.on('usersUpdate', (data) => {
        document.getElementById('liveCount').textContent = data.count;
        onlineUsers = data.list || [];
        renderUsers();
      });

      socket.on('chatMessage', (msg) => {
        const box = document.getElementById('chatMessages');
        const item = document.createElement('div');
        item.className = 'msg';
        const head = document.createElement('div');
        head.className = 'msg-head';
        head.textContent = msg.name + ' • ' + msg.time;
        const body = document.createElement('div');
        body.textContent = msg.text;
        item.appendChild(head);
        item.appendChild(body);
        box.appendChild(item);
        box.scrollTop = box.scrollHeight;
      });
    }

    function renderUsers() {
      const uList = document.getElementById('userList');
      uList.innerHTML = '';
      onlineUsers.forEach(u => {
        const row = document.createElement('div');
        row.className = 'user-row';
        const top = document.createElement('div');
        top.className = 'user-top';
        const nSpan = document.createElement('span');
        nSpan.textContent = u.name;
        const tSpan = document.createElement('span');
        tSpan.className = 'user-time';
        tSpan.textContent = formatDuration(Date.now() - u.joinedAt);
        top.appendChild(nSpan);
        top.appendChild(tSpan);

        const watchDiv = document.createElement('div');
        watchDiv.className = 'user-watch';
        watchDiv.textContent = 'İzliyor: ' + u.watching;

        row.appendChild(top);
        row.appendChild(watchDiv);
        uList.appendChild(row);
      });
    }

    document.getElementById('nickInput').onchange = (e) => {
      if (socket) socket.emit('setName', e.target.value);
    };

    function sendChat() {
      const input = document.getElementById('msgInput');
      if (socket && input.value.trim()) {
        socket.emit('chatMessage', input.value);
        input.value = '';
      }
    }

    document.getElementById('sendBtn').onclick = sendChat;
    document.getElementById('msgInput').onkeydown = (e) => {
      if (e.key === 'Enter') sendChat();
    };

    fetch('/api/channels')
      .then(r => r.json())
      .then(data => {
        allChannels = data.concat(getSavedChannels());
        renderChannels();
      });
  </script>
</body>
</html>`);
});

server.listen(PORT, () => {
  console.log('Sunucu çalışıyor: ' + PORT);
});
