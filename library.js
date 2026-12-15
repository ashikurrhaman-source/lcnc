(async()=>{
const $=s=>document.querySelector(s),q=$('#query'),y=$('#year'),l=$('#list'),status=$('#status'),saved=await fetch('works.json').then(r=>r.json()),id='0000-0001-7964-9117';
const papers=new Map(saved.map(p=>[p.doi||p.oa,p]));
const kind=$('#kind'),sort=$('#sort'),region=new URLSearchParams(location.search).get('country');
for(const k of [...new Set(saved.map(p=>p.kind))].sort())kind.add(new Option(k[0].toUpperCase()+k.slice(1),k));
kind.onchange=sort.onchange=render;
let country=saved.some(p=>p.countries.includes(region))?region:'';
if(country){const btn=document.createElement('button');btn.className='btn outline';btn.textContent=new Intl.DisplayNames(['en'],{type:'region'}).of(country)+' ×';btn.onclick=()=>{country='';btn.remove();history.replaceState(null,'','publications.html');render()};$('.tools').after(btn)}
function render(){
 const term=q.value.trim().toLowerCase(),frag=document.createDocumentFragment();let count=0;
 for(const p of [...papers.values()].sort((a,b)=>sort.value==='cites'?(b.cites||0)-(a.cites||0):sort.value==='old'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))){
 if((country&&!p.countries?.includes(country))||(kind.value&&kind.value!==p.kind)||!p.date.startsWith(y.value)||![p.title,p.journal,p.doi,...p.authors].join(' ').toLowerCase().includes(term))continue;
 const a=document.createElement('a'),strong=document.createElement('strong'),small=document.createElement('small'),arrow=document.createElement('span');
 a.className='paper';a.href=p.file||'publications.html?doi='+encodeURIComponent(p.doi);
 strong.textContent=p.title;small.textContent=p.journal+' · '+(p.doi||'OpenAlex')+(sort.value==='cites'?' · '+(p.cites??'—')+' citations':'');strong.append(small);arrow.textContent='↗';a.append(p.date.slice(0,4),strong,arrow);frag.append(a);count++;
 }
 l.replaceChildren(frag);if(!count)l.textContent='No matching papers. Try a shorter term or select all years.';
}
function refresh(){
 const val=y.value; y.replaceChildren(new Option('All years',''));
 for(const yr of [...new Set([...papers.values()].map(p=>p.date.slice(0,4)))].sort().reverse())y.add(new Option(yr,yr));
 y.value=val;render()
}
try{for(const p of JSON.parse(localStorage.getItem('lcnc-new')||'[]'))if(!papers.has(p.doi))papers.set(p.doi,{...p,file:null})}catch{}
q.oninput=y.onchange=render;refresh();
const requested=new URLSearchParams(location.search).get('doi');
function show(p){
 const section=$('#publications');section.className='record';
 const add=(tag,text)=>{let el=document.createElement(tag);el.textContent=text;section.append(el);return el};
 section.replaceChildren();add('a','← Publications').href='publications.html';add('h1',p.title);add('p',p.authors.join(', '));add('p',p.journal+' · '+p.date+' · '+p.doi);const a=add('a','Publisher record ↗');a.className='btn';a.href='https://doi.org/'+p.doi;document.title=p.title+' | LCNC Lab CU';$('link[rel=canonical]').href=location.href;
}
function parse(r){
 if(!r.author?.some(a=>a.ORCID?.endsWith('/'+id)&&a.family?.toLowerCase()==='kawsar')||!r.title?.[0]||!r.DOI||r.type!=='journal-article'||!r.published)return;
 const clean=x=>x.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').trim();
 return {kind:'article',doi:r.DOI.toLowerCase(),title:clean(r.title[0]),journal:clean(r['container-title']?.[0]||''),authors:r.author.map(a=>[a.given,a.family||a.name].filter(Boolean).join(' ')),date:r.published['date-parts'][0].map(v=>String(v).padStart(2,'0')).join('-')};
}
async function update(){
 if(requested&&papers.has(requested)){const p=papers.get(requested);return p.file?location.replace(p.file):show(p)}
 if(requested&&!/^10\.\d{4,9}\/[-a-z0-9._();/:]+$/i.test(requested))return;
 status.textContent='Checking Crossref for updates…';
 const path=requested?'/'+encodeURIComponent(requested):'?filter=orcid:'+id+',type:journal-article&sort=published&order=desc&rows=100';
 const res=await fetch('https://api.crossref.org/works'+path,{signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(); const {message}=await res.json();
 if(requested){const p=parse(message);if(p?.doi===requested)return show(p);throw Error()}
 for(const r of message.items){const p=parse(r);if(p&&!papers.has(p.doi))papers.set(p.doi,p)}
 try{localStorage.setItem('lcnc-new',JSON.stringify([...papers.values()].filter(p=>!p.file)))}catch{}
 refresh();status.textContent='Crossref checked · '+new Date().toLocaleDateString('en-GB')+' · ORCID updates · Citation counts from OpenAlex, Dec 2026';
}
update().catch(()=>status.textContent='Crossref unavailable · Showing saved publications from December 2026.');
})().catch(()=>{document.querySelector('#status').textContent='Showing the static archive. Reload to enable search.'});
