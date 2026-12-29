# Son Teneffüs · Erzincan Dörtyol

Tek oyunculu, Türkçe bir Three.js FPS oyunu. WebGL 2 destekli bir masaüstü tarayıcısında **Dortyol.html** dosyasını çift tıklayarak aç. Kaynak pakette de **dist/index.html** hazır. Oynamak için internet, Node.js, API anahtarı veya sunucu gerekmiyor.

## İlk tur

**Oyuna Başla** seçeneğinde Beylik ve 220 ₺ ile başlarsın. Sağ üstteki radarda sarı nokta Murat Abi’nin tezgâhı. Yaklaşıp soldaki simitçiye bakarak **E** ile silah, sağdaki Akıllı Çay’a bakarak yetenek satın al. Dalga sırasında mağazalar ve envanter açılınca zaman durur.

**Serbest Mod** tüm silahları açar, 250 can ve 9.999 ₺ verir. Bu modda rekor ve rozet kazanılmaz. İlk dokuz yuvada Beylik, Banban Sos, Semaver, Kara Kazan, Seksek Simit, Ciğer Şiş, Halay Başı, Bayram Fişeği ve Döner Testere bulunur. Geri kalanları Tab ile seçebilirsin.

Her dalgada kalan hırt sayısını üstte görürsün. Turkuaz kristalleri toplayarak seviye atla ve gelen üç karttan birini seç. Son hırt da gidince kalan XP sana gelir. Sonraki dalgayı sen başlatana kadar alışveriş, kurulum ve keşif yapabilirsin. Beş dalgada bir büyük bir rakip çıkar. Normal moddaki rozetler ana menüde kalıcı güçler için kullanılır. Kayıtlar tarayıcının yerel depolamasında tutulur. Dosya konumu ya da tarayıcı değişirse bu kayıtlar görünmeyebilir.

## Kontroller

| Tuş | İşlev |
| --- | --- |
| W A S D, fare | Hareket ve bakış |
| Sol tık, sağ tık | Ateş ve nişan |
| Sol Shift, Boşluk | Koşu ve zıplama. Yön verirken Boşluk tuşunu basılı tutarak art arda hızlan. |
| R | Şarjör değiştir |
| 1–9, tekerlek | Hızlı silah yuvaları |
| Tab | Envanteri aç veya kapat |
| E | Tezgâhta alışveriş yap veya geri dön |
| B | Çekici al veya silaha dön |
| M | Meydanı yukarıdan gör veya geri dön |
| N | Tüm XP toplandıktan sonra sonraki dalgayı başlat |
| 1, 2, 3 | Kart ekranında seçim |
| Esc veya P | Duraklat |

Envanterde önce silaha tıkla, sonra 1–9 arasından bir tuşa bas veya hedef yuvaya tıkla. İki silahın da yuvası varsa yer değiştirirler. Atadığın silahın yuvası yoksa önceki silah envanterinde kalır. **Kuşan** veya Enter seçili silahı eline verir.

Çekiç elindeyken 1–4, sağ tık veya tekerlekle düzenek seç. İşaret yeşil olduğunda sol tıkla kur. Aynı anda en fazla 14 düzenek çalışır. Nöbetçi Taret 120 ₺ karşılığında 90 mermi atar. Mayınlı Tüp 45 ₺ ve tek kullanımlıktır. Elektrikli Paspas 70 ₺ karşılığında 14 kez rakipleri durdurur. Şifa Çeşmesi 95 ₺ karşılığında yakındayken 20 kez 6 can yeniler.

## Meydanda denenecekler

- Banban Sos’u yere sık. Kayan hırtlar yerdeyken Semaverle sosu kaynat.
- Halay Başı ile dört rakibi bağla. Ciğer Şiş ile tek sıradaki birden fazla hedefi del.
- Kara Kazan ile kalabalığı bir araya toplayıp üstlerine Misket Yağmuru bırak.
- Buzlu Ayran ile dondur, başka bir silahla kır. Yakındakiler de hasar alır.
- Radardaki pembe noktalar arkacılar. Arkana geçip ensene vurduktan sonra uzaklaşırlar. Bacağı kopan sürünür, kolunu kaybedenin vuruşu zayıflar.
- Korna duyduğunda yerdeki işaretli çizgiden çık. Kurye çarpıp yoluna devam eder. Vurursan düşer. Kurye ve gülen hamam böceği dalga sayacına dahil değildir.

## Kaynaklar ve kapsam

Harita, Erzincan Dörtyol’un [Yandex haritası ve uydu görünümü](https://yandex.com.tr/maps/org/dortyol_meydani/67389523300/?l=sat&ll=39.490960%2C39.746540&z=19) ile [Ajans Erzincan drone fotoğrafları](https://www.ajanserzincan.com/foto-galeri/dortyol) referans alınarak elle modellendi. Park, meydanlar, kavşak, refüjler ve bakır ibrikler bu yerleşime göre oluşturuldu. Bina ölçüleri, dükkânlar, kaplamalar, oyun sınırı ve bazı sokak ayrıntıları yaklaşıktır. Birebir ölçüm veya fotogrametri yapılmadı. Harita görüntüleri oyuna gömülmedi.

Karakterler ve silahlar parçalı 3D modellerdir. Seslerde dört yeni ElevenLabs kaydı ve önceki sürümden iki ElevenLabs kaydı kullanıldı. Bunlar sentezlenmiş seslerdir. Diğer efektler Web Audio ile çalışır. Yeni bir ses eklersen dist/audio içindeki aynı anahtarlı eski dosyanın yerini almasını sağla ve interface.js içindeki altyazıyı güncelle.

## Geliştirme

- **dist/art.js** model parçalarını, yüzleri ve eklemleri oluşturur.
- **dist/map.js** Dörtyol’u, tezgâhı, ibrikleri, ışığı ve menü kamerasını kurar.
- **dist/weapons.js** silah değerlerini, eldeki modelleri ve silah animasyonlarını içerir.
- **dist/play.js** hareketi, dalgaları, rotaları, vuruşları, XP ve kart sistemini yönetir.
- **dist/gadgets.js** özel silah etkilerini, kuryeyi ve çekiç düzeneklerini yönetir.
- **dist/interface.js**, **dist/style.css** ve **dist/index.html** menüleri, ekran göstergelerini, girişleri ve sesi içerir. **dist/icons.js** oyun modellerinden oluşturulan küçük simgeleri tutar.
- **dist/game.js** birleştirilmiş çıktıdır. Kod değişikliklerini kaynak modüllerde yap.
- Three.js r170 lisansı **THREE-LICENSE.txt** dosyasında yer alır.

Kaynak paketini açtığın klasörde Node.js 22 veya sonraki bir sürümle şu iki komutu çalıştırabilirsin.

```powershell
node build.cjs
node test.cjs
```

İlk komut dist/game.js ile tek dosyalı Dortyol.html sürümünü yeniden üretir. İkinci komut oynanış mantığını, geometrik isabetleri, 208 rota senaryosunu, girişleri, ses dosyalarını ve beş dalgayı sınar. Bu kontrollerde Three.js matematiği ve sahne nesneleri çalışır. Tarayıcı arayüzü, GPU çizimi ve ses çıkışı test sırasında taklit edilir.
