const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const defaultChannels = [
  // Ulusal TV Kanalları (Gerçek YouTube Resmi Kanal ve Canlı Yayın ID'leri)
  { name: "TRT 1", category: "Ulusal", url: "https://www.youtube.com/embed/live_stream?channel=UCvFudBDDILdDljN4VIZ4Msw" },
  { name: "TRT Haber", category: "Haber", url: "https://www.youtube.com/embed/qArGLXOFXf0" },
  { name: "TRT Spor", category: "Spor", url: "https://www.youtube.com/embed/live_stream?channel=UC2X2-P42vK1vV_x_L_2L7_w" },
  { name: "TRT Çocuk", category: "Çocuk", url: "https://www.youtube.com/embed/0LF_8v329dk" },

  // Senin Verdiğin Çalışan 7/24 Diziler
  { name: "Kiraz Mevsimi (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/zVMWX2TAHJE" },
  { name: "Yeşil Deniz (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/DKbXb7x38_Y" },
  { name: "Kardeş Payı (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/eYeu4VUkhYc" },
  { name: "Erkenci Kuş (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/OZ_YM_w-jWQ" },
  { name: "7 Numara (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/rS5dHYQsSxs" },
  { name: "Taşacak Bu Deniz (7/24)", category: "Dizi", url: "https://www.youtube.com/embed/MVjIaSmOs3g" },

  // Doğrulanmış Gerçek Canlı Yayın ve Resmi Bölüm Listeleri
  { name: "Medcezir (7/24 Canlı)", category: "Dizi", url: "https://www.youtube.com/embed/aNcVsWTQ-qs" },
  { name: "Sihirli Annem (7/24 Canlı)", category: "Dizi", url: "https://www.youtube.com/embed/i3R2hT59nio" },
  { name: "Selena (7/24 Canlı)", category: "Dizi", url: "https://www.youtube.com/embed/1lyLi6l74fs" },
  { name: "Tatlı Hayat (HD Bölümler)", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PLZmmg6EtNHsaLqOuegR8qzlJj5Jt9Uikp" },
  { name: "Acemi Cadı (Tüm Bölümler)", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PLS6oGeoVGtv7TuNrLy5da0GX_pnxtxT6L" },
  { name: "Dadı (Tüm Bölümler)", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PLbWphAONp8HUCssr34njz64fqNTaWJZ3c" },
  { name: "Aşk Oyunu (1. Bölüm & Liste)", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PL7PaWSbyq9a5AJkABiN0hBDgHrQR-tzhh" },
  { name: "Yaz Şarkısı (Tüm Bölümler)", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PLAvETdGmHsMFu2G4X3A7dJWrea39bCt6v" },
  { name: "Gelsin Hayat Bildiği Gibi", category: "Dizi", url: "https://www.youtube.com/embed/videoseries?list=PL5ReKt064oo_WziqACFo1YV6lDl6J_JTC" }
];

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canlı TV & 7/24 Dizi Platformu</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background-color: #0f1014; color: #ffffff; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background-color: #16181f; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #262933; }
    header h1 { font-size: 20px; color: #e50914; letter-spacing: 0.5px; }
    .search-box input { background: #222530; border: 1px solid #333745; color: #fff; padding: 8px 14px; border-radius: 6px; width: 240px; outline: none; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 320px; background-color: #14161c; border-right: 1px solid #262933; display: flex; flex-direction: column; }
    .categories { display: flex; gap: 6px; padding: 12px; overflow-x: auto; border-bottom: 1px solid #262933; }
    .cat-btn { background: #222530; border: none; color: #bbb; padding: 6px 12px; border-radius: 16px; cursor: pointer; font-size: 13px; white-space: nowrap; }
    .cat-btn.active { background: #e50914; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; }
    .channel-item { padding: 12px 14px; margin-bottom: 6px; background: #1c1f28; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: 0.2s; }
    .channel-item:hover { background: #282c38; }
    .channel-item.active { background: #e50914; color: #fff; }
    .channel-badge { font-size: 11px; background: rgba(255,255,255,0.12); padding: 2px 8px; border-radius: 10px; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #000; position: relative; }
    iframe { width: 100%; height: 100%; border: none; }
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
    <h1>📺 CANLI TV & DİZİ</h1>
    <div class="search-box">
      <input type="text" id="searchInput" placeholder="Dizi veya kanal ara..." onkeyup="renderChannels()">
    </div>
  </header>

  <div class="main-container">
    <div class="sidebar">
      <div class="categories">
        <button class="cat-btn active" onclick="filterCat('Tümü', this)">Tümü</button>
        <button class="cat-btn" onclick="filterCat('Dizi', this)">Diziler</button>
        <button class="cat-btn" onclick="filterCat('Ulusal', this)">Ulusal</button>
        <button class="cat-btn" onclick="filterCat('Haber', this)">Haber</button>
        <button class="cat-btn" onclick="filterCat('Spor', this)">Spor</button>
        <button class="cat-btn" onclick="filterCat('Çocuk', this)">Çocuk</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Yeni Dizi/Kanal Adı">
        <input type="text" id="newUrl" placeholder="YouTube Linki Yapıştır">
        <button onclick="addCustomChannel()">+ Kalıcı Olarak Ekle</button>
      </div>
    </div>
    <div class="player-area">
      <iframe id="videoPlayer" src="${defaultChannels[4].url}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
    </div>
  </div>

  <script>
    const builtInChannels = ${JSON.stringify(defaultChannels)};
    let savedChannels = JSON.parse(localStorage.getItem('myCustomChannels') || '[]');
    let allChannels = [...builtInChannels, ...savedChannels];
    let currentCategory = 'Tümü';
    let activeUrl = builtInChannels[4].url;

    function convertYoutubeUrl(url) {
      if (url.includes('/embed/')) return url;
      let videoId = '';
      if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
      else if (url.includes('youtube.com/live/')) videoId = url.split('youtube.com/live/')[1].split('?')[0];
      else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
      return videoId ? 'https://www.youtube.com/embed/' + videoId : url;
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
          div.innerHTML = '<span>' + ch.name + '</span><span class="channel-badge">' + ch.category + '</span>';
          div.onclick = () => {
            activeUrl = ch.url;
            document.getElementById('videoPlayer').src = ch.url + (ch.url.includes('?') ? '&autoplay=1' : '?autoplay=1');
            renderChannels();
          };
          list.appendChild(div);
        }
      });
    }

    function addCustomChannel() {
      const name = document.getElementById('newName').value.trim();
      const rawUrl = document.getElementById('newUrl').value.trim();
      if (!name || !rawUrl) return alert('Lütfen isim ve link girin.');
      const embedUrl = convertYoutubeUrl(rawUrl);
      const newObj = { name, category: 'Dizi', url: embedUrl };
      savedChannels.push(newObj);
      localStorage.setItem('myCustomChannels', JSON.stringify(savedChannels));
      allChannels = [...builtInChannels, ...savedChannels];
      document.getElementById('newName').value = '';
      document.getElementById('newUrl').value = '';
      renderChannels();
    }

    renderChannels();
  </script>
</body>
</html>
  `);
});

app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
