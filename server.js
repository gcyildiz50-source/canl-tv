const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const https = require('https');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://tcygspoegtjnxdtdvzxn.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_Sn0eMTIEwAghcK3jRWygkQ_Z_9dMROL';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());

const PORT = process.env.PORT || 3000;

const CHANNELS = [
  { name: "TRT 1", category: "Canlı TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Canlı TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Canlı TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor", category: "Canlı TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Canlı TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Çocuk", category: "Canlı TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Canlı TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Belgesel", category: "Canlı TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Avaz", category: "Canlı TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Kurdî", category: "Canlı TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Canlı TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT World", category: "Canlı TV", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Canlı TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA İlkokul", category: "Canlı TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "Canlı TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "Canlı TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },
  { name: "Kanal D", category: "Ulusal TV", url: "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3" },
  { name: "TV8", category: "Ulusal TV", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "Beyaz TV", category: "Ulusal TV", url: "https://beyaztv.daioncdn.net/beyaztv/beyaztv.m3u8?app=fcd5c66b-da9d-44ba-a410-4f34805c397d&ce=3" },
const CHANNELS = [
  { name: "TRT 1", category: "Canlı TV", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Canlı TV", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Canlı TV", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor", category: "Canlı TV", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Canlı TV", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Çocuk", category: "Canlı TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Canlı TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Belgesel", category: "Canlı TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Avaz", category: "Canlı TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Canlı TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT World", category: "Canlı TV", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Canlı TV", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA İlkokul", category: "Canlı TV", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "Canlı TV", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "Canlı TV", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },
  { name: "Kanal D", category: "Genel Eğlence", url: "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3" },
  { name: "Film Detective (Canlı Sinema)", category: "Canlı TV", url: "https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" },
  { name: "24 TV", category: "Haber", url: "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8" },
  { name: "360", category: "Genel Eğlence", url: "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8" },
  { name: "A Haber", category: "Haber", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8" },
  { name: "A Spor", category: "Spor", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8" },
  { name: "A2", category: "Film ve Dizi", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8" },
  { name: "ATV", category: "Genel Eğlence", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8" },
  { name: "Baby TV", category: "Çocuk", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "Bengütürk TV", category: "Genel Eğlence", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },
  { name: "Beyaz TV", category: "Genel Eğlence", url: "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv.m3u8" },
  { name: "Bi Kanal", category: "Genel Eğlence", url: "https://bikanal-live.ercdn.net/bikanal/bikanal.m3u8" },
  { name: "Bloomberg HT", category: "Haber", url: "https://tv.ensonhaber.com/bloomberght/bloomberght.m3u8" },
  { name: "CNBC-e", category: "Genel Eğlence", url: "https://hnpsechtsc.turknet.ercdn.net/xpnvudnlsv/cnbc-e/cnbc-e.m3u8" },
  { name: "Disney Jr.", category: "Çocuk", url: "https://saran-live.ercdn.net/disneyjunior/index.m3u8" },
  { name: "Dream Türk", category: "Müzik", url: "https://live.duhnet.tv/S2/HLS_LIVE/dreamturknp/playlist.m3u8" },
  { name: "Ekol Sports", category: "Spor", url: "https://ekoltv-live.ercdn.net/ekolsport/ekolsport.m3u8" },
  { name: "Ekol TV", category: "Haber", url: "https://ekoltv-live.ercdn.net/ekoltv/ekoltv.m3u8" },
  { name: "Ekotürk", category: "Haber", url: "https://cdn.ekoturk.net/hls/master.m3u8" },
  { name: "Euro D", category: "Genel Eğlence", url: "https://live.duhnet.tv/S2/HLS_LIVE/eurodnp/track_4_1000/playlist.m3u8" },
  { name: "Flash Haber TV", category: "Haber", url: "https://b01c02nl.mediatriple.net/videoonlylive/mtyycglqauzjhlive/broadcast_67c053c48829f.smil/playlist.m3u8" },
  { name: "Haber Global", category: "Haber", url: "https://tv.ensonhaber.com/haberglobal/haberglobal.m3u8" },
  { name: "Habertürk TV", category: "Haber", url: "https://tv.ensonhaber.com/haberturk/haberturk.m3u8" },
  { name: "Halk TV", category: "Haber", url: "https://halktv-live.daioncdn.net/halktv/halktv.m3u8" },
  { name: "HTSpor TV", category: "Spor", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },
  { name: "Kanal 7", category: "Genel Eğlence", url: "https://kanal7-live.daioncdn.net/kanal7/kanal7_1080p.m3u8" },
  { name: "Kanal 7 Avrupa", category: "Genel Eğlence", url: "https://livetv.radyotvonline.net/kanal7live/kanal7avr/playlist.m3u8" },
  { name: "TV8", category: "Genel Eğlence", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "360 TV", category: "Genel Eğlence", url: "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8" }
  { name: "Film Detective (Canlı Sinema)", category: "Canlı TV", url:"https://dai.google.com/linear/hls/event/OYH9J7rZSK2fabKXWAYcfA/master.m3u8" }, 

  { name: "Haber Global Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=CxNezmwLPAQ" },
  { name: "NTV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=XEJM4Hcgd3M" },
  { name: "CNN Türk Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "A Haber Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=acwBho1jfE0" },
  { name: "Halk TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=ZSWPj9VcBUQ" },
  { name: "Sözcü TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },
  { name: "TV100 Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=6g_DvD8e2T0" },
  { name: "Habertürk TV Canlı", category: "YouTube Canlı", url: "https://www.youtube.com/watch?v=RNVNlJSUFoE" },
  { name: "DMAX Türkiye Kuşağı", category: "YouTube Canlı", url: "https://www.youtube.com/playlist?list=PLq5A3W0n4dM6g5sL4-N4eW1z8H5y3k2Q1" },
  { name: "TLC Türkiye Kuşağı", category: "YouTube Canlı", url: "https://www.youtube.com/playlist?list=PL4fGSI1pDJn5k2Q1x8H5y3L4-N4eW1z8" },

  { name: "7 Numara CANLI", category: "Diziler", url: "https://www.youtube.com/watch?v=rS5dHYQsSxs" },
  { name: "TRT ESKİ DİZİLER", category: "Diziler", url: "https://www.youtube.com/watch?v=6SkIsrCIPfQ" },
  { name: "Erkenci Kuş", category: "Diziler", url: "https://www.youtube.com/watch?v=OZ_YM_w-jWQ" },
  { name: "Yeşil Çam", category: "Diziler", url: "https://www.youtube.com/watch?v=GQ6t0cq2n2c" },
  { name: "Baht Oyunu", category: "Diziler", url: "https://www.youtube.com/watch?v=T29g4Xbi5P4" },
  { name: "Yeşil Deniz Canlı", category: "Diziler", url: "https://www.youtube.com/watch?v=DKbXb7x38_Y" }
];

function supabaseRequest(method, path, body, bearerToken) {
  return new Promise((resolve, reject) => {
    const baseUrl = new URL(SUPABASE_URL);
    const fullPath = `${baseUrl.pathname.replace(/\/$/, '')}${path}`;
    const payload = body ? JSON.stringify(body) : null;

    const headers = {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${bearerToken || SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };

    if (payload) {
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = https.request(
      {
        hostname: baseUrl.hostname,
        port: 443,
        path: fullPath,
        method,
        headers
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = raw ? JSON.parse(raw) : null;
          } catch (_) {
            parsed = raw;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );

    req.on('error', reject);
    if (payload) {
      req.write(payload);
    }
    req.end();
  });
}

app.get('/api/channels', (req, res) => {
  res.json(CHANNELS);
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Kullanıcı adı, e-posta ve şifre zorunludur.' });
    }

    const cleanUsername = String(username).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    const existingProfile = await supabaseRequest(
      'GET',
      `/rest/v1/profiles?username=eq.${encodeURIComponent(cleanUsername)}&select=id`
    );
    if (Array.isArray(existingProfile.data) && existingProfile.data.length > 0) {
      return res.status(409).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
    }

    const authRes = await supabaseRequest('POST', '/auth/v1/signup', {
      email: cleanEmail,
      password,
      data: { username: cleanUsername }
    });

    if (authRes.status >= 400) {
      return res.status(authRes.status).json({
        error: (authRes.data && (authRes.data.msg || authRes.data.error_description || authRes.data.message)) || 'Kayıt başarısız.'
      });
    }

    const user = authRes.data && authRes.data.user ? authRes.data.user : authRes.data;
    const accessToken = authRes.data && authRes.data.access_token ? authRes.data.access_token : null;

    if (user && user.id && accessToken) {
      await supabaseRequest(
        'POST',
        '/rest/v1/profiles',
        {
          id: user.id,
          username: cleanUsername,
          email: cleanEmail
        },
        accessToken
      );
    }

    return res.status(200).json({
      message: 'Kayıt oluşturuldu. E-posta adresinize gelen doğrulama bağlantısına tıklayın.',
      userId: user ? user.id : null
    });
  } catch (err) {
    return res.status(500).json({ error: 'Sunucu hatası: ' + err.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'E-posta ve şifre gereklidir.' });
    }

    const loginRes = await supabaseRequest('POST', '/auth/v1/token?grant_type=password', {
      email: String(email).trim().toLowerCase(),
      password
    });

    if (loginRes.status >= 400 || !loginRes.data || !loginRes.data.access_token) {
      return res.status(401).json({
        error: (loginRes.data && (loginRes.data.error_description || loginRes.data.msg || loginRes.data.message)) || 'Giriş başarısız. E-postanızı doğruladığınızdan emin olun.'
      });
    }

    const userId = loginRes.data.user.id;
    const accessToken = loginRes.data.access_token;

    const profileRes = await supabaseRequest(
      'GET',
      `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username,email`,
      null,
      accessToken
    );

    let username =
      (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) ||
      (loginRes.data.user.user_metadata && loginRes.data.user.user_metadata.username) ||
      loginRes.data.user.email.split('@')[0];

    if (!Array.isArray(profileRes.data) || profileRes.data.length === 0) {
      await supabaseRequest(
        'POST',
        '/rest/v1/profiles',
        {
          id: userId,
          username,
          email: loginRes.data.user.email
        },
        accessToken
      );
    }

    return res.json({
      access_token: accessToken,
      user: {
        id: userId,
        email: loginRes.data.user.email,
        username
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Giriş sırasında hata oluştu: ' + err.message });
  }
});

app.get('/api/messages', async (req, res) => {
  try {
    const msgRes = await supabaseRequest(
      'GET',
      '/rest/v1/messages?select=id,user_id,username,text,created_at&order=created_at.asc&limit=100'
    );
    if (msgRes.status >= 400) {
      return res.status(msgRes.status).json({ error: 'Mesajlar alınamadı.' });
    }
    return res.json(Array.isArray(msgRes.data) ? msgRes.data : []);
  } catch (err) {
    return res.status(500).json({ error: 'Mesajlar yüklenemedi: ' + err.message });
  }
});

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Canlı TV & Sohbet</title>
  <script src="/socket.io/socket.io.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 16px; background: #111; color: #eee; }
    .box { max-width: 900px; margin: 0 auto 16px; background: #1e1e1e; padding: 14px; border-radius: 8px; }
    input, button, select { padding: 8px; margin: 4px 0; border-radius: 4px; border: 1px solid #444; }
    button { cursor: pointer; background: #2563eb; color: #fff; border: none; }
    #messages { height: 220px; overflow-y: auto; background: #141414; padding: 10px; border-radius: 6px; margin-bottom: 8px; }
    .msg { margin-bottom: 6px; }
  </style>
</head>
<body>
  <div class="box" id="authBox">
    <h3>Giriş / Kayıt</h3>
    <div id="status">Giriş yapılmadı.</div>
    <input id="regUsername" placeholder="Kullanıcı adı (kayıt için)" />
    <input id="email" type="email" placeholder="E-posta" />
    <input id="password" type="password" placeholder="Şifre" />
    <button onclick="registerUser()">Kayıt Ol</button>
    <button onclick="loginUser()">Giriş Yap</button>
  </div>

  <div class="box">
    <h3>Canlı TV Kanalları</h3>
    <select id="channelSelect" onchange="playChannel()"></select>
    <div style="margin-top:10px;">
      <video id="videoPlayer" controls autoplay playsinline style="width:100%;max-height:360px;background:#000;"></video>
      <iframe id="ytPlayer" style="width:100%;height:360px;display:none;border:0;" allow="autoplay; encrypted-media" allowfullscreen></iframe>
    </div>
    <div id="streamInfo" style="margin-top:6px;font-size:13px;color:#bbb;"></div>
  </div>

  <div class="box">
    <h3>Sohbet</h3>
    <div id="messages"></div>
    <input id="chatInput" placeholder="Mesaj yaz..." style="width:75%;" />
    <button onclick="sendMessage()">Gönder</button>
  </div>

  <script>
    const socket = io();
    let token = localStorage.getItem('sb_token') || '';
    let currentUser = JSON.parse(localStorage.getItem('sb_user') || 'null');
    let hlsInstance = null;

    function extractYouTubeEmbedUrl(rawUrl) {
      try {
        const u = new URL(rawUrl);
        if (u.hostname.includes('youtu.be')) {
          const id = u.pathname.replace('/', '').trim();
          return id ? 'https://www.youtube.com/embed/' + id + '?autoplay=1' : null;
        }
        if (u.hostname.includes('youtube.com')) {
          if (u.pathname.startsWith('/embed/')) {
            return rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'autoplay=1';
          }
          const v = u.searchParams.get('v');
          if (v) {
            return 'https://www.youtube.com/embed/' + v + '?autoplay=1';
          }
        }
      } catch (_) {}
      return null;
    }

    function updateAuthUI() {
      const el = document.getElementById('status');
      if (currentUser && token) {
        el.textContent = 'Giriş yapıldı: ' + currentUser.username + ' (' + currentUser.email + ')';
      } else {
        el.textContent = 'Giriş yapılmadı (mesaj göndermek için giriş yapın).';
      }
    }

    async function registerUser() {
      const username = document.getElementById('regUsername').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const r = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const d = await r.json();
      alert(d.error || d.message);
    }

    async function loginUser() {
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const r = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const d = await r.json();
      if (!r.ok) return alert(d.error || 'Giriş başarısız');
      token = d.access_token;
      currentUser = d.user;
      localStorage.setItem('sb_token', token);
      localStorage.setItem('sb_user', JSON.stringify(currentUser));
      updateAuthUI();
    }

    async function loadChannels() {
      const r = await fetch('/api/channels');
      const list = await r.json();
      const sel = document.getElementById('channelSelect');
      sel.innerHTML = '';
      list.forEach((ch) => {
        const opt = document.createElement('option');
        opt.value = ch.url;
        opt.textContent = ch.name + ' (' + ch.category + ')';
        sel.appendChild(opt);
      });
      playChannel();
    }

    function playChannel() {
      const sel = document.getElementById('channelSelect');
      const url = sel.value;
      const video = document.getElementById('videoPlayer');
      const yt = document.getElementById('ytPlayer');
      document.getElementById('streamInfo').textContent = 'Yayın bağlantısı: ' + url;

      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }

      const embedUrl = extractYouTubeEmbedUrl(url);
      if (embedUrl) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.style.display = 'none';
        yt.style.display = 'block';
        yt.src = embedUrl;
        return;
      }

      yt.src = '';
      yt.style.display = 'none';
      video.style.display = 'block';

      if (url.includes('.m3u8') && window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls();
        hlsInstance.loadSource(url);
        hlsInstance.attachMedia(video);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(function () {});
        });
      } else {
        video.src = url;
        video.play().catch(function () {});
      }
    }

    function appendMessage(m) {
      const div = document.createElement('div');
      div.className = 'msg';
      div.textContent = (m.username || 'Kullanıcı') + ': ' + (m.text || '');
      document.getElementById('messages').appendChild(div);
      document.getElementById('messages').scrollTop = 999999;
    }

    function sendMessage() {
      const inp = document.getElementById('chatInput');
      const text = inp.value.trim();
      if (!text) return;
      socket.emit('chat message', { text, token });
      inp.value = '';
    }

    socket.on('chat history', (rows) => {
      document.getElementById('messages').innerHTML = '';
      (rows || []).forEach(appendMessage);
    });
    socket.on('chat message', appendMessage);
    socket.on('chat error', (msg) => alert(msg));

    updateAuthUI();
    loadChannels();
  </script>
</body>
</html>`);
});

io.on('connection', async (socket) => {
  try {
    const historyRes = await supabaseRequest(
      'GET',
      '/rest/v1/messages?select=id,user_id,username,text,created_at&order=created_at.asc&limit=100'
    );
    if (Array.isArray(historyRes.data)) {
      socket.emit('chat history', historyRes.data);
    }
  } catch (_) {}

  socket.on('chat message', async (payload) => {
    try {
      const text = payload && typeof payload.text === 'string' ? payload.text.trim() : '';
      const token = payload && typeof payload.token === 'string' ? payload.token.trim() : '';

      if (!text) return;
      if (!token) {
        socket.emit('chat error', 'Mesaj göndermek için giriş yapmalısınız.');
        return;
      }

      const userRes = await supabaseRequest('GET', '/auth/v1/user', null, token);
      if (userRes.status >= 400 || !userRes.data || !userRes.data.id) {
        socket.emit('chat error', 'Oturum geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.');
        return;
      }

      const userId = userRes.data.id;
      const profileRes = await supabaseRequest(
        'GET',
        `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username`,
        null,
        token
      );

      const username =
        (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) ||
        (userRes.data.user_metadata && userRes.data.user_metadata.username) ||
        (userRes.data.email ? userRes.data.email.split('@')[0] : 'Kullanıcı');

      const insertRes = await supabaseRequest(
        'POST',
        '/rest/v1/messages',
        {
          user_id: userId,
          username,
          text
        },
        token
      );

      if (insertRes.status >= 400) {
        socket.emit('chat error', 'Mesaj veritabanına kaydedilemedi.');
        return;
      }

      const savedMessage =
        Array.isArray(insertRes.data) && insertRes.data[0]
          ? insertRes.data[0]
          : { user_id: userId, username, text, created_at: new Date().toISOString() };

      io.emit('chat message', savedMessage);
    } catch (err) {
      socket.emit('chat error', 'Mesaj gönderilirken hata oluştu.');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
