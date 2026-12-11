/* EN mode must show zero Arabic letters in UI text (images excluded). Needs google-chrome; skips if absent. */
const fs=require('fs'),cp=require('child_process'),path=require('path');
const root=path.join(__dirname,'..');
let chrome=null;for(const c of ['google-chrome','chromium','chromium-browser']){try{cp.execSync('command -v '+c,{stdio:'ignore'});chrome=c;break}catch(e){}}
if(!chrome){console.log('SKIP en_audit (no chrome)');process.exit(0)}
const inlinePage=(src)=>src
  .replace(/<link[^>]*href="(assets\/[^"?]+\.css)(\?[^"]*)?"[^>]*>/g,(m,p)=>'<style>'+fs.readFileSync(path.join(root,p),'utf8')+'</style>')
  .replace(/<script src="(assets\/[^"]+\.js)(\?[^"]*)?"[^>]*><\/script>/g,(m,p)=>'<script>'+fs.readFileSync(path.join(root,p),'utf8')+'</script>');
let html=inlinePage(fs.readFileSync(path.join(root,'index.html'),'utf8'));
const inj=fs.readFileSync(path.join(__dirname,'en_audit.inject.js'),'utf8');
html=html.replace('<head>','<head><script>try{localStorage.setItem("fp_consent","0");localStorage.setItem("fp_lang","en");localStorage.setItem("fp_qz","[0,5,12,7]")}catch(e){}</script>').replace('</body>','<script>'+inj+'</script></body>');
const tmp=path.join(root,'_en_audit.html');fs.writeFileSync(tmp,html);
const http=require('http');
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;r.end();return}r.end(d)})}).listen(8811,()=>{
 cp.exec(chrome+' --headless=new --no-sandbox --disable-gpu --virtual-time-budget=20000 --dump-dom http://localhost:8811/_en_audit.html',{maxBuffer:1e9,timeout:90000},(err,out)=>{
  srv.close();try{fs.unlinkSync(tmp)}catch(e){}
  const m=out&&out.match(/<pre id="en-audit">([\s\S]*?)<\/pre>/);
  if(!m){console.log('FAIL en_audit: no result');process.exit(1)}
  const arr=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'));
  const bad=arr.filter(x=>!/\|err\|/.test(x));if(process.env.AUDIT_DUMP)fs.writeFileSync('/tmp/audit.json',JSON.stringify(bad));
  if(bad.length){console.log('FAIL EN shows Arabic ('+bad.length+')');bad.slice(0,80).forEach(x=>console.log('  '+x));process.exit(1)}
  console.log('PASS EN audit: no Arabic text in UI');
 })});
