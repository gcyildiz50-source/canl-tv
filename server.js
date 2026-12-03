const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { WebSocketServer } = require('ws');
const nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000;
const SITE = process.env.SITE_URL || `http://localhost:${PORT}`;
const ADMIN_PASS = process.env.ADMIN_PASS || '002985';

const DATA_FILE = path.join(__dirname, 'data.json');
const CHANNELS_FILE = path.join(__dirname, 'channels.json');

const DEFAULT_CHANNELS = [
  { id: "trt1", n: "TRT 1", c: "ulusal", y: "UC3X2_321_0wJ0u2oK_37G8w", t: "20:00" },
  { id: "atv", n: "ATV", c: "ulusal", u: "https://www.atv.com.tr/canli-yayin", t: "20:00" },
  { id: "kanald", n: "Kanal D", c: "ulusal", u: "https://www.kanald.com.tr/canli-yayin", t: "20:00" },
  { id: "showtv", n: "Show TV", c: "ulusal", u: "https://www.showtv.com.tr/canli-yayin", t: "20:00" },
  { id: "startv", n: "Star TV", c: "ulusal", u: "https://www.startv.com.tr/canli-yayin", t: "20:00" },
  { id: "nowtv", n: "NOW", c: "ulusal", u: "https://www.nowtv.com.tr/canli-yayin", t: "20:00" },
  { id: "tv8", n: "TV8", c: "ulusal", u: "https://www.tv8.com.tr/canli-yayin", t: "20:00" },
  { id: "tv85", n: "TV8,5", c: "ulusal", u: "https://www.tv8bucuk.com/tv8-5-canli-yayin", t: "20:00" },
  { id: "kanal7", n: "Kanal 7", c: "ulusal", u: "https://www.kanal7.com/canli-izle", t: "19:00" },
  { id: "beyaztv", n: "Beyaz TV", c: "ulusal", u: "https://www.beyaztv.com.tr/canli-yayin/", t: "21:00" },
  { id: "360tv", n: "360 TV", c: "ulusal", u: "https://www.tv360.com.tr/canli-yayin", t: "20:00" },
  { id: "trt2", n: "TRT 2", c: "ulusal", u: "https://www.trt2.com.tr/canli-yayin", t: "21:30" },
  { id: "trthaber", n: "TRT Haber", c: "haber", y: "UCbg0-zG8y2h1h_G1fC45_2A", t: "19:00" },
  { id: "cnnturk", n: "CNN Türk", c: "haber", y: "UCV6zcRug6Hqp1UX_FdyUeBg", t: "21:00" },
  { id: "ntv", n: "NTV", c: "haber", y: "UC8P4S-60pE-zN-b61G-G9Ew", t: "20:00" },
  { id: "haberturk", n: "Habertürk", c: "haber", u: "https://www.haberturk.com/canliyayin", t: "21:00" },
  { id: "ahaber", n: "A Haber", c: "haber", u: "https://www.ahaber.com.tr/video/canli-yayin", t: "20:00" },
  { id: "haberglobal", n: "Haber Global", c: "haber", y: "UCtc-a9ZUIg0_5HpsPxEO7Qg", t: "20:30" },
  { id: "szctv", n: "Sözcü TV", c: "haber", y: "UCOulx_rep5O4i9y6AyDqVvw", t: "20:00" },
  { id: "halktv", n: "Halk TV", c: "haber", y: "UCf_ResXZzE-o18zACUEmyvQ", t: "21:00" },
  { id: "tv100", n: "TV100", c: "haber", u: "https://www.tv100.com/canli-yayin", t: "21:00" },
  { id: "24tv", n: "24 TV", c: "haber", u: "https://www.yirmidort.tv/canli-yayin/", t: "20:00" },
  { id: "tgrthaber", n: "TGRT Haber", c: "haber", u: "https://www.tgrthaber.com/canli-yayin", t: "20:00" },
  { id: "bloomberght", n: "Bloomberg HT", c: "haber", u: "https://www.bloomberght.com/tv", t: "18:00" },
  { id: "trtspor", n: "TRT Spor", c: "spor", y: "UCn9e_S2K4g7fX2h6J7j_8wA", t: "20:00" },
  { id: "trtspor2", n: "TRT Spor Yıldız", c: "spor", u: "https://www.trtspor.com.tr/canli-yayin-izle/trt-spor-yildiz", t: "20:00" },
  { id: "aspor", n: "A Spor", c: "spor", y: "UCJElRTCNEmLemgirqvsW63Q", t: "22:00" },
  { id: "htspor", n: "HT Spor", c: "spor", u: "https://www.htspor.com/canli-yayin", t: "21:00" },
  { id: "trtcocuk", n: "TRT Çocuk", c: "cocuk", y: "UC-1_gE2_6P9J1i7y6L-7h7w", t: "18:00" },
  { id: "trtbelgesel", n: "TRT Belgesel", c: "cocuk", u: "https://www.trtbelgesel.com.tr/canli-yayin", t: "21:00" },
  { id: "minikacocuk", n: "Minika Çocuk", c: "cocuk", u: "https://www.minikacocuk.com.tr/webtv/canli-yayin", t: "17:00" },
  { id: "minikago", n: "Minika GO", c: "cocuk", u: "https://www.minikago.com.tr/webtv/canli-yayin", t: "17:00" },
  { id: "leylailemecnun", n: "Leyla ile Mecnun (Eski Dizi)", c: "eski", pl: "PLw212e8_u3x3_u3x3_u3x3", t: "21:00" },
  { id: "behzatc", n: "Behzat Ç. (Eski Dizi)", c: "eski", t: "22:00" }
];

function loadChannels() {
  if (!fs.existsSync(CHANNELS_FILE)) {
    fs.writeFileSync(CHANNELS_FILE, JSON.stringify(DEFAULT_CHANNELS, null, 2), 'utf8');
  }
  try {
    return JSON.parse(fs.readFileSync(CHANNELS_FILE, 'utf8'));
  } catch (e) {
    return DEFAULT_CHANNELS;
  }
}

function saveChannels(list) {
  fs.writeFileSync(CHANNELS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], sessions: {}, favs: {}, views: {}, sent: {} }, null, 2), 'utf8');
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { users: [], sessions: {}, favs: {}, views: {}, sent: {} };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const items = () => loadChannels();
const ids = () => new Set(items().map(i => i.id));
const cookie = r => Object.fromEntries((r.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(a => a[0] && a[1]));

const userOf = r => {
  const t = cookie(r).t;
  if (!t) return null;
  const db = loadData();
  const uid = db.sessions[t];
  if (!uid) return null;
  return db.users.find(u => u.id === uid) || null;
};

const startSession = (res, uid) => {
  const t = crypto.randomBytes(24).toString('hex');
  const db = loadData();
  db.sessions[t] = uid;
  saveData(db);
  res.setHeader('Set-Cookie', `t=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
};

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

const need = (req, res, next) => {
  req.user = userOf(req);
  req.user ? next() : res.status(401).json({ error: 'Önce giriş yapın.' });
};

app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body || {};
  if (!/^[\w.-]{3,20}$/.test(username || '')) return res.status(400).json({ error: 'Kullanıcı adı 3-20 karakter (harf, rakam, . _ -).' });
  if (!/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ error: 'Geçerli bir e-posta girin.' });
  if ((password || '').length < 6) return res.status(400).json({ error: 'Şifre en az 6 karakter olmalı.' });
  const db = loadData();
  if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ error: 'Bu kullanıcı adı alınmış.' });
  }
  const newId = db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
  db.users.push({ id: newId, username, email, hash: bcrypt.hashSync(password, 10) });
  saveData(db);
  startSession(res, newId);
  res.json({ me: { username } });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const db = loadData();
  const u = db.users.find(x => x.username === (username || ''));
  if (!u || !bcrypt.compareSync(password || '', u.hash)) {
    return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
  }
  startSession(res, u.id);
  res.json({ me: { username: u.username } });
});

app.post('/api/logout', (req, res) => {
  const t = cookie(req).t;
  if (t) {
    const db = loadData();
    delete db.sessions[t];
    saveData(db);
  }
  res.setHeader('Set-Cookie', 't=; Path=/; Max-Age=0');
  res.json({});
});

app.get('/api/state', (req, res) => {
  const u = userOf(req);
  const db = loadData();
  res.json({
    me: u && { username: u.username },
    views: db.views || {},
    favs: u ? (db.favs[u.id] || []) : []
  });
});

app.post('/api/view/:id', (req, res) => {
  if (!ids().has(req.params.id)) return res.sendStatus(404);
  const db = loadData();
  db.views[req.params.id] = (db.views[req.params.id] || 0) + 1;
  saveData(db);
  res.json({ n: db.views[req.params.id] });
});

app.post('/api/fav/:id', need, (req, res) => {
  if (!ids().has(req.params.id)) return res.sendStatus(404);
  const db = loadData();
  const list = db.favs[req.user.id] || [];
  const idx = list.indexOf(req.params.id);
  let fav = false;
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(req.params.id);
    fav = true;
  }
  db.favs[req.user.id] = list;
  saveData(db);
  res.json({ fav });
});

app.get('/items.json', (req, res) => res.json(items()));

// Yeni Kanal / Dizi Ekleme API
app.post('/api/channels', (req, res) => {
  const { adminPass, name, category, type, value, time } = req.body || {};
  if (adminPass !== ADMIN_PASS) return res.status(403).json({ error: 'Yönetici şifresi hatalı! (Varsayılan: 123456)' });
  if (!name || !name.trim()) return res.status(400).json({ error: 'Kanal veya dizi adı boş olamaz.' });

  const list = items();
  const slug = name.toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '') + '_' + Date.now().toString().slice(-4);

  const newItem = {
    id: slug,
    n: name.trim(),
    c: category || 'ulusal',
    t: time || '20:00'
  };

  const cleanVal = (value || '').trim();
  if (type === 'youtube') {
    newItem.y = cleanVal;
  } else if (type === 'playlist') {
    newItem.c = 'eski';
    newItem.pl = cleanVal;
  } else {
    if (cleanVal) newItem.u = cleanVal;
  }

  list.push(newItem);
  saveChannels(list);
  res.json({ ok: true, item: newItem });
});

// Kanal Silme API
app.delete('/api/channels/:id', (req, res) => {
  const { adminPass } = req.body || {};
  if (adminPass !== ADMIN_PASS) return res.status(403).json({ error: 'Yönetici şifresi hatalı!' });
  const list = items();
  const filtered = list.filter(x => x.id !== req.params.id);
  saveChannels(filtered);
  res.json({ ok: true });
});

// Ön Yüz HTML Sayfası (Hatasız JS ile)
const HTML_PAGE = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CanlıTV - Yayın, Favoriler ve Canlı Sohbet</title>
    <style>
        :root { --bg: #0f172a; --panel: #1e293b; --border: #334155; --primary: #e11d48; --green: #16a34a; --text: #f8fafc; --muted: #94a3b8; }
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
        body { background: var(--bg); color: var(--text); display: flex; flex-direction: column; min-height: 100vh; }
        header { background: var(--panel); border-bottom: 1px solid var(--border); padding: 15px 25px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; }
        .logo { font-size: 1.4rem; font-weight: bold; color: #fff; display: flex; align-items: center; gap: 8px; }
        .header-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .auth-box { display: flex; align-items: center; gap: 10px; }
        button { padding: 8px 14px; border-radius: 6px; border: none; background: var(--primary); color: #fff; font-weight: 600; cursor: pointer; }
        button.sec { background: var(--border); }
        button.add-btn { background: var(--green); }
        button:hover { opacity: 0.9; }
        .main { display: grid; grid-template-columns: 300px 1fr 320px; gap: 20px; padding: 20px; flex: 1; max-width: 1600px; margin: 0 auto; width: 100%; }
        @media (max-width: 1100px) { .main { grid-template-columns: 1fr; } }
        .sidebar { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 15px; display: flex; flex-direction: column; gap: 10px; max-height: 82vh; overflow-y: auto; }
        .search { padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: #fff; width: 100%; }
        .tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 5px; }
        .tab { padding: 5px 10px; font-size: 0.8rem; background: var(--bg); border: 1px solid var(--border); border-radius: 5px; color: var(--muted); cursor: pointer; }
        .tab.active { background: var(--primary); color: #fff; border-color: var(--primary); }
        .ch-item { display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--bg); border-radius: 8px; cursor: pointer; border: 1px solid transparent; gap: 5px; }
        .ch-item:hover, .ch-item.active { border-color: var(--primary); }
        .ch-info { flex: 1; }
        .ch-info small { color: var(--muted); font-size: 0.75rem; display: block; }
        .icon-btn { background: none; font-size: 1.1rem; padding: 2px 5px; color: var(--muted); }
        .icon-btn.fav-active { color: #facc15; }
        .icon-btn.del-btn:hover { color: #ef4444; }
        .player-wrap { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 20px; display: flex; flex-direction: column; gap: 15px; }
        .video-box { width: 100%; aspect-ratio: 16/9; background: #000; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 15px; text-align: center; padding: 20px; }
        iframe { width: 100%; height: 100%; border: none; }
        .meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .chat-box { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 15px; display: flex; flex-direction: column; height: 82vh; }
        .chat-msgs { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin: 10px 0; padding-right: 5px; }
        .msg { background: var(--bg); padding: 8px 12px; border-radius: 6px; font-size: 0.9rem; word-break: break-word; }
        .msg b { color: #fb7185; margin-right: 5px; }
        .chat-form { display: flex; gap: 8px; }
        input, select { padding: 9px 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: #fff; width: 100%; font-size: 0.95rem; }
        label { font-size: 0.85rem; color: var(--muted); margin-bottom: -6px; }
        .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.8); align-items: center; justify-content: center; z-index: 9999; padding: 15px; }
        .modal.open { display: flex; }
        .modal-card { background: var(--panel); padding: 25px; border-radius: 10px; width: 100%; max-width: 400px; display: flex; flex-direction: column; gap: 12px; border: 1px solid var(--border); }
    </style>
</head>
<body>
<header>
    <div class="logo">📺 CanlıTV</div>
    <div class="header-right">
        <button type="button" class="add-btn" id="btnOpenAdd">+ Yeni Ekle</button>
        <div class="auth-box" id="authArea"></div>
    </div>
</header>
<div class="main">
    <div class="sidebar">
        <input type="text" id="searchBox" class="search" placeholder="Kanal ara...">
        <div class="tabs" id="catTabs">
            <span class="tab active" data-c="all">Tümü</span>
            <span class="tab" data-c="fav">★ Favoriler</span>
            <span class="tab" data-c="ulusal">Ulusal</span>
            <span class="tab" data-c="haber">Haber</span>
            <span class="tab" data-c="spor">Spor</span>
            <span class="tab" data-c="cocuk">Çocuk</span>
            <span class="tab" data-c="eski">Eski Diziler</span>
        </div>
        <div id="channelList"></div>
    </div>
    <div class="player-wrap">
        <div class="video-box" id="playerArea">
            <p style="color:var(--muted)">İzlemek için soldan bir kanal veya dizi seçin.</p>
        </div>
        <div class="meta">
            <div>
                <h2 id="currentTitle">Kanal Seçilmedi</h2>
                <small id="currentSub" style="color:var(--muted)"></small>
            </div>
            <div style="display:flex; gap:10px; align-items:center;">
                <span id="viewCount" style="color:var(--muted); font-size:0.9rem;">👁 0 izlenme</span>
                <button type="button" id="mainFavBtn" class="sec" style="display:none;">☆ Favoriye Ekle</button>
            </div>
        </div>
    </div>
    <div class="chat-box">
        <h3>💬 Oda Sohbeti</h3>
        <div class="chat-msgs" id="chatMsgs"></div>
        <form class="chat-form" id="chatForm">
            <input type="text" id="chatInput" placeholder="Mesaj yaz (Giriş gerekli)..." maxlength="200">
            <button type="submit">Gönder</button>
        </form>
    </div>
</div>

<!-- Giriş / Kayıt Modalı -->
<div class="modal" id="authModal">
    <div class="modal-card">
        <h3 id="modalTitle">Giriş Yap</h3>
        <input type="text" id="uName" placeholder="Kullanıcı adı (3-20 karakter)">
        <input type="email" id="uEmail" placeholder="E-posta (Bildirimler için)" style="display:none;">
        <input type="password" id="uPass" placeholder="Şifre (en az 6 karakter)">
        <p id="authErr" style="color:#fb7185; font-size:0.85rem;"></p>
        <button type="button" id="authSubmit">Devam Et</button>
        <button type="button" class="sec" id="btnCloseAuth">İptal</button>
    </div>
</div>

<!-- Yeni Kanal / Dizi Ekleme Modalı -->
<div class="modal" id="addModal">
    <div class="modal-card">
        <h3>➕ Yeni Kanal veya Dizi Ekle</h3>
        <label>Kanal / Dizi Adı</label>
        <input type="text" id="chName" placeholder="Örn: Kral Pop TV veya Yaprak Dökümü">
        
        <label>Kategori</label>
        <select id="chCat">
            <option value="ulusal">Ulusal</option>
            <option value="haber">Haber</option>
            <option value="spor">Spor</option>
            <option value="cocuk">Çocuk & Belgesel</option>
            <option value="eski">Eski Diziler</option>
        </select>

        <label>Yayın Türü</label>
        <select id="chType">
            <option value="url">Resmi Web Sitesi Linki (https://...)</option>
            <option value="youtube">YouTube Canlı Yayın Kanal ID (UC...)</option>
            <option value="playlist">Eski Dizi YouTube Oynatma Listesi ID (PL...)</option>
        </select>

        <label id="chValLabel">Resmi Yayın Linki</label>
        <input type="text" id="chVal" placeholder="https://www.kanal.com.tr/canli-yayin">

        <label>Yayın Bildirim Saati</label>
        <input type="time" id="chTime" value="20:00">

        <label>Yönetici Şifresi (Varsayılan: 123456)</label>
        <input type="password" id="chAdminPass" placeholder="Şifreyi girin (123456)">

        <p id="addErr" style="color:#fb7185; font-size:0.85rem;"></p>
        <button type="button" class="add-btn" id="btnSaveChannel">Kaydet ve Ekle</button>
        <button type="button" class="sec" id="btnCloseAdd">İptal</button>
    </div>
</div>

<script>
    var items = [];
    var state = { me: null, views: {}, favs: [] };
    var activeItem = null;
    var activeCat = 'all';
    var ws = null;
    var isRegister = false;

    document.getElementById('btnOpenAdd').addEventListener('click', function() {
        document.getElementById('addErr').textContent = '';
        document.getElementById('addModal').classList.add('open');
    });

    document.getElementById('btnCloseAdd').addEventListener('click', function() {
        document.getElementById('addModal').classList.remove('open');
    });

    document.getElementById('btnCloseAuth').addEventListener('click', function() {
        document.getElementById('authModal').classList.remove('open');
    });

    document.getElementById('chType').addEventListener('change', function() {
        var t = this.value;
        var lbl = document.getElementById('chValLabel');
        var inp = document.getElementById('chVal');
        if (t === 'url') {
            lbl.textContent = 'Resmi Yayın Linki';
            inp.placeholder = 'https://www.kanal.com.tr/canli-yayin';
        } else if (t === 'youtube') {
            lbl.textContent = 'YouTube Kanal ID (UC ile başlar)';
            inp.placeholder = 'UC3X2_321_0wJ0u2oK_37G8w';
        } else {
            lbl.textContent = 'YouTube Oynatma Listesi ID (PL ile başlar)';
            inp.placeholder = 'PLw212e8_u3x3_u3x3_u3x3';
        }
    });

    document.getElementById('btnSaveChannel').addEventListener('click', async function() {
        var body = {
            name: document.getElementById('chName').value,
            category: document.getElementById('chCat').value,
            type: document.getElementById('chType').value,
            value: document.getElementById('chVal').value,
            time: document.getElementById('chTime').value,
            adminPass: document.getElementById('chAdminPass').value
        };
        var res = await fetch('/api/channels', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        var data = await res.json();
        if (!res.ok) {
            document.getElementById('addErr').textContent = data.error;
        } else {
            document.getElementById('chName').value = '';
            document.getElementById('chVal').value = '';
            document.getElementById('addModal').classList.remove('open');
            await reloadChannels();
            selectItem(data.item);
        }
    });

    async function deleteChannel(id, name) {
        var pass = prompt(name + ' kanalını silmek için yönetici şifresini girin (Varsayılan: 123456):');
        if (!pass) return;
        var res = await fetch('/api/channels/' + id, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminPass: pass })
        });
        var data = await res.json();
        if (!res.ok) {
            alert(data.error);
        } else {
            await reloadChannels();
        }
    }

    async function reloadChannels() {
        var r = await fetch('/items.json?t=' + Date.now());
        items = await r.json();
        renderList();
    }

    async function init() {
        await reloadChannels();
        await refreshState();
        if (items.length) selectItem(items[0]);
    }

    async function refreshState() {
        var r = await fetch('/api/state?t=' + Date.now());
        state = await r.json();
        renderAuth();
        renderList();
        updateFavButton();
    }

    function renderAuth() {
        var area = document.getElementById('authArea');
        area.innerHTML = '';
        if (state.me) {
            var span = document.createElement('span');
            span.innerHTML = '👤 <b>' + state.me.username + '</b>';
            var btnOut = document.createElement('button');
            btnOut.type = 'button';
            btnOut.className = 'sec';
            btnOut.textContent = 'Çıkış';
            btnOut.onclick = logout;
            area.appendChild(span);
            area.appendChild(btnOut);
        } else {
            var btnIn = document.createElement('button');
            btnIn.type = 'button';
            btnIn.className = 'sec';
            btnIn.textContent = 'Giriş Yap';
            btnIn.onclick = function() { openModal(false); };
            var btnReg = document.createElement('button');
            btnReg.type = 'button';
            btnReg.textContent = 'Kayıt Ol';
            btnReg.onclick = function() { openModal(true); };
            area.appendChild(btnIn);
            area.appendChild(btnReg);
        }
    }

    function renderList() {
        var list = document.getElementById('channelList');
        var q = document.getElementById('searchBox').value.toLowerCase();
        list.innerHTML = '';
        items.filter(function(i) {
            var matchCat = activeCat === 'all' ? true : activeCat === 'fav' ? state.favs.includes(i.id) : i.c === activeCat;
            var matchQ = i.n.toLowerCase().includes(q);
            return matchCat && matchQ;
        }).forEach(function(i) {
            var isFav = state.favs.includes(i.id);
            var div = document.createElement('div');
            div.className = 'ch-item ' + (activeItem && activeItem.id === i.id ? 'active' : '');
            
            var info = document.createElement('div');
            info.className = 'ch-info';
            info.innerHTML = '<b>' + i.n + '</b><small>👁 ' + (state.views[i.id] || 0) + ' • Saat: ' + (i.t || '-') + '</small>';
            info.onclick = function() { selectItem(i); };

            var favBtn = document.createElement('button');
            favBtn.type = 'button';
            favBtn.className = 'icon-btn ' + (isFav ? 'fav-active' : '');
            favBtn.textContent = isFav ? '★' : '☆';
            favBtn.title = 'Favoriye ekle/çıkar';
            favBtn.onclick = function(e) { e.stopPropagation(); toggleFav(i.id); };

            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'icon-btn del-btn';
            delBtn.textContent = '🗑';
            delBtn.title = 'Kanalı sil';
            delBtn.onclick = function(e) { e.stopPropagation(); deleteChannel(i.id, i.n); };

            div.appendChild(info);
            div.appendChild(favBtn);
            div.appendChild(delBtn);
            list.appendChild(div);
        });
    }

    async function selectItem(item) {
        activeItem = item;
        renderList();
        document.getElementById('currentTitle').textContent = item.n;
        document.getElementById('currentSub').textContent = 'Bildirim Saati: ' + (item.t || 'Belirtilmemiş') + ' (Favoriye eklerseniz yayında e-posta gelir)';
        updateFavButton();

        var vRes = await fetch('/api/view/' + item.id, { method: 'POST' });
        if (vRes.ok) {
            var data = await vRes.json();
            state.views[item.id] = data.n;
            document.getElementById('viewCount').textContent = '👁 ' + data.n + ' izlenme';
            renderList();
        }

        var box = document.getElementById('playerArea');
        box.innerHTML = '';
        if (item.c === 'eski') {
            if (item.pl) {
                var ifr = document.createElement('iframe');
                ifr.src = 'https://www.youtube.com/embed/videoseries?list=' + item.pl;
                ifr.allowFullscreen = true;
                box.appendChild(ifr);
            } else {
                var p = document.createElement('p');
                p.textContent = 'Bu eski dizi için doğrudan oynatma listesi eklenmemiş.';
                var a = document.createElement('a');
                a.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(item.n + ' full bölüm');
                a.target = '_blank';
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = 'YouTube Arama Sayfasına Git ↗';
                a.appendChild(btn);
                box.appendChild(p);
                box.appendChild(a);
            }
        } else if (item.y && !item.u) {
            var ifr2 = document.createElement('iframe');
            ifr2.src = 'https://www.youtube.com/embed/live_stream?channel=' + item.y + '&autoplay=1';
            ifr2.allow = 'autoplay; encrypted-media';
            ifr2.allowFullscreen = true;
            box.appendChild(ifr2);
        } else {
            var url = item.u || ('https://www.youtube.com/channel/' + item.y + '/live');
            var p2 = document.createElement('p');
            p2.textContent = 'Bu kanal yayıncı politikası gereği resmi web sitesi üzerinden izlenmektedir.';
            var a2 = document.createElement('a');
            a2.href = url;
            a2.target = '_blank';
            a2.rel = 'noopener';
            var btn2 = document.createElement('button');
            btn2.type = 'button';
            btn2.textContent = 'Resmi Yayını Aç ↗';
            a2.appendChild(btn2);
            box.appendChild(p2);
            box.appendChild(a2);
        }

        connectChat(item.id);
    }

    async function toggleFav(id) {
        var res = await fetch('/api/fav/' + id, { method: 'POST' });
        if (res.status === 401) return openModal(false);
        await refreshState();
    }

    function updateFavButton() {
        var btn = document.getElementById('mainFavBtn');
        if (!activeItem) return;
        btn.style.display = 'inline-block';
        var isFav = state.favs.includes(activeItem.id);
        btn.textContent = isFav ? '★ Favorilerde' : '☆ Favoriye Ekle';
        btn.onclick = function() { toggleFav(activeItem.id); };
    }

    function connectChat(roomId) {
        if (ws) ws.close();
        var msgs = document.getElementById('chatMsgs');
        msgs.innerHTML = '';
        var proto = location.protocol === 'https:' ? 'wss' : 'ws';
        ws = new WebSocket(proto + '://' + location.host + '/chat?room=' + roomId);
        ws.onmessage = function(e) {
            var data = JSON.parse(e.data);
            if (data.h) data.h.forEach(appendMsg);
            else appendMsg(data);
        };
    }

    function appendMsg(m) {
        var msgs = document.getElementById('chatMsgs');
        var div = document.createElement('div');
        div.className = 'msg';
        var b = document.createElement('b');
        b.textContent = m.u + ': ';
        var span = document.createElement('span');
        span.textContent = m.t;
        div.appendChild(b);
        div.appendChild(span);
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    document.getElementById('chatForm').onsubmit = function(e) {
        e.preventDefault();
        if (!state.me) return openModal(false);
        var inp = document.getElementById('chatInput');
        if (inp.value.trim() && ws && ws.readyState === 1) {
            ws.send(inp.value.trim());
            inp.value = '';
        }
    };

    document.getElementById('searchBox').oninput = renderList;
    document.querySelectorAll('.tab').forEach(function(t) {
        t.onclick = function() {
            document.querySelectorAll('.tab').forEach(function(x) { x.classList.remove('active'); });
            t.classList.add('active');
            activeCat = t.dataset.c;
            renderList();
        };
    });

    function openModal(reg) {
        isRegister = reg;
        document.getElementById('modalTitle').textContent = reg ? 'Kayıt Ol' : 'Giriş Yap';
        document.getElementById('uEmail').style.display = reg ? 'block' : 'none';
        document.getElementById('authErr').textContent = '';
        document.getElementById('authModal').classList.add('open');
    }

    document.getElementById('authSubmit').onclick = async function() {
        var body = {
            username: document.getElementById('uName').value,
            email: document.getElementById('uEmail').value,
            password: document.getElementById('uPass').value
        };
        var res = await fetch(isRegister ? '/api/register' : '/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        var data = await res.json();
        if (!res.ok) document.getElementById('authErr').textContent = data.error;
        else {
            document.getElementById('authModal').classList.remove('open');
            refreshState();
        }
    };

    async function logout() {
        await fetch('/api/logout', { method: 'POST' });
        refreshState();
    }

    init();
</script>
</body>
</html>`;

app.get('/', (req, res) => res.type('html').send(HTML_PAGE));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/chat' });
const rooms = new Map();
const hist = new Map();

wss.on('connection', (ws, req) => {
  const room = new URL(req.url, 'http://x').searchParams.get('room') || '';
  if (!ids().has(room)) return ws.close();
  const user = userOf(req);
  if (!rooms.has(room)) rooms.set(room, new Set());
  rooms.get(room).add(ws);
  ws.send(JSON.stringify({ h: hist.get(room) || [] }));
  ws.on('message', d => {
    if (!user) return;
    const t = String(d).trim().slice(0, 200);
    if (!t) return;
    const m = { u: user.username, t, at: Date.now() };
    const h = hist.get(room) || [];
    h.push(m);
    hist.set(room, h.slice(-50));
    rooms.get(room).forEach(c => c.readyState === 1 && c.send(JSON.stringify(m)));
  });
  ws.on('close', () => rooms.get(room).delete(ws));
});

const mailer = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: +(process.env.SMTP_PORT || 587),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
}) : null;

setInterval(() => {
  const n = new Date();
  const p = x => String(x).padStart(2, '0');
  const hm = p(n.getHours()) + ':' + p(n.getMinutes());
  const day = n.toISOString().slice(0, 10);
  const db = loadData();
  let changed = false;

  items().filter(i => i.t === hm).forEach(i => {
    db.users.forEach(async u => {
      const userFavs = db.favs[u.id] || [];
      if (!userFavs.includes(i.id)) return;
      const sentKey = `${u.id}_${i.id}_${day}`;
      if (db.sent[sentKey]) return;
      db.sent[sentKey] = true;
      changed = true;
      const msg = {
        from: process.env.MAIL_FROM || 'CanlıTV <noreply@localhost>',
        to: u.email,
        subject: `“${i.n}” yayına başladı!`,
        text: `Merhaba ${u.username},\n\nFavorindeki “${i.n}” şimdi yayında.\n${SITE}\n`
      };
      try {
        mailer ? await mailer.sendMail(msg) : console.log('[E-POSTA - SMTP ayarlı değil]', msg.to, msg.subject);
      } catch (e) {
        console.error('E-posta gönderilemedi:', e.message);
      }
    });
  });

  if (changed) saveData(db);
}, 60000);

server.listen(PORT, () => console.log('CanlıTV çalışıyor: ' + SITE));
