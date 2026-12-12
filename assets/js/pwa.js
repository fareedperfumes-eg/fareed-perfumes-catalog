/* register the storefront service worker (offline shell + catalogue).
   Gated during verification: it only registers with ?pwa=1 or after the
   visitor has opted in, so a half-tested worker can never trap a normal
   visitor on a cached page. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var on = /[?&]pwa=1\b/.test(location.search);
  try { if (localStorage.getItem('fp_pwa') === '1') on = true; } catch (e) {}
  if (!on) return;
  try { localStorage.setItem('fp_pwa', '1'); } catch (e) {}
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw-store.js', { scope: './' }).catch(function () {});
  });
})();
