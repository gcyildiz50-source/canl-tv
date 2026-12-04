const express = require('express');
const https = require('https');
const http = require('http');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL gerekli');

  try {
    const parsedUrl = new URL(targetUrl);
    const client = parsedUrl.protocol === 'https:' ? https : http;

    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': parsedUrl.origin + '/',
        'Origin': parsedUrl.origin
      }
    };

    const proxyReq = client.request(options, (proxyRes) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      if (proxyRes.headers['content-type']) {
        res.setHeader('Content-Type', proxyRes.headers['content-type']);
      }
      res.writeHead(proxyRes.statusCode || 200);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', () => {
      res.status(500).send('Yayin baglantisi kurulamadi');
    });

    proxyReq.end();
  } catch (e) {
    res.status(400).send('Gecersiz URL');
  }
});

const defaultChannels = [
  { name: "TRT 1", category: "Ulusal", type: "m3u8", url: "https://tv-trt1.medya.trt.com.tr/master_720.m3u8" },
  { name: "ATV", category: "Ulusal", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8" },
  { name: "Show TV", category: "Ulusal", type: "m3u8", url: "https://ciner-live.daioncdn.net/showtv/showtv_720p.m3u8" },
  { name: "Kanal D", category: "Ulusal", type: "m3u8", url: "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3" },
  { name: "Star TV", category: "Ulusal", type: "m3u8", url: "https://dogus-live.daioncdn.net/startv/startv_720p.m3u8" },
  { name: "TV8", category: "Ulusal", type: "m3u8", url: "https://tv8-live.daioncdn.net/tv8/tv8_720p.m3u8" },
  { name: "Kanal 7", category: "Ulusal", type: "m3u8", url: "https://kanal7-live.daioncdn.net/kanal7/kanal7.m3u8" },
  { name: "Beyaz TV", category: "Ulusal", type: "m3u8", url: "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv.m3u8" },
  { name: "360 TV", category: "Ulusal", type: "m3u8", url: "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8" },
  { name: "A2 TV", category: "Ulusal", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8" },
  { name: "TRT 2", category: "Ulusal", type: "m3u8", url: "https://tv-trt2.medya.trt.com.tr/master_720.m3u8" },
  { name: "TRT Haber", category: "Haber", type: "m3u8", url: "https://tv-trthaber.medya.trt.com.tr/master_720.m3u8" },
  { name: "A Haber", category: "Haber", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8" },
  { name: "Haberturk", category: "Haber", type: "m3u8", url: "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8" },
  { name: "Halk TV", category: "Haber", type: "m3u8", url: "https://halktv-live.daioncdn.net/halktv/halktv.m3u8" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8" },
  { name: "Benguturk TV", category: "Haber", type: "m3u8", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },
  { name: "TRT Spor", category: "Spor", type: "m3u8", url: "https://tv-trtspor1.medya.trt.com.tr/master_720.m3u8" },
  { name: "TRT Spor Yildiz", category: "Spor", type: "m3u8", url: "https://tv-trtspor2.medya.trt.com.tr/master_720.m3u8" },
  { name: "A Spor", category: "Spor", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8" },
  { name: "HT Spor", category: "Spor", type: "m3u8", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },
  { name: "TRT Cocuk", category: "Cocuk", type: "m3u8", url: "https://tv-trtcocuk.medya.trt.com.tr/master_720.m3u8" },
  { name: "Baby TV", category: "Cocuk", type: "m3u8", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "TRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://tv-trtbelgesel.medya.trt.com.tr/master_720.m3u8" },
  { name: "TRT Muzik", category: "Muzik", type: "m3u8", url: "https://tv-trtmuzik.medya.trt.com.tr/master_720.m3u8" },
  { name: "Kral Pop TV", category: "Muzik", type: "m3u8", url: "https://dogus-live.daioncdn.net/kralpoptv/kralpoptv_720p.m3u8" },
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/zVMWX2TAHJE" },
  { name: "Yesil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/DKbXb7x38_Y" },
  { name: "Kardes Payi (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/eYeu4VUkhYc" },
  { name: "Erkenci Kus (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/OZ_YM_w-jWQ" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/rS5dHYQsSxs" },
  { name: "Tasacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/MVjIaSmOs3g" }
];

app.get('/', (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canli TV ve 7/24 Dizi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background-color: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 19px; color: #e50914; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 12px; border-radius: 6px; width: 220px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 340px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 11px; border-radius: 15px; cursor: pointer; font-size: 12px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }
    .channel-item { padding: 11px 13px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-right { display: flex; align-items: center; gap: 6px; }
    .channel-badge { font-size: 11px; background: rgba(255,255,255,0.12); padding: 2px 7px; border-radius: 10px; }
    .del-btn { background: rgba(0,0,0,0.45); border: none; color: #ff8080; padding: 2px 7px; border-radius: 4px; cursor: pointer; font-size: 11px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe, video { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-panel { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 7px; }
    .add-panel input, .add-panel textarea { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px; border-radius: 5px; font-size: 13px; width: 100%; }
    .btn-row { display: flex; gap: 6px; }
    .btn-red { flex: 1; background: #e50914; color: #fff; border: none; padding: 9px; border-radius: 5px; cursor: pointer; font-weight: bold; }
    .btn-gray { flex: 1; background: #2c303d; color: #fff; border: none; padding: 9px; border-radius: 5px; cursor: pointer; font-weight: bold; }
    .status-bar { position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.75); color: #fff; padding: 5px 10px; border-radius: 5px; font-size: 12px; z-index: 10; pointer-events: none; }
    .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; }
    .modal-box { background: #1a1d26; padding: 20px; border-radius: 10px; width: 90%; max-width: 460px; display: flex; flex-direction: column; gap: 10px; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>CANLI TV & 7/24 DIZI</h1>
    <div class="search-box">
      <input type="text" id="searchInput" placeholder="Kanal veya dizi ara..." onkeyup="renderChannels()">
    </div>
  </header>

  <div class="main-container">
    <div class="sidebar">
      <div class="categories">
        <button class="cat-btn active" onclick="filterCat('Tumu', this)">Tumu</button>
        <button class="cat-btn" onclick="filterCat('Ulusal', this)">Ulusal</button>
        <button class="cat-btn" onclick="filterCat('Dizi', this)">Diziler</button>
        <button class="cat-btn" onclick="filterCat('Haber', this)">Haber</button>
        <button class="cat-btn" onclick="filterCat('Spor', this)">Spor</button>
        <button class="cat-btn" onclick="filterCat('Cocuk', this)">Cocuk</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Tek Kanal Adi">
        <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki">
        <div class="btn-row">
          <button class="btn-red" onclick="addCustomChannel()">+ Tek Ekle</button>
          <button class="btn-gray" onclick="openM3uModal()">Toplu M3U</button>
        </div>
      </div>
    </div>
    <div class="player-area">
      <div class="status-bar" id="statusBar">Hazir</div>
      <video id="hlsPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <div id="m3uModal" class="modal-bg hidden">
    <div class="modal-box">
      <h3>Toplu M3U Listesi Yapistir</h3>
      <p style="font-size:12px; color:#aaa;">#EXTINF ile baslayan M3U icerigini yapistirin, kalici olarak eklenecektir.</p>
      <textarea id="m3uText" rows="8" placeholder="#EXTM3U&#10;#EXTINF:-1,Kanal Adi&#10;https://...m3u8"></textarea>
      <div class="btn-row">
        <button class="btn-red" onclick="importM3uText()">Listeyi Kaydet</button>
        <button class="btn-gray" onclick="closeM3uModal()">Kapat</button>
      </div>
    </div>
  </div>

  <script>
    const builtInChannels = ` + JSON.stringify(defaultChannels) + `;
    let savedChannels = [];
    try {
      savedChannels = JSON.parse(localStorage.getItem('myPermanentChannels_v5') || '[]');
    } catch (e) {
      savedChannels = [];
    }
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tumu';
    let activeUrl = builtInChannels[0].url;
    let hlsInstance = null;

    function cleanUrl(url) {
      return url.trim().split('#')[0];
    }

    function detectTypeAndFormat(rawUrl) {
      const url = cleanUrl(rawUrl);
      if (url.includes('.m3u8') || url.includes('.php')) {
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
      const statusBar = document.getElementById('statusBar');
      statusBar.textContent = 'Yukleniyor: ' + ch.name;

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      if (ch.type === 'm3u8' || ch.url.includes('.m3u8')) {
        ytEl.src = '';
        ytEl.classList.add('hidden');
        videoEl.classList.remove('hidden');

        const loadHlsUrl = (streamUrl, triedProxy) => {
          if (typeof Hls !== 'undefined' && Hls.isSupported()) {
            if (hlsInstance) hlsInstance.destroy();
            hlsInstance = new Hls();
            hlsInstance.loadSource(streamUrl);
            hlsInstance.attachMedia(videoEl);
            hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
              statusBar.textContent = 'Canli: ' + ch.name;
              videoEl.play().catch(() => {});
            });
            hlsInstance.on(Hls.Events.ERROR, function (event, data) {
              if (data.fatal && !triedProxy) {
                statusBar.textContent = 'Alternatif baglanti: ' + ch.name;
                loadHlsUrl('/proxy?url=' + encodeURIComponent(ch.url), true);
              } else if (data.fatal) {
                statusBar.textContent = 'Yayin kapali: ' + ch.name;
              }
            });
          } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
            videoEl.src = streamUrl;
            statusBar.textContent = 'Canli: ' + ch.name;
            videoEl.play().catch(() => {});
          }
        };

        loadHlsUrl(ch.url, false);
      } else {
        videoEl.pause();
        videoEl.src = '';
        videoEl.classList.add('hidden');
        ytEl.classList.remove('hidden');
        statusBar.textContent = '7/24 Dizi: ' + ch.name;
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
        const matchCat = currentCategory === 'Tumu' || ch.category === currentCategory;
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
              localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));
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
      if (!name || !rawUrl) return alert('Lutfen isim ve link girin.');
      const parsed = detectTypeAndFormat(rawUrl);
      const newObj = { name, category: 'Dizi', type: parsed.type, url: parsed.url, isCustom: true };
      savedChannels.push(newObj);
      localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      playStream(newObj);
    }

    function openM3uModal() {
      document.getElementById('m3uModal').classList.remove('hidden');
    }

    function closeM3uModal() {
      document.getElementById('m3uModal').classList.add('hidden');
    }

    function importM3uText() {
      const text = document.getElementById('m3uText').value;
      const lines = text.split('\n');
      let currentName = '';
      let addedCount = 0;

      for (let line of lines) {
        line = line.trim();
        if (line.startsWith('#EXTINF')) {
          const parts = line.split(',');
          currentName = parts[parts.length - 1].trim() || 'Kanal';
        } else if (line.startsWith('http')) {
          const cleaned = cleanUrl(line);
          if (!allChannels.some(c => c.url === cleaned)) {
            savedChannels.push({
              name: currentName || 'M3U Kanal',
              category: 'Ulusal',
              type: 'm3u8',
              url: cleaned,
              isCustom: true
            });
            addedCount++;
          }
          currentName = '';
        }
      }

      localStorage.setItem('myPermanentChannels_v5', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('m3uText').value = '';
      closeM3uModal();
      renderChannels();
      alert(addedCount + ' kanal kalici olarak eklendi!');
    }

    renderChannels();
    playStream(builtInChannels[0]);
  </script>
</body>
</html>`;
  res.send(html);
});

app.listen(PORT, () => {
  console.log('Sunucu calisiyor: ' + PORT);
});
