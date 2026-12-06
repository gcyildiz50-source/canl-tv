const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const https = require('https');

const SUPABASE_URL = process.env.SUPABASE_URL ?? 'https://tcygspoegtjnxdtdvzxn.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'sb_publishable_Sn0eMTIEwAghcK3jRWygkQ_Z_9dMROL';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL ?? 'gcyildiz50@gmail.com').trim().toLowerCase();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());

const PORT = process.env.PORT ?? 3000;

const CHANNELS = [
  // Ulusal
  { name: "TRT 1", category: "Ulusal", url: "https://tv-trt1.medya.trt.com.tr/master_1080.m3u8" },
  { name: "TRT 2", category: "Ulusal", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Ulusal", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Ulusal", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Ulusal", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "Dream Türk", category: "Ulusal", url: "https://live.duhnet.tv/S2/HLS_LIVE/dreamturknp/playlist.m3u8" },
  { name: "24 TV", category: "Ulusal", url: "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8" },
  { name: "360 TV", category: "Ulusal", url: "https://tv.ensonhaber.com/tv360/tv360.m3u8" },
  { name: "A Haber", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8" },
  { name: "A2", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8" },
  { name: "ATV", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8" },
  { name: "Bengütürk TV", category: "Ulusal", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },
  { name: "Beyaz TV", category: "Ulusal", url: "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv_1080p.m3u8" },
  { name: "Bi Kanal", category: "Ulusal", url: "https://bikanal-live.ercdn.net/bikanal/bikanal.m3u8" },
  { name: "Bloomberg HT", category: "Ulusal", url: "https://tv.ensonhaber.com/bloomberght/bloomberght.m3u8" },
  { name: "CNBC-e", category: "Ulusal", url: "https://hnpsechtsc.turknet.ercdn.net/xpnvudnlsv/cnbc-e/cnbc-e.m3u8" },
  { name: "Diyanet TV", category: "Ulusal", url: "https://eustr73.mediatriple.net/videoonlylive/mtikoimxnztxlive/broadcast_5e3bf95a47e07.smil/playlist.m3u8" },
  { name: "Ekol TV", category: "Ulusal", url: "https://ekoltv-live.ercdn.net/ekoltv/ekoltv.m3u8" },
  { name: "Ekotürk", category: "Ulusal", url: "https://cdn.ekoturk.net/hls/master.m3u8" },
  { name: "Euro D", category: "Ulusal", url: "https://live.duhnet.tv/S2/HLS_LIVE/eurodnp/track_4_1000/playlist.m3u8" },
  { name: "Flash Haber TV", category: "Ulusal", url: "https://b01c02nl.mediatriple.net/videoonlylive/mtyycglqauzjhlive/broadcast_67c053c48829f.smil/playlist.m3u8" },
  { name: "Haber Global", category: "Ulusal", url: "https://tv.ensonhaber.com/haberglobal/haberglobal.m3u8" },
  { name: "Habertürk TV", category: "Ulusal", url: "https://rmtftbjlne.turknet.ercdn.net/bpeytmnqyp/haberturktv/haberturktv_1080p.m3u8" },
  { name: "Halk TV", category: "Ulusal", url: "https://halktv-live.daioncdn.net/halktv/halktv_1080p.m3u8" },
  { name: "Kanal 7", category: "Ulusal", url: "https://yurhnwtpys.turknet.ercdn.net/cvmbjbpmdx/kanal7/kanal7_1080p.m3u8" },
  { name: "Kanal 7 Avrupa", category: "Ulusal", url: "https://livetv.radyotvonline.net/kanal7live/kanal7avr/playlist.m3u8" },
  { name: "Show TV", category: "Ulusal", url: "https://rmtftbjlne.turknet.ercdn.net/bpeytmnqyp/showtv/showtv_1080p.m3u8" },
  { name: "TV8", category: "Ulusal", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "TGRT Haber", category: "Ulusal", url: "https://tgrthaber-live.daioncdn.net/tgrthaber/tgrthaber_1080p.m3u8" },
  { name: "CNN Türk Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "Sözcü TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },

  // Spor
  { name: "TRT Spor", category: "Spor", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Spor", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "A Spor", category: "Spor", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8" },
  { name: "Ekol Sports", category: "Spor", url: "https://ekoltv-live.ercdn.net/ekolsport/ekolsport.m3u8" },
  { name: "HTSpor TV", category: "Spor", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },

  // Çocuk
  { name: "TRT Çocuk", category: "Çocuk", url: "https://tv-trtcocuk.medya.trt.com.tr/master_1440.m3u8" },
  { name: "TRT Diyanet Çocuk", category: "Çocuk", url: "https://tv-trtdiyanetcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "Baby TV", category: "Çocuk", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "Disney Jr.", category: "Çocuk", url: "https://saran-live.ercdn.net/disneyjunior/index.m3u8" },

  // EBA
  { name: "TRT EBA İlkokul", category: "EBA", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "EBA", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "EBA", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },

  // Yabancı
  { name: "TRT World", category: "Yabancı", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Yabancı", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Kurdî", category: "Yabancı", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
  { name: "Belgesel TV", category: "Yabancı", url: "https://playlist.fasttvcdn.com/pl/rfrk9821hdy9dayo8wfyha/belgesel-tv/playlist/0.m3u8" },
  { name: "Nature Time", category: "Yabancı", url: "https://amg00090-blueantmedia-naturetime-samsungfr-yakbf.amagi.tv/ts-eu-w1-n2/playlist/amg00090-blueantmedia-naturetime-samsungfr/cb573f1f6573629098cf3d78d1f44882847b3dcb0e6c886470af4a9765d97800dbe8ae84ae5b910c4c9e1fc061017d360439cd1dd56c49c1da63b820743c4b21fdcde00080dd0d0cb1df11292ca36265299a7369cc350f7bd2ec5a2f803ebe764c53cb017c593f88f258a9734cc59e0a957f39e8fc8b307b24455a9c5a43e6a64cb7f9b355148e6ef7e5014a957910fa83439fd501b2d6d75a834b8423f94795c3a48bd21586e4235293738a80cd8a430df8fa1bb7ec1fd1fd9f7b349d7f31346f3f8486a68e82b81b25393addead9b075fa69bee1b752ae56c969b74380358469bf1ba0a339c803051123335b8aed210d0baff2a598bb0632a569f5bba3ba1919cba0452a149b2eb0705a150313f80070e935efb19602be220b78e0db28be88a08cffb5c2689937c6cefaa2f023246c290d9c54ae966c947c9328e886242852494bba8915eab2990f602c1fddc069dd1d4ded80cb9b895a728a410b4ae465ee5e0747c5202329b67ab7c96a2cc10d22b11811b718398949f9f80bf0a4d0ea4f7b96d6d54df26aa0e45e87b852e73d72094280f32a5e57453285bd3143632fb1308eb9fde8790d0ffbe48daf90215f290d57035cc5b29d33f1e8e7261211cd565c105718059909d32992407e0920cd11c4bf4b13a1033226f2a82f57393dc59a51e0430a74e9d3c6ef05534757cf5125a423c49cd5f086/132/1920x1080_4716800/index.m3u8" },
  { name: "Al Jazeera English (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=gCNeDWCI0vo" },
  { name: "France 24 English (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=Ap-UM1O9Ryg" },

  // Dizi & Film
  { name: "Tabii", category: "Dizi & Film", url: "https://ceokzokgtd.erbvr.com/tabiitv/tabiitv.m3u8" },
  { name: "Rize Turk", category: "Dizi & Film", url: "https://yayin.rizeturk.com:3777/hybrid/play.m3u8" },
  { name: "7 Numara CANLI", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=rS5dHYQsSxs" },
  { name: "TRT ESKİ DİZİLER", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=6SkIsrCIPfQ" },
  { name: "Erkenci Kuş", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=OZ_YM_w-jWQ" },
  { name: "Yeşil Çam", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=GQ6t0cq2n2c" },
  { name: "Baht Oyunu", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=T29g4Xbi5P4" },
  { name: "Yeşil Deniz Canlı", category: "Dizi & Film", url: "https://www.youtube.com/watch?v=DKbXb7x38_Y" }
];

function supabaseRequest(method, path, body, bearerToken, customApiKey) {
  return new Promise((resolve, reject) => {
    const baseUrl = new URL(SUPABASE_URL);
    const fullPath = `${baseUrl.pathname.replace(/\/$/, '')}${path}`; const payload = body ? JSON.stringify(body) : null; const apiKey = customApiKey ? customApiKey : SUPABASE_ANON_KEY; const authToken = bearerToken ? bearerToken : apiKey;  const headers = { 'apikey': apiKey, 'Authorization': 'Bearer ' + authToken, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };  if (payload) { headers['Content-Length'] = Buffer.byteLength(payload); }  const req = https.request( { hostname: baseUrl.hostname, port: 443, path: fullPath, method, headers }, (res) => { let raw = ''; res.on('data', (chunk) => { raw += chunk; }); res.on('end', () => { let parsed = null; try { parsed = raw ? JSON.parse(raw) : null; } catch (_) { parsed = raw; } resolve({ status: res.statusCode, data: parsed }); }); } );  req.on('error', reject); if (payload) { req.write(payload); } req.end(); }); }  app.get('/api/channels', (req, res) => { res.json(CHANNELS); });  app.post('/api/register', async (req, res) => { try { const body = req.body ? req.body : {}; const username = body.username; const email = body.email; const password = body.password;  if (!username \vert{}\vert{} !email \vert{}\vert{} !password) { return res.status(400).json({ error: 'Kullanıcı adı, e-posta ve şifre zorunludur.' }); }  const cleanUsername = String(username).trim(); const cleanEmail = String(email).trim().toLowerCase();  const existingProfile = await supabaseRequest( 'GET', `/rest/v1/profiles?username=eq.${encodeURIComponent(cleanUsername)}&select=id`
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
      const errMsg =
        (authRes.data && (authRes.data.msg ?? authRes.data.error_description ?? authRes.data.message)) ??
        'Kayıt başarısız.';
      return res.status(authRes.status).json({ error: errMsg });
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
    const body = req.body ? req.body : {};
    const email = body.email;
    const password = body.password;

    if (!email || !password) {
      return res.status(400).json({ error: 'E-posta ve şifre gereklidir.' });
    }

    const loginRes = await supabaseRequest('POST', '/auth/v1/token?grant_type=password', {
      email: String(email).trim().toLowerCase(),
      password
    });

    if (loginRes.status >= 400 || !loginRes.data || !loginRes.data.access_token) {
      const errMsg =
        (loginRes.data && (loginRes.data.error_description ?? loginRes.data.msg ?? loginRes.data.message)) ??
        'Giriş başarısız. E-postanızı doğruladığınızdan emin olun.';
      return res.status(401).json({ error: errMsg });
    }

    const userId = loginRes.data.user.id;
    const userEmail = String(loginRes.data.user.email ?? '').toLowerCase();
    const accessToken = loginRes.data.access_token;

    const profileRes = await supabaseRequest(
      'GET',
      `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username,email`, null, accessToken );  let username = (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) ?? (loginRes.data.user.user_metadata && loginRes.data.user.user_metadata.username) ?? userEmail.split('@')[0];  if (!Array.isArray(profileRes.data) \vert{}\vert{} profileRes.data.length === 0) { await supabaseRequest( 'POST', '/rest/v1/profiles', { id: userId, username, email: userEmail }, accessToken ); }  return res.json({ access_token: accessToken, user: { id: userId, email: userEmail, username, isAdmin: Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL) } }); } catch (err) { return res.status(500).json({ error: 'Giriş sırasında hata oluştu: ' + err.message }); } });  app.get('/api/messages', async (req, res) => { try { const msgRes = await supabaseRequest( 'GET', '/rest/v1/messages?select=id,user_id,username,text,created_at&order=created_at.asc&limit=100' ); if (msgRes.status >= 400) { return res.status(msgRes.status).json({ error: 'Mesajlar alınamadı.' }); } return res.json(Array.isArray(msgRes.data) ? msgRes.data : []); } catch (err) { return res.status(500).json({ error: 'Mesajlar yüklenemedi: ' + err.message }); } });  app.delete('/api/messages', async (req, res) => { try { const authHeader = req.headers.authorization ?? ''; const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';  if (!bearer) { return res.status(401).json({ error: 'Sohbeti temizlemek için giriş yapmalısınız.' }); }  const userRes = await supabaseRequest('GET', '/auth/v1/user', null, bearer); if (userRes.status >= 400 \vert{}\vert{} !userRes.data \vert{}\vert{} !userRes.data.id) { return res.status(401).json({ error: 'Oturum geçersiz. Lütfen çıkış yapıp tekrar giriş yapın.' }); }  const userEmail = String(userRes.data.email ?? '').toLowerCase(); const isAdmin = Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL); if (!isAdmin) { return res.status(403).json({ error: 'Tüm sohbeti temizleme yetkisi yalnızca yöneticidedir.' }); }  const delToken = SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : bearer; const delApiKey = SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : SUPABASE_ANON_KEY;  const delRes = await supabaseRequest('DELETE', '/rest/v1/messages?id=not.is.null', null, delToken, delApiKey);  if (delRes.status >= 400) { return res.status(delRes.status).json({ error: 'Sohbet silinemedi. Render Environment içinde SUPABASE_SERVICE_ROLE_KEY ayarını kontrol edin.' }); }  io.emit('chat cleared'); return res.json({ ok: true }); } catch (err) { return res.status(500).json({ error: 'Toplu silme sırasında hata oluştu: ' + err.message }); } });  app.delete('/api/messages/:id', async (req, res) => { try { const authHeader = req.headers.authorization ?? ''; const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''; const msgId = req.params.id;  if (!bearer) { return res.status(401).json({ error: 'Mesaj silmek için giriş yapmalısınız.' }); } if (!msgId) { return res.status(400).json({ error: 'Mesaj kimliği eksik.' }); }  const userRes = await supabaseRequest('GET', '/auth/v1/user', null, bearer); if (userRes.status >= 400 \vert{}\vert{} !userRes.data \vert{}\vert{} !userRes.data.id) { return res.status(401).json({ error: 'Oturum geçersiz. Lütfen çıkış yapıp tekrar giriş yapın.' }); }  const userId = userRes.data.id; const userEmail = String(userRes.data.email ?? '').toLowerCase(); const isAdmin = Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL);  const deletePath = isAdmin ? `/rest/v1/messages?id=eq.${encodeURIComponent(msgId)}`
      : `/rest/v1/messages?id=eq.${encodeURIComponent(msgId)}&user_id=eq.${encodeURIComponent(userId)}`;

    const delToken = isAdmin && SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : bearer;
    const delApiKey = isAdmin && SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : SUPABASE_ANON_KEY;

    const delRes = await supabaseRequest('DELETE', deletePath, null, delToken, delApiKey);

    if (delRes.status >= 400) {
      return res.status(delRes.status).json({
        error: 'Mesaj silinemedi. Supabase RLS yetkisini veya SUPABASE_SERVICE_ROLE_KEY ayarını kontrol edin.'
      });
    }

    io.emit('message deleted', { id: msgId });
    return res.json({ ok: true, id: msgId });
  } catch (err) {
    return res.status(500).json({ error: 'Silme sırasında hata oluştu: ' + err.message });
  }
});

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Canlı TV Makinesi</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23331c54'/%3E%3Cpolygon points='25,18 47,32 25,46' fill='%23e9d5ff'/%3E%3C/svg%3E" />
  <script src="/socket.io/socket.io.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      margin: 0;
      padding: 16px;
      background: #24143b;
      color: #f3e8ff;
    }
    .top-bar {
      max-width: 1440px;
      margin: 0 auto 10px;
      background: #331c54;
      border: 1px solid #59358c;
      padding: 12px 16px;
      border-radius: 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .top-left {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    .brand-title {
      font-size: 18px;
      font-weight: 800;
      color: #fbf5ff;
      letter-spacing: 0.4px;
    }
    .ticker-wrap {
      max-width: 1440px;
      margin: 0 auto 14px;
      background: #3d2163;
      border: 1px solid #784ec0;
      border-radius: 10px;
      padding: 8px 14px;
      overflow: hidden;
      white-space: nowrap;
    }
    .ticker-track {
      display: inline-block;
      padding-left: 100%;
      font-size: 13px;
      font-weight: 600;
      color: #f7efff;
      animation: kayanYazi 22s linear infinite;
    }
    .ticker-wrap:hover .ticker-track {
      animation-play-state: paused;
    }
    @keyframes kayanYazi {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-100%, 0, 0); }
    }
    .online-badge {
      background: #472873;
      border: 1px solid #8a5fd1;
      color: #f7efff;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
    }
    .auth-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .logged-user-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #472873;
      border: 1px solid #7d56b8;
      padding: 7px 12px;
      border-radius: 10px;
      font-size: 13px;
      color: #fbf5ff;
    }
    .workspace {
      max-width: 1440px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr) 330px;
      gap: 14px;
      align-items: start;
    }
    .panel {
      background: #331c54;
      border: 1px solid #59358c;
      border-radius: 12px;
      padding: 14px;
    }
    h3 {
      margin: 0 0 10px;
      color: #f7efff;
      font-size: 16px;
    }
    .chat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .chat-header h3 {
      margin: 0;
    }
    .clear-chat-btn {
      padding: 5px 10px;
      font-size: 12px;
      background: #5b3491;
      color: #fbf5ff;
      border: 1px solid #9d74e0;
      border-radius: 7px;
    }
    .clear-chat-btn:hover {
      background: #c084fc;
      color: #210e38;
    }
    input {
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid #7d56b8;
      background: #221138;
      color: #f6ecff;
      outline: none;
    }
    input::placeholder {
      color: #c8aee8;
    }
    button {
      cursor: pointer;
      background: #c084fc;
      color: #23103b;
      font-weight: 600;
      border: none;
      padding: 8px 12px;
      border-radius: 8px;
      transition: background 0.15s ease, transform 0.1s ease;
    }
    button:hover {
      background: #d8b4fe;
    }
    button.active-cat {
      background: #e9d5ff;
      color: #1c0b30;
      box-shadow: 0 0 0 2px #f3e8ff;
    }
    .cat-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }
    .cat-tabs button {
      font-size: 12px;
      padding: 6px 9px;
    }
    .channel-list {
      max-height: 520px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-right:
