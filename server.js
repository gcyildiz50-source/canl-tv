const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const https = require('https');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://tcygspoegtjnxdtdvzxn.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_Sn0eMTIEwAghcK3jRWygkQ_Z_9dMROL';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'gcyildiz50@gmail.com').trim().toLowerCase();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());

const PORT = process.env.PORT || 3000;

const CHANNELS = [
  // Ulusal
  { name: "TRT 1", category: "Ulusal", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Ulusal", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Ulusal", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Ulusal", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Ulusal", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "Dream Türk", category: "Ulusal", url: "https://live.duhnet.tv/S2/HLS_LIVE/dreamturknp/playlist.m3u8" },
  { name: "24 TV", category: "Ulusal", url: "https://turkmedya-live.ercdn.net/tv24/tv24.m3u8" },
  { name: "360", category: "Ulusal", url: "https://turkmedya-live.ercdn.net/tv360/tv360.m3u8" },
  { name: "A Haber", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/ahaber/ahaber.m3u8" },
  { name: "A2", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/a2tv/a2tv.m3u8" },
  { name: "ATV", category: "Ulusal", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/atv/atv.m3u8" },
  { name: "Bengütürk TV", category: "Ulusal", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },
  { name: "Beyaz TV", category: "Ulusal", url: "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv.m3u8" },
  { name: "Bi Kanal", category: "Ulusal", url: "https://bikanal-live.ercdn.net/bikanal/bikanal.m3u8" },
  { name: "Bloomberg HT", category: "Ulusal", url: "https://tv.ensonhaber.com/bloomberght/bloomberght.m3u8" },
  { name: "CNBC-e", category: "Ulusal", url: "https://hnpsechtsc.turknet.ercdn.net/xpnvudnlsv/cnbc-e/cnbc-e.m3u8" },
  { name: "Diyanet TV", category: "Ulusal", url: "https://eustr73.mediatriple.net/videoonlylive/mtikoimxnztxlive/broadcast_5e3bf95a47e07.smil/playlist.m3u8" },
  { name: "Ekol TV", category: "Ulusal", url: "https://ekoltv-live.ercdn.net/ekoltv/ekoltv.m3u8" },
  { name: "Ekotürk", category: "Ulusal", url: "https://cdn.ekoturk.net/hls/master.m3u8" },
  { name: "Euro D", category: "Ulusal", url: "https://live.duhnet.tv/S2/HLS_LIVE/eurodnp/track_4_1000/playlist.m3u8" },
  { name: "Flash Haber TV", category: "Ulusal", url: "https://b01c02nl.mediatriple.net/videoonlylive/mtyycglqauzjhlive/broadcast_67c053c48829f.smil/playlist.m3u8" },
  { name: "Haber Global", category: "Ulusal", url: "https://tv.ensonhaber.com/haberglobal/haberglobal.m3u8" },
  { name: "Habertürk TV", category: "Ulusal", url: "https://tv.ensonhaber.com/haberturk/haberturk.m3u8" },
  { name: "Halk TV", category: "Ulusal", url: "https://halktv-live.daioncdn.net/halktv/halktv.m3u8" },
  { name: "Kanal 7", category: "Ulusal", url: "https://kanal7-live.daioncdn.net/kanal7/kanal7_1080p.m3u8" },
  { name: "Kanal 7 Avrupa", category: "Ulusal", url: "https://livetv.radyotvonline.net/kanal7live/kanal7avr/playlist.m3u8" },
  { name: "Kanal D", category: "Ulusal", url: "http://bantel-cdn1.iptvperu.tv:1935/btnscrtn/KanalD.stream/playlist.m3u8" },
  { name: "Show TV", category: "Ulusal", url: "https://rmtftbjlne.turknet.ercdn.net/bpeytmnqyp/showtv/showtv_1080p.m3u8" },
  { name: "TV8", category: "Ulusal", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "Haber Global Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=CxNezmwLPAQ" },
  { name: "NTV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=XEJM4Hcgd3M" },
  { name: "CNN Türk Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "A Haber Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=acwBho1jfE0" },
  { name: "Halk TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ZSWPj9VcBUQ" },
  { name: "Sözcü TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },

  // Spor
  { name: "TRT Spor", category: "Spor", url: "https://tv-trtspor1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Spor", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "A Spor", category: "Spor", url: "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8" },
  { name: "Ekol Sports", category: "Spor", url: "https://ekoltv-live.ercdn.net/ekolsport/ekolsport.m3u8" },
  { name: "HTSpor TV", category: "Spor", url: "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web" },

  // Çocuk
  { name: "TRT Çocuk", category: "Çocuk", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
    { name: "Baby TV", category: "Çocuk", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "Disney Jr.", category: "Çocuk", url: "https://saran-live.ercdn.net/disneyjunior/index.m3u8" },

  // Yabancı
  { name: "TRT World", category: "Yabancı", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Yabancı", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },

   // Dizi & Film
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
    const fullPath = `${baseUrl.pathname.replace(/\/$/, '')}${path}`;
    const payload = body ? JSON.stringify(body) : null;
    const apiKey = customApiKey || SUPABASE_ANON_KEY;

    const headers = {
      'apikey': apiKey,
      'Authorization': `Bearer ${bearerToken \vert{}\vert{} apiKey}`, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };  if (payload) { headers['Content-Length'] = Buffer.byteLength(payload); }  const req = https.request( { hostname: baseUrl.hostname, port: 443, path: fullPath, method, headers }, (res) => { let raw = ''; res.on('data', (chunk) => { raw += chunk; }); res.on('end', () => { let parsed = null; try { parsed = raw ? JSON.parse(raw) : null; } catch (_) { parsed = raw; } resolve({ status: res.statusCode, data: parsed }); }); } );  req.on('error', reject); if (payload) { req.write(payload); } req.end(); }); }  app.get('/api/channels', (req, res) => { res.json(CHANNELS); });  app.post('/api/register', async (req, res) => { try { const { username, email, password } = req.body \vert{}\vert{} {}; if (!username \vert{}\vert{} !email \vert{}\vert{} !password) { return res.status(400).json({ error: 'Kullanıcı adı, e-posta ve şifre zorunludur.' }); }  const cleanUsername = String(username).trim(); const cleanEmail = String(email).trim().toLowerCase();  const existingProfile = await supabaseRequest( 'GET', `/rest/v1/profiles?username=eq.${encodeURIComponent(cleanUsername)}&select=id`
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
    const userEmail = String(loginRes.data.user.email || '').toLowerCase();
    const accessToken = loginRes.data.access_token;

    const profileRes = await supabaseRequest(
      'GET',
      `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username,email`, null, accessToken );  let username = (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) \vert{}\vert{} (loginRes.data.user.user_metadata && loginRes.data.user.user_metadata.username) \vert{}\vert{} userEmail.split('@')[0];  if (!Array.isArray(profileRes.data) \vert{}\vert{} profileRes.data.length === 0) { await supabaseRequest( 'POST', '/rest/v1/profiles', { id: userId, username, email: userEmail }, accessToken ); }  return res.json({ access_token: accessToken, user: { id: userId, email: userEmail, username, isAdmin: Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL) } }); } catch (err) { return res.status(500).json({ error: 'Giriş sırasında hata oluştu: ' + err.message }); } });  app.get('/api/messages', async (req, res) => { try { const msgRes = await supabaseRequest( 'GET', '/rest/v1/messages?select=id,user_id,username,text,created_at&order=created_at.asc&limit=100' ); if (msgRes.status >= 400) { return res.status(msgRes.status).json({ error: 'Mesajlar alınamadı.' }); } return res.json(Array.isArray(msgRes.data) ? msgRes.data : []); } catch (err) { return res.status(500).json({ error: 'Mesajlar yüklenemedi: ' + err.message }); } });  app.delete('/api/messages/:id', async (req, res) => { try { const authHeader = req.headers.authorization \vert{}\vert{} ''; const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''; const msgId = req.params.id;  if (!bearer) { return res.status(401).json({ error: 'Mesaj silmek için giriş yapmalısınız.' }); } if (!msgId) { return res.status(400).json({ error: 'Mesaj kimliği eksik.' }); }  const userRes = await supabaseRequest('GET', '/auth/v1/user', null, bearer); if (userRes.status >= 400 \vert{}\vert{} !userRes.data \vert{}\vert{} !userRes.data.id) { return res.status(401).json({ error: 'Oturum geçersiz. Lütfen çıkış yapıp tekrar giriş yapın.' }); }  const userId = userRes.data.id; const userEmail = String(userRes.data.email \vert{}\vert{} '').toLowerCase(); const isAdmin = Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL);  const deletePath = isAdmin ? `/rest/v1/messages?id=eq.${encodeURIComponent(msgId)}`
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
  <title>Canlı TV & Sohbet</title>
  <script src="/socket.io/socket.io.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial
