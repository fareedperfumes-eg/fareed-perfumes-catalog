/* Lead form: name (optional) + Egyptian mobile.
   The endpoint is not wired yet — the security task owns the Worker API.
   Until window.__LEAD_ENDPOINT is set, the form hands the lead to WhatsApp so a
   visitor's number is never collected and then silently dropped. */
(function () {
  var f = document.getElementById('leadf');
  if (!f) return;
  var nm = document.getElementById('lnm'), ph = document.getElementById('lph'),
      msg = document.getElementById('lmsg'), btn = document.getElementById('lsub');
  function norm(v) { return String(v || '').replace(/[\s\-()]/g, '').replace(/^\+/, ''); }
  function okPhone(v) {
    var d = norm(v);
    if (/^01[0125]\d{8}$/.test(d)) return d;
    if (/^201[0125]\d{8}$/.test(d)) return '0' + d.slice(2);
    if (/^1[0125]\d{8}$/.test(d)) return '0' + d;
    return null;
  }
  function say(t, cls) { msg.textContent = t; msg.className = cls || ''; }
  ph.addEventListener('input', function () { if (msg.className === 'err') say(''); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var p = okPhone(ph.value);
    if (!p) { say('رقم الموبايل مش صح — اكتبه بالشكل ده: 01012345678', 'err'); ph.focus(); return; }
    var name = (nm.value || '').trim().slice(0, 60);
    var payload = { name: name, phone: p, source: 'storefront-lead' };
    var ep = window.__LEAD_ENDPOINT;
    if (!ep) {
      var txt = 'عايز أعرف سعري\n' + (name ? name + '\n' : '') + p;
      window.open('https://wa.me/201121025926?text=' + encodeURIComponent(txt), '_blank');
      done(p);
      return;
    }
    btn.disabled = true;
    fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw 0; done(p); })
      .catch(function () { btn.disabled = false; say('مش قادرين نبعت دلوقتي — جرّب تاني أو كلّمنا على واتساب.', 'err'); });
  });
  function done(p) {
    var box = document.createElement('div');
    box.className = 'leadok';
    box.innerHTML = '<b>وصلنا رقمك ✓</b><span>هنبعتلك السعر على واتساب على ' + p + '</span>';
    f.parentNode.replaceChild(box, f);
  }
})();
