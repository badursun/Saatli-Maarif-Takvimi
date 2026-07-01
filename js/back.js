/*
 * back.js — Saatli Maarif Takvimi ARKA YÜZ içeriği (mini ansiklopedi)
 *   - TARIHTE_BUGUN : güne özel tarihi olaylar ("MM-DD" -> [olay,...])
 *   - Döner bölümler: HIKAYE, MANI, BILGI, SAGLIK, DINI (yılın gününe göre seçilir)
 *   Back.render({y,mo,d,doy,weekday}) -> arka yüz sheet HTML'i döndürür.
 */
(function (root) {
  'use strict';

  var Back = {};

  // ---- Tarihte Bugün (doğrulanabilir, bilinen olaylar) -------------------
  Back.TARIHTE_BUGUN = {
    '01-01': ['1923 – Türkiye\'de ilk kez Latin rakamları ve yeni yıl kutlamaları yaygınlaştı.',
              '1660 – İstanbul\'da büyük yangın (Büyük Ankara Yangını değil) tarihe geçti.'],
    '01-04': ['1642 – Fizikçi ve astronom Isaac Newton doğdu (Jülyen).'],
    '02-06': ['1919 – Mustafa Kemal Paşa\'nın Balıkesir\'e gelişi anılır.',
              '1952 – II. Elizabeth İngiltere tahtına çıktı.'],
    '02-23': ['1455 – Gutenberg İncili basıldı; matbaanın kitlesel çağı başladı.'],
    '03-03': ['1924 – Hilafet kaldırıldı, Tevhid-i Tedrisat Kanunu kabul edildi.'],
    '03-12': ['1921 – İstiklal Marşı TBMM\'de milli marş olarak kabul edildi.'],
    '03-18': ['1915 – Çanakkale Deniz Zaferi kazanıldı.'],
    '03-21': ['Nevruz – Baharın gelişi, birçok kültürde yeni yıl olarak kutlanır.'],
    '04-23': ['1920 – Türkiye Büyük Millet Meclisi Ankara\'da açıldı.'],
    '05-19': ['1919 – Mustafa Kemal Atatürk Samsun\'a çıktı; Kurtuluş Savaşı fiilen başladı.'],
    '05-29': ['1453 – İstanbul, Fatih Sultan Mehmed tarafından fethedildi.'],
    '07-01': ['1926 – Kabotaj Kanunu yürürlüğe girdi; Türk denizciliği için Denizcilik ve Kabotaj Bayramı.',
              '1863 – ABD\'de Gettysburg Muharebesi başladı.'],
    '07-24': ['1923 – Lozan Barış Antlaşması imzalandı; yeni Türkiye\'nin sınırları tanındı.'],
    '08-26': ['1071 – Malazgirt Meydan Muharebesi kazanıldı, Anadolu\'nun kapıları açıldı.',
              '1922 – Büyük Taarruz başladı.'],
    '08-30': ['1922 – Başkomutanlık Meydan Muharebesi (Dumlupınar) zaferle sonuçlandı.'],
    '09-09': ['1922 – İzmir\'in kurtuluşu; Türk ordusu Ege\'ye ulaştı.'],
    '10-29': ['1923 – Cumhuriyet ilan edildi.'],
    '11-10': ['1938 – Mustafa Kemal Atatürk saat 09:05\'te Dolmabahçe Sarayı\'nda vefat etti.'],
    '11-24': ['1928 – Millet Mektepleri açıldı; Atatürk "Başöğretmen" unvanını aldı (Öğretmenler Günü).'],
    '12-10': ['1948 – İnsan Hakları Evrensel Beyannamesi kabul edildi.']
  };

  // ---- Kısa hikaye / başarı öyküsü ---------------------------------------
  Back.HIKAYE = [
    { baslik: 'Azmin Zaferi', metin: 'Thomas Edison, ampulü icat edene dek binlerce başarısız deneme yaptı. "Başarısız olmadım, işe yaramayan on bin yol buldum" dedi. Sabır ve azim, dehanın yarısıdır.' },
    { baslik: 'Bir Damla Bilgi', metin: 'İbn-i Sina, gençliğinde bir kitabı kırk kez okuduğu halde anlamamış; yıllar sonra tekrar açtığında her satırı kavramıştı. Öğrenmenin de mevsimi vardır; vaktinden önce zorlanma, vaktini de kaçırma.' },
    { baslik: 'Mimar Sinan\'ın Terazisi', metin: 'Mimar Sinan, Süleymaniye\'nin kubbesini bitirdiğinde işçiler acele etsin diye baskı yapılmıştı. O ise "Acele eden yapı, aceleyle yıkılır" diyerek her taşı yerli yerine koydu. Eser, asırlardır ayaktadır.' },
    { baslik: 'Küçük Bir İyilik', metin: 'Yolda düşmüş bir kitabı kaldırıp sahibine uzatan bir çocuk, o sahibin yıllar sonra kendisine burs veren hayırsever olduğunu öğrendi. İyilik, ektiğin yerden değil, hiç ummadığın yerden filizlenir.' },
    { baslik: 'Farabi ve Sabır', metin: 'Farabi, bir eserini tamamlamak için gecelerce çalıştı. "İlim, sabredenin kucağına oturur" derdi. Öğrenmek, koşmak değil; kararlı yürümektir.' },
    { baslik: 'Denizci ve Pusula', metin: 'Fırtınada yolunu şaşıran genç denizciye yaşlı kaptan, "Yıldıza değil, pusulana bak" dedi. Duygular fırtınada aldatır; ilkeler ise seni limana götürür.' },
    { baslik: 'Bir Ağaç Dikmek', metin: 'Yaşlı adam ceviz fidanı dikerken, "Meyvesini yiyemeyeceksin" dediler. O gülümseyerek, "Benden öncekiler dikti, ben yedim; ben de sonrakiler için dikerim" dedi.' },
    { baslik: 'Ustanın Nasihati', metin: 'Bir çırak "Ne zaman usta olurum?" diye sordu. Usta, "Öğrenecek bir şey kalmadığını sandığın gün değil; her gün öğrenilecek yeni bir şey olduğunu anladığın gün" dedi.' }
  ];

  // ---- Mani / kısa şiir ---------------------------------------------------
  Back.MANI = [
    'Dağlar dağlar viran dağlar,\nEşinden ayrılan ağlar.\nGel benim derdime yan sen,\nİçimde bir yara var, kanar.',
    'Su gelir arkı ile,\nDost gelir farkı ile.\nBir güzel sevmek için,\nGönül gerek varlığı ile.',
    'Karşıda kavak yeri,\nGel otur yavuklu yeri.\nSeni benden ayıran,\nBulmasın hayır hayrı.',
    'Bahçelerde gül gördüm,\nDalında bülbül gördüm.\nEl âlem gülerken ben,\nSevdiğimi zül gördüm.',
    'Elma attım yuvarlandı,\nKız uykudan uyandı.\nBen yârime gül dedim,\nUtancından boyandı.',
    'Havada bulut yok bu ne dumandır,\nMahlede ölüm yok bu ne figandır.\nŞu Yemen elleri ne de yamandır,\nAno Yemendir gülü çemendir.',
    'Sabah olsun gideyim,\nDerdim kime deyim.\nYâr elinden bir elma,\nAlıp da ben yiyeyim.'
  ];

  // ---- Bunları biliyor muydunuz? (faydalı bilgi) --------------------------
  Back.BILGI = [
    'Bal, doğru saklandığında bozulmayan tek gıdadır; binlerce yıllık balın hâlâ yenebildiği bulunmuştur.',
    'İnsan kalbi günde ortalama 100 bin kez atar ve gövdeye yaklaşık 7.500 litre kan pompalar.',
    'Karıncalar kendi ağırlıklarının 50 katına kadar yük taşıyabilir.',
    'Bir bardak suyun donması için gereken sıcaklık 0°C\'dir; ama tuzlu su daha düşük sıcaklıkta donar.',
    'Ay her yıl Dünya\'dan yaklaşık 3,8 cm uzaklaşır.',
    'Zeytin ağacı binlerce yıl yaşayabilir; bazı ağaçların 2.000 yaşın üzerinde olduğu bilinir.',
    'Deve, hörgücünde su değil yağ depolar; bu yağ gerektiğinde enerjiye ve suya dönüşür.',
    'İstanbul, iki kıtada birden toprağı bulunan sayılı dünya şehrinden biridir.',
    'Kâğıt bir kez üretildiğinde ortalama 5-7 kez geri dönüştürülebilir.',
    'Balıklar da uyur; ama çoğunun göz kapağı olmadığı için gözleri açık uyurlar.',
    'Bir yıldırımın sıcaklığı Güneş yüzeyinin yaklaşık beş katına ulaşabilir.',
    'Türkçede en çok kullanılan harf "a", en az kullanılanlardan biri "j"dir.',
    'Arılar çiçekleri renk ve kokularının yanı sıra morötesi desenlerinden de tanır.',
    'Vücudumuzdaki kemik sayısı bebeklikte yaklaşık 300 iken, yetişkinlikte 206\'ya iner.'
  ];

  // ---- Sağlık önerisi (genel, zararsız) -----------------------------------
  Back.SAGLIK = [
    'Güne bir bardak ılık su ile başlamak sindirimi canlandırır.',
    'Her saat başı birkaç dakika ayağa kalkıp yürümek, uzun süre oturmanın zararını azaltır.',
    'Günde en az 7 saat uyku, hem beden hem zihin sağlığı için gereklidir.',
    'Mevsiminde ve yöresinde yetişen sebze-meyve, hem daha lezzetli hem daha besleyicidir.',
    'Yemekleri yavaş ve iyi çiğneyerek yemek, hem tokluğu artırır hem sindirime yardım eder.',
    'Günde 2-2,5 litre su içmek böbrek sağlığını korur.',
    'Açık havada yapılan kısa yürüyüşler ruh hâlini iyileştirir.',
    'Ekran karşısında her 20 dakikada bir, 20 saniye uzağa bakmak gözleri dinlendirir.',
    'Tuz ve şekeri ölçülü tüketmek, kalp ve damar sağlığını korur.',
    'Ellerin sık ve doğru yıkanması, birçok hastalıktan koruyan en basit tedbirdir.'
  ];

  // ---- Dini / ahlaki bilgi ------------------------------------------------
  Back.DINI = [
    'Peygamber Efendimiz: "Kolaylaştırınız, güçleştirmeyiniz; müjdeleyiniz, nefret ettirmeyiniz." buyurmuştur.',
    'Komşu hakkı İslam ahlakında büyük yer tutar; "Komşusu açken tok yatan bizden değildir" denilmiştir.',
    'Sabır, imanın yarısıdır; şükür ise nimeti çoğaltır.',
    'Bir insanın en güzel sadakası, güler yüz ve tatlı sözdür.',
    'İlim öğrenmek, kadın erkek her Müslümana farzdır.',
    'Temizlik imandandır; beden temizliği kadar kalp temizliği de esastır.',
    'Verilen sözde durmak, emaneti korumak müminin şiarıdır.',
    'Anne-baba rızası, hayır kapılarının anahtarıdır.'
  ];

  // ---- Fıkra / nükte ------------------------------------------------------
  Back.FIKRA = [
    { baslik: 'Nasreddin Hoca ve Kazan', metin: 'Hoca komşusundan aldığı kazanı içine küçük bir tencere koyarak geri verir: "Kazanın doğurdu." Komşu sevinir. Bir gün kazanı geri vermez: "Kazan öldü." Komşu şaşırır, "Kazan ölür mü hiç?" Hoca: "Doğurduğuna inandın da öldüğüne mi inanmıyorsun?"' },
    { baslik: 'Ya Tutarsa', metin: 'Nasreddin Hoca göle maya çalar. "Hoca, göl maya tutar mı?" derler. Hoca: "Ya tutarsa?" Umut, çoğu zaman imkânsızı deneyecek cesareti verir.' },
    { baslik: 'Parayı Veren Düdüğü Çalar', metin: 'Bir bilge, öğrencisine "Az konuş, çok dinle; çünkü tabiat sana iki kulak bir ağız vermiş" demiş. Kıymetli sözler, dinlemeyi bilenin kulağında yankılanır.' },
    { baslik: 'İpin Ucu', metin: 'Bir adam, karanlıkta anahtarını kaybettiği yerde değil, ışık olan yerde arıyormuş. "Neden orada aramıyorsun?" diye sorulunca: "Orası karanlık." Doğru yeri aramak, çok aramaktan yeğdir.' },
    { baslik: 'Hesabını Bilen', metin: 'Cimriye "Malın çok, neden hiç harcamıyorsun?" demişler. "Harcarsam biter" demiş. Ona "Peki ölünce?" diye sormuşlar. Susmuş. Biriktirmek marifet değil, yerinde harcamak marifettir.' }
  ];

  // ---- Sofra / mutfak bilgisi --------------------------------------------
  Back.SOFRA = [
    'Kuru fasulyeyi pişirmeden önce bir gece suda bekletmek, hem pişme süresini kısaltır hem de daha kolay sindirilir.',
    'Sütü kaynatırken tencerenin dibine bir kaşık su koymak, sütün dibe yapışmasını önler.',
    'Limonu sıkmadan önce tezgâhta yuvarlamak, daha çok su vermesini sağlar.',
    'Pirinci pişirmeden önce yıkayıp süzmek, pilavın tane tane olmasını sağlar.',
    'Soğanı buzdolabında birkaç dakika bekletip öyle doğramak, gözleri daha az yaşartır.',
    'Yumurtanın taze olup olmadığını anlamak için suya koyun: tazeyse dibe yatar, bayatsa yüzer.',
    'Bayatlamış ekmeği hafif nemlendirip fırında ısıtmak, tazeliğini geri kazandırır.',
    'Çayı demlerken suyu fazla kaynatmamak, çayın tadını ve aromasını korur.'
  ];

  // ---- Yardımcı: güne göre deterministik seçim ---------------------------
  function pick(arr, doy, offset) {
    return arr[(doy + (offset || 0)) % arr.length];
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  var AY_ADLARI = (root.Astro && root.Astro.AY_ADLARI) ||
    ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];

  // ---- Arka yüz HTML üretimi ---------------------------------------------
  Back.render = function (info) {
    var key = pad2(info.mo) + '-' + pad2(info.d);
    var tarihStr = info.d + ' ' + AY_ADLARI[info.mo - 1];

    var olaylar = Back.TARIHTE_BUGUN[key] || null;
    var hikaye = pick(Back.HIKAYE, info.doy, 0);
    var mani = pick(Back.MANI, info.doy, 2);
    var bilgi = pick(Back.BILGI, info.doy, 1);
    var saglik = pick(Back.SAGLIK, info.doy, 3);
    var dini = pick(Back.DINI, info.doy, 4);
    var fikra = pick(Back.FIKRA, info.doy, 1);
    var sofra = pick(Back.SOFRA, info.doy, 2);

    var html = '';
    html += '<div class="back-title">Bilgi Yaprağı</div>';
    html += '<div class="back-sub">' + tarihStr + '</div>';

    // Tarihte Bugün
    html += '<section class="bk-sec"><h3>★ Tarihte Bugün</h3>';
    if (olaylar) {
      html += '<ul>';
      olaylar.forEach(function (o) { html += '<li>' + o + '</li>'; });
      html += '</ul>';
    } else {
      html += '<p class="muted">Bu güne kayıtlı özel bir olay bulunmuyor. ' +
              'Her günün kendine göre bir değeri vardır; bugünü siz kıymetli kılın.</p>';
    }
    html += '</section>';

    // Kısa hikaye
    html += '<section class="bk-sec"><h3>✿ Bir Küçük Hikâye — ' + hikaye.baslik + '</h3>';
    html += '<p>' + hikaye.metin + '</p></section>';

    // İki sütun: Bilgi + Sağlık
    html += '<div class="bk-grid">';
    html += '<section class="bk-sec"><h3>? Biliyor muydunuz?</h3><p>' + bilgi + '</p></section>';
    html += '<section class="bk-sec"><h3>+ Sağlık Köşesi</h3><p>' + saglik + '</p></section>';
    html += '</div>';

    // Mani
    html += '<section class="bk-sec bk-mani"><h3>♪ Günün Manisi</h3>';
    html += '<pre>' + mani + '</pre></section>';

    // Fıkra
    html += '<section class="bk-sec"><h3>☺ Güldüren Söz — ' + fikra.baslik + '</h3>';
    html += '<p>' + fikra.metin + '</p></section>';

    // İki sütun: Dini + Sofra
    html += '<div class="bk-grid">';
    html += '<section class="bk-sec"><h3>☾ Dini ve Ahlaki Bilgi</h3><p>' + dini + '</p></section>';
    html += '<section class="bk-sec"><h3>♨ Sofra ve Mutfak</h3><p>' + sofra + '</p></section>';
    html += '</div>';

    html += '<div class="back-footer">İstanbul Maarif Kitaphanesi ve Matbaası — Kuruluş: 1860</div>';
    return html;
  };

  root.Back = Back;
  if (typeof module !== 'undefined' && module.exports) module.exports = Back;

})(typeof window !== 'undefined' ? window : globalThis);
