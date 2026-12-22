(() => {
  'use strict';
  const articles=[...document.querySelectorAll('.book>article')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Set();
  const enabled=()=>!reduced.matches&&!document.hidden&&!document.body.classList.contains('motion-paused');
  function animate(element,frames,options){
    if(!enabled()||!element.getClientRects().length)return;
    const animation=element.animate(frames,{duration:800,easing:'cubic-bezier(.2,.7,.2,1)',...options});
    active.add(animation);animation.finished.catch(()=>{}).finally(()=>active.delete(animation));return animation;
  }
  function roman(number){return [['X',10],['IX',9],['V',5],['IV',4],['I',1]].reduce((text,[letter,value])=>{while(number>=value){text+=letter;number-=value}return text},'')}
  articles.forEach((article,index)=>{
    const folio=document.createElement('div');folio.className='codex-folio';folio.setAttribute('aria-hidden','true');
    folio.textContent=index===0?'Prólogo':index===articles.length-1?'Epílogo':roman(index);
    article.append(folio);
    const numeral=article.querySelector('.chapter-art b');if(numeral)numeral.textContent=roman(index);
  });
  let previous=articles.findIndex(article=>!article.hidden),sheet;
  const stop=()=>{active.forEach(animation=>animation.cancel());active.clear();if(sheet){sheet.remove();sheet=null}};
  window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{
    const index=articles.findIndex(article=>!article.hidden);
    if(index<0||index===previous)return;
    const direction=index>previous?1:-1;previous=index;stop();
    if(!enabled())return;
    const book=document.querySelector('.book'),bounds=book.getBoundingClientRect();
    const top=Math.max(bounds.top,document.querySelector('.reader-tools').getBoundingClientRect().bottom);
    const height=Math.min(innerHeight-top,650);if(height<80)return;
    sheet=document.createElement('div');sheet.className='codex-turn';sheet.setAttribute('aria-hidden','true');
    Object.assign(sheet.style,{left:`${bounds.left+4}px`,top:`${top}px`,width:`${bounds.width-8}px`,height:`${height}px`});document.body.append(sheet);
    const currentSheet=sheet;
    const turn=animate(currentSheet,[{transform:`perspective(1400px) rotateY(${direction<0?-68:0}deg)`,opacity:direction<0?0:.95},{transform:`perspective(1400px) rotateY(${direction<0?0:-78}deg)`,opacity:direction<0?.85:0}],{duration:620});
    if(turn)turn.finished.catch(()=>{}).finally(()=>{currentSheet.remove();if(sheet===currentSheet)sheet=null});else stop();
  }));
  const ornaments=[...document.querySelectorAll('.chapter-art,.codex-folio')];
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    animate(entry.target,[{opacity:.35,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],{duration:1100});observer.unobserve(entry.target);
  }),{threshold:.25});ornaments.forEach(element=>observer.observe(element));
  window.addEventListener('ac-motion',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});reduced.addEventListener('change',stop);
})();
