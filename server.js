const express = require('express'), http = require('http'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const bcrypt = require('bcryptjs'), { WebSocketServer } = require('ws'), nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000;
const SITE = process.env.SITE_URL || `http://localhost:${PORT}`;
const ADMIN_PASS = process.env.ADMIN_PASS || '123456';
const DB_FILE = path.join(__dirname, 'data.json');

const DEFAULT_CHANNELS = [
  { id: "trthaber", n: "TRT Haber", c: "haber", y: "wQyRme4Sans", t: "19:00" },
  { id: "cnnturk", n: "CNN Türk", c: "haber", y: "6N8_r2uwLEc", t: "20:00" },
  { id: "ntv", n: "NTV Canlı", c: "haber", y: "pqq5c6k70kk", t: "20:00" },
  { id: "szctv", n: "Sözcü TV", c: "haber", y: "ztmY_cCtUl0", t: "20:00" },
  { id: "haberglobal", n: "Haber Global", c: "haber", y: "6BX-NUzBSp8", t: "20:30" },
  { id: "halktv", n: "Halk TV", c: "haber", y: "ZSWPj9szTf8", t: "21:00" },
  { id: "tv100", n: "TV100", c: "haber", y: "6g_DvD8e2T0", t: "21:00" },
  { id: "aspor", n: "A Spor", c: "spor", y: "ysh-bPiD3Oo", t: "22:00" },
  { id: "trtspor", n: "TRT Spor", c: "spor", y: "3X2_321_0wJ", t: "20:00" },
  { id: "trtcocuk", n: "TRT Çocuk", c: "cocuk", y: "p7_823_910A", t: "18:00" },
  { id: "behzatc", n: "Behzat Ç. (Tüm Bölümler)", c: "eski", pl: "PL2ofmJ1NPv0ByDdSxX69jdvrnrIgywwFT", t: "22:00" },
  { id: "leylailemecnun", n: "Leyla ile Mecnun", c: "eski", y: "9RTyy-LxxDA", t: "21:00" }
];

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const init = { users: [], sessions: {}, favs: {}, views: {}, sent: {}, channels: DEFAULT_CHANNELS };
    fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2));
    return init;
  }
  const d = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  if (!d.channels || !d.channels.length) d.channels = DEFAULT_CHANNELS;
  return d;
}
let db = loadDB();
const saveDB = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

const items = () => db.channels;
const ids = () => new Set(items().map(i => i.id));
const cookie = r => Object.fromEntries((r.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(a => a[0] && a[1]));
const userOf = r => {
  const uid = db.sessions[cookie(r).t];
  return uid ? db.users.find(u => u.id === uid) : null;
};
const startSession = (res, uid) => {
  const t = crypto.randomBytes(24).toString('hex');
  db.sessions[t] = uid;
  saveDB();
  res.setHeader('Set-Cookie', `t=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
};

const app = express();
app.use(express.json());
app.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

const need = (req, res, next) => { req.user = userOf(req); req.user ? next() : res.status(401).json({ error: 'Önce giriş yapın.' }); };

app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body || {};
  if (!/^[\w.-]{3,20}$/.test(username || '')) return res.status(400).json({ error: 'Kullanıcı adı 3-20 karakter olmalı.' });
  if (!/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ error: 'Geçerli bir e-posta girin.' });
  if ((password || '').length < 6) return res.status(400).json({ error: 'Şifre en az 6 karakter olmalı.' });
  if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ error: 'Bu kullanıcı adı alınmış.' });
  const uid = Date.now();
  db.users.push({ id: uid, username, email, hash: bcrypt.hashSync(password, 10) });
  startSession(res, uid);
  res.json({ me: { username } });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const u = db.users.find(x => x.username === username);
  if (!u || !bcrypt.compareSync(password || '', u.hash)) return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
  startSession(res, u.id);
  res.json({ me: { username: u.username } });
});

app.post('/api/logout', (req, res) => {
  const t = cookie(req).t;
  if (t && db.sessions[t]) { delete db.sessions[t]; saveDB(); }
  res.setHeader('Set-Cookie', 't=; Path=/; Max-Age=0');
  res.json({});
});

app.get('/api/state', (req, res) => {
  const u = userOf(req);
  res.json({
    me: u ? { username: u.username } : null,
    views: db.views,
    favs: u ? (db.favs[u.id] || []) : [],
    channels: db.channels
  });
});

app.post('/api/view/:id', (req, res) => {
  if (!ids().has(req.params.id)) return res.sendStatus(404);
  db.views[req.params.id] = (db.views[req.params.id] || 0) + 1;
  saveDB();
  res.json({ n: db.views[req.params.id] });
});

app.post('/api/fav/:id', need, (req, res) => {
  if (!ids().has(req.params.id)) return res.sendStatus(404);
  const list = db.favs[req.user.id] || [];
  const idx = list.indexOf(req.params.id);
  if (idx === -1) list.push(req.params.id); else list.splice(idx, 1);
  db.favs[req.user.id] = list;
  saveDB();
  res.json({ fav: idx === -1 });
});

app.post('/api/admin/add', (req, res) => {
  const { pass, name, category, link, time } = req.body || {};
  if (pass !== ADMIN_PASS) return res.status(403).json({ error: 'Yönetici şifresi hatalı!' });
  if (!name || !link) return res.status(400).json({ error: 'İsim ve YouTube linki zorunludur.' });

  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Math.floor(Math.random() * 1000);
  const item = { id, n: name.trim(), c: category || 'haber', t: time || '20:00' };

  const plMatch = link.match(/[?&]list=([^&#]+)/);
  const vMatch = link.match(/(?:v=|youtu\.be\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);

  if (plMatch) item.pl = plMatch[1];
  else if (vMatch) item.y = vMatch[1];
  else item.y = link.trim();

  db.channels.unshift(item);
  saveDB();
  res.json({ ok: true });
});

app.post('/api/admin/delete', (req, res) => {
  const { pass, id } = req.body || {};
  if (pass !== ADMIN_PASS) return res.status(403).json({ error: 'Yönetici şifresi hatalı!' });
  db.channels = db.channels.filter(c => c.id !== id);
  saveDB();
  res.json({ ok: true });
});

app.post('/api/admin/reset', (req, res) => {
  const { pass } = req.body || {};
  if (pass !== ADMIN_PASS) return res.status(403).json({ error: 'Yönetici şifresi hatalı!' });
  db.channels = DEFAULT_CHANNELS;
  saveDB();
  res.json({ ok: true });
});

const HTML_PAGE = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CanlıTV+ | Kesintisiz Yayın & Sohbet</title>
    <style>
        :root {
            --bg: #07090e;
            --surface: rgba(17, 22, 34, 0.85);
            --surface-hover: rgba(30, 39, 58, 0.9);
            --border: rgba(255, 255, 255, 0.08);
            --primary: #f43f5e;
            --primary-glow: rgba(244, 63, 94, 0.35);
            --accent: #10b981;
            --text: #f8fafc;
            --muted: #94a3b8;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
        body {
            background: radial-gradient(circle at top left, #131b2e, #07090e 60%);
            color: var(--text);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }
        header {
            background: rgba(10, 14, 23, 0.8);
            backdrop-filter: blur(16px);
            border-bottom: 1px solid var(--border);
            padding: 14px 28px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 40;
            flex-wrap: wrap;
            gap: 12px;
        }
        .brand { display: flex; align-items: center; gap: 10px; font-size: 1.35rem; font-weight: 700; letter-spacing: -0.5px; }
        .brand-badge { background: var(--primary); color: #fff; font-size: 0.7rem; padding: 3px 8px; border-radius: 6px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 12px var(--primary-glow); }
        .top-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        button {
            padding: 9px 16px;
            border-radius: 10px;
            border: 1px solid transparent;
            background: var(--primary);
            color: #fff;
            font-weight: 600;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s ease;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        button:hover { transform: translateY(-1px); box-shadow: 0 4px 15px var(--primary-glow); }
        button.glass { background: rgba(255,255,255,0.06); border-color: var(--border); color: var(--text); box-shadow: none; }
        button.glass:hover { background: rgba(255,255,255,0.12); }
        button.emerald { background: var(--accent); box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25); }
        .layout {
            display: grid;
            grid-template-columns: 310px 1fr 340px;
            gap: 20px;
            padding: 20px 28px;
            max-width: 1720px;
            margin: 0 auto;
            width: 100%;
            flex: 1;
        }
        @media (max-width: 1200px) { .layout { grid-template-columns: 1fr; padding: 15px; } }
        .panel {
            background: var(--surface);
            backdrop-filter: blur(12px);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 18px;
            display: flex;
            flex-direction: column;
        }
        .sidebar { max-height: calc(100vh - 105px); }
        .search-wrap { position: relative; margin-bottom: 12px; }
        .search-input {
            width: 100%;
            padding: 10px 14px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: rgba(0,0,0,0.35);
            color: #fff;
            font-size: 0.88rem;
            outline: none;
            transition: border 0.2s;
        }
        .search-input:focus { border-color: var(--primary); }
        .pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
        .pill {
            padding: 6px 11px;
            border-radius: 8px;
            font-size: 0.78rem;
            font-weight: 600;
            background: rgba(255,255,255,0.04);
            color: var(--muted);
            cursor: pointer;
            border: 1px solid transparent;
            transition: all 0.2s;
        }
        .pill:hover { color: #fff; background: rgba(255,255,255,0.08); }
        .pill.active { background: var(--primary); color: #fff; box-shadow: 0 2px 10px var(--primary-glow); }
        .ch-list { overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px; flex: 1; }
        .ch-list::-webkit-scrollbar, .chat-feed::-webkit-scrollbar { width: 5px; }
        .ch-list::-webkit-scrollbar-thumb, .chat-feed::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 10px; }
        .ch-card {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 11px 14px;
            border-radius: 12px;
            background: rgba(255,255,255,0.03);
            border: 1px solid transparent;
            cursor: pointer;
            transition: all 0.2s;
        }
        .ch-card:hover { background: var(--surface-hover); transform: translateX(3px); }
        .ch-card.active {
            background: linear-gradient(90deg, rgba(244,63,94,0.18), rgba(244,63,94,0.04));
            border-color: rgba(244,63,94,0.5);
        }
        .ch-meta { flex: 1; }
        .ch-title { font-weight: 600; font-size: 0.92rem; display: flex; align-items: center; gap: 8px; }
        .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--primary); box-shadow: 0 0 8px var(--primary); }
        .ch-sub { font-size: 0.75rem; color: var(--muted); margin-top: 3px; }
        .ch-btns { display: flex; align-items: center; gap: 2px; }
        .icon-btn { background: none; border: none; padding: 5px; font-size: 1rem; color: var(--muted); box-shadow: none; }
        .icon-btn:hover { color: #fff; transform: scale(1.15); box-shadow: none; }
        .icon-btn.fav-on { color: #fbbf24; }
        .stage { gap: 16px; }
        .screen {
            width: 100%;
            aspect-ratio: 16/9;
            background: #000;
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 20px 50px rgba(0,0,0,0.6);
            border: 1px solid var(--border);
            position: relative;
        }
        iframe { width: 100%; height: 100%; border: none; }
        .now-playing {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            padding: 4px 4px 0;
        }
        .np-title { font-size: 1.3rem; font-weight: 700; display: flex; align-items: center; gap: 10px; }
        .np-info { color: var(--muted); font-size: 0.83rem; margin-top: 4px; }
        .stats-pill { background: rgba(255,255,255,0.06); padding: 7px 13px; border-radius: 10px; font-size: 0.83rem; color: var(--muted); border: 1px solid var(--border); }
        .chat-panel { max-height: calc(100vh - 105px); }
        .chat-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
        .chat-feed { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 14px 4px; }
        .bubble {
            background: rgba(255,255,255,0.04);
            border: 1px solid var(--border);
            padding: 10px 13px;
            border-radius: 12px;
            font-size: 0.86rem;
            line-height: 1.4;
            word-break: break-word;
        }
        .bubble b { color: #fb7185; font-weight: 600; margin-right: 6px; }
        .chat-input-row { display: flex; gap: 8px; padding-top: 10px; border-top: 1px solid var(--border); }
        .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(6px); align-items: center; justify-content: center; z-index: 100; padding: 15px; }
        .modal.open { display: flex; }
        .modal-box {
            background: #111622;
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 24px;
            width: 100%;
            max-width: 400px;
            display: flex;
            flex-direction: column;
            gap: 12px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.7);
        }
        select, .m-input {
            width: 100%;
            padding: 11px 14px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: #07090e;
            color: #fff;
            font-size: 0.9rem;
            outline: none;
        }
        select:focus, .m-input:focus { border-color: var(--primary); }
    </style>
</head>
<body>

<header>
    <div class="brand">
        <span>📺 CanlıTV</span>
        <span class="brand-badge">Canlı</span>
    </div>
    <div class="top-actions">
        <button class="emerald" id="btnAddOpen">+ Kanal / Dizi Ekle</button>
        <button class="glass" id="btnReset">↻ Listeyi Sıfırla</button>
        <div id="authArea" style="display:flex; gap:8px; align-items:center;"></div>
    </div>
</header>

<div class="layout">
    <aside class="panel sidebar">
        <div class="search-wrap">
            <input type="text" id="searchBox" class="search-input" placeholder="Kanal veya dizi ara...">
        </div>
        <div class="pills" id="catTabs">
            <span class="pill active" data-c="all">Tümü</span>
            <span class="pill" data-c="fav">★ Favoriler</span>
            <span class="pill" data-c="haber">Haber</span>
            <span class="pill" data-c="spor">Spor</span>
            <span class="pill" data-c="cocuk">Çocuk</span>
            <span class="pill" data-c="eski">Diziler</span>
        </div>
        <div class="ch-list" id="channelList"></div>
    </aside>

    <main class="panel stage">
        <div class="screen" id="playerArea"></div>
        <div class="now-playing">
            <div>
                <div class="np-title" id="currentTitle">Yükleniyor...</div>
                <div class="np-info" id="currentSub"></div>
            </div>
            <div style="display:flex; gap:10px; align-items:center;">
                <span class="stats-pill" id="viewCount">👁 0 izlenme</span>
                <button class="glass" id="mainFavBtn">☆ Favoriye Ekle</button>
            </div>
        </div>
    </main>

    <aside class="panel chat-panel">
        <div class="chat-header">
            <h3 style="font-size:1rem;">💬 Canlı Oda Sohbeti</h3>
            <span style="font-size:0.75rem; color:var(--accent);">● Çevrimiçi</span>
        </div>
        <div class="chat-feed" id="chatMsgs"></div>
        <form class="chat-input-row" id="chatForm">
            <input type="text" id="chatInput" class="search-input" placeholder="Sohbete katıl (Giriş gerekli)..." maxlength="200">
            <button type="submit">Gönder</button>
        </form>
    </aside>
</div>

<div class="modal" id="authModal">
    <div class="modal-box">
        <h3 id="modalTitle">Giriş Yap</h3>
        <input type="text" id="uName" class="m-input" placeholder="Kullanıcı adı">
        <input type="email" id="uEmail" class="m-input" placeholder="E-posta (Bildirimler için)" style="display:none;">
        <input type="password" id="uPass" class="m-input" placeholder="Şifre">
        <p id="authErr" style="color:#fb7185; font-size:0.83rem;"></p>
        <button id="authSubmit">Devam Et</button>
        <button class="glass" id="btnAuthCancel">Vazgeç</button>
    </div>
</div>

<div class="modal" id="addModal">
    <div class="modal-box">
        <h3>Yeni Yayın veya Dizi Ekle</h3>
        <input type="text" id="aName" class="m-input" placeholder="Kanal veya Dizi Adı">
        <select id="aCat">
            <option value="haber">Haber</option>
            <option value="spor">Spor</option>
            <option value="cocuk">Çocuk</option>
            <option value="eski">Eski Dizi / Oynatma Listesi</option>
        </select>
        <input type="text" id="aLink" class="m-input" placeholder="YouTube Canlı Yayın veya Playlist Linki">
        <input type="text" id="aTime" class="m-input" placeholder="Bildirim Saati (Örn: 20:00)" value="20:00">
        <input type="password" id="aPass" class="m-input" placeholder="Yönetici Şifresi (Varsayılan: 123456)">
        <p id="addErr" style="color:#fb7185; font-size:0.83rem;"></p>
        <button class="emerald" id="btnAddSave">Kaydet ve Yayınla</button>
        <button class="glass" id="btnAddCancel">Kapat</button>
    </div>
</div>

<script>
    let items = [], state = { me: null, views: {}, favs: [] }, activeItem = null, activeCat = 'all', ws = null, isRegister = false;

    async function refreshState() {
        const res = await fetch('/api/state');
        state = await res.json();
        items = state.channels || [];
        renderAuth();
        renderList();
        if (!activeItem && items.length) selectItem(items[0]);
        else updateFavButton();
    }

    function renderAuth() {
        const area = document.getElementById('authArea');
        area.innerHTML = '';
        if (state.me) {
            const span = document.createElement('span');
            span.style.fontSize = '0.88rem';
            span.innerHTML = '👤 <b>' + state.me.username + '</b>';
            const btnOut = document.createElement('button');
            btnOut.className = 'glass';
            btnOut.textContent = 'Çıkış';
            btnOut.onclick = logout;
            area.append(span, btnOut);
        } else {
            const b1 = document.createElement('button');
            b1.className = 'glass';
            b1.textContent = 'Giriş Yap';
            b1.onclick = () => openAuth(false);
            const b2 = document.createElement('button');
            b2.textContent = 'Kayıt Ol';
            b2.onclick = () => openAuth(true);
            area.append(b1, b2);
        }
    }

    function renderList() {
        const list = document.getElementById('channelList');
        const q = document.getElementById('searchBox').value.toLowerCase();
        list.innerHTML = '';
        items.filter(i => {
            const matchCat = activeCat === 'all' ? true : activeCat === 'fav' ? state.favs.includes(i.id) : i.c === activeCat;
            return matchCat && i.n.toLowerCase().includes(q);
        }).forEach(i => {
            const isFav = state.favs.includes(i.id);
            const card = document.createElement('div');
            card.className = 'ch-card' + (activeItem && activeItem.id === i.id ? ' active' : '');

            const meta = document.createElement('div');
            meta.className = 'ch-meta';
            meta.innerHTML = '<div class="ch-title"><span class="live-dot"></span>' + i.n + '</div>' +
                             '<div class="ch-sub">👁 ' + (state.views[i.id] || 0) + ' • Bildirim: ' + (i.t || '-') + '</div>';
            meta.onclick = () => selectItem(i);

            const btns = document.createElement('div');
            btns.className = 'ch-btns';

            const fBtn = document.createElement('button');
            fBtn.className = 'icon-btn' + (isFav ? ' fav-on' : '');
            fBtn.textContent = isFav ? '★' : '☆';
            fBtn.onclick = (e) => { e.stopPropagation(); toggleFav(i.id); };

            const dBtn = document.createElement('button');
            dBtn.className = 'icon-btn';
            dBtn.textContent = '🗑';
            dBtn.onclick = (e) => { e.stopPropagation(); deleteChannel(i.id, i.n); };

            btns.append(fBtn, dBtn);
            card.append(meta, btns);
            list.appendChild(card);
        });
    }

    async function selectItem(item) {
        activeItem = item;
        renderList();
        document.getElementById('currentTitle').innerHTML = '<span class="live-dot"></span>' + item.n;
        document.getElementById('currentSub').textContent = 'Yayın Saati: ' + (item.t || '7/24 Canlı') + ' • Favoriye eklerseniz başlangıçta e-posta bildirimi alırsınız';
        updateFavButton();

        const vRes = await fetch('/api/view/' + item.id, { method: 'POST' });
        if (vRes.ok) {
            const data = await vRes.json();
            state.views[item.id] = data.n;
            document.getElementById('viewCount').textContent = '👁 ' + data.n + ' izlenme';
            renderList();
        }

        const box = document.getElementById('playerArea');
        if (item.pl) {
            box.innerHTML = '<iframe src="https://www.youtube.com/embed/videoseries?list=' + item.pl + '&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
        } else {
            box.innerHTML = '<iframe src="https://www.youtube.com/embed/' + item.y + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
        }

        connectChat(item.id);
    }

    async function toggleFav(id) {
        const res = await fetch('/api/fav/' + id, { method: 'POST' });
        if (res.status === 401) return openAuth(false);
        await refreshState();
    }

    function updateFavButton() {
        const btn = document.getElementById('mainFavBtn');
        if (!activeItem) return;
        const isFav = state.favs.includes(activeItem.id);
        btn.textContent = isFav ? '★ Favorilerde' : '☆ Favoriye Ekle';
        btn.onclick = () => toggleFav(activeItem.id);
    }

    async function deleteChannel(id, name) {
        const pass = prompt(name + ' silinsin mi? Yönetici şifresini girin:');
        if (!pass) return;
        const res = await fetch('/api/admin/delete', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass, id })
        });
        const data = await res.json();
        if (!res.ok) alert(data.error);
        else { if (activeItem && activeItem.id === id) activeItem = null; refreshState(); }
    }

    document.getElementById('btnReset').onclick = async () => {
        const pass = prompt('Tüm liste en güncel çalışan yayınlarla sıfırlansın mı? Yönetici şifresini girin:');
        if (!pass) return;
        const res = await fetch('/api/admin/reset', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass })
        });
        const data = await res.json();
        if (!res.ok) alert(data.error);
        else { activeItem = null; refreshState(); }
    };

    function connectChat(roomId) {
        if (ws) ws.close();
        const msgs = document.getElementById('chatMsgs');
        msgs.innerHTML = '';
        const proto = location.protocol === 'https:' ? 'wss' : 'ws';
        ws = new WebSocket(proto + '://' + location.host + '/chat?room=' + roomId);
        ws.onmessage = e => {
            const data = JSON.parse(e.data);
            if (data.h) data.h.forEach(appendMsg);
            else appendMsg(data);
        };
    }

    function appendMsg(m) {
        const msgs = document.getElementById('chatMsgs');
        const div = document.createElement('div');
        div.className = 'bubble';
        div.innerHTML = '<b>' + m.u + ':</b> ' + m.t.replace(/</g, '&lt;');
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    document.getElementById('chatForm').onsubmit = e => {
        e.preventDefault();
        if (!state.me) return openAuth(false);
        const inp = document.getElementById('chatInput');
        if (inp.value.trim() && ws && ws.readyState === 1) {
            ws.send(inp.value.trim());
            inp.value = '';
        }
    };

    document.getElementById('searchBox').oninput = renderList;
    document.querySelectorAll('.pill').forEach(t => {
        t.onclick = () => {
            document.querySelectorAll('.pill').forEach(x => x.classList.remove('active'));
            t.classList.add('active');
            activeCat = t.dataset.c;
            renderList();
        };
    });

    function openAuth(reg) {
        isRegister = reg;
        document.getElementById('modalTitle').textContent = reg ? 'Hesap Oluştur' : 'Giriş Yap';
        document.getElementById('uEmail').style.display = reg ? 'block' : 'none';
        document.getElementById('authErr').textContent = '';
        document.getElementById('authModal').classList.add('open');
    }
    document.getElementById('btnAuthCancel').onclick = () => document.getElementById('authModal').classList.remove('open');

    document.getElementById('authSubmit').onclick = async () => {
        const body = {
            username: document.getElementById('uName').value,
            email: document.getElementById('uEmail').value,
            password: document.getElementById('uPass').value
        };
        const res = await fetch(isRegister ? '/api/register' : '/api/login', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok) document.getElementById('authErr').textContent = data.error;
        else { document.getElementById('authModal').classList.remove('open'); refreshState(); }
    };

    document.getElementById('btnAddOpen').onclick = () => {
        document.getElementById('addErr').textContent = '';
        document.getElementById('addModal').classList.add('open');
    };
    document.getElementById('btnAddCancel').onclick = () => document.getElementById('addModal').classList.remove('open');

    document.getElementById('btnAddSave').onclick = async () => {
        const body = {
            name: document.getElementById('aName').value,
            category: document.getElementById('aCat').value,
            link: document.getElementById('aLink').value,
            time: document.getElementById('aTime').value,
            pass: document.getElementById('aPass').value
        };
        const res = await fetch('/api/admin/add', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok) document.getElementById('addErr').textContent = data.error;
        else {
            document.getElementById('aName').value = '';
            document.getElementById('aLink').value = '';
            document.getElementById('addModal').classList.remove('open');
            refreshState();
        }
    };

    async function logout() {
        await fetch('/api/logout', { method: 'POST' });
        refreshState();
    }

    refreshState();
</script>
</body>
</html>`;

app.get('/', (req, res) => res.type('html').send(HTML_PAGE));

const server = http.createServer(app), wss = new WebSocketServer({ server, path: '/chat' }), rooms = new Map(), hist = new Map();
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
  const n = new Date(), p = x => String(x).padStart(2, '0'), hm = p(n.getHours()) + ':' + p(n.getMinutes()), day = n.toISOString().slice(0, 10);
  items().filter(i => i.t === hm).forEach(i => {
    Object.entries(db.favs).forEach(async ([uid, favList]) => {
      if (!favList.includes(i.id)) return;
      const key = `${uid}_${i.id}_${day}`;
      if (db.sent[key]) return;
      const u = db.users.find(x => String(x.id) === String(uid));
      if (!u) return;
      db.sent[key] = true;
      saveDB();
      const msg = {
        from: process.env.MAIL_FROM || 'CanlıTV <noreply@localhost>',
        to: u.email,
        subject: `“${i.n}” yayına başladı!`,
        text: `Merhaba ${u.username},

Favorindeki “${i.n}” şimdi yayında.
${SITE}
`
      };
      try {
        mailer ? await mailer.sendMail(msg) : console.log('[E-POSTA - SMTP ayarlı değil]', msg.to, msg.subject);
      } catch (e) {
        console.error('E-posta gönderilemedi:', e.message);
      }
    });
  });
}, 60000);

server.listen(PORT, () => console.log('CanlıTV+ yayında: ' + SITE));
