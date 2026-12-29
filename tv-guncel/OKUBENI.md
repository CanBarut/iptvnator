# TV'de kurulu sürüm (25.12.2026)

- `IPTVnatorT.TV.wgt`: Salon TV'sine kurulan paket.
- Temel: 4gray/iptvnator master `1a5b222` + `tv-player.patch` (PR #2818, dal: CanBarut/iptvnator `feat/tv-audio-and-player-controls`).
- Yalnız TV'ye özel, PR'da olmayan farklar:
  - `libs/tv/util/src/watch-state.ts`: `>= 90` yerine `>= 95`
  - Yedi dil (en, de, fr, es, pt, ru, tr) ve Ayarlar > Görünüm > Dil: `turkce/uygula.py` (kopyanın kökünde çalıştırılır; %95 sınırını da uygular, `pr` ile çağrılırsa uygulamaz). Metinler `turkce/diller/*.txt`, denetim `check.py`.
  - Satır başında Sol tuşu menüyü açar: `sol-tus.patch` (ayrı PR dalı `feat/tv-left-opens-menu`). Dillerin projeye uygun hâli: `diller.patch` (dal `feat/tv-languages`).
  - `config.xml`: `required_version` 5.5 yerine 5.0 (Tizen 5.0)
  - `icon.png`: 512x423 yeni simge (kaynağı `i.html`)
- Hız düğmesi denendi, kaldırıldı: bu TV 1x dışında sesi kesiyor (perde koruma kapalıyken de).
- Betiklerdeki yollar geçici çalışma klasörünü gösterir, kullanmadan önce düzeltin.
- Altyazı (`altyazi.patch`, dal `feat/tv-subtitles`, oynatıcı PR'ının üstüne): filmler Samsung AVPlay ile oynar, dosyadaki altyazılar seçilir. Açılamayan dosya eski oynatıcıya döner. Altyazısız önceki paket: `altyazisiz-onceki.wgt`.
