// The storefront's CSS and JS live in their own files (assets/site.css, assets/js/*.js).
// Anything that needs to read or analyse the page's code should read it the way a
// browser does: the HTML shell with each local stylesheet and script inlined back in
// place, in document order. One helper so the next move of a file only changes here.
import { readFileSync } from 'fs';
import { join } from 'path';

export function pageSource(root) {
  const shell = readFileSync(join(root, 'index.html'), 'utf8');
  const read = p => readFileSync(join(root, p), 'utf8');
  return shell
    .replace(/<link[^>]*href="(assets\/[^"?]+\.css)(\?[^"]*)?"[^>]*>/g, (m, p) => '<style>' + read(p) + '</style>')
    .replace(/<script src="(assets\/[^"]+\.js)(\?[^"]*)?"[^>]*><\/script>/g, (m, p) => '<script>' + read(p) + '</script>');
}
