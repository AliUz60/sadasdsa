# Neon Chess

Modern, animasyonlu, responsive satranç web sitesi. Vercel'e statik site olarak deploy edilebilir.

## Özellikler
- Bot'a karşı (Kolay / Orta / Zor)
- Aynı cihazda yerel 1v1
- Tam satranç kuralları için Chess.js: rok, en passant, şah, şah mat, pat, terfi, beraberlik kuralları ve yasal hamleler
- Tıklayarak taş seçme, yasal hedef kareleri gösterme
- Hamle geçmişi, alınan taşlar, hamle geri alma
- Tahtayı çevirme
- Terfi seçimi
- Hareket/ışık/arayüz animasyonları, mobil responsive

## Deploy (Vercel)
1. ZIP'i aç ve dosyaları GitHub repository'ye yükle.
2. Vercel'de **Add New → Project** ile repository seç.
3. Framework Preset: **Other**; Build Command boş; Output Directory `.`.
4. Deploy.

Vercel'e doğrudan bu dosyaları yükleyen bir deployment yöntemi varsa `index.html`, `app.js`, `style.css` dosyalarını kök dizinde tut.

Chess.js kütüphanesi CDN'den yüklenir (internet bağlantısı gerektirir).
