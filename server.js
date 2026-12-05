const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

const users = {};

io.on('connection', (socket) => {
  const shortId = socket.id.substring(0, 4).toUpperCase();
  users[socket.id] = {
    id: socket.id,
    name: 'İzleyici-' + shortId,
    joinedAt: Date.now(),
    channel: 'Henüz seçilmedi'
  };

  io.emit('usersUpdate', Object.values(users));

  socket.on('setName', (newName) => {
    if (users[socket.id] && newName && newName.trim()) {
      users[socket.id].name = newName.trim().substring(0, 24);
      io.emit('usersUpdate', Object.values(users));
    }
  });

  socket.on('changeChannel', (channelName) => {
    if (users[socket.id]) {
      users[socket.id].channel = channelName;
      io.emit('usersUpdate', Object.values(users));
    }
  });

  socket.on('chatMessage', (data) => {
    if (!data || !data.text || !data.text.trim()) return;
    if (data.name && data.name.trim() && users[socket.id]) {
      users[socket.id].name = data.name.trim().substring(0, 24);
      io.emit('usersUpdate', Object.values(users));
    }
    io.emit('chatMessage', {
      sender: users[socket.id] ? users[socket.id].name : 'İzleyici',
      text: data.text.trim().substring(0, 300),
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    });
  });

  socket.on('disconnect', () => {
    delete users[socket.id];
    io.emit('usersUpdate', Object.values(users));
  });
});

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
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
    body { background: #0b1120; color: #e2e8f0; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    header { background: #111827; padding: 10px 18px; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    header h1 { font-size: 18px; color: #38bdf8; }
    .stats { display: flex; gap: 10px; font-size: 13px; }
    .badge { background: #1e293b; padding: 5px 10px; border-radius: 6px; border: 1px solid #334155; }
    .badge b { color: #38bdf8; }
    .main { display: flex; flex: 1; overflow: hidden; }
    .left { width: 270px; background: #111827; border-right: 1px solid #1e293b; display: flex; flex-direction: column; padding: 10px; gap: 8px; }
    .cats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .cat-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 7px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
    .cat-btn.active { background: #0284c7; color: #fff; border-color: #38bdf8; }
    input, select { background: #0f172a; border: 1px solid #334155; color: #f8fafc; padding: 7px 10px; border-radius: 6px; font-size: 12px; width: 100%; }
    .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; padding-right: 2px; }
    .ch-item { background: #1e293b; padding: 8px 10px; border-radius: 6px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; border: 1px solid transparent; }
    .ch-item:hover { background: #273549; }
    .ch-item.active { border-color: #38bdf8; background: #0c4a6e; }
    .ch-name { font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ch-tag { font-size: 10px; background: #0f172a; padding: 2px 6px; border-radius: 4px; color: #94a3b8; margin-left: 6px; }
    .add-box { border-top: 1px solid #1e293b; padding-top: 8px; display: flex; flex-direction: column; gap: 6px; }
    .btn-row { display: flex; gap: 6px; }
    .btn { flex: 1; padding: 7px; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; color: #fff; }
    .btn-green { background: #10b981; }
    .btn-blue { background: #3b82f6; }
    .center { flex: 1; display: flex; flex-direction: column; background: #000; }
    .player-wrap { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; background: #000; }
    video, iframe { width: 100%; height: 100%; border: none; }
    .now-playing { background: #111827; padding: 10px 16px; border-top: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    .right { width: 290px; background: #111827; border-left: 1px solid #1e293b; display: flex; flex-direction: column; }
    .users-box { height: 38%; border-bottom: 1px solid #1e293b; padding: 10px; overflow-y: auto; }
    .box-title { font-size: 12px; font-weight: 700; color: #38bdf8; margin-bottom: 8px; }
    .user-row { background: #1e293b; padding: 6px 8px; border-radius: 6px; margin-bottom: 5px; font-size: 12px; }
    .user-top { display: flex; justify-content: space-between; font-weight: 600; }
    .user-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }
    .chat-box { flex: 1; display: flex; flex-direction: column; padding: 10px; overflow: hidden; }
    .messages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; font-size: 12px; }
    .msg { background: #1e293b; padding: 6px 8px; border-radius: 6px; word-break: break-word; }
    .msg b { color: #38bdf8; }
    .msg span { color: #64748b; font-size: 10px; float: right; }
    .chat-form { display: flex; flex-direction: column; gap: 5px; }
    .send-row { display: flex; gap: 5px; }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV & Dizi Merkezi</h1>
    <div class="stats">
      <div class="badge">İçerideki Kişi: <b id="onlineCount">1</b></div>
      <div class="badge">İzleme Süren: <b id="myTimer">0 dk 0 sn</b></div>
    </div>
  </header>

  <div class="main">
    <div class="left">
      <div class="cats">
        <button class="cat-btn active" data-cat="ALL">Tümü</button>
        <button class="cat-btn" data-cat="Canlı TV">Canlı TV</button>
        <button class="cat-btn" data-cat="YouTube Canlı">YouTube Canlı</button>
        <button class="cat-btn" data-cat="Diziler">Diziler</button>
      </div>
      <input type="text" id="searchInput" placeholder="Kanal veya dizi ara..." />
      <div class="channel-list" id="channelList"></div>

      <div class="add-box">
        <input type="text" id="newName" placeholder="Kanal / Dizi Adı" />
        <select id="newCat">
          <option value="Canlı TV">Canlı TV</option>
          <option value="YouTube Canlı">YouTube Canlı</option>
          <option value="Diziler">Diziler</option>
        </select>
        <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Linki" />
        <div class="btn-row">
          <button class="btn btn-green" id="addBtn">+ Ekle</button>
          <button class="btn btn-blue" id="m3uBtn">M3U Yükle</button>
          <input type="file" id="m3uFile" accept=".m3u,.m3u8,.txt" style="display:none" />
        </div>
      </div>
    </div>

    <div class="center">
      <div class="player-wrap">
        <video id="videoPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" style="display:none" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
      </div>
      <div class="now-playing">
        <span id="currentTitle" style="font-weight:600;font-size:14px;">Kanal Seçiniz</span>
        <span id="statusText" class="badge">Hazır</span>
      </div>
    </div>

    <div class="right">
      <div class="users-box">
        <div class="box-title">Odadaki İzleyiciler & Süreleri</div>
        <div id="usersList"></div>
      </div>
      <div class="chat-box">
        <div class="box-title">Canlı Sohbet</div>
        <div class="messages" id="chatMessages"></div>
        <div class="chat-form">
          <input type="text" id="nickInput" placeholder="Adınız (Örn: İzleyici)" />
          <div class="send-row">
            <input type="text" id="msgInput" placeholder="Mesaj yazın..." />
            <button class="btn btn-blue" id="sendBtn" style="width:75px;">Gönder</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const DEFAULT_CHANNELS = [
      { name: "TRT 1", cat: "Canlı TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT 2", cat: "Canlı TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Haber", cat: "Canlı TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Spor", cat: "Canlı TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Spor 2", cat: "Canlı TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Çocuk", cat: "Canlı TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Müzik", cat: "Canlı TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Belgesel", cat: "Canlı TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Avaz", cat: "Canlı TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Kurdî", cat: "Canlı TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Arabi", cat: "Canlı TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
      { name: "TRT World", cat: "Canlı TV", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Türk", cat: "Canlı TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA İlkokul", cat: "Canlı TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA Ortaokul", cat: "Canlı TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA Lise", cat: "Canlı TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },
      { name: "Film Detective", cat: "Canlı TV", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" },
      { name: "Haber Global Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@HaberGlobal/live" },
      { name: "NTV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@NTV/live" },
      { name: "CNN Türk Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@cnnturk/live" },
      { name: "A Haber Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@ahaber/live" },
      { name: "Halk TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@Halktvkanali/live" },
      { name: "Sözcü TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@SozcuTelevizyonu/live" },
      { name: "TV100 Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@tv100/live" },
      { name: "Habertürk TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@HaberturkTV/live" },
      { name: "DMAX Türkiye Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@DMAXTurkiye/live" },
      { name: "TLC Türkiye Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/@TLCTurkiye/live" },
      { name: "Türkçe Dublaj Yabancı Diziler", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM" },
      { name: "Kore Dizileri (Türkçe Dublaj)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
      { name: "En Sevilen Kore Dizileri", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
      { name: "N Kuşağı Yabancı Diziler", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
      { name: "Türkçe Dublaj Yabancı Sinema", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
      { name: "TRT Arşiv Dizileri", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn02975M0909" }
    ];

    let customChannels = [];
    try {
      const saved = JSON.parse(localStorage.getItem('tv_custom_v3') || '[]');
      if (Array.isArray(saved)) customChannels = saved;
    } catch (e) {}

    let activeCat = 'ALL';
    let currentUrl = '';
    let hls = null;

    const channelListEl = document.getElementById('channelList');
    const searchInput = document.getElementById('searchInput');
    const videoPlayer = document.getElementById('videoPlayer');
    const ytPlayer = document.getElementById('ytPlayer');
    const currentTitle = document.getElementById('currentTitle');
    const statusText = document.getElementById('statusText');

    function getAllChannels() {
      return [...DEFAULT_CHANNELS, ...customChannels];
    }

    function renderChannels() {
      const q = searchInput.value.toLowerCase().trim();
      channelListEl.innerHTML = '';
      const filtered = getAllChannels().filter((ch) => {
        const matchCat = activeCat === 'ALL' || ch.cat === activeCat;
        const matchSearch = !q || ch.name.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });

      filtered.forEach((ch) => {
        const div = document.createElement('div');
        div.className = 'ch-item' + (ch.url === currentUrl ? ' active' : '');

        const spanName = document.createElement('span');
        spanName.className = 'ch-name';
        spanName.textContent = ch.name;

        const spanTag = document.createElement('span');
        spanTag.className = 'ch-tag';
        spanTag.textContent = ch.cat;

        div.appendChild(spanName);
        div.appendChild(spanTag);
        div.onclick = () => playChannel(ch);
        channelListEl.appendChild(div);
      });
    }

    function getYoutubeEmbed(url) {
      if (url.includes('list=')) {
        const listId = url.split('list=')[1].split('&')[0];
        return 'https://www.youtube.com/embed/videoseries?list=' + listId + '&autoplay=1';
      }
      if (url.includes('v=')) {
        const vidId = url.split('v=')[1].split('&')[0];
        return 'https://www.youtube.com/embed/' + vidId + '?autoplay=1';
      }
      if (url.includes('youtu.be/')) {
        const vidId = url.split('youtu.be/')[1].split('?')[0];
        return 'https://www.youtube.com/embed/' + vidId + '?autoplay=1';
      }
      if (url.includes('/@')) {
        const handle = url.split('/@')[1].split('/')[0];
        return 'https://www.youtube.com/embed?listType=user_uploads&list=' + handle + '&autoplay=1';
      }
      return url;
    }

    function playChannel(ch) {
      currentUrl = ch.url;
      currentTitle.textContent = ch.name;
      renderChannels();

      if (typeof socket !== 'undefined') {
        socket.emit('changeChannel', ch.name);
      }

      if (hls) {
        hls.destroy();
        hls = null;
      }

      const isYt = ch.url.includes('youtube.com') || ch.url.includes('youtu.be');
      if (isYt) {
        videoPlayer.pause();
        videoPlayer.style.display = 'none';
        ytPlayer.style.display = 'block';
        ytPlayer.src = getYoutubeEmbed(ch.url);
        statusText.textContent = 'YouTube Oynatılıyor';
      } else {
        ytPlayer.src = '';
        ytPlayer.style.display = 'none';
        videoPlayer.style.display = 'block';
        statusText.textContent = 'Canlı Bağlanıyor...';

        if (typeof Hls !== 'undefined' && Hls.isSupported()) {
          hls = new Hls();
          hls.loadSource(ch.url);
          hls.attachMedia(videoPlayer);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            videoPlayer.play().catch(() => {});
            statusText.textContent = 'Canlı Yayında';
          });
          hls.on(Hls.Events.ERROR, () => {
            statusText.textContent = 'Akış Hatası';
          });
        } else if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
          videoPlayer.src = ch.url;
          videoPlayer.play().catch(() => {});
          statusText.textContent = 'Canlı Yayında';
        }
      }
    }

    document.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.getAttribute('data-cat');
        renderChannels();
      };
    });

    searchInput.oninput = renderChannels;

    document.getElementById('addBtn').onclick = () => {
      const name = document.getElementById('newName').value.trim();
      const cat = document.getElementById('newCat').value;
      const url = document.getElementById('newUrl').value.trim();
      if (!name || !url) return;
      customChannels.push({ name, cat, url });
      localStorage.setItem('tv_custom_v3', JSON.stringify(customChannels));
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      renderChannels();
    };

    document.getElementById('m3uBtn').onclick = () => {
      document.getElementById('m3uFile').click();
    };

    document.getElementById('m3uFile').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target.result;
        const lines = text.split(String.fromCharCode(10));
        const cat = document.getElementById('newCat').value;
        let lastTitle = '';
        let added = 0;
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.startsWith('#EXTINF')) {
            const parts = line.split(',');
            lastTitle = parts[parts.length - 1].trim();
          } else if (line.startsWith('http')) {
            customChannels.push({ name: lastTitle || 'Kanal ' + (added + 1), cat, url: line });
            lastTitle = '';
            added++;
          }
        }
        localStorage.setItem('tv_custom_v3', JSON.stringify(customChannels));
        renderChannels();
        statusText.textContent = added + ' kanal eklendi';
      };
      reader.readAsText(file);
    };

    renderChannels();

    const startTime = Date.now();
    setInterval(() => {
      const diff = Math.floor((Date.now() - startTime) / 1000);
      const m = Math.floor(diff / 60);
      const s = diff % 60;
      document.getElementById('myTimer').textContent = m + ' dk ' + s + ' sn';
    }, 1000);

    let socket;
    try {
      socket = io();
      let latestUsers = [];

      socket.on('usersUpdate', (list) => {
        latestUsers = list;
        document.getElementById('onlineCount').textContent = list.length;
        renderUsersList();
      });

      function renderUsersList() {
        const box = document.getElementById('usersList');
        box.innerHTML = '';
        latestUsers.forEach((u) => {
          const sec = Math.max(0, Math.floor((Date.now() - u.joinedAt) / 1000));
          const m = Math.floor(sec / 60);
          const s = sec % 60;
          const row = document.createElement('div');
          row.className = 'user-row';

          const top = document.createElement('div');
          top.className = 'user-top';
          const nSpan = document.createElement('span');
          nSpan.textContent = u.name;
          const tSpan = document.createElement('span');
          tSpan.style.color = '#38bdf8';
          tSpan.textContent = m + ' dk ' + s + ' sn';
          top.appendChild(nSpan);
          top.appendChild(tSpan);

          const sub = document.createElement('div');
          sub.className = 'user-sub';
          sub.textContent = 'İzliyor: ' + u.channel;

          row.appendChild(top);
          row.appendChild(sub);
          box.appendChild(row);
        });
      }

      setInterval(renderUsersList, 1000);

      socket.on('chatMessage', (msg) => {
        const box = document.getElementById('chatMessages');
        const div = document.createElement('div');
        div.className = 'msg';
        const b = document.createElement('b');
        b.textContent = msg.sender + ': ';
        const txt = document.createTextNode(msg.text);
        const sp = document.createElement('span');
        sp.textContent = msg.time;
        div.appendChild(b);
        div.appendChild(txt);
        div.appendChild(sp);
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
      });

      const sendMsg = () => {
        const nick = document.getElementById('nickInput').value;
        const msgInput = document.getElementById('msgInput');
        if (!msgInput.value.trim()) return;
        socket.emit('chatMessage', { name: nick, text: msgInput.value });
        msgInput.value = '';
      };

      document.getElementById('sendBtn').onclick = sendMsg;
      document.getElementById('msgInput').onkeydown = (e) => {
        if (e.key === 'Enter') sendMsg();
      };
    } catch (err) {}
  </script>
</body>
</html>`);
});

server.listen(PORT, () => {
  console.log('Sunucu aktif: ' + PORT);
});
