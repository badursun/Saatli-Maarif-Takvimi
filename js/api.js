/*
 * api.js — Namaz vakti veri katmanı
 *   - Aladhan aylık takvim (method=13 Diyanet İşleri) çeker
 *   - localStorage'da aylık önbelleğe alır (tekrar tekrar istek atmaz)
 *   - İnternet yoksa PrayTimes.js ile offline hesaplar
 *
 * getMonth(city, year, month) -> Promise<{ source, days: { [gun]: DayTimes } }>
 *   DayTimes = { imsak, gunes, ogle, ikindi, aksam, yatsi, hijri:{day,month,year,ayAdi} }
 */
(function (root) {
  'use strict';

  var Api = {};
  var TZ = 'Europe/Istanbul';

  function cacheKey(city, y, m) {
    return 'mt_' + city.lat.toFixed(3) + '_' + city.lng.toFixed(3) + '_' + y + '_' + m;
  }

  function readCache(key) {
    try {
      var raw = root.localStorage && root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function writeCache(key, val) {
    try { root.localStorage && root.localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { /* kota dolu vs. — sessiz geç */ }
  }

  function clean(t) {
    // "07:03 (+03)" -> "07:03"
    return (t || '').split(' ')[0];
  }

  var HICRI_AYLAR = (root.Astro && root.Astro.HICRI_AYLAR) ||
    ['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir',
     'Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];

  function normalizeAladhan(json) {
    var days = {};
    (json.data || []).forEach(function (d) {
      var g = d.date.gregorian;
      var h = d.date.hijri;
      var t = d.timings;
      days[parseInt(g.day, 10)] = {
        imsak: clean(t.Imsak),
        gunes: clean(t.Sunrise),
        ogle: clean(t.Dhuhr),
        ikindi: clean(t.Asr),
        aksam: clean(t.Maghrib),
        yatsi: clean(t.Isha),
        hijri: {
          day: parseInt(h.day, 10),
          month: parseInt(h.month.number, 10),
          year: parseInt(h.year, 10),
          ayAdi: HICRI_AYLAR[parseInt(h.month.number, 10) - 1] || h.month.en
        }
      };
    });
    return days;
  }

  function offlineMonth(city, y, m) {
    var PT = root.PrayTimes;
    var A = root.Astro;
    var pt = new PT();
    var days = {};
    var daysInMonth = new Date(y, m, 0).getDate();
    for (var d = 1; d <= daysInMonth; d++) {
      var tt = pt.getTimes([y, m, d], [city.lat, city.lng, city.elv || 0], 3, { temkin: 8 });
      var hj = A.toHijri(y, m, d);
      days[d] = {
        imsak: tt.imsak, gunes: tt.gunes, ogle: tt.ogle,
        ikindi: tt.ikindi, aksam: tt.aksam, yatsi: tt.yatsi,
        hijri: { day: hj.day, month: hj.month, year: hj.year, ayAdi: hj.ayAdi }
      };
    }
    return days;
  }

  Api.getMonth = function (city, y, m) {
    var key = cacheKey(city, y, m);
    var cached = readCache(key);
    if (cached && cached.days) return Promise.resolve(cached);

    var url = 'https://api.aladhan.com/v1/calendar/' + y + '/' + m +
      '?latitude=' + city.lat + '&longitude=' + city.lng +
      '&method=13&timezonestring=' + encodeURIComponent(TZ) + '&school=0';

    return fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (json) {
        var days = normalizeAladhan(json);
        if (!Object.keys(days).length) throw new Error('boş veri');
        var result = { source: 'aladhan', days: days };
        writeCache(key, result);
        return result;
      })
      .catch(function () {
        // İnternet yok / API hatası -> offline hesap
        var result = { source: 'offline', days: offlineMonth(city, y, m) };
        return result;
      });
  };

  root.Api = Api;
})(typeof window !== 'undefined' ? window : globalThis);
