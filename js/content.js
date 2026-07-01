/*
 * content.js — Saatli Maarif Takvimi yerleşik içerik seti
 *   - QUOTES        : günün özlü sözü (yılın gününe göre döner)
 *   - MILLI        : sabit Miladi tarihli milli/resmi günler ("MM-DD")
 *   - HALK          : halk takvimi / mevsim / astronomi notları ("MM-DD")
 *   - dini(hicri,d) : Hicri tarihe göre dini gün / kandil / bayram tespiti
 */
(function (root) {
  'use strict';

  var Content = {};

  // ---- Günün sözü (yılın gününe göre) -----------------------------------
  Content.QUOTES = [
    { soz: 'Doğanın isteklerini anlamamazlıktan gelen cezasını görür.', kaynak: 'H. de Balzac' },
    { soz: 'Bilgi güçtür.', kaynak: 'Francis Bacon' },
    { soz: 'Hayatta en hakiki mürşit ilimdir.', kaynak: 'M. K. Atatürk' },
    { soz: 'Okumak, insanı tamamlar; konuşmak hazırlar; yazmak ise olgunlaştırır.', kaynak: 'Francis Bacon' },
    { soz: 'İnsan ne kadar bilirse, o kadar az konuşur.', kaynak: 'Türk Atasözü' },
    { soz: 'Zaman, en pahalı harcadığımız şeydir.', kaynak: 'Theophrastus' },
    { soz: 'Bir dili bilen bir insan, iki insan değerindedir.', kaynak: 'Türk Atasözü' },
    { soz: 'Akıl yaşta değil baştadır.', kaynak: 'Türk Atasözü' },
    { soz: 'Sabır acıdır, ama meyvesi tatlıdır.', kaynak: 'J. J. Rousseau' },
    { soz: 'Çalışmak, hayatın tuzu biberidir.', kaynak: 'Cenap Şahabettin' },
    { soz: 'Düşünmeden öğrenmek zaman kaybı, öğrenmeden düşünmek tehlikelidir.', kaynak: 'Konfüçyüs' },
    { soz: 'Ağaç yaşken eğilir.', kaynak: 'Türk Atasözü' },
    { soz: 'Kitaplar, çağları aşan sessiz öğretmenlerdir.', kaynak: 'Anonim' },
    { soz: 'Vatan sevgisi imandandır.', kaynak: 'Hz. Muhammed' },
    { soz: 'Bir milletin ruhu, kültüründe saklıdır.', kaynak: 'Anonim' },
    { soz: 'Emek olmadan yemek olmaz.', kaynak: 'Türk Atasözü' },
    { soz: 'İyi insan lafın üstüne gelir.', kaynak: 'Türk Atasözü' },
    { soz: 'Bilim, en güvenilir yol göstericidir.', kaynak: 'M. K. Atatürk' },
    { soz: 'Damlaya damlaya göl olur.', kaynak: 'Türk Atasözü' },
    { soz: 'Adalet mülkün temelidir.', kaynak: 'Hz. Ömer' },
    { soz: 'Az söyle, çok dinle.', kaynak: 'Türk Atasözü' },
    { soz: 'Doğruluk, en kısa yoldur.', kaynak: 'Mevlana' },
    { soz: 'Gençlik, hayatın baharıdır.', kaynak: 'Anonim' },
    { soz: 'Ne ekersen onu biçersin.', kaynak: 'Türk Atasözü' },
    { soz: 'İnsanı yaşat ki devlet yaşasın.', kaynak: 'Şeyh Edebali' },
    { soz: 'Bilgili olmak yetmez, onu uygulamak gerekir.', kaynak: 'Goethe' },
    { soz: 'Sağlam kafa sağlam vücutta bulunur.', kaynak: 'Juvenalis' },
    { soz: 'Hoşgörü, güçlünün erdemidir.', kaynak: 'Anonim' },
    { soz: 'Her işin başı sağlıktır.', kaynak: 'Türk Atasözü' },
    { soz: 'Vakit nakittir.', kaynak: 'Benjamin Franklin' },
    { soz: 'İnsan sözünden, hayvan yularından tutulur.', kaynak: 'Türk Atasözü' },
    { soz: 'Bir çiçekle bahar gelmez.', kaynak: 'Türk Atasözü' },
    { soz: 'Cehalet, tüm kötülüklerin anasıdır.', kaynak: 'Anonim' },
    { soz: 'Umut, fakirin ekmeğidir.', kaynak: 'Türk Atasözü' },
    { soz: 'Gülü seven dikenine katlanır.', kaynak: 'Türk Atasözü' },
    { soz: 'Merhamet, kalbin dilidir.', kaynak: 'Anonim' },
    { soz: 'Su akar, yatağını bulur.', kaynak: 'Türk Atasözü' },
    { soz: 'Dostluk, ruhların akrabalığıdır.', kaynak: 'Voltaire' },
    { soz: 'Bin bilsen de bir bilene danış.', kaynak: 'Türk Atasözü' },
    { soz: 'İşleyen demir ışıldar.', kaynak: 'Türk Atasözü' },
    { soz: 'Tembellik, yaşayan insanın mezarıdır.', kaynak: 'Anonim' },
    { soz: 'Marifet iltifata tabidir.', kaynak: 'Türk Atasözü' },
    { soz: 'Sanat, doğanın aynasıdır.', kaynak: 'Shakespeare' },
    { soz: 'Nezaket, hiçbir şeye mal olmayan ama her şeyi satın alan sermayedir.', kaynak: 'Montaigne' },
    { soz: 'Bugünün işini yarına bırakma.', kaynak: 'Türk Atasözü' },
    { soz: 'Sabreden derviş muradına ermiş.', kaynak: 'Türk Atasözü' },
    { soz: 'İnsanın değeri, hedefinin değeri kadardır.', kaynak: 'Marcus Aurelius' },
    { soz: 'Kanaat, tükenmez bir hazinedir.', kaynak: 'Hz. Ali' },
    { soz: 'Görmek inanmaktır.', kaynak: 'Anonim' },
    { soz: 'Bir günün değerini, o günü yaşayana sor.', kaynak: 'Anonim' },
    { soz: 'Terbiyenin kaynağı sevgidir.', kaynak: 'Pestalozzi' },
    { soz: 'Az veren candan, çok veren maldan.', kaynak: 'Türk Atasözü' }
  ];

  Content.gununSozu = function (dayOfYear) {
    return Content.QUOTES[(dayOfYear - 1) % Content.QUOTES.length];
  };

  // ---- Milli / resmi günler (sabit Miladi) ------------------------------
  Content.MILLI = {
    '01-01': 'Yılbaşı — Resmi Tatil',
    '02-06': "Atatürk'ün Balıkesir'e gidişinin yıldönümü",
    '03-08': 'Dünya Kadınlar Günü',
    '03-12': 'İstiklal Marşı\'nın Kabulü (1921)',
    '03-18': 'Çanakkale Zaferi ve Şehitleri Anma Günü (1915)',
    '04-23': 'Ulusal Egemenlik ve Çocuk Bayramı — Resmi Tatil',
    '05-01': 'Emek ve Dayanışma Günü — Resmi Tatil',
    '05-19': 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı — Resmi Tatil',
    '07-15': 'Demokrasi ve Milli Birlik Günü — Resmi Tatil',
    '07-24': 'Gazeteciler ve Basın Bayramı',
    '08-30': 'Zafer Bayramı (1922) — Resmi Tatil',
    '09-09': 'İzmir\'in Kurtuluşu (1922)',
    '10-29': 'Cumhuriyet Bayramı (1923) — Resmi Tatil',
    '11-10': 'Atatürk\'ü Anma Günü (1938)',
    '11-24': 'Öğretmenler Günü',
    '12-10': 'Dünya İnsan Hakları Günü'
  };

  // ---- Halk takvimi / mevsim / astronomi --------------------------------
  Content.HALK = {
    '02-20': 'Birinci cemre havaya düşer',
    '02-27': 'İkinci cemre suya düşer',
    '03-06': 'Üçüncü cemre toprağa düşer',
    '03-20': 'İlkbahar Ekinoksu — Gece ile gündüz eşit',
    '03-21': 'Nevruz — Baharın gelişi',
    '05-06': 'Hıdırellez — Hızır günlerinin (yaz) başlangıcı',
    '06-21': 'Yaz Gündönümü — Yılın en uzun günü',
    '09-23': 'Sonbahar Ekinoksu — Gece ile gündüz eşit',
    '11-08': 'Kasım günlerinin (kış) başlangıcı — Rûz-ı Kasım',
    '12-21': 'Kış Gündönümü — Yılın en kısa günü, Erbain (kırk gün) başlar',
    '01-31': 'Hamsin (elli gün) başlar',
    '07-23': 'Sıcakların en şiddetli günü — Eyyam-ı Bahur'
  };

  // ---- Dini günler (Hicri tarihe göre) ----------------------------------
  // hicri: {year, month, day}, weekday: 0=Pazar..6=Cumartesi
  Content.dini = function (hicri, weekday) {
    var M = hicri.month, D = hicri.day;
    var notlar = [];
    if (M === 1 && D === 1) notlar.push('Hicri Yılbaşı (' + hicri.year + ')');
    if (M === 1 && D === 10) notlar.push('Aşure Günü');
    if (M === 3 && D === 12) notlar.push('Mevlid Kandili — Hz. Muhammed\'in doğumu');
    if (M === 7 && D === 27) notlar.push('Miraç Kandili');
    if (M === 8 && D === 15) notlar.push('Berat Kandili');
    if (M === 9 && D === 1) notlar.push('Ramazan\'ın başlangıcı — İlk oruç');
    if (M === 9 && D === 27) notlar.push('Kadir Gecesi');
    if (M === 10 && D === 1) notlar.push('Ramazan Bayramı 1. Gün — Arefe ertesi');
    if (M === 10 && (D === 2 || D === 3)) notlar.push('Ramazan Bayramı ' + D + '. Gün');
    if (M === 9 && D === 30) notlar.push('Arefe (Ramazan Bayramı öncesi)');
    if (M === 12 && D === 9) notlar.push('Kurban Bayramı Arefesi');
    if (M === 12 && D >= 10 && D <= 13) notlar.push('Kurban Bayramı ' + (D - 9) + '. Gün');
    // Regaib Kandili: Recep ayının ilk Cuma gecesi (Perşembeyi Cumaya bağlayan gece)
    if (M === 7 && D <= 7 && weekday === 4) notlar.push('Regaib Kandili');
    return notlar;
  };

  root.Content = Content;
  if (typeof module !== 'undefined' && module.exports) module.exports = Content;

})(typeof window !== 'undefined' ? window : globalThis);
