(()=>{
const $=s=>document.querySelector(s),dialog=$('#light');
if(dialog){
 const pics=[...document.querySelectorAll('.photos a')];let i=0;
 const slide=n=>{i=(n+pics.length)%pics.length;const img=pics[i].querySelector('img');$('#light img').src=img.src;$('#light img').alt=img.alt;$('#light p').textContent=pics[i].innerText};
 pics.forEach((a,k)=>a.onclick=e=>{e.preventDefault();slide(k);dialog.showModal()});
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};$('.close-photo').onclick=()=>dialog.close();
 $('#light .row button').onclick=()=>slide(i-1);$('#light .row button:last-child').onclick=()=>slide(i+1);
 dialog.onkeydown=e=>{if(e.key==='ArrowRight')slide(i+1);if(e.key==='ArrowLeft')slide(i-1)};
}
const select=$('#country');if(!select)return;
async function draw(){
 const [svg,works]=await Promise.all([fetch('atlas.svg').then(r=>r.text()),fetch('works.json').then(r=>r.json())]);
 $('#globe').innerHTML=svg;
 const labels=new Intl.DisplayNames(['en'],{type:'region'}),dots=[...document.querySelectorAll('#world circle')];
 const by=c=>$('#world [data-code="'+c+'"]');
 function update(){
  const code=select.value,filtered=works.filter(p=>p.countries.includes(code));
  const [x,y]=['cx','cy'].map(k=>+by(code).getAttribute(k));
  $('#route').setAttribute('d','M271 61 Q'+((271+x)/2)+' '+(Math.min(y,61)-22)+' '+x+' '+y);
  dots.forEach(d=>d.classList.toggle('active',d.dataset.code===code));
  const list=$('#joint'),title=document.createElement('p');title.textContent=filtered.length+(filtered.length===1?' joint work':' joint works')+' · '+filtered.at(-1).date.slice(0,4)+'–'+filtered[0].date.slice(0,4);
  list.replaceChildren(title);
  const a=document.createElement('a');a.href=filtered[0].file;a.textContent=filtered[0].title;list.append(a);
  const more=document.createElement('a');more.href='publications.html?country='+code;more.className='link';more.textContent='View related work →';list.append(more)
 }
 for(const d of dots.sort((a,b)=>labels.of(a.dataset.code).localeCompare(labels.of(b.dataset.code)))){
  const code=d.dataset.code;select.add(new Option(labels.of(code),code));d.onclick=()=>{select.value=code;update()};let t=document.createElementNS('http://www.w3.org/2000/svg','title');t.textContent=labels.of(code);d.append(t)
 }
 select.value='JP';select.onchange=update;update()
}
draw().catch(()=>{$('#joint').innerHTML='<a href="publications.html">Open the publication archive →</a>'})
})();
;(async()=>{
 const stamp=document.getElementById('asof');if(!stamp)return;
 const key='lcnc-author-v1';let record;
 try{record=JSON.parse(localStorage.getItem(key))}catch{}
 if(!Array.isArray(record?.values)||record.values.length!==4||!record.values.every(Number.isSafeInteger)||!Number.isSafeInteger(record.time)||record.time>Date.now()||!Number.isFinite(Date.parse(record.date))||Date.now()-record.time>86400000){
 const resp=await fetch('https://api.openalex.org/authors/A5032116383',{signal:AbortSignal.timeout(9000)});
 if(!resp.ok)return;
 const a=await resp.json();if(a.orcid!=='https://orcid.org/0000-0001-7964-9117')return;
 record={time:Date.now(),date:a.updated_date,values:[a.works_count,a.cited_by_count,a.summary_stats.h_index,a.summary_stats.i10_index]};
 if(!record.values.every(Number.isSafeInteger)||!(Date.parse(record.date)>=Date.parse('2026-12-15')))return;
 try{localStorage.setItem(key,JSON.stringify(record))}catch{}
 }
 document.querySelectorAll('.metrics b').forEach((el,i)=>el.textContent=record.values[i].toLocaleString('en-US'));
 stamp.textContent=new Date(record.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
})().catch(()=>{});
