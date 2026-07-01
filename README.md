# Büyük Saatli Maarif Takvimi

Eski usul **Saatli Maarif Takvimi** yaprağının web sürümü. Sayfayı ziyaret eden
kişiye gerçek günün tarihini ve namaz vakitlerini gösterir. Masaüstünde gerçek
yaprak oranında (dikeyde tam oturur), mobilde tam ekran çalışır.

## Özellikler

- **Gerçek tarih**: Ziyaret anındaki günü otomatik gösterir (gece yarısı kendini yeniler)
- **Hicri tarih**: Diyanet (Aladhan) verisinden; internet yoksa aritmetik hesap
- **Rumi tarih**: Julian takvim + mali yıl (Mart başı) kuralıyla hesaplanır
- **Namaz vakitleri**: Aladhan API `method=13` (Diyanet İşleri) — resmi Türkiye vakitleri
  - İnternet yoksa `PrayTimes.js` ile tarayıcıda hesaplanır (offline yedek)
  - Aylık veri `localStorage`'da önbelleğe alınır
- **Şehir seçimi**: 81 il; iki sütuna iki şehir. Şehir adına tıkla ya da konumunu kullan
- **Günün uzaması / kısalması**, **günün ve gecenin devamı**
- **Rûz-ı Kasım / Rûz-ı Hızır** gün sayacı, yılın günü sayacı
- **Milli / dini / halk takvimi** özel günleri ve **günün özlü sözü**
- **Analog saatler**: her şehrin güneş doğuş saatini gösterir
- **Arka yüz (çevrilebilir)**: arkada güne özel mini ansiklopedi — Tarihte Bugün,
  kısa hikâye, faydalı bilgi, sağlık köşesi, günün manisi, fıkra, dini/ahlaki bilgi,
  mutfak önerisi
- **Etkileşim**:
  - **Yatay swipe** (veya ← → tuşları): kartı çevirir. Gerçek 3B perspektif
    ve dönerken açıya bağlı ışık/gölge katmanı.
  - **Aşağı swipe** (veya ↓ tuşu): yaprağı koparır — üstten yırtık kenarla kopar,
    ince kağıt gibi salınarak düşer; altından bir sonraki gün çıkar.
  - Koparınca "↺ Bugüne dön" butonu ile güncel güne dönülür.
- **Yıldız çerçevesi**: SVG ile çizilir; her köşeye tam bir yıldız denk gelir (kaymasız),
  yeniden boyutlandırmada otomatik yeniden çizilir

## Çalıştırma

Basit bir statik sunucu yeterli (dosya:// ile API/fetch çalışmaz):

```bash
python3 -m http.server 8777
# tarayıcıda: http://localhost:8777
```

Belirli bir günü test etmek için tarih parametresi:

```
http://localhost:8777/?date=2014-02-06
```

## Dosya yapısı

```
index.html          Yaprak iskeleti (ön yüz + arka yüz, 3B flip)
css/style.css       Vintage kağıt görünümü + responsive (container query units) + flip
js/astro.js         Hicri, Rumi, güneş doğuş/batış, gündüz süresi, mevsim sayaçları
js/praytimes.js     Offline namaz vakti hesabı (PrayTimes tabanlı, Diyanet ~18/17)
js/cities.js        81 il koordinatı
js/content.js       Ön yüz: özlü sözler, milli/dini/halk takvimi günleri
js/back.js          Arka yüz: Tarihte Bugün, hikâye, mani, bilgi, sağlık, fıkra, mutfak
js/api.js           Aladhan aylık veri + cache + offline yedek
js/app.js           Orkestrasyon, render, saat çizimi, şehir modalı, kart çevirme
```

## Notlar

- Namaz vakitleri Diyanet metoduna (Aladhan method 13) göredir; resmi Diyanet
  değerleriyle örtüşür. Offline yedek ~birkaç dakika sapabilir.
- Hicri tarih online iken Diyanet ile aynıdır; offline yedekte aritmetik takvim
  ±1 gün oynayabilir.
