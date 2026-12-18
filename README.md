# Wavelength

İki kişinin tek telefonda oynadığı, Wavelength masa oyunundan esinlenen Türkçe Android oyunu. İnternetsiz ve reklamsız çalışır.

- **Kartlı oyun:** Biri çarkı elle çevirir, perdeyi açıp gizli hedefe bakar ve ipucu verir. Diğeri ibreyi çevirip tahmin eder. 10 turda en çok 40 ortak puan toplanır.
- **Sadece çark:** Kart ve puan yok. Soruları oyuncular yüz yüze sorar, telefon yalnızca çarktır.

## Derleme

Android SDK (build-tools 36.0.0, platform 36), JDK 17 ve Git Bash gerekir:

    bash build.sh

Çıktı `Wavelength.apk` olur. `aynikafa.keystore` yoksa yeni bir imza üretilir. Kurulu oyunu güncelleyebilmek için hep aynı imza dosyası kullanılmalıdır; bu dosya depoya yüklenmez, ayrıca yedekle.

## Test

    node --test test/game.test.js
    node test/sunucu.js   # http://localhost:8124

## Dosyalar

- `app/assets/`: oyun (`game.js` kurallar, `cards.js` kartlar, `dial.js` çark, `ses.js` sesler, `cark.js` "Sadece çark" modu, `ui.js` ekranlar)
- `app/java/`: oyunu açan Android kabuğu
- `docs/tasarim.md`: kısa tasarım notu

## Not

Bu, kişisel kullanım için yapılmış gayriresmî bir hayran projesidir. Wavelength masa oyununun yapımcılarıyla bağlantısı yoktur; kartlar bu proje için yazılmıştır.
