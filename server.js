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
  // Ulusal
  { name: "TRT 1", category: "Ulusal", url: "https://tv-trt1.medya.trt.com.tr/master.m3u8" },
  { name: "TRT 2", category: "Ulusal", url: "https://tv-trt2.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Haber", category: "Ulusal", url: "https://tv-trthaber.medya.trt.com.tr/master.m3u8" },
  { name: "TRT Türk", category: "Ulusal", url: "https://tv-trtturk.medya.trt.com.tr/master.m3u8" },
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
  { name: "Kanal D", category: "Ulusal", url: "https://demiroren.daioncdn.net/kanald/kanald.m3u8?app=kanald_web&ce=3" },
  { name: "TV8", category: "Ulusal", url: "https://tv8.daioncdn.net/tv8/tv8.m3u8?app=7ddc255a-ef47-4e81-ab14-c0e5f2949788&ce=3" },
  { name: "Haber Global Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=CxNezmwLPAQ" },
  { name: "NTV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=XEJM4Hcgd3M" },
  { name: "CNN Türk Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=6N8_r2uwLEc" },
  { name: "A Haber Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=acwBho1jfE0" },
  { name: "Halk TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ZSWPj9VcBUQ" },
  { name: "Sözcü TV Canlı (YT)", category: "Ulusal", url: "https://www.youtube.com/watch?v=ztmY_cCtUl0" },

  // Spor
  { name: "TRT Spor", category: "Spor", url: "
