/* Adds the context the visitor can already see to every WhatsApp link:
   the item they are looking at, and the channel they arrived from.
   It never sends anything by itself — the visitor still presses send in WhatsApp. */
(function () {
  function channel() {
    try {
      var q = new URLSearchParams(location.search);
      var c = q.get('utm_source') || q.get('ref') || q.get('src');
      if (c) { sessionStorage.setItem('fp_ch', c.slice(0, 24)); return c.slice(0, 24); }
      var s = sessionStorage.getItem('fp_ch');
      if (s) return s;
      var h = '';
      try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
      h = h ? h.slice(0, 32) : 'direct';
      sessionStorage.setItem('fp_ch', h);
      return h;
    } catch (e) { return 'direct'; }
  }
  /* the "inspired by" line as the visitor sees it, without its label:
     «مستوحى من: روز فانيليا» -> «روز فانيليا» */
  function origin(scope) {
    if (!scope) return '';
    var el = scope.querySelector('.in');
    if (!el) return '';
    var c = el.cloneNode(true);
    var labs = c.querySelectorAll('i, .lb, span.lb');
    for (var i = 0; i < labs.length; i++) labs[i].parentNode.removeChild(labs[i]);
    var t = (c.textContent || '').replace(/^[\s:：\-–]+/, '').replace(/\s+/g, ' ').trim();
    return t.slice(0, 40);
  }
  function itemName(from) {
    var card = from && from.closest ? from.closest('.card') : null;
    var nm = card && card.querySelector('.nm, .pn, .cardn, b');
    if (nm && nm.textContent.trim()) {
      var n = nm.textContent.trim().slice(0, 60);
      var o = origin(card);
      return o ? n + ' (' + o + ')' : n;
    }
    var md = document.getElementById('md');
    if (md && !md.hidden) {
      var t = md.querySelector('.pnm, .nm, h2, h3');
      if (t && t.textContent.trim()) {
        var m = t.textContent.trim().slice(0, 60);
        var mo = origin(md);
        return mo ? m + ' (' + mo + ')' : m;
      }
    }
    return '';
  }
  function enrich(url, from) {
    try {
      if (!/wa\.me\/\d+/.test(url)) return url;
      var u = new URL(url);
      var txt = u.searchParams.get('text') || '';
      if (/قناة الوصول|Channel:/.test(txt)) return url;
      var nm = itemName(from);
      var ch = channel();
      var en = false;
      try { en = localStorage.getItem('fp_lang') === 'en'; } catch (e) {}
      var add = (en ? 'Channel: ' : 'قناة الوصول: ') + ch;
      if (nm) add = (en ? 'About: ' : 'بخصوص: ') + nm + '\n' + add;
      txt = txt ? txt + '\n\n' + add : add;
      u.searchParams.set('text', txt);
      return u.toString();
    } catch (e) { return url; }
  }
  window.__waEnrich = enrich;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
    if (!a) return;
    var n = enrich(a.getAttribute('href'), a);
    if (n !== a.getAttribute('href')) a.setAttribute('href', n);
  }, true);
  var ow = window.open;
  window.open = function (u, n, f) {
    try { if (typeof u === 'string') u = enrich(u, document.activeElement); } catch (e) {}
    return ow.call(window, u, n, f);
  };
})();
