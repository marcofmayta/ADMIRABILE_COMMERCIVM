(() => {
 'use strict';
 const $=s=>document.querySelector(s), norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 document.documentElement.classList.add('js');
 const prefs={get(k){try{return localStorage.getItem('ac-v1-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('ac-v1-'+k,v)}catch{}}};
 if(prefs.get('tema')==='oscuro')document.body.classList.add('dark');
 $('#tema').onclick=()=>{document.body.classList.toggle('dark');prefs.set('tema',document.body.classList.contains('dark')?'oscuro':'claro');window.dispatchEvent(new Event('ac-theme'))};
 let size=Math.max(17,Math.min(27,Number(prefs.get('letra'))||19));
 const setSize=()=>document.documentElement.style.setProperty('--reading',size+'px');setSize();
 if($('#mas')){ $('#mas').onclick=()=>{size=Math.min(size+1,27);setSize();prefs.set('letra',size)};$('#menos').onclick=()=>{size=Math.max(size-1,17);setSize();prefs.set('letra',size)};$('#lectura').onclick=()=>{document.body.classList.toggle('reading-mode');$('#lectura').setAttribute('aria-pressed',document.body.classList.contains('reading-mode'))}; }
 const focusHash=()=>{let el;try{el=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}if(!el)return; for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(el.tagName==='DETAILS')el.open=true;el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();};
 window.addEventListener('hashchange',focusHash);if(location.hash)requestAnimationFrame(focusHash);
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!document.querySelector('dialog[open]')&&document.body.classList.contains('reading-mode')){document.body.classList.remove('reading-mode');$('#lectura').setAttribute('aria-pressed','false');$('#lectura').focus()}});
 const index=window.AC.indice.map(r=>({...r,title: norm(r.titulo),body:norm(r.texto)}));
 $('#consulta').addEventListener('input',()=>{
  const q=norm($('#consulta').value), list=$('#resultados');list.replaceChildren();if(!q){$('#recuento').textContent='';return}
  const tokens=q.split(' '),results=index.filter(r=>tokens.every(t=>(r.title+' '+r.body).includes(t))).map(r=>({r,score:r.title===q?0:r.title.startsWith(q)?1:tokens.every(t=>r.title.includes(t))?2:3})).sort((a,b)=>a.score-b.score);
  $('#recuento').textContent=results.length?results.length+' resultados. Se muestran hasta 50.':'No se encontraron coincidencias. Pruebe otra palabra o un numeral.';
  results.slice(0,50).forEach(({r})=>{const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p'),c=document.createElement('span');a.href=r.url;a.textContent=r.titulo;c.className='result-category';c.textContent=r.categoria;p.textContent=r.texto.replace(/\s+/g,' ').slice(0,190)+'…';li.append(c,document.createElement('br'),a,p);list.append(li)});
 });
 document.querySelectorAll('[data-filter]').forEach(input=>{const section=input.closest('section'),epoch=section.querySelector('[data-epoch]:is(select)'),entries=[...section.querySelectorAll('.entry')];const filter=()=>{let count=0;entries.forEach(el=>{el.hidden=!norm(el.textContent).includes(norm(input.value))||Boolean(epoch&&epoch.value&&el.dataset.epoch!==epoch.value);if(!el.hidden)count++});section.querySelector('.filter-status').textContent=count+' entradas'};input.addEventListener('input',filter);if(epoch)epoch.addEventListener('change',filter)});
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(es=>{es.forEach(x=>{if(x.isIntersecting){document.querySelectorAll('.reader aside a').forEach(a=>{if(a.hash==='#'+x.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}})},{rootMargin:'0px 0px -65% 0px'});document.querySelectorAll('.book article').forEach(el=>obs.observe(el))}
})();
