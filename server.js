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
  { name: "TRT Spor", category: "Canlı TV", url: "https://tv-trtspan1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor 2", category: "Canlı TV", url: "https://tv-trtspan2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Çocuk", category: "Canlı TV", url: "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Müzik", category: "Canlı TV", url: "https://tv-trtmuzik.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Belgesel", category: "Canlı TV", url: "https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Avaz", category: "Canlı TV", url: "https://tv-trtavaz.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Kurdî", category: "Canlı TV", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Canlı TV", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" }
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
