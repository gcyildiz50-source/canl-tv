const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const defaultChannels = [
  // Resmi M3U8 Canlı TV Kanalları (Hls.js ile doğrudan çalışır)
  { name: "TRT 1 HD", category: "Ulusal", type: "m3u8", url: "https://tv-trt1.medya.trt.com.tr/master_720.m3u8" },
  { name: "Kanal D HD", category: "Ulusal", type: "m3u8", url: "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3" },
  { name: "Show TV HD", category: "Ulusal", type: "m3u8", url: "https://ciner-live.daioncdn.net/showtv/showtv_1080p.m3u8" },
  { name: "Star TV HD", category: "Ulusal", type: "m3u8", url: "https://dogus-live.daioncdn.net/startv/startv_720p.m3u8" },
  { name: "TV8 HD", category: "Ulusal", type: "m3u8", url: "https://tv8-live.daioncdn.net/tv8/tv8_1080p.m3u8" },
  { name: "Kanal 7 HD", category: "Ulusal", type: "m3u8", url: "https://kanal7-live.daioncdn.net/kanal7/kanal7.m3u8" },
  { name: "TRT 2 HD", category: "Ulusal", type: "m3u8", url: "https://tv-trt2.medya.trt.com.tr/master_720.m3u8" },
  { name: "Habertürk TV", category: "Haber", type: "m3u8", url: "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8" },
  { name: "Halk TV", category: "Haber", type: "m3u8", url: "https://halktv-live.daioncdn.net/halktv/halktv.m3u8" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://mn-nl.mncdn.com/kanal24/smil:kanal24.smil/playlist.m3u8" },
  { name: "TRT Spor HD", category: "Spor", type: "m3u8", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor Yıldız", category: "Spor", type: "m3u8", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "HT Spor HD", category: "Spor", type: "m3u8", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },
  { name: "TRT Müzik", category: "Müzik", type: "m3u8", url: "https://tv-trtmuzik.medya.trt.com.tr/master_720.m3u8" },
  { name: "Kral Pop TV", category: "Müzik", type: "m3u8", url: "https://dogus-live.daioncdn.net/kralpoptv/kralpoptv_720p.m3u8" },

  // Senin Verdiğin Çalışan 7/24 YouTube Dizileri
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/zVMWX2TAHJE" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/DKbXb7x38_Y" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/eYeu4VUkhYc" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/OZ_YM_w-jWQ" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/rS5dHYQsSxs" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/MVjIaSmOs3g" }
];

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV (M3U8) & 7/24 Dizi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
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
      <video id="hlsPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <script>
    const builtInChannels = ${JSON.stringify(defaultChannels)};
    let savedChannels = JSON.parse(localStorage.getItem('myPermanentChannels_v2') || '[]');
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[0].url;
    let hlsInstance = null;

    function detectTypeAndFormat(url) {
      if (url.includes('.m3u8')) {
        return { type: 'm3u8', url: url };
      }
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

        if (Hls.isSupported()) {
          hlsInstance = new Hls();
          hlsInstance.loadSource(ch.url);
          hlsInstance.attachMedia(videoEl);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
            videoEl.play().catch(() => {});
          });
        } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = ch.url;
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
              localStorage.setItem('myPermanentChannels_v2', JSON.stringify(savedChannels));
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
      localStorage.setItem('myPermanentChannels_v2', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      playStream(newObj);
    }

    playStream(builtInChannels[0]);
  </script>
</body>
</html>
  `);
});

app.listen(PORT, () => {
  console.log(\`Sunucu \${PORT} portunda çalışıyor.\`);
});
