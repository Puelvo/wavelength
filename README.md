# Wavelength

İki kişinin tek telefonda oynadığı, Wavelength masa oyunundan esinlenen Türkçe Android oyunu. İnternetsiz ve reklamsız çalışır.

Biri kadrandaki gizli hedefi görüp ipucu verir, diğeri ibreyi çevirip tahmin eder. 10 turda en çok 40 ortak puan toplanır.

## Derleme

Android SDK (build-tools 36.0.0, platform 36), JDK 17 ve Git Bash gerekir:

    bash build.sh

Çıktı `Wavelength.apk` olur. `aynikafa.keystore` yoksa yeni bir imza üretilir. Kurulu oyunu güncelleyebilmek için hep aynı imza dosyası kullanılmalıdır; bu dosya depoya yüklenmez, ayrıca yedekle.

## Test

    node --test test/game.test.js

## Dosyalar

- `app/assets/`: oyun (kurallar, kartlar, kadran, ekranlar)
- `app/java/`: oyunu açan Android kabuğu
- `docs/tasarim.md`: kısa tasarım notu

## Not

Bu, kişisel kullanım için yapılmış gayriresmî bir hayran projesidir. Wavelength masa oyununun yapımcılarıyla bağlantısı yoktur; kartlar bu proje için yazılmıştır.
