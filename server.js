const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const defaultChannels = [
  // Paylaştığın M3U8 Listesindeki Kanallar
  { name: "TRT 1", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/trt1/playlist.m3u8" },
  { name: "Show TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/show-tv/playlist.m3u8" },
  { name: "Star TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/star-tv/playlist.m3u8" },
  { name: "Beyaz TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/beyaz-tv/playlist.m3u8" },
  { name: "Kanal 7", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/kanal7/playlist.m3u8" },
  { name: "TRT 2", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/trt2/playlist.m3u8" },
  { name: "TV 360", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/tv360/playlist.m3u8" },
  { name: "TV5", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/tv5/playlist.m3u8" },
  { name: "Akit TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/akittv/playlist.m3u8" },
  { name: "Uçankuş TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/ucankustv/playlist.m3u8" },
  { name: "Cine5 TV", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/cine5tv/playlist.m3u8" },
  { name: "Kanal 7 Avrupa", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/kanal7-avrupa/playlist.m3u8" },
  { name: "Euro Star", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/eurostar/playlist.m3u8" },
  { name: "TGRT EU", category: "Ulusal", type: "m3u8", url: "https://zaplacanlitv.com/tgrteu/playlist.m3u8" },

  // Haber Kanalları
  { name: "TRT Haber", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/trt-haber/playlist.m3u8" },
  { name: "NTV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/ntv/playlist.m3u8" },
  { name: "Habertürk TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/haberturktv/playlist.m3u8" },
  { name: "TGRT Haber", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/tgrt-haber/playlist.m3u8" },
  { name: "Bloomberg HT", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/bloomberght/playlist.m3u8" },
  { name: "Bengütürk TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/benguturktv/playlist.m3u8" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/24tv/playlist.m3u8" },
  { name: "Haber Global", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/haberglobal/playlist.m3u8" },
  { name: "Türk Haber TV", category: "Haber", type: "m3u8", url: "https://zaplacanlitv.com/turk-haber-tv/playlist.m3u8" },

  // Belgesel & Yaşam
  { name: "DMAX", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/dmax/playlist.m3u8" },
  { name: "TLC TV", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/tlctv/playlist.m3u8" },
  { name: "TRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/trtbelgesel/playlist.m3u8" },
  { name: "TGRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/tgrtbelgesel/playlist.m3u8" },
  { name: "Yaban TV", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/yabantv/playlist.m3u8" },
  { name: "Köy TV", category: "Belgesel", type: "m3u8", url: "https://zaplacanlitv.com/koy-tv/playlist.m3u8" },

  // Spor & Müzik
  { name: "TRT Spor", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com/trtspor/playlist.m3u8" },
  { name: "TRT Spor 2", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com/trtspor2/playlist.m3u8" },
  { name: "Tay TV", category: "Spor", type: "m3u8", url: "https://zaplacanlitv.com/taytv/playlist.m3u8" },
  { name: "TRT Müzik", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/trtmuzik/playlist.m3u8" },
  { name: "Kral TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/kraltv/playlist.m3u8" },
  { name: "Tatlıses TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/tatlises-tv/playlist.m3u8" },
  { name: "Arabesk TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/arabesk-tv/playlist.m3u8" },
  { name: "Plus Music TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/plus-music-tv/playlist.m3u8" },
  { name: "Milyon TV", category: "Müzik", type: "m3u8", url: "https://zaplacanlitv.com/milyon-tv/playlist.m3u8" },

  // Eğitim & Yerel
  { name: "TRT EBA TV İlkokul", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com/ebatv-ilkokul/playlist.m3u8" },
  { name: "TRT EBA TV Ortaokul", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com/ebatv-ortaokul/playlist.m3u8" },
  { name: "TRT EBA TV Lise", category: "Eğitim", type: "m3u8", url: "https://zaplacanlitv.com/ebatv-lise/playlist.m3u8" },
  { name: "Lalegül TV", category: "Yerel", type: "m3u8", url: "https://zaplacanlitv.com/lalegultv/playlist.m3u8" },
  { name: "Bursa AS TV", category: "Yerel", type: "m3u8", url: "https://zaplacanlitv.com/astv/playlist.m3u8" },
  { name: "Kon TV HD", category: "Yerel", type: "m3u8", url: "https://zaplacanlitv.com/kon-tv-hd/playlist.m3u8" },
  { name: "Ada TV", category: "Yerel", type: "m3u8", url: "https://zaplacanlitv.com/adatv/playlist.m3u8" },

  // Senin Verdiğin Çalışan 7/24 YouTube Dizileri
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/zVMWX2TAHJE" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/DKbXb7x38_Y" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/eYeu4VUkhYc" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/OZ_YM_w-jWQ" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/rS5dHYQsSxs" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/MVjIaSmOs3g" }
];

// CORS engelini aşmak için M3U8 Proxy rotası
app.get('/proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');
  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Referer': new URL(targetUrl).origin + '/'
      }
    });
    const contentType = response.headers.get('content-type') || '';
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (targetUrl.includes('.m3u8') || contentType.includes('mpegurl')) {
      let text = await response.text();
      const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);
      const rewritten = text.split('\n').map(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        const fullUrl = trimmed.startsWith('http') ? trimmed : baseUrl + trimmed;
        return '/proxy?url=' + encodeURIComponent(fullUrl);
      }).join('\n');
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      return res.send(rewritten);
    } else {
      res.setHeader('Content-Type', contentType || 'video/mp2t');
      const arrayBuffer = await response.arrayBuffer();
      return res.send(Buffer.from(arrayBuffer));
    }
  } catch (err) {
    res.status(500).send('Yayın çekilemedi');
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
    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background-color: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 19px; color: #e50914; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 7px 12px; border-radius: 6px; width: 220px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 330px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 5px 11px; border-radius: 14px; cursor: pointer; font-size: 12px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: bold; }
    .channel-list { flex: 1; overflow-y: auto; padding: 8px; }
    .channel-item { padding: 10px 12px; margin-bottom: 5px; background: #1c1f28; border-radius: 7px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-size: 14px; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-right { display: flex; align-items: center; gap: 5px; }
    .channel-badge { font-size: 11px; background: rgba(255,255,255,0.14); padding: 2px 7px; border-radius: 9px; }
    .del-btn { background: rgba(0,0,0,0.45); border: none; color: #ff8080; padding: 2px 6px; border-radius: 4px; cursor: pointer; font-size: 11px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe, video { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-panel { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 6px; }
    .add-panel input { background: #222530; border: 1px solid #333745; color: #fff; padding: 7px; border-radius: 5px; font-size: 13px; }
    .add-panel button { background: #e50914; color: #fff; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-weight: bold; }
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
        <button class="cat-btn" onclick="filterCat('Yerel', this)">Yerel</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Yeni Kanal veya Dizi Adı">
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
    let savedChannels = JSON.parse(localStorage.getItem('mySavedChannels_v3') || '[]');
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[0].url;
    let hlsInstance = null;

    function detectFormat(url) {
      if (url.includes('.m3u8')) return { type: 'm3u8', url };
      if (url.includes('/embed/')) return { type: 'youtube', url };
      let videoId = '';
      if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
      else if (url.includes('youtube.com/live/')) videoId = url.split('youtube.com/live/')[1].split('?')[0];
      else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
      return videoId
        ? { type: 'youtube', url: 'https://www.youtube.com/embed/' + videoId }
        : { type: 'youtube', url };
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

        const proxyUrl = '/proxy?url=' + encodeURIComponent(ch.url);

        if (Hls.isSupported()) {
          hlsInstance = new Hls();
          hlsInstance.loadSource(proxyUrl);
          hlsInstance.attachMedia(videoEl);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => videoEl.play().catch(() => {}));
          hlsInstance.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
              hlsInstance.destroy();
              hlsInstance = new Hls();
              hlsInstance.loadSource(ch.url);
              hlsInstance.attachMedia(videoEl);
              hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => videoEl.play().catch(() => {}));
            }
          });
        } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = proxyUrl;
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
              localStorage.setItem('mySavedChannels_v3', JSON.stringify(savedChannels));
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
      const parsed = detectFormat(rawUrl);
      const newObj = { name, category: 'Dizi', type: parsed.type, url: parsed.url, isCustom: true };
      savedChannels.push(newObj);
      localStorage.setItem('mySavedChannels_v3', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      playStream(newObj);
    }

    playStream(builtInChannels[0]);
  </script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(\`Sunucu \${PORT} portunda çalışıyor.\`);
});
