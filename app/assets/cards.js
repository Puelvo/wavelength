(function (root) {
  const parse = t => t.trim().split('\n').map(l => l.split('/').map(x => x.trim()));
  const GENEL = parse(`
Soğuk / Sıcak
Sessiz / Gürültülü
Ucuz / Pahalı
Hafif / Ağır
Yumuşak / Sert
Yavaş / Hızlı
Küçük / Kocaman
Kuru / Islak
Düz / Yuvarlak
Pürüzsüz / Pütürlü
Kolay çizilir / Çizmesi imkânsız
Kokusuz / Keskin kokulu
Kahvaltılık / Gece atıştırmalığı
Tatsız / Lezzet bombası
Tatlı / Tuzlu
Çatalla yenir / Elle yenir
Az pişmeli / Çok pişmeli
Tek lokmalık / Bir orduyu doyurur
Sade güzel / Soslu güzel
Çayla gider / Kahveyle gider
Evde yapılır / Dışarıda yenir
Abartılan yemek / Hakkı yenen yemek
Yaz yiyeceği / Kış yiyeceği
Sağlıklı / Zararlı ama değer
Kötü pizza malzemesi / Harika pizza malzemesi
Evcil / Vahşi
Çirkin hayvan / Sevimli hayvan
Zararsız hayvan / Ölümcül hayvan
Aptal hayvan / Zeki hayvan
Kucağa alınır / Uzaktan sevilir
Suda yaşamalı / Karada yaşamalı
Sıradan süper güç / Müthiş süper güç
İyi karakter / Kötü karakter
Unutulmuş / Efsane
Kötü film / Başyapıt
Çocuk filmi / Yetişkin filmi
Güldürür / Ağlatır
Kitabı güzel / Filmi güzel
Sinemada izlenir / Evde izlenir
Tek bölüm yeter / Sabaha kadar izlenir
Rahatlatan müzik / Coşturan müzik
Düğün şarkısı / Ayrılık şarkısı
Arabada dinlenir / Duşta söylenir
Nostaljik / Fütüristik
Eskimiş / Zamansız
Modası geçti / Çok moda
Rahat kıyafet / Şık kıyafet
Yazlık / Kışlık
Gündüz işi / Gece işi
Köy / Büyükşehir
Deniz tatili / Dağ tatili
Yakın / Çok uzak
Turistik / Saklı cennet
Yürüyerek gidilir / Uçakla gidilir
Bir günde gezilir / Bir ayda bitmez
Sıkıcı hobi / Heyecanlı hobi
Güvenli / Tehlikeli
Yeteneksiz yapılır / Yetenek ister
Şans işi / Emek işi
Spor sayılmaz / Tam spor
Tek kişilik / Kalabalık ister
Oturarak yapılır / Koşarak yapılır
Yeni başlayan işi / Usta işi
Az maaşlı / Çok maaşlı
Stressiz meslek / Stresli meslek
Saygı görmeyen / Çok saygı gören
Robot yapabilir / İnsan şart
Gereksiz icat / Dünyayı değiştiren icat
Ayda bir kullanılır / Her gün kullanılır
Çantada taşınır / Evde durur
Kaybolur gider / Asla kaybolmaz
Bir gün dayanır / Ömür boyu dayanır
Tamir edilir / Çöpe atılır
Kolay temizlenir / Temizlemek işkence
Kolay kırılır / Kırılmaz
Kötü hediye / Harika hediye
Çocuklara göre / Büyüklere göre
Ezberlenir / Hissedilir
Bilim / Sanat
Gerçek / Efsane hikâye
Doğal / Yapay
Mantıklı korku / Mantıksız korku
Hafif suç / Ağır suç
Küçük yalan / Büyük yalan
Ayıp değil / Çok ayıp
Kibar / Kaba
Küçük sorun / Büyük dert
Kötü alışkanlık / İyi alışkanlık
Affedilir / Affedilmez
Utanç verici / Gurur verici
Herkes bilir / Kimse bilmez
Herkes sever / Kimse sevmez
Sıradan / Tuhaf
Az konuşulan / Dilden düşmeyen
Kolay kelime / Söylemesi zor kelime
Güzel isim / Garip isim
Hafta içi / Hafta sonu
Pazartesi hissi / Cuma hissi
Beş dakikalık iş / Bütün günlük iş
Ertelenir / Hemen yapılmalı
Planlı / Spontane
Minimalist / Şatafatlı
Uykumu getirir / Uykumu kaçırır
Asansörde olmaz / Asansörde olur
Uzaylıya anlatılır / Uzaylı anlamaz
Issız adada gereksiz / Issız adada şart
Zombi istilasında işe yaramaz / Hayat kurtarır
Kediye benzer / Köpeğe benzer
Sabah insanı işi / Gece kuşu işi
Parayla alınır / Parayla alınmaz
`);
  const BIZ = parse(`
Senin işin / Benim işim
Evde kalalım / Dışarı çıkalım
Romantik değil / Çok romantik
Kötü ilk buluşma / Harika ilk buluşma
Seni güldürür / Beni güldürür
Senin sevdiğin / Benim sevdiğim
Sen daha iyisin / Ben daha iyiyim
Sana benziyor / Bana benziyor
Küçük jest / Büyük jest
Kavga sebebi değil / Kesin kavga çıkar
Birlikte yapılır / Yalnız yapılır
Beni sakinleştirir / Beni delirtir
Seni sakinleştirir / Seni delirtir
Hemen barıştırır / Daha da kızdırır
Asla denemeyiz / Yarın deneyelim
Bize hiç uymaz / Tam bizlik
Ucuz buluşma / Lüks buluşma
Tembel pazar / Macera dolu pazar
Aileye anlatılır / Aramızda kalsın
Beş yıl sonra da yaparız / Artık yapmayız
Önemsiz anı / Unutulmaz anı
Sen ikna edersin / Ben ikna ederim
Beni şaşırtmaz / Beni çok şaşırtır
Kötü sürpriz / Güzel sürpriz
Sıradan bir akşam / Yıldönümü akşamı
Tatlı huy / Sinir bozucu huy
İlk günlerimiz / Şimdiki halimiz
Sessiz mutluluk / Çığlık çığlığa mutluluk
Evimize yakışmaz / Evimize çok yakışır
Birlikte pişiririz / Sipariş veririz
Sarılarak geçer / Konuşarak geçer
Mesajla söylenir / Yüz yüze söylenir
Senin filmin / Benim filmim
Kısa yolculuk / Balayı rotası
Beni duygulandırmaz / Gözlerimi doldurur
Sen başlatırsın / Ben başlatırım
Kıskanılmaz / Kıskanılır
İkimiz de beceremeyiz / İkimiz de ustayız
Sana alırım / Kendime alırım
Çok az yapıyoruz / Çok fazla yapıyoruz
Tatilde senin işin / Tatilde benim işim
Çocukça / Olgunca
`);
  const api = { GENEL, BIZ };
  if (typeof module !== 'undefined') module.exports = api; else root.Cards = api;
})(this);
