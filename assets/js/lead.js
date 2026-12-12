/* Lead form: name (optional) + Egyptian mobile, posted to the store API.
   The visitor's number is only sent when they tick the consent box.
   Errors come back as 400 codes from the Worker and are shown in Arabic. */
(function () {
  var EP = 'https://fareed-store-api.engsalaheldinahmed.workers.dev/api/leads';
  var f = document.getElementById('leadf');
  if (!f) return;
  var nm = document.getElementById('lnm'), ph = document.getElementById('lph'),
      cn = document.getElementById('lcns'), msg = document.getElementById('lmsg'),
      btn = document.getElementById('lsub');
  function norm(v) { return String(v || '').replace(/[\s\-()]/g, '').replace(/^\+/, ''); }
  function okPhone(v) {
    var d = norm(v);
    if (/^01[0125]\d{8}$/.test(d)) return d;
    if (/^0020(1[0125]\d{8})$/.test(d)) return '0' + d.slice(4);
    if (/^20(1[0125]\d{8})$/.test(d)) return '0' + d.slice(2);
    if (/^1[0125]\d{8}$/.test(d)) return '0' + d;
    return null;
  }
  function srcHost() {
    try { return document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '').toLowerCase() : ''; }
    catch (e) { return ''; }
  }
  function chCode() {
    try {
      var q = new URLSearchParams(location.search);
      var c = q.get('ch') || q.get('utm_source') || q.get('ref') || q.get('src') || '';
      c = String(c).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
      if (c.length >= 2) return c;
      return srcHost().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
    } catch (e) { return ''; }
  }
  function say(t, cls) { msg.textContent = t; msg.className = cls || ''; }
  ph.addEventListener('input', function () { if (msg.className === 'err') say(''); });
  cn.addEventListener('change', function () { if (msg.className === 'err') say(''); });
  var ERR = {
    consent_required: 'لازم توافق الأول قبل ما نبعت رقمك.',
    bad_name: 'الاسم لازم يكون من حرفين لـ٦٠ حرف.',
    bad_phone: 'رقم الموبايل مش صح — اكتبه بالشكل ده: 01012345678',
    bad_code: 'حصلت مشكلة في اللينك — افتح الصفحة من جديد وجرّب.',
    bad_request: 'حصلت مشكلة، جرّب تاني.',
    bad_origin: 'حصلت مشكلة، جرّب تاني.'
  };
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var p = okPhone(ph.value);
    if (!p) { say(ERR.bad_phone, 'err'); ph.focus(); return; }
    if (!cn.checked) { say(ERR.consent_required, 'err'); cn.focus(); return; }
    var name = (nm.value || '').trim().slice(0, 60);
    /* the name stays optional on the page and in the API: send it only when the
       visitor typed one, otherwise the lead is stored without a name */
    var payload = { phone: p, ch: chCode(), page: location.pathname, src: srcHost(), consent: true };
    if (name) payload.name = name;
    var ep = window.__LEAD_ENDPOINT || EP;
    btn.disabled = true;
    fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j || {} }; });
      })
      .then(function (res) {
        if (res.s === 200 || res.s === 201) { done(p); return; }
        btn.disabled = false;
        if (res.s === 429) { say('بعتّ رقمك كذا مرة — جرّب تاني بعد شوية.', 'err'); return; }
        say(ERR[res.j.error] || 'مش قادرين نبعت دلوقتي — جرّب تاني.', 'err');
      })
      .catch(function () {
        btn.disabled = false;
        say('النت مش واصل — جرّب تاني.', 'err');
      });
  });
  function done(p) {
    var box = document.createElement('div');
    box.className = 'leadok';
    box.innerHTML = '<b>وصلنا رقمك، هنكلمك.</b><span dir="ltr">' + p + '</span>';
    f.parentNode.replaceChild(box, f);
  }
})();
