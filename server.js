const http = require('http');

const PORT = process.env.PORT || 3000;

let activeUsers = new Map();
let chatMessages = [
  { id: 1, user: 'Sistem', text: 'Canlı TV ve Sohbet odasına hoş geldiniz!', time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) }
];

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch (e) { resolve({}); }
    });
  });
}

function cleanUsers() {
  const now = Date.now();
  for (const [id, data] of activeUsers.entries()) {
    if (now - data.lastSeen > 25000) {
      activeUsers.delete(id);
    }
  }
}

const htmlPage = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Canlı TV & Dizi Merkezi</title>
<script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, sans-serif; }
  body { background: #0b1120; color: #f8fafc; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
  header { background: #1e293b; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; }
  header h1 { font-size: 18px; color: #38bdf8; }
  .stats-bar { display: flex; gap: 15px; font-size: 13px; align-items: center; }
  .badge { background: #0f172a; padding: 5px 10px; border-radius: 6px; border: 1px solid #334155; color: #e2e8f0; }
  .badge strong { color: #22c55e; }
  .main-container { display: flex; flex: 1; overflow: hidden; }
  .sidebar-left { width: 290px; background: #111827; border-right: 1px solid #1f2937; display: flex; flex-direction: column; padding: 10px; gap: 8px; }
  .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .tab-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 7px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
  .tab-btn.active { background: #0284c7; color: #fff; border-color: #38bdf8; }
  .search-box { width: 100%; padding: 8px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 13px; }
  .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; padding-right: 3px; }
  .channel-item { background: #1e293b; padding: 9px 10px; border-radius: 6px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; border: 1px solid transparent; font-size: 13px; }
  .channel-item:hover { background: #273549; }
  .channel-item.active { border-color: #38bdf8; background: #0c4a6e; }
  .ch-tag { font-size: 10px; background: #0f172a; padding: 2px 6px; border-radius: 4px; color: #94a3b8; }
  .add-panel { background: #1e293b; padding: 8px; border-radius: 6px; display: flex; flex-direction: column; gap: 6px; border: 1px solid #334155; }
  .add-panel input, .add-panel select { padding: 6px; border-radius: 4px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
  .btn-row { display: flex; gap: 6px; }
  .btn-green { flex: 1; background: #10b981; color: #fff; border: none; padding: 7px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 12px; }
  .btn-blue { flex: 1; background: #3b82f6; color: #fff; border: none; padding: 7px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 12px; text-align: center; }
  .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
  .video-wrapper { flex: 1; position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
  video, iframe { width: 100%; height: 100%; border: none; background: #000; }
  .now-playing { background: #1e293b; padding: 10px 15px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; font-size: 14px; }
  .sidebar-right { width: 300px; background: #111827; border-left: 1px solid #1f2937; display: flex; flex-direction: column; padding: 10px; gap: 8px; }
  .users-box { background: #1e293b; border-radius: 6px; padding: 8px; max-height: 150px; overflow-y: auto; border: 1px solid #334155; }
  .users-box h3 { font-size: 12px; color: #38bdf8; margin-bottom: 6px; }
  .user-row { display: flex; justify-content: space-between; font-size: 12px; padding: 3px 0; border-bottom: 1px solid #273549; }
  .chat-box { flex: 1; background: #1e293b; border-radius: 6px; padding: 8px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; border: 1px solid #334155; }
  .chat-msg { background: #0f172a; padding: 6px 8px; border-radius: 5px; font-size: 12px; line-height: 1.4; }
  .chat-msg .meta { display: flex; justify-content: space-between; font-size: 11px; color: #38bdf8; margin-bottom: 2px; }
  .chat-form { display: flex; flex-direction: column; gap: 5px; }
  .chat-inputs { display: flex; gap: 5px; }
  .chat-inputs input { flex: 1; padding: 7px; border-radius: 5px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 12px; }
  .chat-inputs button { background: #0284c7; color: #fff; border: none; padding: 0 12px; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 12px; }
  @media (max-width: 900px) {
    body { height: auto; overflow-y: auto; }
    .main-container { flex-direction: column; }
    .sidebar-left, .sidebar-right { width: 100%; height: 360px; }
    .video-wrapper { height: 260px; }
  }
</style>
</head>
<body>

<header>
  <h1>Canlı TV & Dizi Merkezi</h1>
  <div class="stats-bar">
    <div class="badge">İçerideki Kişi: <strong id="onlineCount">1</strong></div>
    <div class="badge">İzleme Süren: <strong id="watchTimer">0 dk 0 sn</strong></div>
  </div>
</header>

<div class="main-container">
  <div class="sidebar-left">
    <div class="tabs">
      <button class="tab-btn active" data-cat="Tümü">Tümü</button>
      <button class="tab-btn" data-cat="Canlı TV">Canlı TV</button>
      <button class="tab-btn" data-cat="YouTube Canlı">YouTube Canlı</button>
      <button class="tab-btn" data-cat="Diziler">Diziler</button>
    </div>
    <input type="text" id="searchInput" class="search-box" placeholder="Kanal veya dizi ara...">
    <div id="channelList" class="channel-list"></div>

    <div class="add-panel">
      <input type="text" id="newName" placeholder="Kanal veya Dizi Adı">
      <select id="newCat">
        <option value="Canlı TV">Canlı TV</option>
        <option value="YouTube Canlı">YouTube Canlı</option>
        <option value="Diziler">Diziler</option>
      </select>
      <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Linki">
      <div class="btn-row">
        <button id="addBtn" class="btn-green">+ Ekle</button>
        <label class="btn-blue">
          M3U Yükle
          <input type="file" id="m3uFile" accept=".m3u,.m3u8,.txt" style="display:none;">
        </label>
      </div>
    </div>
  </div>

  <div class="player-area">
    <div class="video-wrapper">
      <video id="hlsVideo" controls playsinline></video>
      <iframe id="ytFrame" style="display:none;" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
    <div class="now-playing">
      <span id="currentTitle">Kanal Seçiniz</span>
      <span id="currentCat" class="ch-tag">Hazır</span>
    </div>
  </div>

  <div class="sidebar-right">
    <div class="users-box">
      <h3>Odadaki İzleyiciler & Süreleri</h3>
      <div id="usersList"></div>
    </div>
    <div id="chatBox" class="chat-box"></div>
    <div class="chat-form">
      <input type="text" id="nickInput" placeholder="Adınız (Örn: İzleyici)" style="padding:6px; border-radius:5px; border:1px solid #334155; background:#0f172a; color:#fff; font-size:12px;">
      <div class="chat-inputs">
        <input type="text" id="msgInput" placeholder="Mesaj yazın...">
        <button id="sendBtn">Gönder</button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  var defaultChannels = [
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
    { name: "Film Detective (Canlı)", cat: "Canlı TV", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" },

    { name: "Haber Global Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCtc-a9ZUIg0_5HpsPxEO7Qg/live" },
    { name: "NTV Canlı Yayın", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCAA223989123/live" },
    { name: "CNN Türk Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCV6zcRug6Hqp1UX_FdyUeBg/live" },
    { name: "A Haber Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCKQhfw-lzz0uKnE1fY1PsAA/live" },
    { name: "Halk TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCf_ResXZzE-o18zACUEmyvQ/live" },
    { name: "Sözcü TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCOulx_rep5O4i9y6AyDqVvw/live" },
    { name: "TV100 Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCndsdUW_oVDqpQoggle9OUs/live" },
    { name: "Habertürk TV Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UCK7hJ8_f90e_p59699_500g/live" },
    { name: "DMAX Türkiye Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UC_2N5v4l_i0B_y8K7Y8p9_Q/live" },
    { name: "TLC Türkiye Canlı", cat: "YouTube Canlı", url: "https://www.youtube.com/channel/UC4-l_M7W7uW1W8s0S9G0W8w/live" },

    { name: "Türkçe Dublaj Yabancı Dizi Kuşağı", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM" },
    { name: "Türkçe Kore Dizileri (K-Drama)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
    { name: "En Sevilen Kore Dizileri (Dublaj)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
    { name: "N Kuşağı Yabancı Diziler (Tam Bölüm)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
    { name: "Yabancı Filmler (Türkçe Dublaj Arşiv)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
    { name: "Gassal (tabii / TRT Orijinal)", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfg32tH6m13P_8_y2k7l5-_" },
    { name: "TRT Arşiv Yerli Diziler", cat: "Diziler", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO1aB2c3D4e5F6g7H8i9J0kL" }
  ];

  var channels = [];
  try {
    var saved = localStorage.getItem('tv_channels_v5');
    if (saved) {
      channels = JSON.parse(saved);
    }
  } catch (e) {}

  if (!channels || !channels.length) {
    channels = defaultChannels.slice();
  }

  var currentCategory = 'Tümü';
  var activeIndex = -1;
  var hlsInstance = null;

  var listEl = document.getElementById('channelList');
  var searchEl = document.getElementById('searchInput');
  var videoEl = document.getElementById('hlsVideo');
  var iframeEl = document.getElementById('ytFrame');
  var titleEl = document.getElementById('currentTitle');
  var catEl = document.getElementById('currentCat');

  function saveChannels() {
    try {
      localStorage.setItem('tv_channels_v5', JSON.stringify(channels));
    } catch (e) {}
  }

  function renderList() {
    listEl.innerHTML = '';
    var q = (searchEl.value || '').toLowerCase();
    for (var i = 0; i < channels.length; i++) {
      var ch = channels[i];
      if (currentCategory !== 'Tümü' && ch.cat !== currentCategory) continue;
      if (q && ch.name.toLowerCase().indexOf(q) === -1) continue;

      var item = document.createElement('div');
      item.className = 'channel-item' + (i === activeIndex ? ' active' : '');

      var nameSpan = document.createElement('span');
      nameSpan.textContent = ch.name;

      var tagSpan = document.createElement('span');
      tagSpan.className = 'ch-tag';
      tagSpan.textContent = ch.cat;

      item.appendChild(nameSpan);
      item.appendChild(tagSpan);

      (function(idx) {
        item.onclick = function() { playChannel(idx); };
      })(i);

      listEl.appendChild(item);
    }
  }

  function getYoutubeEmbed(url) {
    if (url.indexOf('list=') !== -1) {
      var listMatch = url.split('list=')[1].split('&')[0];
      return 'https://www.youtube.com/embed/videoseries?list=' + listMatch + '&autoplay=1';
    }
    if (url.indexOf('/channel/') !== -1 && url.indexOf('/live') !== -1) {
      var chId = url.split('/channel/')[1].split('/')[0];
      return 'https://www.youtube.com/embed/live_stream?channel=' + chId + '&autoplay=1';
    }
    if (url.indexOf('v=') !== -1) {
      var vid = url.split('v=')[1].split('&')[0];
      return 'https://www.youtube.com/embed/' + vid + '?autoplay=1';
    }
    if (url.indexOf('youtu.be/') !== -1) {
      var shortId = url.split('youtu.be/')[1].split('?')[0];
      return 'https://www.youtube.com/embed/' + shortId + '?autoplay=1';
    }
    return url;
  }

  function playChannel(idx) {
    activeIndex = idx;
    var ch = channels[idx];
    if (!ch) return;

    titleEl.textContent = ch.name;
    catEl.textContent = ch.cat;
    renderList();

    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }

    var isYt = ch.url.indexOf('youtube.com') !== -1 || ch.url.indexOf('youtu.be') !== -1;

    if (isYt) {
      videoEl.pause();
      videoEl.style.display = 'none';
      iframeEl.style.display = 'block';
      iframeEl.src = getYoutubeEmbed(ch.url);
    } else {
      iframeEl.src = '';
      iframeEl.style.display = 'none';
      videoEl.style.display = 'block';

      if (window.Hls && Hls.isSupported()) {
        hlsInstance = new Hls();
        hlsInstance.loadSource(ch.url);
        hlsInstance.attachMedia(videoEl);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, function() {
          videoEl.play().catch(function(){});
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = ch.url;
        videoEl.play().catch(function(){});
      }
    }
  }

  var tabBtns = document.querySelectorAll('.tab-btn');
  for (var t = 0; t < tabBtns.length; t++) {
    tabBtns[t].onclick = function() {
      for (var k = 0; k < tabBtns.length; k++) tabBtns[k].classList.remove('active');
      this.classList.add('active');
      currentCategory = this.getAttribute('data-cat');
      renderList();
    };
  }

  searchEl.oninput = renderList;

  document.getElementById('addBtn').onclick = function() {
    var name = document.getElementById('newName').value.trim();
    var cat = document.getElementById('newCat').value;
    var url = document.getElementById('newUrl').value.trim();
    if (!name || !url) return;
    channels.unshift({ name: name, cat: cat, url: url });
    saveChannels();
    document.getElementById('newName').value = '';
    document.getElementById('newUrl').value = '';
    renderList();
    playChannel(0);
  };

  document.getElementById('m3uFile').onchange = function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var cat = document.getElementById('newCat').value;
    var reader = new FileReader();
    reader.onload = function(ev) {
      var lines = ev.target.result.split(/\r?\n/);
      var pendingName = '';
      var added = 0;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        if (line.indexOf('#EXTINF') === 0) {
          var parts = line.split(',');
          pendingName = parts[parts.length - 1].trim();
        } else if (line.indexOf('http') === 0) {
          channels.push({ name: pendingName || ('Kanal ' + (added + 1)), cat: cat, url: line });
          pendingName = '';
          added++;
        }
      }
      if (added > 0) {
        saveChannels();
        renderList();
      }
    };
    reader.readAsText(file);
  };

  // Süre Takibi, Canlı İzleyici Sayısı ve Sohbet
  var userId = 'u_' + Math.random().toString(36).substr(2, 9);
  var startTime = Date.now();
  var nickEl = document.getElementById('nickInput');
  var savedNick = '';
  try { savedNick = localStorage.getItem('tv_nick') || ''; } catch (e) {}
  if (savedNick) nickEl.value = savedNick;

  function formatDuration(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ' dk ' + s + ' sn';
  }

  setInterval(function() {
    var elapsed = Math.floor((Date.now() - startTime) / 1000);
    document.getElementById('watchTimer').textContent = formatDuration(elapsed);
  }, 1000);

  function syncRoom() {
    var elapsed = Math.floor((Date.now() - startTime) / 1000);
    var nick = (nickEl.value || '').trim() || ('İzleyici-' + userId.substr(2, 4));
    var watching = activeIndex >= 0 && channels[activeIndex] ? channels[activeIndex].name : 'Ana Ekran';

    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: userId, nick: nick, duration: elapsed, watching: watching })
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      document.getElementById('onlineCount').textContent = data.users.length;
      var uList = document.getElementById('usersList');
      uList.innerHTML = '';
      for (var i = 0; i < data.users.length; i++) {
        var u = data.users[i];
        var row = document.createElement('div');
        row.className = 'user-row';
        var left = document.createElement('span');
        left.textContent = u.nick + ' (' + u.watching + ')';
        var right = document.createElement('span');
        right.style.color = '#22c55e';
        right.textContent = formatDuration(u.duration);
        row.appendChild(left);
        row.appendChild(right);
        uList.appendChild(row);
      }

      var cBox = document.getElementById('chatBox');
      var wasBottom = cBox.scrollHeight - cBox.scrollTop <= cBox.clientHeight + 40;
      cBox.innerHTML = '';
      for (var j = 0; j < data.messages.length; j++) {
        var m = data.messages[j];
        var msgDiv = document.createElement('div');
        msgDiv.className = 'chat-msg';
        var metaDiv = document.createElement('div');
        metaDiv.className = 'meta';
        var uSpan = document.createElement('strong');
        uSpan.textContent = m.user;
        var tSpan = document.createElement('span');
        tSpan.textContent = m.time;
        metaDiv.appendChild(uSpan);
        metaDiv.appendChild(tSpan);
        var txtDiv = document.createElement('div');
        txtDiv.textContent = m.text;
        msgDiv.appendChild(metaDiv);
        msgDiv.appendChild(txtDiv);
        cBox.appendChild(msgDiv);
      }
      if (wasBottom) cBox.scrollTop = cBox.scrollHeight;
    })
    .catch(function(){});
  }

  function sendChat() {
    var txt = document.getElementById('msgInput').value.trim();
    if (!txt) return;
    var nick = (nickEl.value || '').trim() || ('İzleyici-' + userId.substr(2, 4));
    try { localStorage.setItem('tv_nick', nick); } catch (e) {}
    document.getElementById('msgInput').value = '';

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: nick, text: txt })
    }).then(function() { syncRoom(); }).catch(function(){});
  }

  document.getElementById('sendBtn').onclick = sendChat;
  document.getElementById('msgInput').onkeypress = function(e) {
    if (e.key === 'Enter') sendChat();
  };

  renderList();
  playChannel(0);
  syncRoom();
  setInterval(syncRoom, 4000);
})();
</script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/sync') {
    const body = await parseBody(req);
    if (body.id) {
      activeUsers.set(body.id, {
        nick: String(body.nick || 'İzleyici').slice(0, 25),
        duration: Number(body.duration) || 0,
        watching: String(body.watching || 'Ana Ekran').slice(0, 30),
        lastSeen: Date.now()
      });
    }
    cleanUsers();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      users: Array.from(activeUsers.values()),
      messages: chatMessages.slice(-50)
    }));
    return;
  }

  if (req.method === 'POST' && req.url === '/api/chat') {
    const body = await parseBody(req);
    if (body.text) {
      const timeStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      chatMessages.push({
        id: Date.now(),
        user: String(body.user || 'İzleyici').slice(0, 25),
        text: String(body.text).slice(0, 250),
        time: timeStr
      });
      if (chatMessages.length > 80) chatMessages.shift();
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(htmlPage);
});

server.listen(PORT, () => {
  console.log('Sunucu çalışıyor: ' + PORT);
});
