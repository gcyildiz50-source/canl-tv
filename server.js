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
  { name: "TRT Kurdî", category: "Yabancı", url: "https://tv-trtkurdi.medya.trt.com.tr/master.m3u8" },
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
  { name: "NASA Live (YT)", category: "Yabancı", url: "https://www.youtube.com/watch?v=21X5lGlDOfg" },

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
        'Giriş başarısız. E-postanızı doğruladığınızdan emin olun.';
      return res.status(401).json({ error: errMsg });
    }

    const userId = loginRes.data.user.id;
    const userEmail = String(loginRes.data.user.email ?? '').toLowerCase();
    const accessToken = loginRes.data.access_token;

    const profileRes = await supabaseRequest(
      'GET',
      `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username,email`,
      null,
      accessToken
    );

    let username =
      (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) ??
      (loginRes.data.user.user_metadata && loginRes.data.user.user_metadata.username) ??
      userEmail.split('@')[0];

    if (!Array.isArray(profileRes.data) || profileRes.data.length === 0) {
      await supabaseRequest(
        'POST',
        '/rest/v1/profiles',
        {
          id: userId,
          username,
          email: userEmail
        },
        accessToken
      );
    }

    return res.json({
      access_token: accessToken,
      user: {
        id: userId,
        email: userEmail,
        username,
        isAdmin: Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL)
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

app.delete('/api/messages', async (req, res) => {
  try {
    const authHeader = req.headers.authorization ?? '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!bearer) {
      return res.status(401).json({ error: 'Sohbeti temizlemek için giriş yapmalısınız.' });
    }

    const userRes = await supabaseRequest('GET', '/auth/v1/user', null, bearer);
    if (userRes.status >= 400 || !userRes.data || !userRes.data.id) {
      return res.status(401).json({ error: 'Oturum geçersiz. Lütfen çıkış yapıp tekrar giriş yapın.' });
    }

    const userEmail = String(userRes.data.email ?? '').toLowerCase();
    const isAdmin = Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL);
    if (!isAdmin) {
      return res.status(403).json({ error: 'Tüm sohbeti temizleme yetkisi yalnızca yöneticidedir.' });
    }

    const delToken = SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : bearer;
    const delApiKey = SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : SUPABASE_ANON_KEY;

    const delRes = await supabaseRequest('DELETE', '/rest/v1/messages?id=not.is.null', null, delToken, delApiKey);

    if (delRes.status >= 400) {
      return res.status(delRes.status).json({
        error: 'Sohbet silinemedi. Render Environment içinde SUPABASE_SERVICE_ROLE_KEY ayarını kontrol edin.'
      });
    }

    io.emit('chat cleared');
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Toplu silme sırasında hata oluştu: ' + err.message });
  }
});

app.delete('/api/messages/:id', async (req, res) => {
  try {
    const authHeader = req.headers.authorization ?? '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const msgId = req.params.id;

    if (!bearer) {
      return res.status(401).json({ error: 'Mesaj silmek için giriş yapmalısınız.' });
    }
    if (!msgId) {
      return res.status(400).json({ error: 'Mesaj kimliği eksik.' });
    }

    const userRes = await supabaseRequest('GET', '/auth/v1/user', null, bearer);
    if (userRes.status >= 400 || !userRes.data || !userRes.data.id) {
      return res.status(401).json({ error: 'Oturum geçersiz. Lütfen çıkış yapıp tekrar giriş yapın.' });
    }

    const userId = userRes.data.id;
    const userEmail = String(userRes.data.email ?? '').toLowerCase();
    const isAdmin = Boolean(ADMIN_EMAIL && userEmail === ADMIN_EMAIL);

    const deletePath = isAdmin
      ? `/rest/v1/messages?id=eq.${encodeURIComponent(msgId)}`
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
      padding-right: 4px;
    }
    .channel-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .channel-btn {
      flex: 1;
      text-align: left;
      background: #472873;
      color: #f5ebff;
      border: 1px solid #6f44ad;
      padding: 9px 11px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    }
    .channel-btn:hover {
      background: #5b3491;
      color: #ffffff;
    }
    .channel-btn.selected {
      background: #c084fc;
      color: #210e38;
      font-weight: 700;
      border-color: #f3e8ff;
    }
    .fav-btn {
      background: #3d2163;
      color: #e9d5ff;
      border: 1px solid #784ec0;
      padding: 9px 10px;
      border-radius: 8px;
      font-size: 14px;
      line-height: 1;
    }
    .fav-btn:hover {
      background: #552f87;
    }
    .fav-btn.is-fav {
      background: #e9d5ff;
      color: #210e38;
      border-color: #ffffff;
    }
    .player-wrap {
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #140924;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #653d9e;
    }
    video, iframe {
      width: 100%;
      height: 100%;
      display: block;
      border: 0;
      background: #140924;
    }
    #streamTitle {
      margin-top: 10px;
      font-size: 15px;
      font-weight: 600;
      color: #f8f0ff;
    }
    #streamInfo {
      margin-top: 4px;
      font-size: 12px;
      color: #d8c2f2;
      word-break: break-all;
    }
    .chat-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 440px;
    }
    #messages {
      flex: 1;
      height: 360px;
      overflow-y: auto;
      background: #221138;
      border: 1px solid #59358c;
      padding: 10px;
      border-radius: 8px;
      margin-bottom: 10px;
    }
    .msg {
      margin-bottom: 8px;
      font-size: 13px;
      line-height: 1.4;
      color: #f5ebff;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .msg strong {
      color: #e9d5ff;
    }
    .del-msg-btn {
      padding: 3px 7px;
      font-size: 11px;
      background: #5b3491;
      color: #f8f0ff;
      border: 1px solid #8a5fd1;
      border-radius: 6px;
      flex-shrink: 0;
    }
    .del-msg-btn:hover {
      background: #c084fc;
      color: #210e38;
    }
    .chat-form {
      display: flex;
      gap: 8px;
    }
    .chat-form input {
      flex: 1;
    }
    #status {
      font-size: 13px;
      color: #ead6ff;
    }
    @media (max-width: 1050px) {
      .workspace {
        grid-template-columns: 1fr;
      }
      .channel-list {
        max-height: 220px;
      }
      #messages {
        height: 240px;
      }
    }
  </style>
</head>
<body>
  <div class="top-bar">
    <div class="top-left">
      <div>
        <div class="brand-title">Canlı TV Makinesi</div>
        <div id="status">Mesaj göndermek için giriş yapabilirsiniz.</div>
      </div>
      <div class="online-badge" id="onlineCount">Sitede: 1 kişi</div>
    </div>

    <div class="auth-controls" id="authGuestBox">
      <input id="regUsername" placeholder="Kullanıcı adı" style="width:130px;" />
      <input id="email" type="email" placeholder="E-posta" style="width:165px;" />
      <input id="password" type="password" placeholder="Şifre" style="width:130px;" />
      <button onclick="registerUser()">Kayıt Ol</button>
      <button onclick="loginUser()">Giriş Yap</button>
    </div>

    <div class="logged-user-box" id="authUserBox" style="display:none;">
      <span id="loggedUserLabel"></span>
      <button onclick="logoutUser()" style="padding:6px 10px;font-size:12px;">Çıkış Yap</button>
    </div>
  </div>

  <div class="ticker-wrap" aria-label="Kayan Yazı">
    <div class="ticker-track" id="kayanYaziMetni">
      Canlı TV Makinesi yayında! Ulusal, Spor, Çocuk, Yabancı ve Dizi &amp; Film kanallarını seçebilir, favorilerinize ekleyebilir ve sohbete katılabilirsiniz.
    </div>
  </div>

  <div class="workspace">
    <aside class="panel">
      <h3>Kanallar</h3>
      <div class="cat-tabs" id="categoryTabs">
        <button class="active-cat" onclick="selectCategory('Ulusal', this)">Ulusal</button>
        <button onclick="selectCategory('Spor', this)">Spor</button>
        <button onclick="selectCategory('Çocuk', this)">Çocuk</button>
        <button onclick="selectCategory('Yabancı', this)">Yabancı</button>
        <button onclick="selectCategory('Dizi & Film', this)">Dizi &amp; Film</button>
        <button onclick="selectCategory('Favoriler', this)">Favoriler</button>
      </div>
      <div class="channel-list" id="channelList"></div>
    </aside>

    <main class="panel">
      <h3>Yayın Oynatıcı</h3>
      <div class="player-wrap">
        <video id="videoPlayer" controls autoplay playsinline></video>
        <iframe id="ytPlayer" style="display:none;" allow="autoplay; encrypted-media" allowfullscreen></iframe>
      </div>
      <div id="streamTitle">Kanal seçiliyor...</div>
      <div id="streamInfo"></div>
    </main>

    <aside class="panel chat-panel">
      <div class="chat-header">
        <h3>Sohbet</h3>
        <button id="clearChatBtn" class="clear-chat-btn" style="display:none;" onclick="clearAllMessages()">Sohbeti Temizle</button>
      </div>
      <div id="messages"></div>
      <div class="chat-form">
        <input id="chatInput" placeholder="Mesaj yaz..." onkeydown="if(event.key==='Enter') sendMessage()" />
        <button onclick="sendMessage()">Gönder</button>
      </div>
    </aside>
  </div>

  <script>
    const socket = io();
    let token = localStorage.getItem('sb_token') ?? '';
    let currentUser = JSON.parse(localStorage.getItem('sb_user') ?? 'null');
    let favorites = JSON.parse(localStorage.getItem('tv_favorites') ?? '[]');
    let hlsInstance = null;
    let allChannels = [];
    let activeCategory = 'Ulusal';
    let selectedChannel = null;

    function canDeleteMessage(m) {
      if (!currentUser || !token || m.id === undefined || m.id === null) return false;
      if (currentUser.isAdmin) return true;
      return Boolean(m.user_id && currentUser.id === m.user_id);
    }

    function isFavorite(ch) {
      return favorites.includes(ch.url);
    }

    function toggleFavorite(ch) {
      if (!ch || !ch.url) return;
      if (favorites.includes(ch.url)) {
        favorites = favorites.filter((u) => u !== ch.url);
      } else {
        favorites.push(ch.url);
      }
      localStorage.setItem('tv_favorites', JSON.stringify(favorites));
      renderChannels();
    }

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
      const guestBox = document.getElementById('authGuestBox');
      const userBox = document.getElementById('authUserBox');
      const userLabel = document.getElementById('loggedUserLabel');
      const statusEl = document.getElementById('status');
      const clearBtn = document.getElementById('clearChatBtn');

      if (currentUser && token) {
        guestBox.style.display = 'none';
        userBox.style.display = 'flex';
        userLabel.textContent = currentUser.username + (currentUser.isAdmin ? ' [Yönetici]' : '');
        clearBtn.style.display = currentUser.isAdmin ? 'inline-block' : 'none';
        statusEl.textContent = currentUser.isAdmin
          ? 'Yönetici oturumu açık: tüm sohbeti toplu silebilirsin.'
          : 'Oturum açık: sohbete mesaj gönderebilirsin.';
      } else {
        guestBox.style.display = 'flex';
        userBox.style.display = 'none';
        userLabel.textContent = '';
        clearBtn.style.display = 'none';
        statusEl.textContent = 'Mesaj göndermek için giriş yapabilirsiniz.';
      }
    }

    function logoutUser() {
      token = '';
      currentUser = null;
      localStorage.removeItem('sb_token');
      localStorage.removeItem('sb_user');
      updateAuthUI();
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
      alert(d.error ?? d.message);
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
      if (!r.ok) return alert(d.error ?? 'Giriş başarısız');
      token = d.access_token;
      currentUser = d.user;
      localStorage.setItem('sb_token', token);
      localStorage.setItem('sb_user', JSON.stringify(currentUser));
      updateAuthUI();
    }

    function selectCategory(cat, btnEl) {
      activeCategory = cat;
      document.querySelectorAll('#categoryTabs button').forEach((b) => b.classList.remove('active-cat'));
      if (btnEl) btnEl.classList.add('active-cat');
      renderChannels();
    }

    function renderChannels() {
      const listEl = document.getElementById('channelList');
      const filtered =
        activeCategory === 'Favoriler'
          ? allChannels.filter((ch) => isFavorite(ch))
          : allChannels.filter((ch) => ch.category === activeCategory);

      listEl.innerHTML = '';

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.style.fontSize = '13px';
        empty.style.color = '#d8c2f2';
        empty.textContent =
          activeCategory === 'Favoriler'
            ? 'Henüz favori kanal eklemedin. Kanal yanındaki ★ butonuna basarak ekleyebilirsin.'
            : 'Bu kategoride kanal bulunamadı.';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((ch) => {
        const row = document.createElement('div');
        row.className = 'channel-row';

        const btn = document.createElement('button');
        btn.className = 'channel-btn' + (selectedChannel && selectedChannel.url === ch.url ? ' selected' : '');
        btn.textContent = ch.name;
        btn.onclick = () => playChannel(ch, btn);

        const favBtn = document.createElement('button');
        const favActive = isFavorite(ch);
        favBtn.className = 'fav-btn' + (favActive ? ' is-fav' : '');
        favBtn.title = favActive ? 'Favorilerden çıkar' : 'Favorilere ekle';
        favBtn.textContent = favActive ? '★' : '☆';
        favBtn.onclick = (e) => {
          e.stopPropagation();
          toggleFavorite(ch);
        };

        row.appendChild(btn);
        row.appendChild(favBtn);
        listEl.appendChild(row);
      });
    }

    async function loadChannels() {
      const r = await fetch('/api/channels');
      allChannels = await r.json();
      renderChannels();
      const first = allChannels.find((c) => c.category === activeCategory) ?? allChannels[0];
      if (first) {
        playChannel(first);
      }
    }

    function playChannel(ch, btnEl) {
      if (!ch) return;
      selectedChannel = ch;
      document.querySelectorAll('.channel-btn').forEach((b) => b.classList.remove('selected'));
      if (btnEl) btnEl.classList.add('selected');

      const url = ch.url;
      const video = document.getElementById('videoPlayer');
      const yt = document.getElementById('ytPlayer');
      document.getElementById('streamTitle').textContent = ch.name + ' — ' + ch.category;
      document.getElementById('streamInfo').textContent = 'Bağlantı: ' + url;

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

    async function deleteMessage(id) {
      if (!token || !id) return;
      const r = await fetch('/api/messages/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token }
      });
      const d = await r.json();
      if (!r.ok) {
        alert(d.error ?? 'Mesaj silinemedi.');
      }
    }

    async function clearAllMessages() {
      if (!token || !currentUser || !currentUser.isAdmin) return;
      if (!confirm('Tüm sohbet mesajları kalıcı olarak silinsin mi?')) return;
      const r = await fetch('/api/messages', {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token }
      });
      const d = await r.json();
      if (!r.ok) {
        alert(d.error ?? 'Sohbet temizlenemedi.');
      }
    }

    function appendMessage(m) {
      const div = document.createElement('div');
      div.className = 'msg';
      if (m.id !== undefined && m.id !== null) {
        div.setAttribute('data-msg-id', String(m.id));
      }

      const textWrap = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = (m.username ?? 'Kullanıcı') + ': ';
      textWrap.appendChild(strong);
      textWrap.appendChild(document.createTextNode(m.text ?? ''));
      div.appendChild(textWrap);

      if (canDeleteMessage(m)) {
        const delBtn = document.createElement('button');
        delBtn.className = 'del-msg-btn';
        delBtn.textContent = 'Sil';
        delBtn.onclick = () => deleteMessage(m.id);
        div.appendChild(delBtn);
      }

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

    socket.on('online count', (count) => {
      const badge = document.getElementById('onlineCount');
      if (badge) {
        badge.textContent = 'Sitede: ' + (Number(count) || 1) + ' kişi';
      }
    });

    socket.on('chat history', (rows) => {
      document.getElementById('messages').innerHTML = '';
      (rows ?? []).forEach(appendMessage);
    });
    socket.on('chat message', appendMessage);
    socket.on('message deleted', ({ id }) => {
      const el = document.querySelector('[data-msg-id="' + id + '"]');
      if (el) el.remove();
    });
    socket.on('chat cleared', () => {
      document.getElementById('messages').innerHTML = '';
    });
    socket.on('chat error', (msg) => alert(msg));

    updateAuthUI();
    loadChannels();
  </script>
</body>
</html>`);
});

function emitOnlineCount() {
  io.emit('online count', io.engine.clientsCount || 0);
}

io.on('connection', async (socket) => {
  emitOnlineCount();

  socket.on('disconnect', () => {
    emitOnlineCount();
  });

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
      const p = payload ? payload : {};
      const text = typeof p.text === 'string' ? p.text.trim() : '';
      const msgToken = typeof p.token === 'string' ? p.token.trim() : '';

      if (!text) return;
      if (!msgToken) {
        socket.emit('chat error', 'Mesaj göndermek için giriş yapmalısınız.');
        return;
      }

      const userRes = await supabaseRequest('GET', '/auth/v1/user', null, msgToken);
      if (userRes.status >= 400 || !userRes.data || !userRes.data.id) {
        socket.emit('chat error', 'Oturum geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.');
        return;
      }

      const userId = userRes.data.id;
      const profileRes = await supabaseRequest(
        'GET',
        `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=username`,
        null,
        msgToken
      );

      const username =
        (Array.isArray(profileRes.data) && profileRes.data[0] && profileRes.data[0].username) ??
        (userRes.data.user_metadata && userRes.data.user_metadata.username) ??
        (userRes.data.email ? userRes.data.email.split('@')[0] : 'Kullanıcı');

      const insertRes = await supabaseRequest(
        'POST',
        '/rest/v1/messages',
        {
          user_id: userId,
          username,
          text
        },
        msgToken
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
