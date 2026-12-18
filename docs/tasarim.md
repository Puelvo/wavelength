# Wavelength: tasarım ve plan
Amaç: iki kişinin tek telefonda, yan yana, internetsiz oynadığı işbirlikçi tahmin oyunu.

Yaklaşımlar: tek telefon (seçilen) / iki telefon + sunucu (daha büyük iş, internet ister).
Yapım tercihi: HTML/JS oyun + ince Android WebView kabuğu. Tarayıcıda test edilir, ek indirme istemez.

Kurallar
- 10 tur, roller her tur değişir. Hedef 5..95 arasında rastgele (kadran 0..100).
- Uzaklık <=2,5: 4 puan; <=7,5: 3; <=12,5: 2; fazlası 0. En çok 40 puan.
- Her turda bir kez kart değiştirilebilir; hedef aynı kalır.
- İpucu boş bırakılabilir (sesli söylenir). Tahmin için ibre en az bir kez oynatılmalı.
- Titreşim yalnızca SONUÇTA yakınlığı anlatır; tahmin sırasında hedefi ele vermez.
- Yarım kalan oyun kaydedilir; devam edilince hedef doğrudan açılmaz.
- Görülmeyen kartlar önce gelir.

Adımlar: game.js + testler -> cards.js -> ui.js/style.css -> tarayıcıda baştan sona oyun -> build.sh ile imzalı APK.
Kapsam dışı: çevrimiçi oyun, hesap, mağaza yayını.

## 1.2
- Görünüm, aynı geliştiricinin "Aynı Kafa" uygulamasının görsel dilini izler; çark kutu oyunu tarzındadır.
- Çarkı ipucu veren çevirir; hedef çarkın durduğu yerdir (5..95). Perde istendiği an açılıp kapanır.
- Dönen noktalar eşit aralıklıdır, perde kapalıyken hedefi ele vermez.
- Tahmin ekranında hedef sayfaya hiç çizilmez.
- Sesler dosyasız, Web Audio ile üretilir; ana ekrandan kapatılır.

## 1.3
- "Sadece çark" artık sıralı ve puanlı: kartlı oyunla aynı kurallar, kart ve ipucu kutusu yok. Rekoru ayrı tutulur.
