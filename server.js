const http = require('http');

const PORT = process.env.PORT || 3000;

const initialChannels = [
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
  { name: "Yabancı Filmler (Türkçe Dublaj)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW" },
  { name: "Sicilyalılar Çetesi (Türkçe Dublaj)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/watch?v=SXMRBa5rDt0" },
  { name: "Hollywood Ücretsiz Tam Filmler", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLBap45Nxxxu7t4xQVbVDVZPZ9BJcl6Xx5" },
  { name: "En Sevilen Kore Dizileri (Türkçe Dublaj)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal" },
  { name: "Türkçe Dublaj Kore Dizileri Kuşağı", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM" },
  { name: "N Kuşağı Yabancı Diziler (Tam Bölüm)", cat: "Yabancı Film & Dizi", url: "https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I" },
  { name: "Film Detective Canlı Sinema", cat: "Yabancı Film & Dizi", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" },
  { name: "TRT Dizi Arşivi", cat: "Yerli Dizi Arşivi", url: "https://www.youtube.com/playlist?list=PL5L511234567890" },
  { name: "Al Jazeera English", cat: "Yabancı Haber", url: "https://live-hls-web-aje.getaj.net/AJE/index.m3u8" },
  { name: "DW News English", cat: "Yabancı Haber", url: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8" },
  { name: "France 24 English", cat: "Yabancı Haber", url: "https://amg00106-france24-france24-samsunguk-qvpp8.amagi.tv/playlist/amg00106-france24-france24-samsunguk/playlist.m3u8" }
];

const htmlTemplate = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Canlı TV & Sinema Merkezi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body { background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    header { background: #1e293b; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; }
    header h1 { font-size: 1.2rem; color: #38bdf8; }
    .status-badge { background: #334155; color: #94a3b8; padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 340px; background: #1e293b; border-right: 1px solid #334155; display: flex; flex-direction: column; padding: 12px; gap: 10px; }
    .categories { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .cat-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; padding: 8px; border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: 0.2s; }
    .cat-btn.active { background: #0284c7; color: #fff; border-color: #0284c7; font-weight: bold; }
    .cat-btn.full-width { grid-column: span 2; }
    #searchInput { width: 100%; padding: 9px 12px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 0.9rem; }
    .channel-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
    .channel-item { background: #0f172a; border: 1px solid #334155; padding: 10px 12px; border-radius: 6px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: 0.15s; }
    .channel-item:hover { border-color: #38bdf8; }
    .channel-item.active { background: #0369a1; border-color: #38bdf8; }
    .channel-name { font-size: 0.9rem; font-weight: 500; }
    .channel-tag { font-size: 0.7rem; background: #1e293b; color: #38bdf8; padding: 2px 6px; border-radius: 4px; border: 1px solid #334155; }
    .add-panel { background: #0f172a; padding: 10px; border-radius: 8px; border: 1px solid #334155; display: flex; flex-direction: column; gap: 6px; }
    .add-panel input, .add-panel select { padding: 7px 10px; border-radius: 5px; border: 1px solid #334155; background: #1e293b; color: #fff; font-size: 0.8rem; }
    .btn-row { display: flex; gap: 6px; }
    .btn-add { flex: 1; background: #10b981; color: #fff; border: none; padding: 8px; border-radius: 5px; font-weight: bold; cursor: pointer; font-size: 0.85rem; }
    .btn-m3u { flex: 1; background: #3b82f6; color: #fff; border: none; padding: 8px; border-radius: 5px; font-weight: bold; cursor: pointer; font-size: 0.85rem; }
    .player-area { flex: 1; display: flex; flex-direction: column; background: #020617; }
    .video-wrapper { flex: 1; position: relative; display: flex; align-items: center; justify-content: center; background: #000; }
    video, iframe { width: 100%; height: 100%; border: none; }
    .hidden { display: none !important; }
    .now-playing { background: #1e293b; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; }
    .now-title { font-size: 1rem; font-weight: bold; color: #f8fafc; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 55%; border-right: none; border-top: 1px solid #334155; }
      .player-area { height: 45%; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Canlı TV & Sinema Merkezi</h1>
    <span class="status-badge" id="statusBadge">Hazır</span>
  </header>
  <div class="main-container">
    <aside class="sidebar">
      <div class="categories">
        <button class="cat-btn active" data-cat="Tümü">Tümü</button>
        <button class="cat-btn" data-cat="Ulusal TV">Ulusal TV</button>
        <button class="cat-btn" data-cat="Yabancı Film & Dizi">Yabancı Film & Dizi</button>
        <button class="cat-btn" data-cat="Yerli Dizi Arşivi">Yerli Dizi Arşivi</button>
        <button class="cat-btn full-width" data-cat="Yabancı Haber">Yabancı Haber</button>
      </div>
      <input type="text" id="searchInput" placeholder="Kanal, dizi veya film ara...">
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <input type="text" id="newName" placeholder="Kanal / Dizi / Film Adı">
        <select id="newCat">
          <option value="Ulusal TV">Ulusal TV</option>
          <option value="Yabancı Film & Dizi">Yabancı Film & Dizi</option>
          <option value="Yerli Dizi Arşivi">Yerli Dizi Arşivi</option>
          <option value="Yabancı Haber">Yabancı Haber</option>
        </select>
        <input type="text" id="newUrl" placeholder="M3U8 veya YouTube Video/Playlist Linki">
        <div class="btn-row">
          <button class="btn-add" id="addBtn">+ Tek Ekle</button>
          <button class="btn-m3u" id="m3uBtn">M3U Dosya Yükle</button>
          <input type="file" id="m3uFile" accept=".m3u,.m3u8,.txt" class="hidden">
        </div>
      </div>
    </aside>
    <main class="player-area">
      <div class="video-wrapper">
        <video id="hlsPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
      </div>
      <div class="now-playing">
        <span class="now-title" id="nowTitle">Kanal Seçiniz</span>
        <span class="status-badge" id="nowCat">Kategori</span>
      </div>
    </main>
  </div>

  <script>
    const DEFAULT_CHANNELS = __CHANNELS_JSON__;
    let channels = [];
    let currentCat = "Tümü";
    let activeUrl = "";
    let hlsInstance = null;

    function loadChannels() {
      try {
        const saved = localStorage.getItem("tv_custom_channels_v2");
        const custom = saved ? JSON.parse(saved) : [];
        channels = DEFAULT_CHANNELS.concat(custom);
      } catch (e) {
        channels = DEFAULT_CHANNELS.slice();
      }
    }

    function saveCustomChannel(ch) {
      try {
        const saved = localStorage.getItem("tv_custom_channels_v2");
        const custom = saved ? JSON.parse(saved) : [];
        custom.push(ch);
        localStorage.setItem("tv_custom_channels_v2", JSON.stringify(custom));
      } catch (e) {}
    }

    function renderList() {
      const listEl = document.getElementById("channelList");
      const query = document.getElementById("searchInput").value.toLowerCase().trim();
      listEl.innerHTML = "";

      const filtered = channels.filter(function(ch) {
        const matchCat = currentCat === "Tümü" || ch.cat === currentCat;
        const matchQuery = ch.name.toLowerCase().includes(query);
        return matchCat && matchQuery;
      });

      filtered.forEach(function(ch) {
        const item = document.createElement("div");
        item.className = "channel-item" + (ch.url === activeUrl ? " active" : "");

        const nameSpan = document.createElement("span");
        nameSpan.className = "channel-name";
        nameSpan.textContent = ch.name;

        const tagSpan = document.createElement("span");
        tagSpan.className = "channel-tag";
        tagSpan.textContent = ch.cat;

        item.appendChild(nameSpan);
        item.appendChild(tagSpan);

        item.onclick = function() { playChannel(ch); };
        listEl.appendChild(item);
      });
    }

    function getYouTubeEmbed(url) {
      if (url.includes("list=")) {
        const match = url.match(/[?&]list=([^&]+)/);
        if (match) return "https://www.youtube.com/embed/videoseries?list=" + match[1] + "&autoplay=1";
      }
      const vidMatch = url.match(/(?:v=|youtu\.be\/|embed\/)([^?&]+)/);
      if (vidMatch) return "https://www.youtube.com/embed/" + vidMatch[1] + "?autoplay=1";
      return null;
    }

    function playChannel(ch) {
      activeUrl = ch.url;
      document.getElementById("nowTitle").textContent = ch.name;
      document.getElementById("nowCat").textContent = ch.cat;
      const status = document.getElementById("statusBadge");
      const videoEl = document.getElementById("hlsPlayer");
      const ytEl = document.getElementById("ytPlayer");

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      const ytEmbed = getYouTubeEmbed(ch.url);
      if (ytEmbed) {
        videoEl.pause();
        videoEl.classList.add("hidden");
        ytEl.classList.remove("hidden");
        ytEl.src = ytEmbed;
        status.textContent = "YouTube Akışı Aktif";
      } else {
        ytEl.src = "";
        ytEl.classList.add("hidden");
        videoEl.classList.remove("hidden");
        status.textContent = "Canlı Yayın Bağlanıyor...";

        if (typeof Hls !== "undefined" && Hls.isSupported()) {
          hlsInstance = new Hls();
          hlsInstance.loadSource(ch.url);
          hlsInstance.attachMedia(videoEl);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, function() {
            videoEl.play().catch(function() {});
            status.textContent = "Canlı Yayın Aktif";
          });
          hlsInstance.on(Hls.Events.ERROR, function(event, data) {
            if (data.fatal) status.textContent = "Yayın Hatası / Bölge Engeli";
          });
        } else if (videoEl.canPlayType("application/vnd.apple.mpegurl")) {
          videoEl.src = ch.url;
          videoEl.play().catch(function() {});
          status.textContent = "Canlı Yayın Aktif";
        }
      }
      renderList();
    }

    document.querySelectorAll(".cat-btn").forEach(function(btn) {
      btn.onclick = function() {
        document.querySelectorAll(".cat-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentCat = btn.getAttribute("data-cat");
        renderList();
      };
    });

    document.getElementById("searchInput").oninput = renderList;

    document.getElementById("addBtn").onclick = function() {
      const name = document.getElementById("newName").value.trim();
      const cat = document.getElementById("newCat").value;
      const url = document.getElementById("newUrl").value.trim();
      if (!name || !url) return;
      const newCh = { name: name, cat: cat, url: url };
      channels.push(newCh);
      saveCustomChannel(newCh);
      document.getElementById("newName").value = "";
      document.getElementById("newUrl").value = "";
      renderList();
    };

    document.getElementById("m3uBtn").onclick = function() {
      document.getElementById("m3uFile").click();
    };

    document.getElementById("m3uFile").onchange = function(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        const lines = evt.target.result.split(/\r?\n/);
        const cat = document.getElementById("newCat").value;
        let currentTitle = "";
        let addedCount = 0;

        lines.forEach(function(line) {
          const trimmed = line.trim();
          if (trimmed.startsWith("#EXTINF:")) {
            const parts = trimmed.split(",");
            currentTitle = parts[parts.length - 1].trim() || "İsimsiz Kanal";
          } else if (trimmed.startsWith("http")) {
            const ch = { name: currentTitle || "M3U Kanalı", cat: cat, url: trimmed };
            channels.push(ch);
            saveCustomChannel(ch);
            currentTitle = "";
            addedCount++;
          }
        });
        renderList();
        document.getElementById("statusBadge").textContent = addedCount + " Kanal Eklendi";
      };
      reader.readAsText(file);
    };

    loadChannels();
    renderList();
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const finalHtml = htmlTemplate.replace("__CHANNELS_JSON__", JSON.stringify(initialChannels));
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(finalHtml);
});

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
