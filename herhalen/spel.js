'use strict';
const app=document.querySelector('main'), {id,title}=lesson;
document.title=title+' · Speel de herhaling';
const $=s=>app.querySelector(s), all=s=>[...app.querySelectorAll(s)];
const shuffle=a=>{
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [b[i],b[j]]=[b[j],b[i]];
 }
 return b;
};
const pic=f=>f?'<img alt="" src="spel/'+f+'">':'';
const txt=s=>s.replace(/^\+/,'');
const sound=s=>'<button class="audio" aria-label="Beluister '+txt(s)+'" data-say="'+txt(s)+'">🔊</button>';
function speak(s){
 if(!window.speechSynthesis)return;
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(s);
 u.lang='nl-BE';u.rate=.88;
 u.voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='nl-be')||null;
 speechSynthesis.speak(u);
}
app.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say)});
const completed=new Set();
let round,queue,n,again,redraw;
window.addEventListener('resize',()=>redraw?.());
function view(content,home=false){
 redraw=null;window.speechSynthesis?.cancel();
 app.innerHTML='<header>'+(home?'<a href="./index.html">← Thema</a>':'<button id="back">← Rondes</button>')+'<b>WO Spelen · '+id[0]+(id[0]==1?'ste':'de')+' leerjaar · Thema '+id[1]+'</b></header>'+content;
 if(!home)$('#back').onclick=menu;
 window.scrollTo(0,0);
}
function menu(){
 const used=new Set();
 view('<section><small>SPEEL DE HERHALING</small><h1>'+title+'</h1><p>Kies een ronde. Verzamel drie sterren!</p><div class="menu">'+rondes.map(([name,tasks],i)=>{
 const imgs=tasks.flat(Infinity).filter(s=>typeof s==='string'&&/\.(webp|png|svg)$/.test(s));
 const cover=imgs.find(s=>!used.has(s))||imgs[0]||rondes.flat(Infinity).find(s=>typeof s==="string"&&s.endsWith(".webp")&&!used.has(s));used.add(cover);
 return '<div><button class="round">'+pic(cover)+'<small>'+(completed.has(i)?'★ GEHAALD':'RONDE '+(i+1))+'</small>'+name+'<span>'+tasks.length+' opdrachten →</span></button>'+sound(name)+'</div>'
 }).join('')+'</div><details><summary>Voor de leerkracht</summary><p>Korte spelrondes met directe feedback. Opdrachten die lastig waren, kun je opnieuw spelen.</p><a href="herhaling.pdf?v=bundel8">Oefenbladen</a> · <a href="herhaling-oplossingen.pdf?v=bundel8">Oplossingen en lesfiche</a>'+(id==='32'?'<p><a href="https://www.brandwonden.be/nl/leven-met-brandwonden/eerste-hulp/eerste-hulp-bij-brandwonden">Stichting Brandwonden</a> · <a href="https://112.be/nl/how-call/hoe-bel-ik-naar-112">112 België</a></p>':'')+'</details></section>',true);
 all('.round').forEach((b,i)=>b.onclick=()=>start(i));
}
function start(i,list=rondes[i][1]){
 round=i;queue=list;again=new Set();n=0;play();
}
function finish(){
 completed.add(round);
 view('<section><div class="stars">'+rondes.map((_,i)=>completed.has(i)?'★':'☆').join(' ')+'</div><h1>'+ (completed.size===3?'Alle sterren verdiend!':'Ronde gehaald!')+'</h1><p>Je hebt alle opdrachten opgelost.</p>'+(again.size?'<button id="repeat">Nog eens oefenen ('+again.size+')</button> ':'')+'<button id="menu">Kies een ronde →</button></section>');
 $('#menu').onclick=menu;
 if(again.size)$('#repeat').onclick=()=>start(round,[...again]);
}
function play(){
 const task=queue[n], [type,[question,img],data]=task;
 const colorMap=id==='21'&&img==='11-map.svg'&&type==='X';
 const items=type==='G'?data[0]:data;
 const ids=items.map((_,i)=>i);
 const prompts=type==='G'?shuffle(data[1]):type==='H'?shuffle(ids):[];
 let step=0,done=false,chosen=null;
 const picked=new Set();
 const hints={M:'Tik op een prent en dan op het woord.',O:'Tik in de juiste volgorde.',X:'Kies '+items.filter(v=>v[0].startsWith('+')).length+' antwoorden.',Q:'Kies één antwoord.',G:'Kies wat past.',H:'Tik op het juiste bolletje.'};
 view('<section><div class="meter">'+rondes[round][0]+' · '+(n+1)+' / '+queue.length+'<progress max="'+queue.length+'" value="'+n+'"></progress></div><div id="prompt"></div><div id="game"></div><footer><strong role="status"></strong><button id="go" hidden></button></footer></section>');
 const game=$('#game'),go=$('#go'),msg=$('[role=status]');
 if(colorMap)hints.X='Tik op de kaart. Kleur alle buren blauw.';
 function prompt(){
  const target=type==='H'?items[prompts[step]]:type==='G'?prompts[step]:null;
  const text=question+(target?' '+target[0]:'');
  $('#prompt').innerHTML='<h2>'+sound(text+'. '+hints[type])+' '+question+(target?' <em>'+target[0]+'</em>':'')+'</h2><div class="hint">'+hints[type]+(target?' · '+(step+1)+' / '+prompts.length:'')+'</div>'+(type==='H'||colorMap?'':'<div class="art">'+pic(img)+pic(type==='G'?target[1]:'')+'</div>');
 }
 prompt();
 function miss(b){
  again.add(task);msg.textContent='Probeer nog eens.';msg.className='error';
  if(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),550)}
 }
 function correct(b,last=true){
  if(b){b.classList.add('good');b.disabled=true}
  msg.className='';msg.textContent=last?'★ Goed zo!':'Goed zo!';
  if(!last)return;
  done=true;
  all('.choice,.pin').forEach(b=>b.disabled=true);
  $('progress').value=n+1;
  go.hidden=false;go.textContent=n+1===queue.length?'Mijn ster ★':'Verder →';
  go.onclick=()=>++n===queue.length?finish():play();
 }
 function drawCards(){
  let order=shuffle(ids);
  if(type==='O'&&order.every((v,i)=>v===i))order.push(order.shift());
  game.className='cards';
  game.innerHTML=order.map(i=>{
   const [label,file]=items[i];
   return '<div><button class="choice" data-i="'+i+'">'+pic(file)+txt(label)+'</button>'+sound(label)+'</div>';
  }).join('');
  all('.choice').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.i;
   if(type==='X'){
    if(picked.has(i))picked.delete(i);else picked.add(i);
    b.classList.toggle('selected',picked.has(i));b.setAttribute('aria-pressed',picked.has(i));msg.textContent='';go.disabled=!picked.size;return;
   }
   if(type==='G'){
    if(i!==prompts[step][2])return miss(b);
    if(++step===prompts.length)return correct(b);
    correct(null,false);prompt();drawCards();return;
   }
   if(type==='O'){
    if(i!==step)return miss(b);
    b.insertAdjacentHTML('afterbegin','<b>'+ (++step)+'</b>');return correct(b,step===items.length);
   }
   i===0?correct(b):miss(b);
  });
 }
 if(type==='H'){
  game.className='map';
  game.innerHTML=pic(img)+ids.map(i=>'<button class="pin" aria-label="Plek '+(i+1)+'" style="left:'+items[i][1]+'%;top:'+items[i][2]+'%" data-i="'+i+'"></button>').join('');
  all('.pin').forEach(b=>b.onclick=()=>{
   if(+b.dataset.i!==prompts[step])return miss(b);
   correct(b,++step===prompts.length);if(!done)prompt();
  });
 }else if(type==='M'){
  const colors=['#06776d','#8241ac','#b64214','#2456b8','#973065'];
  let left=shuffle(ids),right=shuffle(ids);
  if(left.every((x,j)=>x===right[j]))right.push(right.shift());
  game.className='pairs';
  game.innerHTML='<div>'+left.map(i=>'<button class="choice" aria-label="Prent '+(i+1)+'" data-l="'+i+'">'+pic(items[i][1])+'</button>').join('')+'</div><svg></svg><div>'+right.map(i=>'<div><button class="choice" data-r="'+i+'">'+items[i][0]+'</button>'+sound(items[i][0])+'</div>').join('')+'</div>';
  const l=i=>$('[data-l="'+i+'"]'),r=i=>$('[data-r="'+i+'"]');
  redraw=()=>{
   const y=b=>b.offsetTop+b.offsetHeight/2;
   $('svg').innerHTML=[...picked].map(i=>'<line x1="0" x2="100%" y1="'+y(l(i))+'" y2="'+y(r(i))+'" stroke="'+colors[i]+'" stroke-width="5"/>').join('');
  };
  all('[data-l]').forEach(b=>b.onclick=()=>{
   if(chosen!==null)l(chosen).classList.remove('selected');
   chosen=+b.dataset.l;b.classList.add('selected');msg.textContent='Kies het woord.';
  });
  all('[data-r]').forEach(b=>b.onclick=()=>{
   if(chosen===null){msg.textContent='Kies eerst een prent.';return}
   if(chosen!==+b.dataset.r)return miss(b);
   picked.add(chosen);
   for(const c of [l(chosen),b]){
    c.disabled=true;c.classList.remove('selected');c.style.borderColor=colors[chosen];
    c.insertAdjacentHTML('afterbegin','<b style="background:'+colors[chosen]+'">'+picked.size+'</b>');
   }
   chosen=null;correct(null,picked.size===items.length);redraw();
  });
 }else{
  if(colorMap){
   game.className='streek';
   game.innerHTML=streek+'<small>Deelkaart · Digitaal Vlaanderen, VRBG</small>';
   const names=['Temse','Hamme','Bornem','Puurs-Sint-Amands','Willebroek','Waasmunster','Sint-Niklaas'];
   all('polygon').forEach((el,j)=>{
    const i=items.findIndex(v=>txt(v[0])===names[j]);
    if(i===-1){el.setAttribute('fill','#ffe077');return}
    el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',names[j]);
    el.setAttribute('aria-pressed','false');
    el.onclick=()=>{
     if(done)return;
     if(picked.has(i))picked.delete(i);else picked.add(i);
     el.setAttribute('aria-pressed',String(picked.has(i)));
     el.setAttribute('fill',picked.has(i)?'#91d3ff':'white');
     msg.textContent='';go.disabled=!picked.size;
    };
    el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.onclick()}};
   });
  }else drawCards();
  if(type==='X'){
   go.hidden=false;go.disabled=true;go.textContent='Controleer';
   go.onclick=()=>{
    if(!ids.every(i=>items[i][0].startsWith('+')===picked.has(i))){miss();if(colorMap)msg.textContent='Volg de rand van het gele vlak. Probeer nog eens.';return}
    all('.selected').forEach(b=>b.classList.add('good'));correct();
   };
  }
 }
}
menu();





