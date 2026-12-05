const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV, Yabancı Sinema & Dizi Platformu</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0b0f19; color: #e2e8f0; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background: #111827; padding: 12px 20px; border-bottom: 1px solid #1f2937; display: flex; justify-content: space-between; align-items: center; }
    header h1 { font-size: 1.2rem; color: #38bdf8; }
    .status-badge { font-size: 0.85rem; background: #1e293b; padding: 5px 12px; border-radius: 20px; color: #94a3b8; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 360px; background: #111827; border-right: 1px solid #1f2937; display: flex; flex-direction: column; }
    .tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 10px; background: #0f172a; border-bottom: 1px solid #1f2937; }
    .tab-btn { flex: 1 1 45%; padding: 8px 6px; background: #1e293b; color: #cbd5e1; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600; transition: 0.2s; }
    .tab-btn.active, .tab-btn:hover { background: #0284c7; color: #fff; }
    .search-box { padding: 10px; border-bottom: 1px solid #1f2937; }
    .search-box input { width: 100%; padding: 8px 12px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #fff; outline: none; }
    .channel-list { flex: 1; overflow-y: auto; padding: 8px; }
    .channel-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; margin-bottom: 6px; background: #1e293b; border-radius: 8px; cursor: pointer; transition: 0.2s; border: 1px solid transparent; }
    .channel-item:hover { background: #263349; border-color: #38bdf8; }
    .channel-item.active { background: #0369a1; border-color: #38bdf8; }
    .channel-name { font-size: 0.9rem; font-weight: 500; color: #f8fafc; }
    .channel-badge { font-size: 0.7rem; padding: 2px 6px; border-radius: 4px; background: #0f172a; color: #38bdf8; margin-left: 8px; white-space: nowrap; }
    .add-panel { padding: 10px; background: #0f172a; border-top: 1px solid #1f2937; display: flex; flex-direction: column; gap: 6px; }
    .add-panel input, .add-panel select { padding: 7px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #fff; font-size: 0.82rem; }
    .add-btn { padding: 8px; background: #10b981; color: #fff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
    .add-btn:hover { background: #059669; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    .player-wrapper { flex: 1; position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
    video, iframe { width: 100%; height: 100%; border: none; background: #000; }
    .now-playing { padding: 12px 20px; background: #111827; border-top: 1px solid #1f2937; display: flex; justify-content: space-between; align-items: center; }
    .now-playing h2 { font-size: 1rem; color: #f8fafc; }
    .error-banner { position: absolute; top: 15px; left: 50%; transform: translateX(-50%); background: rgba(220, 38, 38, 0.9); color: #fff; padding: 8px 16px; border-radius: 6px; font-size: 0.85rem; display: none; z-index: 10; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 50%; }
      .player-area { height: 50%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV &amp; Sinema Merkezi</h1>
    <span class="status-badge" id="statusBadge">Hazır</span>
  </header>

  <div class="main-container">
    <aside class="sidebar">
      <div class="tabs" id="categoryTabs">
        <button class="tab-btn active" data-cat="all">Tümü</button>
        <button class="tab-btn" data-cat="Ulusal TV">Ulusal TV</button>
        <button class="tab-btn" data-cat="Yabancı Film & Dizi">Yabancı Film &amp; Dizi</button>
        <button class="tab-btn" data-cat="Yerli Dizi Arşivi">Yerli Dizi Arşivi</button>
        <button class="tab-btn" data-cat="Yabancı Haber">Yabancı Haber</button>
      </div>

      <div class="search-box">
        <input type="text" id="searchInput" placeholder="Kanal, dizi veya film ara...">
      </div>

      <div class="channel-list" id="channelList"></div>

      <div class="add-panel">
        <input type="text" id="customName" placeholder="Kanal / Dizi / Film Adı">
        <select id="customCat">
          <option value="Yabancı Film & Dizi">Yabancı Film &amp; Dizi</option>
          <option value="Ulusal TV">Ulusal TV</option>
          <option value="Yerli Dizi Arşivi">Yerli Dizi Arşivi</option>
          <option value="Yabancı Haber">Yabancı Haber</option>
        </select>
        <input type="text" id="customUrl" placeholder="M3U8 veya YouTube Video/Playlist Linki">
        <button class="add-btn" id="addCustomBtn">+ Tek Ekle</button>
      </div>
    </aside>

    <main class="player-area">
      <div class="error-banner" id="errorBanner">Yayın yüklenirken sorun oluştu.</div>
      <div class="player-wrapper" id="playerWrapper">
        <video id="videoPlayer" controls autoplay playsinline></video>
      </div>
      <div class="now-playing">
        <h2 id="currentTitle">Kanal Seçiniz</h2>
        <span class="status-badge" id="currentCatBadge">-</span>
      </div>
    </main>
  </div>

  <script>
    const defaultChannels = [
      // Ulusal TV
      { name: "TRT 1 Canlı", category: "Ulusal TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Haber Canlı", category: "Ulusal TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Belgesel Canlı", category: "Ulusal TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Spor Canlı", category: "Ulusal TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
      { name: "TRT Çocuk Canlı", category: "Ulusal TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
      { name: "Habertürk TV Canlı", category: "Ulusal TV", url: "https://www.youtube.com/watch?v=RNVNlJSUFoE" },
      { name: "NTV Canlı", category: "Ulusal TV", url: "https://www.youtube.com/watch?v=pQpFebyKU9M" },
      { name: "CNN Türk Canlı", category: "Ulusal TV", url: "https://www.youtube.com/watch?v=6N8_qy2PfB0" },
      { name: "Halk TV Canlı", category: "Ulusal TV", url: "https://www.youtube.com/watch?v=ZSWPj9szKb8" },
      { name: "Sözcü TV Canlı", category: "Ulusal TV", url: "https://www.youtube.com/watch?v=ztmY_cjspi0" },

      // Yabancı Film & Dizi (Türkçe Dublaj Kuşakları & 7/24 Canlı)
      { name: "Türkçe Dublaj Yabancı Filmler (Arşiv)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
      { name: "Sicilyalılar Çetesi (Türkçe Dublaj Film)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=SXMRBa5rDt0" },
      { name: "Türkçe Dublaj Kore Dizileri (K-Drama)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
      { name: "En Sevilen Kore Dizileri (Türkçe Dublaj)", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
      { name: "N Kuşağı Yabancı Dizi Bölümleri", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
      { name: "Hollywood Ücretsiz Tam Filmler", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLBap45Nxxxu7t4xQVbVDVZPZ9BJcl6Xx5" },
      { name: "DMAX Türkiye Canlı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=e490B5-b8fQ" },
      { name: "TLC Türkiye Canlı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=6xR3xP0M2cM" },
      { name: "Mr. Bean 7/24 Canlı Dizi Kuşağı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=tS5lM9G4w9E" },
      { name: "Kitchen Nightmares 7/24 Canlı", category: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=yA87A_C9d0g" },

      // Yerli Dizi Arşivi & tabii
      { name: "tabii Resmi Diziler & İlk Bölümler", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL_1B78R1c4hN3pW7w9Q3k5v8L9z2X4m6N" },
      { name: "Leyla ile Mecnun (TRT Arşiv)", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL24397E03A043866B" },
      { name: "Behzat Ç. (Tam Bölümler)", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL31B6C3E1E6B7B5A5" },
      { name: "Ezel (Tüm Bölümler)", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL17A74C1B88E461F4" },
      { name: "Kurtlar Vadisi (İlk 97 Bölüm)", category: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL29D628695B8220B0" },

      // Yabancı Haber
      { name: "Al Jazeera English Canlı", category: "Yabancı Haber", url: "https://live-hls-web-aje.getaj.net/AJE/index.m3u8" },
      { name: "DW News English Canlı", category: "Yabancı Haber", url: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8" },
      { name: "France 24 English Canlı", category: "Yabancı Haber", url: "https://stream.france24.com/hls/live/2037218/F24_EN_HI_HLS/master.m3u8" },
      { name: "Sky News Canlı", category: "Yabancı Haber", url: "https://www.youtube.com/watch?v=9Auq9mYxFEE" },
      { name: "Euronews English Canlı", category: "Yabancı Haber", url: "https://www.youtube.com/watch?v=pykpO5kQJ98" }
    ];

    let savedChannels = [];
    try {
      const raw = localStorage.getItem('custom_tv_channels_v2');
      if (raw) savedChannels = JSON.parse(raw);
    } catch (e) {}

    let allChannels = [...defaultChannels, ...savedChannels];
    let activeCategory = 'all';
    let hlsInstance = null;

    const channelListEl = document.getElementById('channelList');
    const searchInputEl = document.getElementById('searchInput');
    const playerWrapperEl = document.getElementById('playerWrapper');
    const currentTitleEl = document.getElementById('currentTitle');
    const currentCatBadgeEl = document.getElementById('currentCatBadge');
    const statusBadgeEl = document.getElementById('statusBadge');
    const errorBannerEl = document.getElementById('errorBanner');

    function renderChannels() {
      const query = searchInputEl.value.toLowerCase().trim();
      channelListEl.innerHTML = '';

      const filtered = allChannels.filter(ch => {
        const matchesCat = activeCategory === 'all' || ch.category === activeCategory;
        const matchesQuery = ch.name.toLowerCase().includes(query);
        return matchesCat && matchesQuery;
      });

      filtered.forEach(ch => {
        const div = document.createElement('div');
        div.className = 'channel-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'channel-name';
        nameSpan.textContent = ch.name;

        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'channel-badge';
        badgeSpan.textContent = ch.category;

        div.appendChild(nameSpan);
        div.appendChild(badgeSpan);

        div.addEventListener('click', () => {
          document.querySelectorAll('.channel-item').forEach(el => el.classList.remove('active'));
          div.classList.add('active');
          playChannel(ch);
        });

        channelListEl.appendChild(div);
      });
    }

    function parseYouTubeEmbed(url) {
      try {
        const u = new URL(url);
        const listId = u.searchParams.get('list');
        if (listId) {
          return 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(listId) + '&autoplay=1';
        }
        if (u.hostname.includes('youtu.be')) {
          const vid = u.pathname.replace('/', '');
          if (vid) return 'https://www.youtube.com/embed/' + encodeURIComponent(vid) + '?autoplay=1';
        }
        if (u.hostname.includes('youtube.com')) {
          const vid = u.searchParams.get('v');
          if (vid) return 'https://www.youtube.com/embed/' + encodeURIComponent(vid) + '?autoplay=1';
          if (u.pathname.startsWith('/live/')) {
            const liveId = u.pathname.split('/live/')[1];
            if (liveId) return 'https://www.youtube.com/embed/' + encodeURIComponent(liveId) + '?autoplay=1';
          }
        }
      } catch (e) {}
      return null;
    }

    function playChannel(ch) {
      errorBannerEl.style.display = 'none';
      currentTitleEl.textContent = ch.name;
      currentCatBadgeEl.textContent = ch.category;
      statusBadgeEl.textContent = 'Yükleniyor...';

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      const ytEmbed = parseYouTubeEmbed(ch.url);
      if (ytEmbed) {
        playerWrapperEl.innerHTML = '';
        const iframe = document.createElement('iframe');
        iframe.src = ytEmbed;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        playerWrapperEl.appendChild(iframe);
        statusBadgeEl.textContent = 'YouTube Akışı Aktif';
        return;
      }

      playerWrapperEl.innerHTML = '';
      const video = document.createElement('video');
      video.id = 'videoPlayer';
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      playerWrapperEl.appendChild(video);

      if (Hls.isSupported() && ch.url.includes('.m3u8')) {
        hlsInstance = new Hls();
        hlsInstance.loadSource(ch.url);
        hlsInstance.attachMedia(video);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(() => {});
          statusBadgeEl.textContent = 'Canlı Yayın (HLS)';
        });
        hlsInstance.on(Hls.Events.ERROR, function (event, data) {
          if (data.fatal) {
            errorBannerEl.style.display = 'block';
            statusBadgeEl.textContent = 'Bağlantı Hatası';
          }
        });
      } else {
        video.src = ch.url;
        video.play().catch(() => {});
        statusBadgeEl.textContent = 'Doğrudan Akış';
      }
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

    document.getElementById('addCustomBtn').addEventListener('click', () => {
      const name = document.getElementById('customName').value.trim();
      const category = document.getElementById('customCat').value;
      const url = document.getElementById('customUrl').value.trim();
      if (!name || !url) return;

      const newCh = { name, category, url };
      savedChannels.push(newCh);
      allChannels.push(newCh);
      try {
        localStorage.setItem('custom_tv_channels_v2', JSON.stringify(savedChannels));
      } catch (e) {}

      document.getElementById('customName').value = '';
      document.getElementById('customUrl').value = '';
      renderChannels();
      playChannel(newCh);
    });

    renderChannels();
  </script>
</body>
</html>`;

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(htmlContent);
});

app.listen(PORT, () => {
  console.log('Sunucu calisiyor: http://localhost:' + PORT);
});
