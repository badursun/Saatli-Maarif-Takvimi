/*
 * praytimes.js — PrayTimes tabanlı offline namaz vakti hesaplayıcı
 * praytimes.org (GPL/LGPL, Hamid Zarrabi-Zadeh) algoritmasının sadeleştirilmiş,
 * Türkiye (Diyanet ~ MWL 18/17) metoduna göre uyarlanmış sürümü.
 *
 * Çıktı: { imsak, gunes, ogle, ikindi, aksam, yatsi } — "HH:MM" formatında.
 * Türkiye için yaklaşık Diyanet uyumu adına küçük temkin ayarları uygulanır.
 */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;
  function dtr(d) { return d * DEG; }
  function rtd(r) { return r / DEG; }
  function sin(d) { return Math.sin(dtr(d)); }
  function cos(d) { return Math.cos(dtr(d)); }
  function tan(d) { return Math.tan(dtr(d)); }
  function arcsin(x) { return rtd(Math.asin(x)); }
  function arccos(x) { return rtd(Math.acos(x)); }
  function arctan2(y, x) { return rtd(Math.atan2(y, x)); }
  function arccot(x) { return rtd(Math.atan2(1, x)); }
  function fixhour(h) { return ((h % 24) + 24) % 24; }

  // Julian date
  function julian(year, month, day) {
    if (month <= 2) { year -= 1; month += 12; }
    var A = Math.floor(year / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (year + 4716)) +
           Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
  }

  // Güneş konumu -> {declination, equation of time}
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fix360(357.529 + 0.98560028 * D);
    var q = fix360(280.459 + 0.98564736 * D);
    var L = fix360(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    var decl = arcsin(sin(e) * sin(L));
    var EqT = q / 15 - fixhour(RA);
    return { declination: decl, equation: EqT };
  }
  function fix360(a) { return ((a % 360) + 360) % 360; }

  function midDay(jd, t) {
    var eqt = sunPosition(jd + t).equation;
    return fixhour(12 - eqt);
  }

  // Belirli açı (ufuktan) için saat açısı zamanı
  function sunAngleTime(jd, t, angle, lat, ccw) {
    var decl = sunPosition(jd + t).declination;
    var noon = midDay(jd, t);
    var t0 = (1 / 15) * arccos(
      (-sin(angle) - sin(decl) * sin(lat)) /
      (cos(decl) * cos(lat))
    );
    return noon + (ccw ? -t0 : t0);
  }

  // Asr (Hanefi olmayan / standart: gölge faktörü 1)
  function asrTime(jd, t, factor, lat) {
    var decl = sunPosition(jd + t).declination;
    var angle = -arccot(factor + tan(Math.abs(lat - decl)));
    return sunAngleTime(jd, t, angle, lat, false);
  }

  function PrayTimes() {}

  PrayTimes.prototype.getTimes = function (date, coords, tzHours, opts) {
    opts = opts || {};
    var lat = coords[0], lng = coords[1], elv = coords[2] || 0;
    var fajrAngle = opts.fajr != null ? opts.fajr : 18;   // Diyanet ~ 18
    var ishaAngle = opts.isha != null ? opts.isha : 17;   // Diyanet ~ 17
    var asrFactor = opts.asrFactor != null ? opts.asrFactor : 1; // Şafi/Diyanet
    var temkin = opts.temkin != null ? opts.temkin : 0;   // dakika

    var jd = julian(date[0], date[1], date[2]) - lng / (15 * 24);

    function T(angle, ccw) { return sunAngleTime(jd, 12 / 24, angle, lat, ccw); }

    var dhuhr = midDay(jd, 12 / 24);
    var sunrise = sunAngleTime(jd, 12 / 24, riseSetAngle(elv), lat, true);
    var sunset  = sunAngleTime(jd, 12 / 24, riseSetAngle(elv), lat, false);
    var fajr = T(fajrAngle, true);
    var isha = T(ishaAngle, false);
    var asr = asrTime(jd, 12 / 24, asrFactor, lat);

    var tz = tzHours - lng / 15;

    // Temkin: imsak/güneş öne, öğle/ikindi/akşam/yatsı ayarları (Diyanet yaklaşımı)
    var tk = temkin / 60;
    var times = {
      imsak:  fixhour(fajr + tz) - tk,
      gunes:  fixhour(sunrise + tz) - tk,
      ogle:   fixhour(dhuhr + tz) + tk,
      ikindi: fixhour(asr + tz) + tk,
      aksam:  fixhour(sunset + tz) + tk,
      yatsi:  fixhour(isha + tz) + tk
    };

    var out = {};
    for (var k in times) out[k] = fmt(times[k]);
    out._raw = times;
    return out;
  };

  function riseSetAngle(elevation) {
    return 0.833 + 0.0347 * Math.sqrt(elevation || 0);
  }

  function fmt(hoursDec) {
    if (isNaN(hoursDec)) return '--:--';
    var t = fixhour(hoursDec + 0.5 / 60); // yuvarla
    var h = Math.floor(t);
    var m = Math.floor((t - h) * 60);
    return pad(h) + ':' + pad(m);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  root.PrayTimes = PrayTimes;
  if (typeof module !== 'undefined' && module.exports) module.exports = PrayTimes;

})(typeof window !== 'undefined' ? window : globalThis);
