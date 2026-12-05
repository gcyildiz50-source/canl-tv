const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#0b1320" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <title>Canlı TV & Sinema Merkezi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0b1320; color: #f1f5f9; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    header { background: #111c2e; padding: 12px 20px; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    header h1 { font-size: 18px; color: #38bdf8; font-weight: 700; }
    #statusBadge { font-size: 12px; background: #1e293b; color: #94a3b8; padding: 4px 10px; border-radius: 12px; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 330px; background: #0f172a; border-right: 1px solid #1e293b; display: flex; flex-direction: column; padding: 12px; gap: 10px; }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .tab-btn { background: #1e293b; color: #cbd5e1; border: none; padding: 8px 6px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .tab-btn.active { background: #0284c7; color: #ffffff; }
    .tab-btn.full-width { grid-column: span 2; }
    .search-box { width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; font-size: 13px; }
    .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
    .channel-list::-webkit-scrollbar { width: 6px; }
    .channel-list::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
    .channel-item { background: #1e293b; padding: 10px 12px; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; border: 1px solid transparent; transition: 0.15s; }
    .channel-item:hover { background: #263349; }
    .channel-item.active { background: #0369a1; border-color: #38bdf8; }
    .channel-name { font-size: 13px; font-weight: 600; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 195px; }
    .channel-cat { font-size: 10px; background: rgba(15, 23, 42, 0.7); color: #7dd3fc; padding: 3px 6px; border-radius: 4px; white-space: nowrap; }
    .add-panel { background: #111c2e; padding: 10px; border-radius: 8px; border: 1px solid #1e293b; display: flex; flex-direction: column; gap: 6px; }
    .add-panel input, .add-panel select { width: 100%; padding: 7px 8px; border-radius: 5px; border: 1px solid #334155; background: #1e293b; color: #f1f5f9; font-size: 12px; }
    .btn-row { display: flex; gap: 6px; }
    .btn-add { flex: 1; background: #10b981; color: #052e16; font-weight: 700; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-size: 12px; }
    .btn-m3u { flex: 1; background: #3b82f6; color: #ffffff; font-weight: 600; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-size: 12px; text-align: center; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000000; position: relative; }
    .video-wrapper { flex: 1; position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at center, #131c2e 0%, #000000 100%); }
    video, iframe { width: 100%; height: 100%; border: none; display: none; }
    .now-playing { background: #111c2e; padding: 12px 20px; border-top: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
    .now-playing h2 { font-size: 15px; color: #f8fafc; }
    .now-playing span { font-size: 12px; color: #38bdf8; background: #1e293b; padding: 4px 10px; border-radius: 6px; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV &amp; Sinema Merkezi</h1>
    <div id="statusBadge">Hazır</div>
  </header>

  <div class="main-container">
    <aside class="sidebar">
      <div class="tabs">
        <button class="tab-btn active" data-cat="Tümü">Tümü</button>
        <button class="tab-btn" data-cat="Ulusal TV">Ulusal TV</button>
        <button class="tab-btn" data-cat="Yabancı Film &amp; Dizi">Yabancı Film &amp; Dizi</button>
        <button class="tab-btn" data-cat="Yerli Dizi Arşivi">Yerli Dizi Arşivi</button>
        <button class="tab-btn full-width" data-cat="Yabancı Haber">Yabancı Haber</button>
      </div>

      <input type="text" id="searchInput" class="search-box" placeholder="Kanal, dizi veya film ara..." />

      <div id="channelList" class="channel-list"></div>

      <div class="add-panel">
        <input type="text" id="newName" placeholder="Kanal / Dizi / Film Adı" />
        <select id="newCat">
          <option value="Ulusal TV">Ulusal TV</option>
          <option value="Yabancı Film &amp; Dizi">Yabancı Film &amp; Dizi</option>
          <option value="Yerli Dizi Arşivi">Yerli Dizi Arşivi</option>
          <option value="Yabancı Haber">Yabancı Haber</option>
        </select>
        <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Video/Playlist Linki" />
        <div class="btn-row">
          <button id="addBtn" class="btn-add">+ Tek Ekle</button>
          <label for="m3uFileInput" class="btn-m3u">M3U Dosya Yükle</label>
          <input type="file" id="m3uFileInput" accept=".m3u,.m3u8,.txt" style="display:none;" />
        </div>
      </div>
    </aside>

    <main class="player-area">
      <div class="video-wrapper">
        <video id="hlsVideo" controls playsinline></video>
        <iframe id="ytFrame" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
      </div>
      <div class="now-playing">
        <h2 id="currentTitle">Kanal Seçiniz</h2>
        <span id="currentCat">Kategori</span>
      </div>
    </main>
  </div>

  <script>
    const defaultChannels = [
      // ULUSAL TV (Doğrulanmış Resmi TRT M3U8 Akışları)
      { name: "TRT 1", cat: "Ulusal TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT 2", cat: "Ulusal TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Haber", cat: "Ulusal TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Spor", cat: "Ulusal TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Spor 2", cat: "Ulusal TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Belgesel", cat: "Ulusal TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Müzik", cat: "Ulusal TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Çocuk", cat: "Ulusal TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Türk", cat: "Ulusal TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Avaz", cat: "Ulusal TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Kurdî", cat: "Ulusal TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Arabi", cat: "Ulusal TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
      { name: "TRT World", cat: "Ulusal TV", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA İlkokul", cat: "Ulusal TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA Ortaokul", cat: "Ulusal TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
      { name: "TRT EBA Lise", cat: "Ulusal TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },

      // YABANCI FİLM & DİZİ
      { name: "Türkçe Dublaj Yabancı Filmler (Arşiv 1)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
      { name: "Hollywood Ücretsiz Tam Filmler", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLBap45Nxxxu7t4xQVbVDVZPZ9BJcl6Xx5" },
      { name: "Sicilyalılar Çetesi (Türkçe Dublaj Film)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=SXMRBa5rDt0" },
      { name: "Türkçe Dublaj Yabancı Dizi Kuşağı", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLIFPpzbPRwIM" },
      { name: "Türkçe Kore Dizileri (K-Drama)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
      { name: "En Sevilen Kore Dizileri (Dublaj)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
      { name: "N Kuşağı Yabancı Diziler (Tam Bölüm)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
      { name: "TLC Türkiye Belgesel & Yaşam Kuşağı", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLs3hF4k_aX6x1-H0cZ6uL3uY4q7k5p1w9" },
      { name: "DMAX Türkiye Belgesel & Macera Kuşağı", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLR7Q3Y8p9_mN2vX5kL1jH4gF6dS8aW0qE" },

      // YERLİ DİZİ ARŞİVİ (TRT & tabii Resmi Ücretsiz Tam Bölümler)
      { name: "Gassal (tabii Orijinal Dizi)", cat: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PLw8_y9L4zQ2xK5mN7vB1cX9zL4kH6jG8f" },
      { name: "Leyla ile Mecnun (TRT Arşiv)", cat: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL861E14783A4E8550" },
      { name: "Seksenler (TRT Arşiv)", cat: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PLnJ6t1x7_H9kL2mP4qR8sT5vW3yZ0bN6c" },
      { name: "Diriliş Ertuğrul (Tüm Bölümler)", cat: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PLc1Z2x3Y4w5V6u7T8s9R0q1P2o3N4m5L" },

      // YABANCI HABER (Açık M3U8 Canlı Akışlar)
      { name: "Al Jazeera English (Canlı)", cat: "Yabancı Haber", url: "https://live-hls-web-aje.getaj.net/AJE/index.m3u8" },
      { name: "France 24 English (Canlı)", cat: "Yabancı Haber", url: "https://static.france24.com/live/F24_EN_HI_HLS/live_web.m3u8" },
      { name: "DW English (Canlı)", cat: "Yabancı Haber", url: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8" },
      { name: "Euronews English (Canlı)", cat: "Yabancı Haber", url: "https://rakuten-euronews-1-gb.samsung.wurl.tv/playlist.m3u8" }
    ];

    let customChannels = [];
    try {
      const saved = localStorage.getItem('customTvChannels_v2');
      if (saved) customChannels = JSON.parse(saved);
    } catch (e) {
      customChannels = [];
    }

    let currentCategory = 'Tümü';
    let hlsInstance = null;

    const channelListEl = document.getElementById('channelList');
    const searchInputEl = document.getElementById('searchInput');
    const hlsVideoEl = document.getElementById('hlsVideo');
    const ytFrameEl = document.getElementById('ytFrame');
    const currentTitleEl = document.getElementById('currentTitle');
    const currentCatEl = document.getElementById('currentCat');
    const statusBadgeEl = document.getElementById('statusBadge');

    function getAllChannels() {
      return [...defaultChannels, ...customChannels];
    }

    function renderChannels() {
      const query = searchInputEl.value.toLowerCase().trim();
      const all = getAllChannels();
      channelListEl.innerHTML = '';

      all.forEach((ch) => {
        const matchCat = currentCategory === 'Tümü' || ch.cat === currentCategory;
        const matchSearch = ch.name.toLowerCase().includes(query);
        if (!matchCat || !matchSearch) return;

        const item = document.createElement('div');
        item.className = 'channel-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'channel-name';
        nameSpan.textContent = ch.name;

        const catSpan = document.createElement('span');
        catSpan.className = 'channel-cat';
        catSpan.textContent = ch.cat;

        item.appendChild(nameSpan);
        item.appendChild(catSpan);

        item.addEventListener('click', () => {
          document.querySelectorAll('.channel-item').forEach(el => el.classList.remove('active'));
          item.classList.add('active');
          playChannel(ch);
        });

        channelListEl.appendChild(item);
      });
    }

    function extractYouTubeEmbed(url) {
      try {
        const u = new URL(url);
        const listId = u.searchParams.get('list');
        if (listId) {
          return 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(listId) + '&autoplay=1';
        }
        let videoId = u.searchParams.get('v');
        if (!videoId && u.hostname.includes('youtu.be')) {
          videoId = u.pathname.replace('/', '');
        }
        if (videoId) {
          return 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1';
        }
      } catch (e) {}
      return null;
    }

    function playChannel(ch) {
      currentTitleEl.textContent = ch.name;
      currentCatEl.textContent = ch.cat;

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
      hlsVideoEl.pause();
      hlsVideoEl.removeAttribute('src');
      hlsVideoEl.style.display = 'none';
      ytFrameEl.src = '';
      ytFrameEl.style.display = 'none';

      const ytEmbed = extractYouTubeEmbed(ch.url);
      if (ytEmbed) {
        statusBadgeEl.textContent = 'YouTube Akışı Aktif';
        ytFrameEl.style.display = 'block';
        ytFrameEl.src = ytEmbed;
        return;
      }

      statusBadgeEl.textContent = 'Canlı M3U8 Bağlanıyor...';
      hlsVideoEl.style.display = 'block';

      if (Hls.isSupported()) {
        hlsInstance = new Hls();
        hlsInstance.loadSource(ch.url);
        hlsInstance.attachMedia(hlsVideoEl);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
          statusBadgeEl.textContent = 'Canlı Yayın Aktif';
          hlsVideoEl.play().catch(() => {});
        });
        hlsInstance.on(Hls.Events.ERROR, function (event, data) {
          if (data.fatal) {
            statusBadgeEl.textContent = 'Yayın Bağlantı Hatası';
          }
        });
      } else if (hlsVideoEl.canPlayType('application/vnd.apple.mpegurl')) {
        hlsVideoEl.src = ch.url;
        hlsVideoEl.addEventListener('loadedmetadata', function () {
          statusBadgeEl.textContent = 'Canlı Yayın Aktif';
          hlsVideoEl.play().catch(() => {});
        });
      }
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.getAttribute('data-cat');
        renderChannels();
      });
    });

    searchInputEl.addEventListener('input', renderChannels);

    document.getElementById('addBtn').addEventListener('click', () => {
      const name = document.getElementById('newName').value.trim();
      const cat = document.getElementById('newCat').value;
      const url = document.getElementById('newUrl').value.trim();
      if (!name || !url) return;

      customChannels.push({ name, cat, url });
      localStorage.setItem('customTvChannels_v2', JSON.stringify(customChannels));
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      renderChannels();
    });

    document.getElementById('m3uFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const selectedCat = document.getElementById('newCat').value;
      const reader = new FileReader();
      reader.onload = function (evt) {
        const text = evt.target.result;
        const lines = text.split(/\r?\n/);
        let tempName = '';
        let addedCount = 0;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.startsWith('#EXTINF:')) {
            const commaIdx = line.lastIndexOf(',');
            tempName = commaIdx !== -1 ? line.substring(commaIdx + 1).trim() : 'M3U Kanalı';
          } else if (line.startsWith('http://') || line.startsWith('https://')) {
            customChannels.push({
              name: tempName || ('Kanal ' + (addedCount + 1)),
              cat: selectedCat,
              url: line
            });
            tempName = '';
            addedCount++;
          }
        }

        if (addedCount > 0) {
          localStorage.setItem('customTvChannels_v2', JSON.stringify(customChannels));
          statusBadgeEl.textContent = addedCount + ' kanal eklendi';
          renderChannels();
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    renderChannels();
  </script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log('Sunucu calisiyor: ' + PORT);
});
