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
      res.status(500).send('Yayın bağlantısı kurulamadı');
    });

    proxyReq.end();
  } catch (e) {
    res.status(400).send('Geçersiz URL');
  }
});

const defaultChannels = [
  // Ulusal TV Kanalları (M3U8)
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

  // Yabancı Dizi & Film (Bölge Kısıtlamasız Resmi YouTube Sinema Kuşakları)
  { name: "Türkçe Dublaj Yabancı Filmler (7/24 Kuşak)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/videoseries?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
  { name: "Aksiyon & Bilim Kurgu Filmleri (Türkçe Dublaj)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/videoseries?list=PLVDPgPiHQljK8Nx9-qSzTvVlxajssL78F" },
  { name: "Hollywood Full Filmler (Ücretsiz Resmi Arşiv)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/videoseries?list=PLm9l7EEbJuhwJOPPsCA3HKyRyMwwEjc1t" },
  { name: "Samuel Goldwyn Sinema Kuşağı (Komedi & Gerilim)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/videoseries?list=PL1AZ-q6ka95RDDZ18Xu3HEsVjfCDO8QMo" },
  { name: "Studio TF1 Amerika Film Kuşağı (Aksiyon & Dram)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/videoseries?list=PLfXw-cHU4hGt6L0FCGfUE6jsTgsrr0b71" },
  { name: "Korku Kapanı: Başlangıç (Türkçe Dublaj Full Film)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/C8kU6oyHrCY" },
  { name: "Jackie Chan: Wheels On Meals (Full Aksiyon Film)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/G8MWmF7dSPw" },
  { name: "Bruce Lee: Fist of Fury (Full Aksiyon Film)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/qEi55rEDX-Q" },
  { name: "End of Loyalty (Full Suç & Aksiyon Filmi)", category: "Yabancı Dizi & Film", type: "youtube", url: "https://www.youtube.com/embed/vbUV6hQrS1E" },
  { name: "DMAX Türkiye (Yabancı Yapımlar)", category: "Yabancı Dizi & Film", type: "m3u8", url: "https://dogus-live.daioncdn.net/dmax/dmax.m3u8" },
  { name: "TLC Türkiye (Yabancı Yapımlar)", category: "Yabancı Dizi & Film", type: "m3u8", url: "https://dogus-live.daioncdn.net/tlc/tlc.m3u8" },

  // Yerli 7/24 Diziler (Senin Çalışan Linklerin)
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/zVMWX2TAHJE" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/DKbXb7x38_Y" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/eYeu4VUkhYc" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/OZ_YM_w-jWQ" },
  { name: "7 Numara (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/rS5dHYQsSxs" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", type: "youtube", url: "https://www.youtube.com/embed/MVjIaSmOs3g" },

  // Haber Kanalları
  { name: "TRT Haber", category: "Haber", type: "m3u8", url: "https://tv-trthaber.medya.trt.com.tr/master_720.m3u8" },
  { name: "A Haber", category: "Haber", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8" },
  { name: "Habertürk", category: "Haber", type: "m3u8", url: "https://ciner-live.daioncdn.net/haberturktv/haberturktv.m3u8" },
  { name: "Halk TV", category: "Haber", type: "m3u8", url: "https://halktv-live.daioncdn.net/halktv/halktv.m3u8" },
  { name: "24 TV", category: "Haber", type: "m3u8", url: "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8" },
  { name: "Bengütürk TV", category: "Haber", type: "m3u8", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },

  // Spor, Çocuk, Belgesel & Müzik
  { name: "TRT Spor", category: "Spor", type: "m3u8", url: "https://tv-trtspor1.medya.trt.com.tr/master_720.m3u8" },
  { name: "A Spor", category: "Spor", type: "m3u8", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8" },
  { name: "HT Spor", category: "Spor", type: "m3u8", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },
  { name: "TRT Çocuk", category: "Çocuk", type: "m3u8", url: "https://tv-trtcocuk.medya.trt.com.tr/master_720.m3u8" },
  { name: "Baby TV", category: "Çocuk", type: "m3u8", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "TRT Belgesel", category: "Belgesel", type: "m3u8", url: "https://tv-trtbelgesel.medya.trt.com.tr/master_720.m3u8" },
  { name: "TRT Müzik", category: "Müzik", type: "m3u8", url: "https://tv-trtmuzik.medya.trt.com.tr/master_720.m3u8" },
  { name: "Kral Pop TV", category: "Müzik", type: "m3u8", url: "https://dogus-live.daioncdn.net/kralpoptv/kralpoptv_720p.m3u8" }
];

const htmlTemplate = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV, Yerli & Yabancı Dizi-Film</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background-color: #16181f; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 18px; color: #e50914; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 12px; border-radius: 6px; width: 220px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 350px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 10px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 11px; border-radius: 15px; cursor: pointer; font-size: 12px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }
    .channel-item { padding: 10px 12px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-title { font-size: 13px; line-height: 1.3; }
    .channel-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .channel-badge { font-size: 10px; background: rgba(255,255,255,0.12); padding: 2px 7px; border-radius: 10px; }
    .del-btn { background: rgba(0,0,0,0.45); border: none; color: #ff8080; padding: 2px 7px; border-radius: 4px; cursor: pointer; font-size: 11px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe, video { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .add-panel { padding: 10px; background: #16181f; border-top: 1px solid #262933; display: flex; flex-direction: column; gap: 7px; }
    .add-panel input, .add-panel select, .add-panel textarea { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px; border-radius: 5px; font-size: 13px; width: 100%; }
    .btn-row { display: flex; gap: 6px; }
    .add-panel button { flex: 1; background: #e50914; color: #fff; border: none; padding: 9px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 12px; }
    .add-panel button.secondary { background: #2b3040; }
    .status-bar { position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.75); color: #fff; padding: 5px 10px; border-radius: 5px; font-size: 12px; z-index: 10; pointer-events: none; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>📺 CANLI TV & YABANCI SİNEMA</h1>
    <div class="search-box">
      <input type="text" id="searchInput" placeholder="Kanal, film veya dizi ara...">
    </div>
  </header>

  <div class="main-container">
    <div class="sidebar">
      <div class="categories" id="catBar">
        <button class="cat-btn active" data-cat="Tümü">Tümü</button>
        <button class="cat-btn" data-cat="Yabancı Dizi & Film">🎬 Yabancı Dizi & Film</button>
        <button class="cat-btn" data-cat="Ulusal">Ulusal</button>
        <button class="cat-btn" data-cat="Dizi">Yerli Diziler</button>
        <button class="cat-btn" data-cat="Haber">Haber</button>
        <button class="cat-btn" data-cat="Spor">Spor</button>
        <button class="cat-btn" data-cat="Çocuk">Çocuk</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <div id="singleMode">
          <input type="text" id="newName" placeholder="Kanal, Film veya Dizi Adı" style="margin-bottom:6px;">
          <select id="newCategory" style="margin-bottom:6px;">
            <option value="Yabancı Dizi & Film">Kategori: Yabancı Dizi & Film</option>
            <option value="Dizi">Kategori: Yerli Dizi</option>
            <option value="Ulusal">Kategori: Ulusal TV</option>
            <option value="Haber">Kategori: Haber</option>
            <option value="Spor">Kategori: Spor</option>
          </select>
          <input type="text" id="newUrl" placeholder="YouTube veya .m3u8 Linki">
        </div>
        <div id="bulkMode" class="hidden">
          <textarea id="bulkM3u" rows="3" placeholder="#EXTINF:-1,Kanal Adı&#10;https://...m3u8"></textarea>
        </div>
        <div class="btn-row">
          <button id="addBtn">+ Kalıcı Ekle</button>
          <button id="toggleBulkBtn" class="secondary">Toplu M3U</button>
        </div>
      </div>
    </div>
    <div class="player-area">
      <div class="status-bar" id="statusBar">Hazır</div>
      <video id="hlsPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <script>
    const builtInChannels = __CHANNELS_JSON__;
    const STORAGE_KEYS = ['myPermanentChannels_v4', 'myPermanentChannels_v3', 'myPermanentChannels_v2'];
    let savedChannels = [];
    for (const k of STORAGE_KEYS) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            savedChannels = parsed;
            localStorage.setItem('myPermanentChannels_v4', JSON.stringify(savedChannels));
            break;
          }
        }
      } catch (e) {}
    }

    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[0].url;
    let hlsInstance = null;
    let isBulkOpen = false;

    function cleanUrl(raw) {
      return (raw || '').trim().split('#')[0].trim();
    }

    function detectTypeAndFormat(rawUrl) {
      const url = cleanUrl(rawUrl);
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
      const statusBar = document.getElementById('statusBar');
      statusBar.textContent = 'Yükleniyor: ' + ch.name;

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      if (ch.type === 'm3u8' || ch.url.includes('.m3u8')) {
        ytEl.src = '';
        ytEl.classList.add('hidden');
        videoEl.classList.remove('hidden');

        const loadHlsUrl = (streamUrl, triedProxy) => {
          if (Hls.isSupported()) {
            if (hlsInstance) hlsInstance.destroy();
            hlsInstance = new Hls();
            hlsInstance.loadSource(streamUrl);
            hlsInstance.attachMedia(videoEl);
            hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
              statusBar.textContent = 'Canlı: ' + ch.name;
              videoEl.play().catch(() => {});
            });
            hlsInstance.on(Hls.Events.ERROR, function (event, data) {
              if (data.fatal && !triedProxy) {
                statusBar.textContent = 'Alternatif bağlantı deneniyor: ' + ch.name;
                loadHlsUrl('/proxy?url=' + encodeURIComponent(ch.url), true);
              } else if (data.fatal) {
                statusBar.textContent = 'Yayın şu an kapalı: ' + ch.name;
              }
            });
          } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
            videoEl.src = streamUrl;
            statusBar.textContent = 'Canlı: ' + ch.name;
            videoEl.play().catch(() => {});
          }
        };

        loadHlsUrl(ch.url, false);
      } else {
        videoEl.pause();
        videoEl.src = '';
        videoEl.classList.add('hidden');
        ytEl.classList.remove('hidden');
        statusBar.textContent = '7/24 Sinema & Dizi: ' + ch.name;
        ytEl.src = ch.url + (ch.url.includes('?') ? '&autoplay=1' : '?autoplay=1');
      }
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
          titleSpan.className = 'channel-title';
          titleSpan.textContent = ch.name;

          const rightDiv = document.createElement('div');
          rightDiv.className = 'channel-right';

          const badge = document.createElement('span');
          badge.className = 'channel-badge';
          badge.textContent = ch.category === 'Yabancı Dizi & Film' ? 'Yabancı' : ch.category;
          rightDiv.appendChild(badge);

          if (ch.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'del-btn';
            delBtn.textContent = 'Sil';
            delBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              savedChannels = savedChannels.filter(item => item.url !== ch.url);
              localStorage.setItem('myPermanentChannels_v4', JSON.stringify(savedChannels));
              allChannels = [...builtInChannels, ...savedChannels];
              renderChannels();
            });
            rightDiv.appendChild(delBtn);
          }

          div.appendChild(titleSpan);
          div.appendChild(rightDiv);
          div.addEventListener('click', () => playStream(ch));
          list.appendChild(div);
        }
      });
    }

    document.getElementById('searchInput').addEventListener('input', renderChannels);

    document.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCategory = btn.getAttribute('data-cat');
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderChannels();
      });
    });

    document.getElementById('toggleBulkBtn').addEventListener('click', () => {
      isBulkOpen = !isBulkOpen;
      document.getElementById('singleMode').classList.toggle('hidden', isBulkOpen);
      document.getElementById('bulkMode').classList.toggle('hidden', !isBulkOpen);
      document.getElementById('toggleBulkBtn').textContent = isBulkOpen ? 'Tekli Ekle' : 'Toplu M3U';
      document.getElementById('addBtn').textContent = isBulkOpen ? '+ Listeyi İçe Aktar' : '+ Kalıcı Ekle';
    });

    document.getElementById('addBtn').addEventListener('click', () => {
      if (!isBulkOpen) {
        const name = document.getElementById('newName').value.trim();
        const category = document.getElementById('newCategory').value;
        const rawUrl = document.getElementById('newUrl').value.trim();
        if (!name || !rawUrl) return alert('Lütfen isim ve link girin.');
        const parsed = detectTypeAndFormat(rawUrl);
        const newObj = { name, category, type: parsed.type, url: parsed.url, isCustom: true };
        savedChannels.push(newObj);
        localStorage.setItem('myPermanentChannels_v4', JSON.stringify(savedChannels));
        allChannels = [...builtInChannels, ...savedChannels];
        document.getElementById('newName').value = '';
        document.getElementById('newUrl').value = '';
        playStream(newObj);
      } else {
        const text = document.getElementById('bulkM3u').value.trim();
        if (!text) return alert('Lütfen M3U içeriğini yapıştırın.');
        const lines = text.split(/\r?\n/);
        let lastName = '';
        let addedCount = 0;
        for (const line of lines) {
          const l = line.trim();
          if (l.startsWith('#EXTINF:')) {
            const parts = l.split(',');
            lastName = parts[parts.length - 1].trim();
          } else if (l.startsWith('http')) {
            const url = cleanUrl(l);
            const name = lastName || ('Kanal ' + (savedChannels.length + 1));
            const parsed = detectTypeAndFormat(url);
            savedChannels.push({ name, category: 'Yabancı Dizi & Film', type: parsed.type, url: parsed.url, isCustom: true });
            lastName = '';
            addedCount++;
          }
        }
        if (addedCount > 0) {
          localStorage.setItem('myPermanentChannels_v4', JSON.stringify(savedChannels));
          allChannels = [...builtInChannels, ...savedChannels];
          document.getElementById('bulkM3u').value = '';
          alert(addedCount + ' kanal kalıcı olarak eklendi!');
          renderChannels();
        } else {
          alert('Geçerli kanal linki bulunamadı.');
        }
      }
    });

    playStream(builtInChannels[0]);
  </script>
</body>
</html>`;

app.get('/', (req, res) => {
  const finalHtml = htmlTemplate.replace('__CHANNELS_JSON__', JSON.stringify(defaultChannels));
  res.send(finalHtml);
});

app.listen(PORT, () => {
  console.log('Sunucu ' + PORT + ' portunda çalışıyor.');
});
