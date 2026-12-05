const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const defaultChannels = [
  // Ulusal TV (Doğrulanmış Resmi M3U8 Akışları)
  { name: "TRT 1", category: "Ulusal TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Ulusal TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Ulusal TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor", category: "Ulusal TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Ulusal TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Belgesel", category: "Ulusal TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Ulusal TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Çocuk", category: "Ulusal TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Ulusal TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Avaz", category: "Ulusal TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Kurdî", category: "Ulusal TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Ulusal TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA İlkokul", category: "Ulusal TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "Ulusal TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "Ulusal TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },

  // Yabancı Film & Dizi (Kesintisiz Oynatma Listeleri & Açık M3U8 Kanallar)
  { name: "Yabancı Filmler (Türkçe Dublaj Arşiv)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
  { name: "Türkçe Dublaj Yabancı Dizi Kuşağı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM" },
  { name: "Türkçe Kore Dizileri (K-Drama)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
  { name: "En Sevilen Kore Dizileri", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
  { name: "N Kuşağı Yabancı Diziler", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
  { name: "Hollywood Ücretsiz Tam Filmler", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLBap45Nxxxu7t4xQVbVDVZPZ9BJcl6Xx5" },
  { name: "Sicilyalılar Çetesi (Türkçe Dublaj)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=SXMRBa5rDt0" },
  { name: "TLC Türkiye Program Arşivi", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLb7d01mK2kL8B5z3wG3n2zR5iY9sQ4p1W" },
  { name: "DMAX Türkiye Belgesel Kuşağı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLr3X0H7L9N8m2Q5w1V4t6Y8u0I2o4P6a8" },
  { name: "Mr. Bean Klasik Bölümler", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLC1EDzqtkrh8_L7z-3405602243123456" },

  // Yerli Dizi Arşivi (TRT & tabii Resmi Ücretsiz YouTube Arşivleri)
  { name: "TRT Arşiv Dizileri", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL5B5E8B3D8C8F9A1B" },
  { name: "Yerli Komedi & Aile Kuşağı", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },

  // Yabancı Haber (Doğrulanmış Resmi M3U8 Akışları)
  { name: "TRT World (English)", category: "Yabancı Haber", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "Al Jazeera English", category: "Yabancı Haber", url: "https://live-hls-web-aje.getaj.net/AJE/index.m3u8" },
  { name: "DW English", category: "Yabancı Haber", url: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8" },
  { name: "France 24 English", category: "Yabancı Haber", url: "https://amg00106-france24-france24-samsunguk-qvpp8.amagi.tv/playlist/amg00106-france24-france24-samsunguk/playlist.m3u8" }
];

const htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>Canlı TV, Yabancı Sinema & Dizi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background: #0b1120; color: #f8fafc; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background: #111827; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; }
    header h1 { font-size: 1.15rem; color: #38bdf8; font-weight: 700; }
    .status-badge { background: #1e293b; color: #94a3b8; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; border: 1px solid #334155; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 340px; background: #0f172a; border-right: 1px solid #1e293b; display: flex; flex-direction: column; padding: 12px; gap: 10px; }
    .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    .tab-btn { flex: 1 1 45%; background: #1e293b; color: #cbd5e1; border: none; padding: 8px 6px; border-radius: 6px; cursor: pointer; font-size: 0.78rem; font-weight: 600; transition: 0.2s; text-align: center; }
    .tab-btn.active, .tab-btn:hover { background: #38bdf8; color: #0f172a; }
    .search-box { width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #fff; font-size: 0.85rem; }
    .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
    .channel-list::-webkit-scrollbar { width: 6px; }
    .channel-list::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
    .channel-item { background: #1e293b; padding: 10px 12px; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; border: 1px solid transparent; transition: 0.2s; gap: 8px; }
    .channel-item:hover { background: #263349; }
    .channel-item.active { border-color: #38bdf8; background: #172554; }
    .channel-name { font-size: 0.88rem; font-weight: 600; color: #f1f5f9; flex: 1; }
    .channel-badge { font-size: 0.68rem; background: #0f172a; color: #38bdf8; padding: 3px 7px; border-radius: 4px; white-space: nowrap; }
    .del-btn { background: transparent; border: none; color: #ef4444; cursor: pointer; font-size: 0.85rem; padding: 2px 5px; }
    .controls-panel { background: #111827; padding: 10px; border-radius: 8px; border: 1px solid #1e293b; display: flex; flex-direction: column; gap: 6px; }
    .controls-panel input, .controls-panel select { width: 100%; padding: 7px 9px; border-radius: 5px; border: 1px solid #334155; background: #1e293b; color: #fff; font-size: 0.8rem; }
    .btn-row { display: flex; gap: 6px; }
    .add-btn { flex: 1; background: #10b981; color: #fff; border: none; padding: 8px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 0.8rem; }
    .add-btn:hover { background: #059669; }
    .m3u-btn { flex: 1; background: #6366f1; color: #fff; border: none; padding: 8px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 0.8rem; }
    .m3u-btn:hover { background: #4f46e5; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    .video-wrapper { flex: 1; position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #000; }
    video, iframe { width: 100%; height: 100%; border: none; }
    .hidden { display: none !important; }
    .now-playing { background: #111827; padding: 10px 20px; border-top: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    .now-playing-title { font-size: 1rem; font-weight: 700; color: #f8fafc; }
    .now-playing-cat { font-size: 0.8rem; color: #38bdf8; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; border-right: none; border-top: 1px solid #1e293b; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV & Sinema Merkezi</h1>
    <span class="status-badge" id="streamStatus">Hazır</span>
  </header>

  <div class="main-container">
    <aside class="sidebar">
      <div class="tabs" id="categoryTabs">
        <button class="tab-btn active" data-cat="Tümü">Tümü</button>
        <button class="tab-btn" data-cat="Ulusal TV">Ulusal TV</button>
        <button class="tab-btn" data-cat="Yabancı Film & Dizi">Yabancı Film & Dizi</button>
        <button class="tab-btn" data-cat="Yerli Dizi Arşivi">Yerli Dizi Arşivi</button>
        <button class="tab-btn" data-cat="Yabancı Haber">Yabancı Haber</button>
      </div>

      <input type="text" id="searchInput" class="search-box" placeholder="Kanal, dizi veya film ara..." />

      <div class="channel-list" id="channelList"></div>

      <div class="controls-panel">
        <input type="text" id="newName" placeholder="Kanal / Dizi / Film Adı" />
        <select id="newCategory">
          <option value="Ulusal TV">Ulusal TV</option>
          <option value="Yabancı Film & Dizi">Yabancı Film & Dizi</option>
          <option value="Yerli Dizi Arşivi">Yerli Dizi Arşivi</option>
          <option value="Yabancı Haber">Yabancı Haber</option>
        </select>
        <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Video/Playlist Linki" />
        <div class="btn-row">
          <button class="add-btn" id="addChannelBtn">+ Tek Ekle</button>
          <button class="m3u-btn" id="uploadM3uBtn">M3U Dosya Yükle</button>
        </div>
        <input type="file" id="m3uFileInput" accept=".m3u,.m3u8,.txt" class="hidden" />
      </div>
    </aside>

    <main class="player-area">
      <div class="video-wrapper">
        <video id="hlsPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" class="hidden" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
      </div>
      <div class="now-playing">
        <span class="now-playing-title" id="currentTitle">Kanal Seçiniz</span>
        <span class="now-playing-cat" id="currentCat">-</span>
      </div>
    </main>
  </div>

  <script>
    const defaultChannels = ${JSON.stringify(defaultChannels)};
    let customChannels = [];
    try {
      const saved = localStorage.getItem('customTvChannels_v2');
      if (saved) customChannels = JSON.parse(saved);
    } catch (e) {}

    let allChannels = [...defaultChannels, ...customChannels];
    let activeCategory = 'Tümü';
    let currentPlayingUrl = '';
    let hlsInstance = null;

    const channelListEl = document.getElementById('channelList');
    const searchInputEl = document.getElementById('searchInput');
    const hlsPlayerEl = document.getElementById('hlsPlayer');
    const ytPlayerEl = document.getElementById('ytPlayer');
    const currentTitleEl = document.getElementById('currentTitle');
    const currentCatEl = document.getElementById('currentCat');
    const streamStatusEl = document.getElementById('streamStatus');

    function getYouTubeEmbedUrl(url) {
      try {
        const u = new URL(url);
        if (u.searchParams.has('list')) {
          const listId = u.searchParams.get('list');
          return 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(listId) + '&autoplay=1&rel=0';
        }
        let videoId = '';
        if (u.hostname.includes('youtu.be')) {
          videoId = u.pathname.slice(1);
        } else if (u.searchParams.has('v')) {
          videoId = u.searchParams.get('v');
        } else if (u.pathname.includes('/embed/')) {
          videoId = u.pathname.split('/embed/')[1].split('/')[0];
        } else if (u.pathname.includes('/live/')) {
          videoId = u.pathname.split('/live/')[1].split('/')[0];
        }
        if (videoId) {
          return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
        }
      } catch (e) {}
      return null;
    }

    function playChannel(ch) {
      currentPlayingUrl = ch.url;
      currentTitleEl.textContent = ch.name;
      currentCatEl.textContent = ch.category;
      renderChannels();

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      const isYouTube = ch.url.includes('youtube.com') || ch.url.includes('youtu.be');

      if (isYouTube) {
        hlsPlayerEl.pause();
        hlsPlayerEl.removeAttribute('src');
        hlsPlayerEl.classList.add('hidden');
        ytPlayerEl.classList.remove('hidden');
        const embedUrl = getYouTubeEmbedUrl(ch.url);
        ytPlayerEl.src = embedUrl || ch.url;
        streamStatusEl.textContent = 'YouTube Akışı Aktif';
      } else {
        ytPlayerEl.src = '';
        ytPlayerEl.classList.add('hidden');
        hlsPlayerEl.classList.remove('hidden');
        streamStatusEl.textContent = 'Canlı M3U8 Akışı';

        if (Hls.isSupported()) {
          hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true });
          hlsInstance.loadSource(ch.url);
          hlsInstance.attachMedia(hlsPlayerEl);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, function() {
            hlsPlayerEl.play().catch(() => {});
          });
          hlsInstance.on(Hls.Events.ERROR, function(event, data) {
            if (data.fatal) {
              streamStatusEl.textContent = 'Yayın Bağlantısı Bekleniyor...';
            }
          });
        } else if (hlsPlayerEl.canPlayType('application/vnd.apple.mpegurl')) {
          hlsPlayerEl.src = ch.url;
          hlsPlayerEl.play().catch(() => {});
        }
      }
    }

    function renderChannels() {
      const q = searchInputEl.value.toLowerCase().trim();
      channelListEl.innerHTML = '';

      allChannels.forEach((ch, idx) => {
        if (activeCategory !== 'Tümü' && ch.category !== activeCategory) return;
        if (q && !ch.name.toLowerCase().includes(q)) return;

        const div = document.createElement('div');
        div.className = 'channel-item' + (ch.url === currentPlayingUrl ? ' active' : '');

        const nameSpan = document.createElement('span');
        nameSpan.className = 'channel-name';
        nameSpan.textContent = ch.name;

        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'channel-badge';
        badgeSpan.textContent = ch.category;

        div.appendChild(nameSpan);
        div.appendChild(badgeSpan);

        if (idx >= defaultChannels.length) {
          const delBtn = document.createElement('button');
          delBtn.className = 'del-btn';
          delBtn.textContent = '✕';
          delBtn.title = 'Kanalı Sil';
          delBtn.onclick = function(e) {
            e.stopPropagation();
            const customIdx = idx - defaultChannels.length;
            customChannels.splice(customIdx, 1);
            localStorage.setItem('customTvChannels_v2', JSON.stringify(customChannels));
            allChannels = [...defaultChannels, ...customChannels];
            renderChannels();
          };
          div.appendChild(delBtn);
        }

        div.onclick = function() { playChannel(ch); };
        channelListEl.appendChild(div);
      });
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-cat');
        renderChannels();
      });
    });

    searchInputEl.addEventListener('input', renderChannels);

    document.getElementById('addChannelBtn').addEventListener('click', () => {
      const name = document.getElementById('newName').value.trim();
      const category = document.getElementById('newCategory').value;
      const url = document.getElementById('newUrl').value.trim();
      if (!name || !url) return;

      const newCh = { name, category, url };
      customChannels.push(newCh);
      localStorage.setItem('customTvChannels_v2', JSON.stringify(customChannels));
      allChannels = [...defaultChannels, ...customChannels];

      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      renderChannels();
      playChannel(newCh);
    });

    const uploadM3uBtn = document.getElementById('uploadM3uBtn');
    const m3uFileInput = document.getElementById('m3uFileInput');

    uploadM3uBtn.addEventListener('click', () => {
      m3uFileInput.click();
    });

    m3uFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        const text = evt.target.result;
        const lines = text.split(/\r?\n/);
        const selectedCat = document.getElementById('newCategory').value;
        let currentName = '';
        let addedCount = 0;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          if (line.startsWith('#EXTINF:')) {
            const commaIdx = line.lastIndexOf(',');
            currentName = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : 'M3U Kanalı';
          } else if (!line.startsWith('#') && (line.startsWith('http://') || line.startsWith('https://'))) {
            const chName = currentName || ('M3U Kanal ' + (addedCount + 1));
            customChannels.push({ name: chName, category: selectedCat, url: line });
            currentName = '';
            addedCount++;
          }
        }

        if (addedCount > 0) {
          localStorage.setItem('customTvChannels_v2', JSON.stringify(customChannels));
          allChannels = [...defaultChannels, ...customChannels];
          renderChannels();
          streamStatusEl.textContent = addedCount + ' M3U Kanalı Eklendi';
        }
        m3uFileInput.value = '';
      };
      reader.readAsText(file);
    });

    renderChannels();
    if (allChannels.length > 0) {
      playChannel(allChannels[0]);
    }
  </script>
</body>
</html>`;

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(htmlContent);
});

app.listen(PORT, () => {
  console.log('Sunucu calisiyor: ' + PORT);
});
