/* إضافة اختيارية: بتقرا catalog-update.json وتطبّق المخزون على المقاس.
   لو الملف مافيهوش "sizes" الموقع بيتصرف زي ما هو بالحرف. */
(function () {
  'use strict';
  var MAP = { '30': 30, '50': 55, '100': 110 };   // مفتاح المقاس في الموقع -> size_ml في اللوحة
  var SIZES = null;

  function nz(x) {
    return String(x).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; })
      .replace(/['’`".,\-_/()]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function en() { try { return typeof isEn === 'function' && isEn(); } catch (e) { return false; } }
  function itemName(i) { try { return D[i].n; } catch (e) { return ''; } }

  /* null = المقاس مش متتبَّع (يتباع عادي) */
  function avail(i, key) {
    if (!SIZES) return null;
    var m = SIZES[nz(itemName(i))];
    if (!m) return null;
    var v = m[MAP[String(key)]];
    return (v === undefined || v === null) ? null : +v;
  }

  function toast(txt) {
    var d = document.createElement('div');
    d.className = 'toasts';
    d.textContent = txt;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }

  function paintCards() {
    var cards = document.querySelectorAll('#list .card');
    [].forEach.call(cards, function (c) {
      var nm = c.querySelector('.nm');
      if (!nm) return;
      var m = SIZES[nz(nm.textContent)];
      if (!m) return;
      var vals = Object.keys(m).map(function (k) { return m[k]; });
      if (!vals.length || vals.some(function (v) { return v > 0; })) return;
      c.classList.add('oos');
      var ph = c.querySelector('.ph');
      if (ph && !ph.querySelector('.oosb')) {
        var b = document.createElement('span');
        b.className = 'oosb';
        b.textContent = en() ? 'Out of stock' : 'غير متاح';
        ph.appendChild(b);
      }
      ['.add', '.go2', '.mr'].forEach(function (s) { var b = c.querySelector(s); if (b) b.disabled = true; });
    });
  }

  function decorate(i) {
    var oms = document.getElementById('oms');
    if (!oms) return;
    [].forEach.call(oms.children, function (b) {
      var key = b.dataset.v;
      if (!key) return;
      var n = avail(i, key);
      var note = b.querySelector('i');
      if (n === null) { b.disabled = false; if (note) note.remove(); return; }
      if (n <= 0) {
        b.disabled = true;
        b.setAttribute('aria-disabled', 'true');
        b.classList.add('oosz');
        if (!note) { note = document.createElement('i'); b.appendChild(note); }
        note.textContent = en() ? 'Out of stock' : 'غير متاح';
        return;
      }
      b.disabled = false;
      b.removeAttribute('aria-disabled');
      b.classList.remove('oosz');
      if (n <= 2) {
        if (!note) { note = document.createElement('i'); b.appendChild(note); }
        note.textContent = en() ? 'Last pieces' : 'آخر قطعة';
      } else if (note) note.remove();
    });
  }

  function hookModal() {
    var md = document.getElementById('md');
    if (!md || md.getAttribute('data-stock-hook')) return;
    md.setAttribute('data-stock-hook', '1');
    new MutationObserver(function () {
      if (md.className.indexOf('open') < 0) return;
      var oms = document.getElementById('oms');
      if (!oms) return;
      for (var i = 0; i < D.length; i++) {
        if (nz(D[i].n) === nz(document.querySelector('#mdb h3 span') ? document.querySelector('#mdb h3 span').textContent : '')) { decorate(i); return; }
      }
    }).observe(md, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* منع الإضافة لمقاس صفره */
  var _addC = window.addC;
  if (typeof _addC === 'function') {
    window.addC = function (i, s, t, q, h) {
      if (avail(i, s) === 0) { toast(en() ? 'This size is out of stock' : 'المقاس ده غير متاح حاليًا'); return; }
      return _addC.apply(this, arguments);
    };
  }

  fetch('catalog-update.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.sizes) return;
      SIZES = {};
      Object.keys(j.sizes).forEach(function (n) { SIZES[nz(n)] = j.sizes[n]; });
      paintCards();
      hookModal();
      var _r = window.render;
      if (typeof _r === 'function') window.render = function () { _r.apply(this, arguments); paintCards(); };
    })
    .catch(function () { });
})();
