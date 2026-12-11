"""Read the storefront page the way a browser does: index.html plus every local
stylesheet and script inlined back in place, in document order. The CSS and JS live
in assets/site.css and assets/js/*.js, so a script that parses the page uses this."""
import os, re

def page_source(root):
    shell = open(os.path.join(root, 'index.html'), encoding='utf8').read()
    def read(p):
        return open(os.path.join(root, p), encoding='utf8').read()
    shell = re.sub(r'<link[^>]*href="(assets/[^"?]+\.css)(\?[^"]*)?"[^>]*>',
                   lambda m: '<style>' + read(m.group(1)) + '</style>', shell)
    shell = re.sub(r'<script src="(assets/[^"]+\.js)(\?[^"]*)?"[^>]*></script>',
                   lambda m: '<script>' + read(m.group(1)) + '</script>', shell)
    return shell
