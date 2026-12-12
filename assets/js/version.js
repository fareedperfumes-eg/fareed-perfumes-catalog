/* The one authoritative version of the storefront.
   v.json carries the same value (it is the cache-busting deploy tag the page polls),
   and tests/smoke.js fails if the two drift. Bump both together, then add the
   matching entry at the top of CHANGELOG.md. Nothing else carries a version. */
var SITE_V='2.1.1';
