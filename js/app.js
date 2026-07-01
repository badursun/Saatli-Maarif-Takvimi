/*
 * app.js — Saatli Maarif Takvimi orkestrasyonu
 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var STORE_KEY = 'mt_cities';

  // ---- Tarih tespiti (bugün ya da ?date=YYYY-MM-DD) ----------------------
  function getTargetDate() {
    var p = new URLSearchParams(location.search).get('date');
    if (p) {
      var m = p.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (m) return { y: +m[1], mo: +m[2], d: +m[3] };
    }
    var now = new Date();
    now.setDate(now.getDate() + (state.offset || 0)); // koparılan yaprak sayısı
    return { y: now.getFullYear(), mo: now.getMonth() + 1, d: now.getDate() };
  }

  // ---- Şehir seçimi ------------------------------------------------------
  function cityByName(name) {
    return CITIES.find(function (c) { return c.ad === name; }) || CITIES.find(function(c){return c.ad==='İstanbul';});
  }
  function loadSelection() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.left && s.right) return s;
    } catch (e) {}
    return { left: 'İstanbul', right: 'Ankara' };
  }
  function saveSelection(sel) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(sel)); } catch (e) {}
  }

  // ---- Yardımcılar -------------------------------------------------------
  function toMin(hhmm) {
    var p = (hhmm || '').split(':');
    return (+p[0]) * 60 + (+p[1]);
  }
  function hm(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    return { h: Math.floor(min / 60), m: min % 60 };
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // ---- Analog saat çizimi (güneş doğuş saatini gösterir) -----------------
  function drawClock(svg, hhmm) {
    var mins = toMin(hhmm);
    var h = (mins / 60) % 12;
    var m = mins % 60;
    var ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    function el(tag, attrs) {
      var e = document.createElementNS(ns, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }
    svg.appendChild(el('circle', { cx: 50, cy: 50, r: 47, fill: '#fff', stroke: '#14110c', 'stroke-width': 2.5 }));
    // rakamlar
    for (var i = 1; i <= 12; i++) {
      var a = (i / 12) * 2 * Math.PI - Math.PI / 2;
      var t = el('text', {
        x: 50 + Math.cos(a) * 37, y: 50 + Math.sin(a) * 37,
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-size': 11, 'font-family': 'Oswald, sans-serif', 'font-weight': 600, fill: '#14110c'
      });
      t.textContent = i;
      svg.appendChild(t);
    }
    // dakika/saat kolları
    function hand(angle, len, w) {
      var ax = 50 + Math.cos(angle - Math.PI / 2) * len;
      var ay = 50 + Math.sin(angle - Math.PI / 2) * len;
      svg.appendChild(el('line', { x1: 50, y1: 50, x2: ax, y2: ay, stroke: '#14110c', 'stroke-width': w, 'stroke-linecap': 'round' }));
    }
    hand((h + m / 60) / 12 * 2 * Math.PI, 22, 3.2);   // saat
    hand(m / 60 * 2 * Math.PI, 32, 2);                // dakika
    svg.appendChild(el('circle', { cx: 50, cy: 50, r: 2.6, fill: '#14110c' }));
  }

  // ---- Vakit sütunu render ----------------------------------------------
  var VAKIT_SIRA = [
    ['gunes', 'Güneş'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'],
    ['aksam', 'Akşam'], ['yatsi', 'Yatsı'], ['imsak', 'İmsak']
  ];
  function renderVakitler(container, day) {
    var html = '';
    VAKIT_SIRA.forEach(function (v) {
      html += '<div class="v-ad">' + v[1] + '</div>';
      html += '<div class="v-saat">' + (day[v[0]] || '--:--') + '</div>';
    });
    container.innerHTML = html;
  }

  // ---- Ana render --------------------------------------------------------
  var state = { sel: loadSelection(), offset: 0 };

  function render() {
    var D = getTargetDate();
    var A = window.Astro;
    var y = D.y, mo = D.mo, d = D.d;

    var jsDate = new Date(Date.UTC(y, mo - 1, d));
    var weekday = jsDate.getUTCDay();

    // Rumi (offline hesap)
    var rumi = A.toRumi(y, mo, d);
    $('#rumiYil').textContent = rumi.year + ' Rumi';
    $('#rumiAy').textContent = rumi.ayAdi;
    $('#rumiGun').textContent = rumi.day;

    // Sayaçlar
    var doy = A.dayOfYear(y, mo, d);
    var mev = A.mevsimGunu(y, mo, d);
    $('#cYil').textContent = y;
    $('#cAy').textContent = mo;
    $('#cGun').textContent = doy;
    if (mev.devir === 'Hızır') {
      $('#cMevsimWrap').firstChild.textContent = 'Hızır: ';
      $('#cMevsim').textContent = mev.hizir;
    } else {
      $('#cMevsimWrap').firstChild.textContent = 'Kasım: ';
      $('#cMevsim').textContent = mev.kasim;
    }

    // Ay adı / gün / gün adı
    $('#ayAdi').textContent = A.AY_ADLARI[mo - 1];
    $('#bigGun').textContent = d;
    $('#gunAdi').textContent = A.GUN_ADLARI[weekday];

    // Günün sözü
    var soz = window.Content.gununSozu(doy);
    $('.soz-metin', $('#soz')).textContent = soz.soz;
    $('.soz-kaynak', $('#soz')).textContent = soz.kaynak;

    // Arka yüz (mini ansiklopedi)
    $('#backContent').innerHTML = window.Back.render({
      y: y, mo: mo, d: d, doy: doy, weekday: weekday
    });

    // Şehir etiketleri
    $('.city[data-side="left"]').textContent = state.sel.left;
    $('.city[data-side="right"]').textContent = state.sel.right;

    // Günün uzaması (astro; temkin farkı günler arası sabit olduğu için Diyanet ile aynı)
    var leftCity = cityByName(state.sel.left);
    var dl = A.dayLength(y, mo, d, leftCity.lat, leftCity.lng, 3);
    if (dl && dl.uzamaDakika != null) {
      var abs = Math.abs(dl.uzamaDakika);
      $('#uzamaLabel').textContent = dl.uzamaDakika >= 0 ? 'uzaması' : 'kısalması';
      $('#uzamaDeger').textContent = abs + ' dakika';
    } else {
      $('#uzamaDeger').textContent = '—';
    }

    // Notlar (milli + halk + dini) — hicri API'den gelince dini eklenir
    renderNotlar(mo, d, null, weekday);

    // Namaz vakitleri + hicri (async)
    loadCityData(leftCity, cityByName(state.sel.right), y, mo, d, weekday);

    scheduleMidnightRefresh(y, mo, d);
    updateTodayBtn();
  }

  function updateTodayBtn() {
    var hasDate = new URLSearchParams(location.search).get('date');
    var btn = $('#todayBtn');
    if (btn) btn.hidden = (state.offset === 0) || !!hasDate;
  }

  function renderNotlar(mo, d, hicri, weekday) {
    var C = window.Content;
    var key = pad2(mo) + '-' + pad2(d);
    var items = [];
    if (C.MILLI[key]) items.push({ t: C.MILLI[key], c: 'milli' });
    if (C.HALK[key]) items.push({ t: C.HALK[key], c: 'halk' });
    if (hicri) {
      C.dini(hicri, weekday).forEach(function (n) { items.push({ t: n, c: 'dini' }); });
    }
    $('#notlar').innerHTML = items.map(function (i) {
      return '<span class="not ' + i.c + '">' + i.t + '</span>';
    }).join('');
  }

  function loadCityData(left, right, y, mo, d, weekday) {
    setStatus('Namaz vakitleri yükleniyor…');
    Promise.all([
      window.Api.getMonth(left, y, mo),
      window.Api.getMonth(right, y, mo)
    ]).then(function (res) {
      var L = res[0], R = res[1];
      var ld = L.days[d], rd = R.days[d];

      if (ld) {
        renderVakitler($('#sideLeft .vakitler'), ld);
        drawClock($('#sideLeft .clock'), ld.gunes);
        // Günün / gecenin devamı — sol şehrin Diyanet güneş→akşam süresi
        var dayMin = toMin(ld.aksam) - toMin(ld.gunes);
        if (dayMin < 0) dayMin += 1440;
        var gd = hm(dayMin), gc = hm(1440 - dayMin);
        $('#devam').textContent =
          'Günün devamı: ' + gd.h + ' S. ' + pad2(gd.m) + ' D.  —  Gecenin devamı: ' + gc.h + ' S. ' + pad2(gc.m) + ' D.';
        // Hicri (Diyanet) sol şehirden
        if (ld.hijri) {
          $('#hicriYil').textContent = ld.hijri.year + ' Hicri';
          $('#hicriAy').textContent = ld.hijri.ayAdi;
          $('#hicriGun').textContent = ld.hijri.day;
          renderNotlar(mo, d, ld.hijri, weekday);
        }
      }
      if (rd) {
        renderVakitler($('#sideRight .vakitler'), rd);
        drawClock($('#sideRight .clock'), rd.gunes);
      }

      setStatus(L.source === 'offline' ? 'Offline hesaplandı (internet yok)' : 'Diyanet vakitleri', 2500);
    }).catch(function () {
      setStatus('Vakitler yüklenemedi', 3000);
    });
  }

  // ---- Durum bildirimi ---------------------------------------------------
  var statusTimer;
  function setStatus(msg, hideAfter) {
    var el = $('#status');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(statusTimer);
    if (hideAfter) statusTimer = setTimeout(function () { el.hidden = true; }, hideAfter);
  }

  // ---- Gece yarısı otomatik yenileme -------------------------------------
  var midnightTimer;
  function scheduleMidnightRefresh() {
    if (new URLSearchParams(location.search).get('date')) return; // sabit tarih modunda yenileme yok
    clearTimeout(midnightTimer);
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    midnightTimer = setTimeout(render, next - now);
  }

  // ---- Şehir modalı ------------------------------------------------------
  function initCityModal() {
    var modal = $('#cityModal');
    var selL = $('#selLeft'), selR = $('#selRight');
    CITIES.forEach(function (c) {
      selL.appendChild(new Option(c.ad, c.ad));
      selR.appendChild(new Option(c.ad, c.ad));
    });

    function open() {
      selL.value = state.sel.left;
      selR.value = state.sel.right;
      modal.hidden = false;
    }
    function close() {
      state.sel = { left: selL.value, right: selR.value };
      saveSelection(state.sel);
      modal.hidden = true;
      render();
    }

    $('#cityClose').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.hidden = true; });
    document.querySelectorAll('.city').forEach(function (el) {
      el.addEventListener('click', open);
    });

    $('#cityUseLocation').addEventListener('click', function () {
      if (!navigator.geolocation) { setStatus('Konum desteklenmiyor', 2500); return; }
      setStatus('Konum alınıyor…');
      navigator.geolocation.getCurrentPosition(function (pos) {
        var near = nearestCity(pos.coords.latitude, pos.coords.longitude);
        selL.value = near.ad;
        setStatus('Konum: ' + near.ad, 2500);
      }, function () { setStatus('Konum alınamadı', 2500); });
    });
  }

  function nearestCity(lat, lng) {
    var best = CITIES[0], bd = Infinity;
    CITIES.forEach(function (c) {
      var dx = c.lat - lat, dy = (c.lng - lng) * Math.cos(lat * Math.PI / 180);
      var dist = dx * dx + dy * dy;
      if (dist < bd) { bd = dist; best = c; }
    });
    return best;
  }

  // ---- Yıldız çerçevesi (SVG, köşelerde tam yıldız, kaymasız) ------------
  function drawStarFrame(svg) {
    var r = svg.getBoundingClientRect();
    var W = Math.round(r.width), H = Math.round(r.height);
    if (!W || !H) return;
    var pitch = Math.min(30, Math.max(13, H * 0.028));
    var p = pitch;                       // yıldız merkezinin kenardan içeri mesafesi
    var L = p, R = W - p, T = p, B = H - p;
    var starSize = pitch * 0.95;
    var pts = [];
    var topN = Math.max(4, Math.round((R - L) / pitch));
    for (var i = 0; i <= topN; i++) {
      var x = L + (R - L) * i / topN;
      pts.push([x, T]); pts.push([x, B]);         // üst + alt kenar (köşeler dahil)
    }
    var sideN = Math.max(4, Math.round((B - T) / pitch));
    for (var j = 1; j < sideN; j++) {
      var y = T + (B - T) * j / sideN;
      pts.push([L, y]); pts.push([R, y]);         // sol + sağ kenar (köşeler hariç)
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var s = '';
    for (var k = 0; k < pts.length; k++) {
      s += '<text x="' + pts[k][0].toFixed(1) + '" y="' + pts[k][1].toFixed(1) +
           '" font-size="' + starSize.toFixed(1) +
           '" text-anchor="middle" dominant-baseline="central">★</text>';
    }
    svg.innerHTML = s;
  }
  function drawAllStars() {
    document.querySelectorAll('.star-frame').forEach(drawStarFrame);
  }

  // ---- 3D çevirme (açı + gölge) + swipe + koparma ------------------------
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var card, flipper, frontShade, backShade, cardShadow;
  var angle = 0, flipRAF = null;

  function applyFlip(a) {
    angle = a;
    flipper.style.transform = 'rotateY(' + a + 'deg)';
    var f = clamp(a, 0, 90) / 90;         // ön yüz uzaklaşırken kararır
    var b = clamp(180 - a, 0, 90) / 90;   // arka yüz yaklaşırken aydınlanır
    if (frontShade) frontShade.style.opacity = (f * 0.6).toFixed(3);
    if (backShade) backShade.style.opacity = (b * 0.6).toFixed(3);
    // Yere düşen gölge: kart yana döndükçe (90°) yatayda daralır ve söner
    if (cardShadow) {
      var c = Math.abs(Math.cos(a * Math.PI / 180));
      cardShadow.style.transform = 'scaleX(' + (0.12 + 0.88 * c).toFixed(3) + ')';
      cardShadow.style.opacity = (0.3 + 0.7 * c).toFixed(3);
    }
  }
  function animateFlip(target) {
    if (flipRAF) cancelAnimationFrame(flipRAF);
    var from = angle, dur = 820, t0 = performance.now();
    (function step(now) {
      var kk = clamp((now - t0) / dur, 0, 1);
      applyFlip(from + (target - from) * easeInOut(kk));
      if (kk < 1) flipRAF = requestAnimationFrame(step);
      else { flipRAF = null; applyFlip(target); }
    })(performance.now());
  }
  function isFlipped() { return angle > 90; }
  function toggleFlip() { animateFlip(isFlipped() ? 0 : 180); }

  // Yere yığılan koparılmış yapraklar
  var landed = [];
  function addLanded(el) {
    landed.push(el);
    while (landed.length > 6) { var old = landed.shift(); if (old) old.remove(); }
  }
  function clearLanded() {
    landed.forEach(function (e) { if (e) e.remove(); });
    landed = [];
  }

  // Yaprak koparma
  function tear() {
    if (document.querySelector('.tearing')) return;   // düşüş sürüyorsa bekle
    var front = document.querySelector('.face.front');
    var clone = front.cloneNode(true);
    clone.className = 'tear-sheet tearing';
    clone.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
    var fb = clone.querySelector('.flip-btn'); if (fb) fb.remove();
    var sh = clone.querySelector('.shade'); if (sh) sh.remove();
    clone.style.clipPath = jaggedTop();
    card.appendChild(clone);

    state.offset += 1;   // bir sonraki gün
    render();

    // İnce kağıt gibi nazikçe salınarak düşer ve zemine küçülüp yığılır.
    var dir = Math.random() < 0.5 ? -1 : 1;
    function T(x, y, z, ry, rx, s) {
      return 'translate3d(' + (dir * x) + 'vw,' + y + 'vh,0) rotateZ(' + (dir * z) +
             'deg) rotateY(' + (dir * ry) + 'deg) rotateX(' + rx + 'deg) scale(' + s + ')';
    }
    // Zemindeki son duruş: yanlara geniş saçılma, arkaya yatık (yüksek rotateX),
    // takvimin tabanının arkasında zemine yatmış gibi.
    var landX = 16 + Math.random() * 22;     // vw (takvimin yanından taşacak kadar)
    var landY = 58 + Math.random() * 8;      // vh
    var landRot = 6 + Math.random() * 16;    // deg (düzlemsel dönüş)
    var landTilt = 58 + Math.random() * 12;  // deg (zemine yatış)
    var landScale = 0.40 + Math.random() * 0.08;
    clone._land = { x: dir * landX, y: landY, rot: dir * landRot, tilt: landTilt, s: landScale };

    var anim = clone.animate([
      { transform: T(0, 0, 0, 0, 0, 1), opacity: 1, offset: 0 },
      { transform: T(1.6, 14, 2.5, 8, 12, 0.95), opacity: 1, offset: 0.28 },
      { transform: T(-1.5, 34, -3, -6, 28, 0.86), opacity: 1, offset: 0.55 },
      { transform: T(landX * 0.7, landY - 8, landRot * 0.8, 3, landTilt * 0.8, landScale + 0.05), opacity: 1, offset: 0.82 },
      { transform: T(landX, landY, landRot, 0, landTilt, landScale), opacity: 0.96, offset: 1 }
    ], { duration: 1300, easing: 'cubic-bezier(.4,.08,.55,1)', fill: 'forwards' });

    anim.onfinish = function () {
      var L = clone._land;
      // Son duruşu sabit stile yaz; takvimin arkasına geç (landed) ve zeminde kal.
      clone.style.transform = 'translate3d(' + L.x + 'vw,' + L.y + 'vh,0) rotateZ(' +
        L.rot + 'deg) rotateX(' + L.tilt + 'deg) scale(' + L.s + ')';
      clone.style.opacity = '0.96';
      clone.classList.remove('tearing');
      clone.classList.add('landed');
      addLanded(clone);
    };
  }
  function jaggedTop() {
    var n = 30, pts = [];
    for (var i = 0; i <= n; i++) {
      var x = (i / n) * 100;
      var y = (i % 2 === 0) ? 0 : 2.4;
      pts.push(x.toFixed(1) + '% ' + y.toFixed(1) + '%');
    }
    pts.push('100% 100%', '0% 100%');
    return 'polygon(' + pts.join(',') + ')';
  }

  // Pointer (swipe) + buton + klavye
  function initInteractions() {
    card = $('#card');
    flipper = $('#flipper');
    frontShade = document.querySelector('.face.front .shade');
    backShade = document.querySelector('.face.back .shade');
    cardShadow = $('#cardShadow');
    applyFlip(0);

    var drag = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.today-btn,.city,.modal-overlay')) return;
      if (document.querySelector('.tearing')) return;
      drag = { x0: e.clientX, y0: e.clientY, base: angle, axis: null };
      if (flipRAF) { cancelAnimationFrame(flipRAF); flipRAF = null; }
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (drag.axis === 'x') {
        var w = card.clientWidth || 1;
        applyFlip(clamp(drag.base + (-dx / w) * 180, 0, 180)); // sola kaydır → arka
      }
    });
    function endDrag(e) {
      if (!drag) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, ax = drag.axis, base = drag.base;
      drag = null;
      if (!ax) { // hiç ara hareket gelmediyse yönü baş/son farkından çıkar
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return; // salt tıklama
        ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (ax === 'x') {
        var target = (angle !== base) ? (angle > 90 ? 180 : 0) : (dx < 0 ? 180 : 0);
        animateFlip(target);          // sola → arka, sağa → ön
      } else if (ax === 'y' && dy > 55 && !isFlipped()) {
        tear();                       // aşağı swipe → kopar
      }
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    $('#todayBtn').addEventListener('click', function () { state.offset = 0; clearLanded(); render(); });

    window.addEventListener('keydown', function (e) {
      if (!$('#cityModal').hidden) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); toggleFlip(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (!isFlipped()) tear(); }
    });
  }

  // ---- Başlat ------------------------------------------------------------
  initCityModal();
  initInteractions();
  drawAllStars();
  if (window.ResizeObserver) {
    new ResizeObserver(drawAllStars).observe($('#card'));
  } else {
    window.addEventListener('resize', drawAllStars);
  }
  render();

})();
