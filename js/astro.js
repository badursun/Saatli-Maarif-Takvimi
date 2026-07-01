/*
 * astro.js — Saatli Maarif Takvimi çekirdek tarih & astronomi hesaplamaları
 * Tarayıcıda global `Astro` nesnesi olarak, Node'da module.exports olarak çalışır.
 *
 * İçerik:
 *   - Miladi -> Hicri (aritmetik / Kuveyti algoritması)
 *   - Miladi -> Rumi (Julian takvim, -13 gün, yıl -584/-585)
 *   - Yılın günü, Rûz-ı Kasım / Rûz-ı Hızır gün sayıları
 *   - Güneş doğuş / batış / öğle (NOAA algoritması) -> gündüz süresi, günün uzaması
 */
(function (root) {
  'use strict';

  var Astro = {};

  // ---- Sabitler ----------------------------------------------------------
  var GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var AY_ADLARI = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                   'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var HICRI_AYLAR = ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel',
                     'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'];

  Astro.GUN_ADLARI = GUN_ADLARI;
  Astro.AY_ADLARI = AY_ADLARI;
  Astro.HICRI_AYLAR = HICRI_AYLAR;

  // ---- Yardımcılar -------------------------------------------------------
  function intdiv(a, b) { return Math.floor(a / b); }

  // Miladi (Gregoryen) tarih -> Julian Day Number (öğlen)
  function gregToJDN(y, m, d) {
    var a = intdiv(14 - m, 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + intdiv(153 * mm + 2, 5) + 365 * yy + intdiv(yy, 4)
             - intdiv(yy, 100) + intdiv(yy, 400) - 32045;
  }
  Astro.gregToJDN = gregToJDN;

  // Julian Day Number -> Julian takvim (Rumi tarih tabanı) tarihi
  function jdnToJulian(jdn) {
    var c = jdn + 32082;
    var d = intdiv(4 * c + 3, 1461);
    var e = c - intdiv(1461 * d, 4);
    var m = intdiv(5 * e + 2, 153);
    var day = e - intdiv(153 * m + 2, 5) + 1;
    var month = m + 3 - 12 * intdiv(m, 10);
    var year = d - 4800 + intdiv(m, 10);
    return { year: year, month: month, day: day };
  }

  // ---- HİCRİ (aritmetik / tabular Islamic, "Kuwaiti" civ. algoritması) ----
  Astro.toHijri = function (y, m, d) {
    var jd = gregToJDN(y, m, d);
    var l = jd - 1948440 + 10632;
    var n = intdiv(l - 1, 10631);
    l = l - 10631 * n + 354;
    var j = intdiv(10985 - l, 5316) * intdiv(50 * l, 17719)
          + intdiv(l, 5670) * intdiv(43 * l, 15238);
    l = l - intdiv(30 - j, 15) * intdiv(17719 * j, 50)
          - intdiv(j, 16) * intdiv(15238 * j, 43) + 29;
    var month = intdiv(24 * l, 709);
    var day = l - intdiv(709 * month, 24);
    var year = 30 * n + j - 30;
    return { year: year, month: month, day: day, ayAdi: HICRI_AYLAR[month - 1] };
  };

  // ---- RUMİ (Julian takvim + mali yıl başı Mart) -------------------------
  Astro.toRumi = function (y, m, d) {
    var jdn = gregToJDN(y, m, d);
    var jul = jdnToJulian(jdn); // gün/ay: Julian takvim (Miladi'den ~13 gün geri)
    // Rumi mali yıl 1 Mart'ta başlar: Ocak/Şubat önceki yıla ait.
    var rumiYear = jul.year - 584;
    if (jul.month < 3) rumiYear -= 1;
    return {
      year: rumiYear,
      month: jul.month,
      day: jul.day,
      ayAdi: AY_ADLARI[jul.month - 1]
    };
  };

  // ---- Yılın günü --------------------------------------------------------
  Astro.dayOfYear = function (y, m, d) {
    return gregToJDN(y, m, d) - gregToJDN(y, 1, 1) + 1;
  };

  Astro.isLeap = function (y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  };

  // ---- Rûz-ı Kasım / Rûz-ı Hızır ----------------------------------------
  // Kasım günleri 8 Kasım'da 1. gün olarak başlar (kış devresi).
  // Hızır günleri 6 Mayıs'ta 1. gün olarak başlar (yaz devresi).
  Astro.mevsimGunu = function (y, m, d) {
    var today = gregToJDN(y, m, d);
    var kasimBasi = gregToJDN(y, 11, 8);      // bu yılın 8 Kasım'ı
    var hizirBasi = gregToJDN(y, 5, 6);       // bu yılın 6 Mayıs'ı
    var kasimBasiOnceki = gregToJDN(y - 1, 11, 8);
    var hizirBitisNext = gregToJDN(y, 11, 8); // hızır 7 Kasım'da biter

    var sonuc = {};
    if (today >= hizirBasi && today < kasimBasi) {
      // Yaz devresi (Hızır)
      sonuc.devir = 'Hızır';
      sonuc.hizir = today - hizirBasi + 1;
      sonuc.kasim = null;
    } else {
      // Kış devresi (Kasım)
      var basi = (today >= kasimBasi) ? kasimBasi : kasimBasiOnceki;
      sonuc.devir = 'Kasım';
      sonuc.kasim = today - basi + 1;
      sonuc.hizir = null;
    }
    return sonuc;
  };

  // ---- GÜNEŞ HESAPLARI (NOAA basitleştirilmiş) ---------------------------
  // Dönen değerler: yerel saat cinsinden (saat, ondalık). tzOffset saat cinsinden.
  var RAD = Math.PI / 180;

  function sunCalc(y, m, d, lat, lng, tzHours, zenith) {
    // zenith derece cinsinden (güneşin merkezinin ufka açısı için 90.833 kullanılır)
    var N = Astro.dayOfYear(y, m, d);

    function compute(rising, zen) {
      var lngHour = lng / 15;
      var t = N + ((rising ? 6 : 18) - lngHour) / 24;
      var M = (0.9856 * t) - 3.289;
      var L = M + (1.916 * Math.sin(M * RAD)) + (0.020 * Math.sin(2 * M * RAD)) + 282.634;
      L = mod(L, 360);
      var RA = Math.atan(0.91764 * Math.tan(L * RAD)) / RAD;
      RA = mod(RA, 360);
      var Lquadrant = Math.floor(L / 90) * 90;
      var RAquadrant = Math.floor(RA / 90) * 90;
      RA = RA + (Lquadrant - RAquadrant);
      RA = RA / 15;
      var sinDec = 0.39782 * Math.sin(L * RAD);
      var cosDec = Math.cos(Math.asin(sinDec));
      var cosH = (Math.cos(zen * RAD) - (sinDec * Math.sin(lat * RAD)))
               / (cosDec * Math.cos(lat * RAD));
      if (cosH > 1) return null;   // güneş o gün doğmuyor
      if (cosH < -1) return null;  // güneş batmıyor
      var H = rising ? (360 - Math.acos(cosH) / RAD) : (Math.acos(cosH) / RAD);
      H = H / 15;
      var T = H + RA - (0.06571 * t) - 6.622;
      var UT = mod(T - lngHour, 24);
      return mod(UT + tzHours, 24);
    }

    return {
      sunrise: compute(true, zenith),
      sunset: compute(false, zenith)
    };
  }

  function mod(a, b) { return ((a % b) + b) % b; }

  // Güneş doğuş/batış (resmi zenith 90.833° = -0.833° ufuk altı)
  Astro.sunTimes = function (y, m, d, lat, lng, tzHours) {
    return sunCalc(y, m, d, lat, lng, tzHours, 90.833);
  };

  // Gündüz süresi (dakika) ve günün uzaması (dünküne göre fark, dakika)
  Astro.dayLength = function (y, m, d, lat, lng, tzHours) {
    var t = Astro.sunTimes(y, m, d, lat, lng, tzHours);
    if (t.sunrise == null || t.sunset == null) return null;
    var todayMin = (t.sunset - t.sunrise) * 60;
    if (todayMin < 0) todayMin += 24 * 60;

    // dünkü gün
    var dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() - 1);
    var py = dt.getUTCFullYear(), pm = dt.getUTCMonth() + 1, pd = dt.getUTCDate();
    var pt = Astro.sunTimes(py, pm, pd, lat, lng, tzHours);
    var yestMin = null, uzama = null;
    if (pt.sunrise != null && pt.sunset != null) {
      yestMin = (pt.sunset - pt.sunrise) * 60;
      if (yestMin < 0) yestMin += 24 * 60;
      uzama = Math.round(todayMin - yestMin);
    }
    return {
      dayMinutes: todayMin,
      nightMinutes: 24 * 60 - todayMin,
      uzamaDakika: uzama // pozitif: gün uzuyor, negatif: kısalıyor
    };
  };

  // Ondalık saati "S sa D dk" bileşenlerine çevir
  Astro.hoursToHM = function (dec) {
    var totalMin = Math.round(dec * 60);
    return { h: Math.floor(totalMin / 60), m: totalMin % 60 };
  };
  Astro.minutesToHM = function (min) {
    min = Math.round(min);
    return { h: Math.floor(min / 60), m: min % 60 };
  };

  root.Astro = Astro;
  if (typeof module !== 'undefined' && module.exports) module.exports = Astro;

})(typeof window !== 'undefined' ? window : globalThis);
