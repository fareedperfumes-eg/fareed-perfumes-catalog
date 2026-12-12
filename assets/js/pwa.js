/* register the storefront service worker (offline shell + catalogue) */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw-store.js', { scope: './' }).catch(function () {});
  });
}
