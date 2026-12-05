const express = require('express'), http = require('http'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const bcrypt = require('bcryptjs'), { WebSocketServer } = require('ws'), nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000, SITE = process.env.SITE_URL || `http://localhost:${PORT}`;
const DB_PATH = path.join(__dirname, 'data.json');

// Saf JSON tabanli veritabani (C++ derlemesi gerektirmez)
function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (e) {}
  return { users: [], sessions: {}, favs: {}, views: {}, sent: {}, nextUid: 1 };
}

let db = loadDB();
function saveDB() {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

const CHANNELS = [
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

const items = () => CHANNELS;
const ids = () => new Set(items().map(i => i.id));
const cookie = r => Object.fromEntries((r.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(a => a[0] && a[1]));

const userOf = r => {
  const t = cookie(r).t;
  const uid = t && db.sessions[t];
  if (!uid) return null;
  const u = db.users.find(x => x.id === uid);
  return u ? { id: u.id, username: u.username, email: u.email } : null;
};

const start = (res, uid) => {
  const t = crypto.randomBytes(24).toString('hex');
  db.sessions[t] = uid;
  saveDB();
  res.setHeader('Set-Cookie', `t=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
};

const app = express();
app.use(express.json());

const need = (req, res, next) => {
  req.user = userOf(req);
  req.user ? next() : res.status(401).json({ error: 'Önce giriş yapın.' });
};

app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body || {};
  if (!/^[\w.-]{3,20}$/.test(username || '')) return res.status(400).json({ error: 'Kullanıcı adı 3-20 karakter (harf, rakam, . _ -).' });
  if (!/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ error: 'Geçerli bir e-posta girin.' });
  if ((password || '').length < 6) return res.status(400).json({ error: 'Şifre en az 6 karakter olmalı.' });
  if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ error: 'Bu kullanıcı adı alınmış.' });
  }
  const uid = db.nextUid++;
  db.users.push({ id: uid, username, email, hash: bcrypt.hashSync(password, 10) });
  saveDB();
  start(res, uid);
  res.json({ me: { username } });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const u = db.users.find(x => x.username === (username || ''));
  if (!u || !bcrypt.compareSync(password || '', u.hash)) return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
  start(res, u.id);
  res.json({ me: { username: u.username } });
});

app.post('/api/logout', (req, res) => {
  const t = cookie(req).t;
  if (t && db.sessions[t]) {
    delete db.sessions[t];
    saveDB();
  }
  res.setHeader('Set-Cookie', 't=; Path=/; Max-Age=0');
  res.json({});
});

app.get('/api/state', (req, res) => {
  const u = userOf(req);
  res.json({
    me: u && { username: u.username },
    views: db.views,
    favs: u ? (db.favs[u.id] || []) : []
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
  let fav = false;
  if (idx > -1) {
    list.splice(idx, 1);
  } else {
    list.push(req.params.id);
    fav = true;
  }
  db.favs[req.user.id] = list;
  saveDB();
  res.json({ fav });
});

app.get('/items.json', (req, res) => res.json(CHANNELS));

const HTML_PAGE = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CanlıTV - Yayın, Favoriler ve Canlı Sohbet</title>
    <style>
        :root { --bg: #0f172a; --panel: #1e293b; --border: #334155; --primary: #e11d48; --text: #f8fafc; --muted: #94a3b8; }
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
        body { background: var(--bg); color: var(--text); display: flex; flex-direction: column; min-height: 100vh; }
        header { background: var(--panel); border-bottom: 1px solid var(--border); padding: 15px 25px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; }
        .logo { font-size: 1.4rem; font-weight: bold; color: #fff; display: flex; align-items: center; gap: 8px; }
        .auth-box { display: flex; align-items: center; gap: 10px; }
        button { padding: 8px 14px; border-radius: 6px; border: none; background: var(--primary); color: #fff; font-weight: 600; cursor: pointer; }
        button.sec { background: var(--border); }
        button:hover { opacity: 0.9; }
        .main { display: grid; grid-template-columns: 290px 1fr 320px; gap: 20px; padding: 20px; flex: 1; max-width: 1600px; margin: 0 auto; width: 100%; }
        @media (max-width: 1100px) { .main { grid-template-columns: 1fr; } }
        .sidebar { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 15px; display: flex; flex-direction: column; gap: 10px; max-height: 82vh; overflow-y: auto; }
        .search { padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: #fff; width: 100%; }
        .tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 5px; }
        .tab { padding: 5px 10px; font-size: 0.8rem; background: var(--bg); border: 1px solid var(--border); border-radius: 5px; color: var(--muted); cursor: pointer; }
        .tab.active { background: var(--primary); color: #fff; border-color: var(--primary); }
        .ch-item { display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--bg); border-radius: 8px; cursor: pointer; border: 1px solid transparent; }
        .ch-item:hover, .ch-item.active { border-color: var(--primary); }
        .ch-info { flex: 1; }
        .ch-info small { color: var(--muted); font-size: 0.75rem; display: block; }
        .fav-btn { background: none; font-size: 1.2rem; padding: 2px 6px; color: var(--muted); }
        .fav-btn.active { color: #facc15; }
        .player-wrap { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 20px; display: flex; flex-direction: column; gap: 15px; }
        .video-box { width: 100%; aspect-ratio: 16/9; background: #000; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 15px; text-align: center; padding: 20px; }
        iframe { width: 100%; height: 100%; border: none; }
        .meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .chat-box { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 15px; display: flex; flex-direction: column; height: 82vh; }
        .chat-msgs { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin: 10px 0; padding-right: 5px; }
        .msg { background: var(--bg); padding: 8px 12px; border-radius: 6px; font-size: 0.9rem; word-break: break-word; }
        .msg b { color: #fb7185; margin-right: 5px; }
        .chat-form { display: flex; gap: 8px; }
        input { padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: #fff; width: 100%; }
        .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.75); align-items: center; justify-content: center; z-index: 50; }
        .modal.open { display: flex; }
        .modal-card { background: var(--panel); padding: 25px; border-radius: 10px; width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 12px; border: 1px solid var(--border); }
    </style>
</head>
<body>
<header>
    <div class="logo">📺 CanlıTV</div>
    <div class="auth-box" id="authArea"></div>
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
                <button id="mainFavBtn" class="sec" style="display:none;">☆ Favoriye Ekle</button>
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
<div class="modal" id="authModal">
    <div class="modal-card">
        <h3 id="modalTitle">Giriş Yap</h3>
        <input type="text" id="uName" placeholder="Kullanıcı adı (3-20 karakter)">
        <input type="email" id="uEmail" placeholder="E-posta (Bildirimler için)" style="display:none;">
        <input type="password" id="uPass" placeholder="Şifre (en az 6 karakter)">
        <p id="authErr" style="color:#fb7185; font-size:0.85rem;"></p>
        <button id="authSubmit">Devam Et</button>
        <button class="sec" onclick="closeModal()">İptal</button>
    </div>
</div>
<script>
    let items = [], state = { me: null, views: {}, favs: [] }, activeItem = null, activeCat = 'all', ws = null, isRegister = false;

    async function init() {
        items = await (await fetch('/items.json')).json();
        await refreshState();
        if (items.length) selectItem(items[0]);
    }

    async function refreshState() {
        state = await (await fetch('/api/state')).json();
        renderAuth();
        renderList();
        updateFavButton();
    }

    function renderAuth() {
        const area = document.getElementById('authArea');
        if (state.me) {
            area.innerHTML = '<span>👤 <b>' + state.me.username + '</b></span> <button class="sec" onclick="logout()">Çıkış</button>';
        } else {
            area.innerHTML = '<button class="sec" onclick="openModal(false)">Giriş Yap</button> <button onclick="openModal(true)">Kayıt Ol</button>';
        }
    }

    function renderList() {
        const list = document.getElementById('channelList');
        const q = document.getElementById('searchBox').value.toLowerCase();
        list.innerHTML = '';
        items.filter(i => {
            const matchCat = activeCat === 'all' ? true : activeCat === 'fav' ? state.favs.includes(i.id) : i.c === activeCat;
            const matchQ = i.n.toLowerCase().includes(q);
            return matchCat && matchQ;
        }).forEach(i => {
            const isFav = state.favs.includes(i.id);
            const div = document.createElement('div');
            div.className = 'ch-item ' + (activeItem && activeItem.id === i.id ? 'active' : '');
            const info = document.createElement('div');
            info.className = 'ch-info';
            info.innerHTML = '<b>' + i.n + '</b><small>👁 ' + (state.views[i.id] || 0) + ' • Bildirim: ' + (i.t || '-') + '</small>';
            info.onclick = () => selectItem(i);
            const btn = document.createElement('button');
            btn.className = 'fav-btn ' + (isFav ? 'active' : '');
            btn.textContent = isFav ? '★' : '☆';
            btn.onclick = (e) => { e.stopPropagation(); toggleFav(i.id); };
            div.appendChild(info);
            div.appendChild(btn);
            list.appendChild(div);
        });
    }

    async function selectItem(item) {
        activeItem = item;
        renderList();
        document.getElementById('currentTitle').textContent = item.n;
        document.getElementById('currentSub').textContent = 'Bildirim Saati: ' + (item.t || 'Belirtilmemiş') + ' (Favoriye eklerseniz yayında e-posta gelir)';
        updateFavButton();

        const vRes = await fetch('/api/view/' + item.id, { method: 'POST' });
        if (vRes.ok) {
            const data = await vRes.json();
            state.views[item.id] = data.n;
            document.getElementById('viewCount').textContent = '👁 ' + data.n + ' izlenme';
            renderList();
        }

        const box = document.getElementById('playerArea');
        if (item.c === 'eski') {
            if (item.pl) {
                box.innerHTML = '<iframe src="https://www.youtube.com/embed/videoseries?list=' + item.pl + '" allowfullscreen></iframe>';
            } else {
                const q = encodeURIComponent(item.n + ' full bölüm');
                box.innerHTML = '<p>Bu eski dizi için doğrudan oynatma listesi eklenmemiş.</p><a href="https://www.youtube.com/results?search_query=' + q + '" target="_blank"><button>YouTube\'da Ara ↗</button></a>';
            }
        } else if (item.y && !item.u) {
            box.innerHTML = '<iframe src="https://www.youtube.com/embed/live_stream?channel=' + item.y + '&autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
        } else {
            const url = item.u || ('https://www.youtube.com/channel/' + item.y + '/live');
            box.innerHTML = '<p>Bu kanal yayıncı politikası gereği resmi web sitesi üzerinden izlenmektedir.</p><a href="' + url + '" target="_blank" rel="noopener"><button>Resmi Yayını Aç ↗</button></a>';
        }

        connectChat(item.id);
    }

    async function toggleFav(id) {
        const res = await fetch('/api/fav/' + id, { method: 'POST' });
        if (res.status === 401) return openModal(false);
        await refreshState();
    }

    function updateFavButton() {
        const btn = document.getElementById('mainFavBtn');
        if (!activeItem) return;
        btn.style.display = 'inline-block';
        const isFav = state.favs.includes(activeItem.id);
        btn.textContent = isFav ? '★ Favorilerde' : '☆ Favoriye Ekle';
        btn.onclick = () => toggleFav(activeItem.id);
    }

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
        div.className = 'msg';
        div.innerHTML = '<b>' + m.u + ':</b> ' + m.t.replace(/</g, '&lt;');
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    document.getElementById('chatForm').onsubmit = e => {
        e.preventDefault();
        if (!state.me) return openModal(false);
        const inp = document.getElementById('chatInput');
        if (inp.value.trim() && ws && ws.readyState === 1) {
            ws.send(inp.value.trim());
            inp.value = '';
        }
    };

    document.getElementById('searchBox').oninput = renderList;
    document.querySelectorAll('.tab').forEach(t => {
        t.onclick = () => {
            document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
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
    function closeModal() { document.getElementById('authModal').classList.remove('open'); }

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
        else { closeModal(); refreshState(); }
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
    db.users.forEach(async u => {
      const userFavs = db.favs[u.id] || [];
      if (!userFavs.includes(i.id)) return;
      const sentKey = `${u.id}_${i.id}_${day}`;
      if (db.sent[sentKey]) return;
      db.sent[sentKey] = true;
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

server.listen(PORT, () => console.log('CanlıTV çalışıyor: ' + SITE));
