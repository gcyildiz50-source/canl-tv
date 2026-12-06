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
  { name: "ATV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/c8758555-8581-4dec-9a46-ebcfaf9ace0a.m3u8" },
  { name: "Kanal D", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/6bdc8fb5-3e82-4b44-a0b1-6ab9fdc35d3f.m3u8" },
  { name: "NOW TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/f9368c57-16e5-44a2-a559-46377a476b04.m3u8" },
  { name: "Show TV", category: "Ulusal", url: "https://rmtftbjlne.turknet.ercdn.net/bpeytmnqyp/showtv/showtv_1080p.m3u8" },
  { name: "Beyaz TV", category: "Ulusal", url: "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv_1080p.m3u8" },
  { name: "Kanal 7", category: "Ulusal", url: "https://yurhnwtpys.turknet.ercdn.net/cvmbjbpmdx/kanal7/kanal7_1080p.m3u8" },
  { name: "Kanal 7 Avrupa", category: "Ulusal", url: "https://livetv.radyotvonline.net/kanal7live/kanal7avr/playlist.m3u8" },
  { name: "TV8", category: "Ulusal", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "Star TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/a8ea8b0b-9c06-41ce-b7f9-35e895c78b77.m3u8" },
  { name: "TV 100", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/d95e9a1b-3955-4643-8327-413da9a1ce60.m3u8" },
  { name: "TYT Türk", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/7ca72bbc-449a-4521-80e2-b891f1964493.m3u8" },
  { name: "Haber Türk", category: "Ulusal", url: "https://rmtftbjlne.turknet.ercdn.net/bpeytmnqyp/haberturktv/haberturktv_1080p.m3u8" },
  { name: "Sozcu TV", category: "Ulusal", url: "https://tv.cdn-vizi.workers.dev/?ID=18" },
  { name: "TGRT Haber", category: "Ulusal", url: "https://tgrthaber-live.daioncdn.net/tgrthaber/tgrthaber_1080p.m3u8" },
  { name: "Halk TV", category: "Ulusal", url: "https://halktv-live.daioncdn.net/halktv/halktv_1080p.m3u8" },
  { name: "Ulke TV", category: "Ulusal", url: "https://livetv.radyotvonline.net/kanal7live/ulketv/chunklist.m3u8" },
  { name: "Ilke TV", category: "Ulusal", url: "https://stream.ilketv.com.tr/hls/ilkecanli.m3u8" },
  { name: "Bloomber HT", category: "Ulusal", url: "https://tatatam.trt1sultanfatihss.workers.dev/https://ciner.daioncdn.net/bloomberght/bloomberght_720p.m3u8?app=201b9556-b11c-4d92-b264-f21fd24e9aaf&ce=3" },
  { name: "NTV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/f27d4ced-d7e4-4d63-95b4-c47302cad618.m3u8" },
  { name: "Ekol TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/0665560a-c8a8-4087-bee6-9af26f226c90.m3u8" },
  { name: "TVNET", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/9006885e-a09b-41e5-a19d-3273c30a74e9.m3u8" },
  { name: "TELE1", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/edba8b19-4745-4c5c-a235-b23a06d83eda.m3u8" },
  { name: "Akit TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/5eed93a7-3042-4568-8335-dcaf66552b23.m3u8" },
  { name: "Ulusal Kanal", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/e8b425ad-571d-475d-a657-37bca8985836.m3u8" },
  { name: "Flash Haber TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/6a0ae937-29d4-455b-b498-8fc8e82b95b4.m3u8" },
  { name: "TBMM TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/5fa3931d-88db-42b1-aac9-1006708bd3e8.m3u8" },
  { name: "DHA 1", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/46e674ea-131a-4c9c-ba58-b04e64fdecbc.m3u8" },
  { name: "DHA 2", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/908e148d-71ea-4aaf-a984-845515890395.m3u8" },
  { name: "İHA 1", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/b8da99f4-56ae-4756-b733-b8a8a6099f39.m3u8" },
  { name: "İHA 2", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/4c2ed2e8-2b2a-4a02-97cc-1e3e190f1c77.m3u8" },
  { name: "BHA TV", category: "Ulusal", url: "https://streams.uzunmuhalefet.com/stream/843d8857-d125-4188-84f9-0d261976c51f.m3u8" },
  { name: "Bengütürk TV", category: "Ulusal", url: "https://tv.ensonhaber.com/benguturk/benguturk.m3u8" },
  { name: "Bi Kanal", category: "Ulusal", url: "https://bikanal-live.ercdn.net/bikanal/bikanal.m3u8" },
  { name: "CNBC-e", category: "Ulusal", url: "https://hnpsechtsc.turknet.ercdn.net/xpnvudnlsv/cnbc-e/cnbc-e.m3u8" },
  { name: "Diyanet TV", category: "Ulusal", url: "https://eustr73.mediatriple.net/videoonlylive/mtikoimxnztxlive/broadcast_5e3bf95a47e07.smil/playlist.m3u8" },
  { name: "Ekotürk", category: "Ulusal", url: "https://cdn.ekoturk.net/hls/master.m3u8" },
  { name: "Euro D", category: "Ulusal", url: "https://live.duhnet.tv/S2/HLS_LIVE/eurodnp/track_4_1000/playlist.m3u8" },
  { name: "Haber Global Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=CxNezmwLPAQ" },
  { name: "NTV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=XEJM4Hcgd3M" },
  { name: "CNN Türk Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "A Haber Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=acwBho1jfE0" },
  { name: "Halk TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ZSWPj9VcBUQ" },
  { name: "Sözcü TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },

  // Spor
  { name: "TRT Spor", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/dc23a8ec-c62f-47a2-ae23-e823a9851a1a.m3u8" },
  { name: "TRT Spor 2", category: "Spor", url: "https://tv-trtspor2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Spor Yıldız", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/978e9210-f530-44ae-99c8-8bdfc998b071.m3u8" },
  { name: "TRT 3 Spor", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/82cce5b2-d998-4108-85d8-db0728722c4a" },
  { name: "A Spor", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/0d7bcd25-1301-4ebf-bc8f-ccb7dec31577.m3u8" },
  { name: "HT Spor", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/3aae30d4-6a42-46f1-9e7b-7524748a940b.m3u8" },
  { name: "Ekol Sports", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/e71f5266-932f-4348-a530-ee3a48520e3e.m3u8" },
  { name: "Sıfır TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/d1208b47-c4c7-48d2-8c1a-d36cdadf5467.m3u8" },
  { name: "Tivibu Spor", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/e47153e0-42fe-4980-8570-e840d1cc1cf4.m3u8" },
  { name: "FB TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/aefc429a-87c3-44f1-9caa-6687f04515b8.m3u8" },
  { name: "TJK TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/87525bc2-91d5-46e9-8aa0-45bc8ed34823.m3u8" },
  { name: "TJK TV 2", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/ef940100-cef5-4df1-ab1b-5d4357e3c9ce.m3u8" },
  { name: "Tay TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/fbee70a1-4177-4906-86cc-525432cef179.m3u8" },
  { name: "Briç ve Satranç TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/dd128396-37c6-4ec8-88d0-995c9f1a2e67.m3u8" },
  { name: "ZTK TV", category: "Spor", url: "https://streams.uzunmuhalefet.com/stream/9a23eaad-ed04-4717-90a4-77984b84553e.m3u8" },

  // Çocuk
  { name: "TRT Çocuk", category: "Çocuk", url: "https://tv-trtcocuk.medya.trt.com.tr/master_1440.m3u8" },
  { name: "TRT Diyanet Çocuk", category: "Çocuk", url: "https://tv-trtdiyanetcocuk.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA İlkokul", category: "Çocuk", url: "https://tv-e-okul00.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Ortaokul", category: "Çocuk", url: "https://tv-e-okul01.medya.trt.com.tr/master.m3u8" },
  { name: "TRT EBA Lise", category: "Çocuk", url: "https://tv-e-okul02.medya.trt.com.tr/master.m3u8" },
  { name: "Baby TV", category: "Çocuk", url: "https://saran-live.ercdn.net/babytv/index.m3u8" },
  { name: "Disney Jr.", category: "Çocuk", url: "https://saran-live.ercdn.net/disneyjunior/index.m3u8" },

  // Yabancı
  { name: "TRT World", category: "Yabancı", url: "https://tv-trtworld.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Arabi", category: "Yabancı", url: "https://tv-trtarabi.medya.trt.com.tr/master.m3u8" },
  { name: "Belgesel TV", category: "Yabancı", url: "https://playlist.fasttvcdn.com/pl/rfrk9821hdy9dayo8wfyha/belgesel-tv/playlist/0.m3u8" },
  { name: "Nature Time", category: "Yabancı", url: "https://amg00090-blueantmedia-naturetime-samsungfr-yakbf.amagi.tv/ts-eu-w1-n2/playlist/amg00090-blueantmedia-naturetime-samsungfr/cb573f1f6573629098cf3d78d1f44882847b3dcb0e6c886470af4a9765d97800dbe8ae84ae5b910c4c9e1fc061017d360439cd1dd56c49c1da63b820743c4b21fdcde00080dd0d0cb1df11292ca36265299a7369cc350f7bd2ec5a2f803ebe764c53cb017c593f88f258a9734cc59e0a957f39e8fc8b307b24455a9c5a43e6a64cb7f9b355148e6ef7e5014a957910fa83439fd501b2d6d75a834b8423f94795c3a48bd21586e4235293738a80cd8a430df8fa1bb7ec1fd1fd9f7b349d7f31346f3f8486a68e82b81b25393addead9b075fa69bee1b752ae56c969b74380358469bf1ba0a339c803051123335b8aed210d0baff2a598bb0632a569f5bba3ba1919cba0452a149b2eb0705a150313f80070e935efb19602be220b78e0db28be88a08cffb5c2689937c6cefaa2f023246c290d9c54ae966c947c9328e886242852494bba8915eab2990f602c1fddc069dd1d4ded80cb9b895a728a410b4ae465ee5e0747c5202329b67ab7c96a2cc10d22b11811b718398949f9f80bf0a4d0ea4f7b96d6d54df26aa0e45e87b852e73d72094280f32a5e57453285bd3143632fb1308eb9fde8790d0ffbe48daf90215f290d57035cc5b29d33f1e8e7261211cd565c105718059909d32992407e0920cd11c4bf4b13a1033226f2a82f57393dc59a51e0430a74e9d3c6ef05534757cf5125a423c49cd5f086/132/1920x1080_4716800/index.m3u8" },
  { name: "Yaban TV", category: "Yabancı", url: "https://streams.uzunmuhalefet.com/stream/610b517c-1882-4c9e-a1e5-4272601eefd2.m3u8" },
  { name: "TRT Belgesel", category: "Yabancı", url: "https://streams.uzunmuhalefet.com/stream/d2c6d071-d252-4b73-9607-df0084017f2e.m3u8" },
  { name: "CGTN Belgesel", category: "Yabancı", url: "https://streams.uzunmuhalefet.com/stream/2bd10121-51a7-4de7-9aaa-8b0db19bdd3b.m3u8" },
  { name: "Çiftçi TV", category: "Yabancı", url: "https://streams.uzunmuhalefet.com/stream/e71083cf-eb54-408b-8aba-d66690520801.m3u8" },
  { name: "Köy TV", category: "Yabancı", url: "https://streams.uzunmuhalefet.com/stream/7a1294e7-9fa8-4c3d-89b8-eb67e33bc2e6.m3u8" },
  { name: "Al Jazeera English (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=gCNeDWCI0vo" },
  { name: "France 24 English (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=Ap-UM1O9Ryg" },
  { name: "DW News (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=pqabxBKzB6M" },
  { name: "Euronews English (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=pykpO5kGJ98" },
  { name: "Sky News Live (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=9Auq9mYxFEE" },
  { name: "ABC News Live (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=w_Ma8oQLmSM" },
  { name: "Bloomberg Originals (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=dp8PhLsUcFE" },
  
  // Dizi & Film
  { name: "Tabii", category: "Dizi & Film", url: "https://ceokzokgtd.erbvr.com/tabiitv/tabiitv.m3u8" },
  { name: "Yesilcam", category: "Dizi & Film", url: "https://bstelevision.com/proxy_stream.php?u=http://162.212.179.33:80/gin-trn09/gt-yesilcam-tv1/tracks-v1a1/rewind-8800.m3u8" },
  { name: "Yesilcam 2", category: "Dizi & Film", url: "https://bstelevision.com/proxy_stream.php?u=http://162.212.179.33:80/gin-trn09/gt-yesilcam-tv2/tracks-v1a1/rewind-8800.m3u8" },
  { name: "Rize Turk", category: "Dizi & Film", url: "https://yayin.rizeturk.com:3777/hybrid/play.m3u8" },
  { name: "Super Turk", category: "Dizi & Film", url: "https://bstelevision.com/proxy_stream.php?video_id=0&type=m3u8&u=http%3A%2F%2F75.119.144.48%2FSUPERTURK_TV_STREAM%2Ftracks-v1a1%2Fmono.m3u8" },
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
    const apiKey = customApiKey ? customApiKey : SUPABASE_ANON_KEY;
    const authToken = bearerToken ? bearerToken : apiKey;

    const headers = {
      'apikey': apiKey,
      'Authorization': 'Bearer ' + authToken,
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
    const body = req.body ? req.body : {};
    const username = body.username;
    const email = body.email;
    const password = body.password;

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
        'Giriş başarısız. E-postanızı doğruladığınız
