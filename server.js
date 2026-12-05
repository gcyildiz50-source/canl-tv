const express = require('express');
const http = require('http');
const https = require('https');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// CORS & Guvenlik Basliklari
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Canli M3U8 ve HLS Proxy (CORS ve Referer engellerini asmak icin)
app.get('/proxy', (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('URL parametresi gerekli.');

  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
  } catch (e) {
    return res.status(400).send('Gecersiz URL.');
  }

  const client = parsedUrl.protocol === 'https:' ? https : http;
  const options = {
    hostname: parsedUrl.hostname,
    port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
    path: parsedUrl.pathname + parsedUrl.search,
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept': '*/*',
      'Referer': parsedUrl.origin + '/',
      'Origin': parsedUrl.origin
    },
    timeout: 12000
  };

  const proxyReq = client.request(options, (proxyRes) => {
    if ([301, 302, 303, 307, 308].includes(proxyRes.statusCode) && proxyRes.headers.location) {
      const redirectUrl = new URL(proxyRes.headers.location, targetUrl).href;
      return res.redirect(`/proxy?url=${encodeURIComponent(redirectUrl)}`);
    }

    const contentType = proxyRes.headers['content-type'] || '';
    const isM3u8 = contentType.includes('mpegurl') || contentType.includes('m3u8') || parsedUrl.pathname.endsWith('.m3u8');

    if (isM3u8) {
      let body = '';
      proxyRes.setEncoding('utf8');
      proxyRes.on('data', chunk => { body += chunk; });
      proxyRes.on('end', () => {
        const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);
        const rewritten = body.split('\n').map(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) {
            if (trimmed.includes('URI="')) {
              return trimmed.replace(/URI="([^"]+)"/g, (match, uri) => {
                const absUri = new URL(uri, baseUrl).href;
                return `URI="/proxy?url=${encodeURIComponent(absUri)}"`;
              });
            }
            return line;
          }
          const absLine = new URL(trimmed, baseUrl).href;
          return `/proxy?url=${encodeURIComponent(absLine)}`;
        }).join('\n');

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.status(proxyRes.statusCode || 200).send(rewritten);
      });
    } else {
      res.setHeader('Content-Type', contentType || 'video/mp2t');
      if (proxyRes.headers['content-length']) {
        res.setHeader('Content-Length', proxyRes.headers['content-length']);
      }
      res.status(proxyRes.statusCode || 200);
      proxyRes.pipe(res);
    }
  });

  proxyReq.on('error', (err) => {
    if (!res.headersSent) res.status(502).send('Yayin baglanti hatasi: ' + err.message);
  });

  proxyReq.on('timeout', () => {
    proxyReq.destroy();
    if (!res.headersSent) res.status(504).send('Yayin zaman asimi.');
  });

  proxyReq.end();
});

// Varsayilan Kanal, Dizi ve Film Listesi
const DEFAULT_CHANNELS = [
  // --- ULUSAL KANALLAR ---
  { name: 'TRT 1', category: 'Ulusal', url: 'https://tv-trt1.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT 2', category: 'Ulusal', url: 'https://tv-trt2.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT Belgesel', category: 'Ulusal', url: 'https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT Haber', category: 'Ulusal', url: 'https://tv-trthaber.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT Spor', category: 'Ulusal', url: 'https://tv-trtspor1.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT Çocuk', category: 'Ulusal', url: 'https://tv-trtcocuk.medya.trt.com.tr/master.m3u8' },
  { name: 'TRT Türk', category: 'Ulusal', url: 'https://tv-trtturk.medya.trt.com.tr/master.m3u8' },
  { name: 'ATV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@atvturkiye/live' },
  { name: 'Show TV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@showtv/live' },
  { name: 'Star TV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@startv/live' },
  { name: 'Kanal D (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@kanald/live' },
  { name: 'NOW TV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@nowtvturkiye/live' },
  { name: 'TV8 (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@tv8/live' },
  { name: 'Kanal 7 (Canlı)', category: 'Ulusal', url: 'https://kanal7-live.daioncdn.net/kanal7/kanal7.m3u8' },
  { name: 'Halk TV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@halktvkanali/live' },
  { name: 'Sözcü TV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@sozcutv/live' },
  { name: 'NTV (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@ntv/live' },
  { name: 'CNN Türk (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@cnnturk/live' },
  { name: 'Habertürk (YouTube Canlı)', category: 'Ulusal', url: 'https://www.youtube.com/@haberturktv/live' },

  // --- YABANCI FILM & DIZI (TURKCE DUBLAJ + CANLI 7/24 KANALLAR) ---
  { name: 'DMAX Türkiye (Canlı)', category: 'Yabancı Film & Dizi', url: 'https://dogus-live.daioncdn.net/dmax/dmax.m3u8' },
  { name: 'TLC Türkiye (Canlı)', category: 'Yabancı Film & Dizi', url: 'https://dogus-live.daioncdn.net/tlc/tlc.m3u8' },
  { name: 'Türkçe Dublaj Yabancı Dizi Kuşağı', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PLIFPpzbPRwIM' },
  { name: 'Türkçe Dublaj Kore Dizileri (K-Drama)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PL0Ib0Ry4Gn03PIabp6AbdmOyB0jm7b7xM' },
  { name: 'En Sevilen Kore Dizileri (Türkçe Dublaj)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PLFP8TVsMYhnzLJakHIJp0zWQng59gkyal' },
  { name: 'N Kuşağı Yabancı Diziler (Full Bölümler)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PL7lBl5XlcPqfgyXIu_UPyy9-rU1aXtU-I' },
  { name: 'Yabancı Filmler (Türkçe Dublaj Arşiv)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PLru_XWdOhpO3ilU6E6j3JAMnXfQK0JApW' },
  { name: 'Sicilyalılar Çetesi (Türkçe Dublaj Film)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/watch?v=1a-8i_B2_L8' },
  { name: 'Pluto TV Crime Drama (7/24 Polisiye Dizi)', category: 'Yabancı Film & Dizi', url: 'https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5dc2c105e127b10009184774/master.m3u8?deviceType=web&deviceMake=Chrome&deviceModel=web&deviceVersion=1.0&appVersion=1.0&deviceDNT=0&deviceId=12345678-1234-1234-1234-123456789012&sid=12345678-1234-1234-1234-123456789012' },
  { name: 'Pluto TV Sci-Fi (7/24 Bilim Kurgu Dizi)', category: 'Yabancı Film & Dizi', url: 'https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5d486921614c1c2f3430e04a/master.m3u8?deviceType=web&deviceMake=Chrome&deviceModel=web&deviceVersion=1.0&appVersion=1.0&deviceDNT=0&deviceId=12345678-1234-1234-1234-123456789013&sid=12345678-1234-1234-1234-123456789013' },
  { name: 'Midsomer Murders (7/24 Polisiye Dizi)', category: 'Yabancı Film & Dizi', url: 'https://amg00654-all3media-midsomermurders-samsunguk-95r71.amagi.tv/playlist/amg00654-all3media-midsomermurders-samsunguk/playlist.m3u8' },
  { name: 'BBC Drama (7/24 İngiliz Dizileri)', category: 'Yabancı Film & Dizi', url: 'https://amg00793-bbcstudios-bbcdrama-samsunguk-2s653.amagi.tv/playlist/amg00793-bbcstudios-bbcdrama-samsunguk/playlist.m3u8' },
  { name: 'Mr. Bean (7/24 Resmi Canlı Maraton)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/@MrBean/live' },
  { name: 'Kitchen Nightmares (7/24 Canlı Dizi)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/@KitchenNightmares/live' },
  { name: 'Hollywood Ücretsiz Tam Filmler', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/playlist?list=PLBap45Nxxxu7t4xQVbVDVZPZ9BJcl6Xx5' },
  { name: 'Movie Central (7/24 Aksiyon & Gerilim)', category: 'Yabancı Film & Dizi', url: 'https://www.youtube.com/@MovieCentral/live' },

  // --- YABANCI TV (HABER & BELGESEL) ---
  { name: 'DW English (Canlı)', category: 'Yabancı TV', url: 'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8' },
  { name: 'France 24 English (Canlı)', category: 'Yabancı TV', url: 'https://static.france24.com/live/F24_EN_HI_HLS/live_web.m3u8' },
  { name: 'Al Jazeera English (Canlı)', category: 'Yabancı TV', url: 'https://live-hls-web-aje.getaj.net/AJE/index.m3u8' },
  { name: 'Euronews English (Canlı)', category: 'Yabancı TV', url: 'https://www.youtube.com/@euronews/live' },
  { name: 'Sky News (Canlı)', category: 'Yabancı TV', url: 'https://www.youtube.com/@SkyNews/live' },
  { name: 'NASA TV (Canlı Uzay Yayını)', category: 'Yabancı TV', url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },

  // --- YERLI DIZI & NOSTALJI ---
  { name: 'Kurtlar Vadisi (Tüm Bölümler)', category: 'Yerli Dizi', url: 'https://www.youtube.com/playlist?list=PL99C541A832F8558F' },
  { name: 'Ezel (Tüm Bölümler)', category: 'Yerli Dizi', url: 'https://www.youtube.com/playlist?list=PL4A7209E91A5F5243' },
  { name: 'Leyla ile Mecnun (Tüm Bölümler)', category: 'Yerli Dizi', url: 'https://www.youtube.com/playlist?list=PL1D1B353F825C5D2D' },
  { name: 'Behzat Ç. (Tüm Bölümler)', category: 'Yerli Dizi', url: 'https://www.youtube.com/playlist?list=PL_H0P71s_M0-M5wN5P-f7u2zH1p7bJ8aB' }
];

app.get('/api/channels', (req, res) => {
  res.json(DEFAULT_CHANNELS);
});

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Canlı TV, Sinema & 7/24 Dizi</title>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f1115; color: #e5e7eb; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    header { background: #161920; padding: 12px 20px; border-bottom: 1px solid #262b36; display: flex; justify-content: space-between; align-items: center; gap: 15px; }
    header h1 { font-size: 18px; color: #ef4444; letter-spacing: 0.5px; display: flex; align-items: center; gap: 8px; }
    #searchInput { background: #0f1115; border: 1px solid #2d3340; color: #fff; padding: 8px 14px; border-radius: 6px; width: 280px; outline: none; }
    #searchInput:focus { border-color: #ef4444; }
    .main-container { display: flex; flex: 1; overflow: hidden; }
    .sidebar { width: 340px; background: #161920; border-right: 1px solid #262b36; display: flex; flex-direction: column; }
    .tabs { display: flex; flex-wrap: wrap; gap: 5px; padding: 10px; border-bottom: 1px solid #262b36; background: #12151b; }
    .tab-btn { background: #222733; color: #cbd5e1; border: none; padding: 6px 10px; border-radius: 5px; font-size: 12px; cursor: pointer; transition: 0.2s; }
    .tab-btn.active, .tab-btn:hover { background: #ef4444; color: #fff; font-weight: 600; }
    .channel-list { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
    .channel-item { background: #1e222b; padding: 11px 12px; border-radius: 7px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; transition: 0.2s; border: 1px solid transparent; }
    .channel-item:hover { background: #262b36; border-color: #374151; }
    .channel-item.active { background: #dc2626; color: #fff; font-weight: 600; }
    .channel-name { font-size: 13.5px; line-height: 1.3; }
    .channel-badge { font-size: 10px; background: rgba(0,0,0,0.35); padding: 3px 6px; border-radius: 4px; white-space: nowrap; color: #d1d5db; }
    .add-panel { padding: 10px; border-top: 1px solid #262b36; background: #12151b; display: flex; flex-direction: column; gap: 7px; }
    .add-row { display: flex; gap: 6px; }
    .add-panel input, .add-panel select { background: #1e222b; border: 1px solid #2d3340; color: #fff; padding: 7px 9px; border-radius: 5px; font-size: 12px; outline: none; width: 100%; }
    .btn-primary { background: #ef4444; color: #fff; border: none; padding: 8px; border-radius: 5px; font-weight: 600; cursor: pointer; font-size: 12px; flex: 1; }
    .btn-secondary { background: #2d3340; color: #e5e7eb; border: none; padding: 8px; border-radius: 5px; cursor: pointer; font-size: 12px; }
    .player-area { flex: 1; background: #000; position: relative; display: flex; flex-direction: column; justify-content: center; align-items: center; }
    .status-bar { position: absolute; top: 14px; left: 16px; z-index: 10; background: rgba(15,17,21,0.85); padding: 6px 12px; border-radius: 6px; font-size: 12px; color: #f3f4f6; border: 1px solid #2d3340; }
    video, iframe { width: 100%; height: 100%; border: none; background: #000; }
    .hidden { display: none !important; }
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.75); display: flex; justify-content: center; align-items: center; z-index: 50; }
    .modal-box { background: #161920; padding: 20px; border-radius: 10px; width: 420px; max-width: 90%; border: 1px solid #2d3340; display: flex; flex-direction: column; gap: 10px; }
    .modal-box textarea { width: 100%; height: 160px; background: #0f1115; color: #fff; border: 1px solid #2d3340; border-radius: 6px; padding: 10px; font-size: 12px; }
    @media (max-width: 768px) {
      .main-container { flex-direction: column-reverse; }
      .sidebar { width: 100%; height: 52%; }
      .player-area { height: 48%; }
      #searchInput { width: 160px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>📺 CANLI TV, SİNEMA & 7/24 DİZİ</h1>
    <input type="text" id="searchInput" placeholder="Kanal, film veya dizi ara..." />
  </header>

  <div class="main-container">
    <aside class="sidebar">
      <div class="tabs" id="categoryTabs">
        <button class="tab-btn active" data-cat="Tümü">Tümü</button>
        <button class="tab-btn" data-cat="Yabancı Film & Dizi">Yabancı Film & Dizi</button>
        <button class="tab-btn" data-cat="Yabancı TV">Yabancı TV</button>
        <button class="tab-btn" data-cat="Ulusal">Ulusal</button>
        <button class="tab-btn" data-cat="Yerli Dizi">Yerli Dizi</button>
      </div>
      <div class="channel-list" id="channelList"></div>
      <div class="add-panel">
        <div class="add-row">
          <input type="text" id="customName" placeholder="Kanal / Dizi / Film Adı" />
          <select id="customCat">
            <option value="Yabancı Film & Dizi">Yabancı Film & Dizi</option>
            <option value="Ulusal">Ulusal</option>
            <option value="Yabancı TV">Yabancı TV</option>
            <option value="Yerli Dizi">Yerli Dizi</option>
          </select>
        </div>
        <input type="text" id="customUrl" placeholder="YouTube, Playlist veya .m3u8 Linki Yapıştır" />
        <div class="add-row">
          <button class="btn-primary" id="addSingleBtn">+ Tek Ekle</button>
          <button class="btn-secondary" id="openM3uModalBtn">Toplu M3U</button>
        </div>
      </div>
    </aside>

    <main class="player-area">
      <div class="status-bar" id="statusBar">Yayın seçiniz...</div>
      <video id="videoPlayer" controls autoplay playsinline></video>
      <iframe id="ytPlayer" class="hidden" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>
    </main>
  </div>

  <div class="modal hidden" id="m3uModal">
    <div class="modal-box">
      <h3>Toplu M3U / Link Listesi Ekle</h3>
      <textarea id="m3uInput" placeholder="#EXTM3U&#10;#EXTINF:-1,Kanal Adi&#10;https://ornek.com/yayin.m3u8"></textarea>
      <div class="add-row">
        <button class="btn-primary" id="importM3uBtn">Listeyi İçe Aktar</button>
        <button class="btn-secondary" id="closeM3uModalBtn">Kapat</button>
      </div>
    </div>
  </div>

  <script>
    let allChannels = [];
    let currentCategory = 'Tümü';
    let currentIndex = -1;
    let hls = null;

    const videoEl = document.getElementById('videoPlayer');
    const ytEl = document.getElementById('ytPlayer');
    const statusBar = document.getElementById('statusBar');
    const listEl = document.getElementById('channelList');
    const searchInput = document.getElementById('searchInput');

    function loadCustomChannels() {
      try {
        return JSON.parse(localStorage.getItem('user_custom_channels_v2') || '[]');
      } catch (e) {
        return [];
      }
    }

    function saveCustomChannels(list) {
      localStorage.setItem('user_custom_channels_v2', JSON.stringify(list));
    }

    async function init() {
      const res = await fetch('/api/channels');
      const defaults = await res.json();
      const customs = loadCustomChannels();
      allChannels = [...customs, ...defaults];
      renderChannels();
      if (allChannels.length > 0) playChannel(0);
    }

    function renderChannels() {
      const query = searchInput.value.toLowerCase().trim();
      listEl.innerHTML = '';
      allChannels.forEach((ch, idx) => {
        const matchCat = currentCategory === 'Tümü' || ch.category === currentCategory;
        const matchQuery = !query || ch.name.toLowerCase().includes(query) || ch.category.toLowerCase().includes(query);
        if (!matchCat || !matchQuery) return;

        const div = document.createElement('div');
        div.className = 'channel-item' + (idx === currentIndex ? ' active' : '');
        div.innerHTML = `<span class="channel-name">${ch.name}</span><span class="channel-badge">${ch.category}</span>`;
        div.onclick = () => playChannel(idx);
        listEl.appendChild(div);
      });
    }

    function buildYoutubeEmbed(url) {
      try {
        const u = new URL(url);
        if (u.searchParams.get('list')) {
          return `https://www.youtube.com/embed/videoseries?list=${u.searchParams.get('list')}&autoplay=1&rel=0`;
        }
        if (u.searchParams.get('v')) {
          return `https://www.youtube.com/embed/${u.searchParams.get('v')}?autoplay=1&rel=0`;
        }
        if (u.hostname.includes('youtu.be')) {
          const vid = u.pathname.replace('/', '');
          return `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
        }
        if (u.pathname.includes('/live')) {
          const handle = u.pathname.split('/')[1];
          return `https://www.youtube.com/embed?listType=user_uploads&list=${handle.replace('@', '')}&autoplay=1`;
        }
      } catch (e) {}
      return null;
    }

    function playChannel(idx) {
      currentIndex = idx;
      renderChannels();
      const ch = allChannels[idx];
      if (!ch) return;

      statusBar.textContent = `Oynatılıyor: ${ch.name}`;

      if (hls) {
        hls.destroy();
        hls = null;
      }

      if (ch.url.includes('youtube.com') || ch.url.includes('youtu.be')) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.classList.add('hidden');
        ytEl.classList.remove('hidden');

        if (ch.url.includes('/@') && ch.url.endsWith('/live')) {
          const channelHandle = ch.url.split('/@')[1].split('/')[0];
          ytEl.src = `https://www.youtube.com/embed/live_stream?channel=${channelHandle}&autoplay=1`;
        } else {
          const embedUrl = buildYoutubeEmbed(ch.url);
          ytEl.src = embedUrl || ch.url;
        }
        return;
      }

      ytEl.src = '';
      ytEl.classList.add('hidden');
      videoEl.classList.remove('hidden');

      const playHls = (streamUrl, triedProxy = false) => {
        if (Hls.isSupported()) {
          if (hls) hls.destroy();
          hls = new Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(streamUrl);
          hls.attachMedia(videoEl);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            videoEl.play().catch(() => {});
            statusBar.textContent = `Canlı: ${ch.name}`;
          });
          hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
              if (!triedProxy) {
                statusBar.textContent = `Alternatif bağlantı deneniyor: ${ch.name}`;
                playHls(`/proxy?url=${encodeURIComponent(ch.url)}`, true);
              } else {
                statusBar.textContent = `Yayın şu an erişilemiyor (Bölge veya kaynak kısıtı): ${ch.name}`;
              }
            }
          });
        } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = streamUrl;
          videoEl.play().catch(() => {});
        }
      };

      playHls(ch.url, false);
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.cat;
        renderChannels();
      };
    });

    searchInput.oninput = renderChannels;

    document.getElementById('addSingleBtn').onclick = () => {
      const name = document.getElementById('customName').value.trim();
      const category = document.getElementById('customCat').value;
      const url = document.getElementById('customUrl').value.trim();
      if (!name || !url) return alert('Lütfen kanal adı ve link giriniz.');

      const newItem = { name, category, url };
      const customs = loadCustomChannels();
      customs.unshift(newItem);
      saveCustomChannels(customs);
      allChannels.unshift(newItem);

      document.getElementById('customName').value = '';
      document.getElementById('customUrl').value = '';
      playChannel(0);
    };

    const m3uModal = document.getElementById('m3uModal');
    document.getElementById('openM3uModalBtn').onclick = () => m3uModal.classList.remove('hidden');
    document.getElementById('closeM3uModalBtn').onclick = () => m3uModal.classList.add('hidden');

    document.getElementById('importM3uBtn').onclick = () => {
      const text = document.getElementById('m3uInput').value;
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const added = [];
      let pendingName = 'Özel Yayın';

      lines.forEach(line => {
        if (line.startsWith('#EXTINF:')) {
          const commaIdx = line.lastIndexOf(',');
          if (commaIdx !== -1) pendingName = line.substring(commaIdx + 1).trim();
        } else if (line.startsWith('http')) {
          added.push({ name: pendingName, category: 'Yabancı Film & Dizi', url: line });
          pendingName = 'Özel Yayın';
        }
      });

      if (added.length > 0) {
        const customs = loadCustomChannels();
        const updated = [...added, ...customs];
        saveCustomChannels(updated);
        allChannels = [...added, ...allChannels];
        renderChannels();
        m3uModal.classList.add('hidden');
        document.getElementById('m3uInput').value = '';
        playChannel(0);
      }
    };

    init();
  </script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda calisiyor...`);
});
