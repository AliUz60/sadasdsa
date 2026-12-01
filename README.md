# Neon Arcade
İki oyun tek responsive website:
- Neon Chess: Bot'a karşı ve aynı cihaz 1v1. chess.js ile yasal hamleler, rok, en passant, şah/mat, pat, terfi ve beraberlik.
- Zombie Tank: canvas arcade survival; dalgalar, skor, enerji, parça ve yükseltmeler (enerji gücü, hız, kapasite, şarj hızı).
- Menüden oyunlar arası geçiş, responsive tasarım.

## Vercel deploy
ZIP'i çıkarıp GitHub'a dosyaları kök dizine koy. Vercel'de Add New Project → repository. Framework preset `Other`, build command boş, output directory `.`. Deploy.
Chess.js CDN kullanır; oyun için internet bağlantısı gerekir.

## Kontroller
Tank: WASD / ok tuşları hareket, fare ile yön ve tıkla atış, Space sürekli arcade atışı. Mobil ekranda dokunmatik noktaya yönlenip dokunarak atış.
