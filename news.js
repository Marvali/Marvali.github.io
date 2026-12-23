/* Noticias: news.json y feeds.json los regenera cada lunes .github/workflows/news.yml */
(()=>{
const secs=[...document.querySelectorAll('main>section.news')];if(!secs.length)return;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const https=u=>/^https:\/\/[^\s"<>]+$/.test(u||'')?esc(u):'#';
const tx=v=>v&&typeof v==='object'?(v.es||v.en):v;
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const arx=id=>/^\d{4}\.\d{4,5}$/.test(id)?'https://arxiv.org/abs/'+id:'#';
let NEWS={},FEEDS={},sel='curated',todo=false;

function feeds(){
const n=NEWS,f=FEEDS;
const F=(key,title,note,updated,src,items)=>({key,title,note,updated,src,items});
return [
F('curated','Selección propia','Lo que he elegido leer.',n.updated,'',(n.curated||[]).map(c=>({
  tag:esc(tx(c.tag))+' · '+esc(c.date),title:esc(tx(c.title)),desc:esc(tx(c.note)),
  meta:c.article?'Leer artículo →':esc(host(c.url))+' ↗',href:c.article?'#':https(c.url),article:c.article?esc(c.id):''}))),
F('cve','CVE de la semana','Añadidas esta semana al catálogo KEV de la CISA: se están explotando.',f.updated,'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',(f.cves||[]).map(c=>({
  tag:esc(c.id)+(c.ransom?' · ransomware':''),title:esc(c.vendor)+' '+esc(c.product),desc:esc(c.desc),meta:esc(c.added),
  href:/^CVE-\d{4}-\d{4,}$/.test(c.id)?'https://nvd.nist.gov/vuln/detail/'+c.id:'#'}))),
F('ai','Papers de IA','Los más votados de la semana en Hugging Face Daily Papers.',f.updated,'https://huggingface.co/papers',(f.ai||[]).map(p=>({
  tag:'arXiv '+esc(p.id),title:esc(p.title),desc:esc(p.summary),meta:'▲ '+(Number(p.upvotes)||0),href:arx(p.id)}))),
F('cyber','Papers de seguridad','Nuevos en arXiv cs.CR, ordenados por relevancia para mis intereses.',f.updated,'https://arxiv.org/list/cs.CR/recent',(f.cyber||[]).map(p=>({
  tag:esc(p.published),title:esc(p.title),desc:esc(p.authors)+' — '+esc(p.summary),meta:'arXiv '+esc(p.id),href:arx(p.id)}))),
F('repos','Repos','Repositorios nuevos de GitHub que ganan estrellas esta semana.',n.updated,'https://github.com/trending',(n.auto||[]).map(x=>({
  tag:esc(x.topic),title:esc(x.name),desc:esc(x.desc),meta:'★ '+(Number(x.stars)||0)+(x.lang?' · '+esc(x.lang):''),
  href:/^https:\/\/github\.com\//.test(x.url)?esc(x.url):'#'}))),
F('classics','Clásicos','Un paper de referencia por ámbito, que cambia cada semana.',f.updated,'',(f.classics||[]).map(p=>({
  tag:p.domain==='ai'?'IA':'Seguridad',title:esc(p.title)+' ('+esc(p.year)+')',desc:esc(tx(p.why))+' · '+esc(p.authors),meta:'arXiv '+esc(p.id),href:arx(p.id)})))
].filter(x=>x.items.length);
}

function pintar(){
const all=feeds();
const fd=all.find(f=>f.key===sel)||all[0];
for(const s of secs){
const box=s.querySelector('.newsBox');
if(!fd){box.innerHTML='<p>No se han podido cargar las noticias.</p>';continue}
box.innerHTML='<div class="nwrap"><ul class="nmenu" role="tablist" aria-label="Tipos de noticias">'+
all.map((f,k)=>'<li><button role="tab" data-feed="'+f.key+'" aria-selected="'+(f===fd)+'"><span>0'+(k+1)+'</span><span class="nt">'+f.title+'</span><span>'+f.items.length+'</span></button></li>').join('')+
'</ul><div role="tabpanel"><div class="nnote"><span>'+fd.note+(fd.updated?' · Actualizado '+esc(fd.updated):'')+'</span>'+
(fd.src?'<a target="_blank" rel="noopener" href="'+fd.src+'">Lista completa ↗</a>':'')+'</div><ul class="nrows">'+
fd.items.slice(0,todo?fd.items.length:4).map((it,i)=>'<li style="--i:'+i+'"><a href="'+it.href+'"'+(it.article?' data-article="'+it.article+'"':' target="_blank" rel="noopener"')+'><small><span>'+it.tag+'</span><span>'+it.meta+'</span></small><b>'+it.title+'</b><span class="desc">'+it.desc+'</span></a></li>').join('')+
'</ul>'+(fd.items.length>4?'<button class="nmas" data-mas aria-expanded="'+todo+'">'+(todo?'Ver menos ↑':'Ver las '+fd.items.length+' ↓')+'</button>':'')+'</div></div>';
}
}

const dlg=document.createElement('dialog');dlg.className='artDlg';dlg.setAttribute('aria-label','Artículo');document.body.append(dlg);
function abrir(id){
const a=(NEWS.curated||[]).find(c=>c.id===id&&c.article);if(!a)return;
const L=a.article.es||a.article.en;
dlg.innerHTML='<div class="row bar"><div class="tag">'+esc(tx(a.tag))+' · '+esc(a.date)+'</div><button autofocus>Cerrar <b>×</b></button></div><article class="art-body"><h2>'+esc(L.title)+'</h2><p>'+esc(L.dek)+'</p>'+
L.sections.map(s=>'<h3>'+esc(s.h)+'</h3>'+s.p.map(x=>'<p>'+esc(x)+'</p>').join('')).join('')+
'<h3>Fuentes</h3><ol>'+(a.sources||[]).map(x=>'<li><a target="_blank" rel="noopener" href="'+https(x.url)+'">'+esc(x.name)+'</a></li>').join('')+'</ol></article>';
dlg.querySelector('.bar button').onclick=()=>dlg.close();
dlg.showModal();dlg.scrollTop=0;
}

document.addEventListener('click',e=>{
const t=e.target.closest('[data-feed]');
if(e.target.closest('[data-mas]')){todo=!todo;pintar();return}
if(t){todo=false;sel=t.dataset.feed;pintar();t.closest('section')&&document.querySelector('main>section.news:not([inert]) [data-feed="'+sel+'"]')?.focus({preventScroll:true});return}
const a=e.target.closest('[data-article]');
if(a){e.preventDefault();abrir(a.dataset.article)}
});

const load=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
Promise.all([load('news.json'),load('feeds.json')]).then(([n,f])=>{NEWS=n;FEEDS=f;pintar()});
})();
