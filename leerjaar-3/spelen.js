const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function mixed(a){for(let n=0;n<30;n++){const b=shuffle(a);if(b.every((x,i)=>x!==a[i]))return b}return [...a.slice(1),a[0]]}
function speak(text){if(!('speechSynthesis'in window)){ $('#feedback').textContent='Voorlezen is niet beschikbaar in deze browser.';return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='nl-BE';u.rate=.82;const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang==='nl-BE')||voices.find(v=>v.lang.startsWith('nl'))||null;speechSynthesis.speak(u)}
function view(id){if(id!=='game')pairObserver?.disconnect();window.speechSynthesis?.cancel();['home','game','vocabulary'].forEach(x=>$('#'+x).hidden=x!==id);$('#back').hidden=id==='home';$('#themes').hidden=id!=='home';scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say)});$('#back').onclick=()=>view('home');
function gamePicture(g,l){return l.image||g.items?.find(o=>o.image)?.image||g.pairs?.find(p=>p.left.image)?.left.image||g.questions?.find(q=>q.image)?.image||g.questions?.flatMap(q=>q.options).find(o=>o.image)?.image}
let lessonQueue=[],activeLesson=null;
const menu=$('#menu');menu.className='lesson-tiles';THEME_FOUR.lessons.forEach(l=>{const row=document.createElement('div');row.className='menu-option';row.innerHTML=`<button class="start"><img class="menu-picture" src="${gamePicture(l.games[0],l)}" alt=""><strong>Les ${l.n} · ${esc(l.title)}</strong><span>Oefen de hele les →</span></button><button data-say="${esc('Les '+l.n+'. '+l.title+'. Oefen de hele les.')}" aria-label="Lees deze les voor">🔊</button>`;row.querySelector('.start').onclick=()=>{activeLesson=l;lessonQueue=l.games.slice(1);start(l.games[0],l)};menu.append(row)});
$('#words').onclick=()=>location.href='woorden-oefenen.html';

let game,index=0,locked=false,selected=null,order=[];
function start(g,l){game=g;index=0;$('#gameTitle').textContent=`Les ${l.n} · ${g.title}`;view('game');render()}
function visual(o){const image=o.playImage||o.image;return `${image?`<img src="${image}" alt="">`:''}${o.text?`<span>${esc(o.text)}</span>`:''}`}
function option(o,i,side='answer'){const word=o.text||`prent ${i+1}`;return `<div class="option"><button class="pick" data-side="${side}" data-index="${i}" aria-label="${esc(word)}">${visual(o)}</button><button class="listen" data-say="${esc(word)}" aria-label="Lees ${esc(word)} voor">🔊</button></div>`}
function message(text){$('#feedback').textContent=text;speak(text)}
function render(){pairObserver?.disconnect();locked=false;selected=null;order=[];$('#feedback').textContent='';$('#next').hidden=true;$('#undo').hidden=true;$('#play').className=game.type;$('#progress').textContent=game.type==='choice'?`${index+1} / ${game.questions.length}`:'';
 const question=game.questions?.[index];
 const instruction=question?[question.context,question.text].filter(Boolean).join(' '):game.instruction;$('#instruction').textContent=instruction;$('#readInstruction').onclick=()=>speak(instruction);
 if(game.type==='choice')renderChoice();else if(game.type==='sequence')renderSequence();else renderMatch();speak(instruction)
}
function renderChoice(){
 const item=game.questions[index];
 if(item.mapKey){
  const area=$('#play');area.innerHTML=landkaart;
  area.querySelectorAll('path').forEach(path=>{
   path.onclick=()=>{
    if(locked)return;
    if(path.dataset.regio!==item.mapKey){message(path.dataset.regio==='BRU'?'Dat is het Brusselse Gewest.':'Kijk nog eens op je kaart.');return}
    path.setAttribute('stroke-width',5);path.setAttribute('stroke','#0a5236');path.parentNode.append(path);locked=true;message('Goed zo!');$('#next').hidden=false
   };
   path.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();path.onclick()}}
  });return
 }
 if(item.fill){
  const area=$('#play');
  area.innerHTML='<img class="question-image" style="width:min(270px,75%);height:clamp(125px,25vh,245px);object-fit:contain" src="'+item.image+'" alt="Prent bij de opdracht"><form style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px"><input aria-label="Vul je antwoord in" placeholder="Vul in" autocomplete="off" style="max-width:95%;border:2px solid teal;border-radius:12px;padding:12px;font:inherit;font-size:21px"><button>Kijk na</button></form>';
  const inp=area.querySelector('input'),form=area.querySelector('form');
  let tries=0;
  const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/^(de|het|een) +/,'').replace(/[^a-z0-9]/g,'');
  form.onsubmit=e=>{
   e.preventDefault();if(locked||!norm(inp.value))return;
   if(item.fill.some(v=>norm(v)===norm(inp.value))){
    locked=true;inp.readOnly=true;inp.style.background='#d7f6d2';form.querySelector('button').hidden=true;$('#next').hidden=false;message('Goed zo!');
   } else {tries++;message(tries>=3?'Schrijf dit woord over. '+item.fill[0]:tries===2?'Het begint met '+item.fill[0][0]+'.':'Kijk nog eens goed. Probeer opnieuw.');inp.select()}
  };return;
 }
const q=game.questions[index],opts=shuffle(q.options.map((o,i)=>({...o,correct:i===0})));$('#play').innerHTML=`${q.image?`<img class="question-image" src="${q.image}" alt="${esc(q.imageAlt||'Prent bij de vraag')}">`:''}<div class="answers">${opts.map((o,i)=>option(o,i)).join('')}</div>`;$('#play').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{if(locked)return;const correct=opts[+b.dataset.index].correct;b.classList.toggle('wrong',!correct);if(correct){locked=true;b.classList.add('correct');b.insertAdjacentHTML('beforeend','<b class="mark">✓</b>');message('Goed zo!');$('#next').hidden=false}else message('Nog niet. Luister nog eens en probeer opnieuw.')})}
function renderSequence(){const items=mixed(game.items.map((o,i)=>({...o,position:i})));$('#play').innerHTML=`<div class="sequence-grid">${items.map((o,i)=>option(o,i)).join('')}</div><p class="sequence-help">Tik eerst op wat het eerst komt. Dan op wat daarna komt.</p>`;$('#undo').hidden=false;$('#undo').onclick=render;$('#play').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{if(b.disabled)return;const o=items[+b.dataset.index];if(o.position!==order.length){b.classList.add('wrong');message('Wat komt er eerst? Probeer nog eens.');return}order.push(o);b.disabled=true;b.classList.remove('wrong');b.classList.add('correct');b.insertAdjacentHTML('beforeend',`<b class="order-number">${order.length}</b>`);if(order.length===items.length){message('Alles staat in de juiste volgorde!');$('#next').hidden=false}else message('Goed! Wat komt daarna?')})}
const pairColors = [
  ['#1265ad','#e6f4ff'], ['#a04307','#fff0d6'],
  ['#7534a1','#f5e9ff'], ['#087363','#dcf8ef'],
  ['#ad255a','#ffe8ef'], ['#495b15','#f1f7d8']
];
let pairObserver;
function renderMatch(){
  const play = $('#play');
  const right = mixed(game.pairs.map((p,id)=>({...p.right,id})));
  play.innerHTML = ['left','right'].map(side=>{
    const cards = side==='left' ? game.pairs.map(p=>p.left) : right;
    return '<div class="match-column">'+cards.map((o,i)=>option(o,i,side)).join('')+'</div>';
  }).join('')+'<svg class="pair-lines" aria-hidden="true"></svg>';
  const svg=play.querySelector('svg');
  const links=[];
  function draw(){
    const area=play.getBoundingClientRect();
    if(!area.width)return;
    svg.innerHTML=links.map(({left,right,color})=>{
      const a=left.getBoundingClientRect(), b=right.getBoundingClientRect();
      const x=a.right-area.left, y=a.top-area.top+a.height/2;
      const X=b.left-area.left, Y=b.top-area.top+b.height/2;
      const path='M '+x+' '+y+' C '+(x+(X-x)*.44)+' '+y+' '+(X-(X-x)*.44)+' '+Y+' '+X+' '+Y;
      return '<path d="'+path+'" stroke="white" stroke-width="8" fill="none"/>'+
        '<path d="'+path+'" stroke="'+color+'" stroke-width="4" fill="none"/>'+
        [ [x,y],[X,Y] ].map(([cx,cy])=>'<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="'+color+'"/>').join('');
    }).join('');
  }
  pairObserver=new ResizeObserver(draw);
  pairObserver.observe(play);
  const buttons=[...play.querySelectorAll('.pick')];
  for(const button of buttons){
    const i=Number(button.dataset.index), isLeft=button.dataset.side==='left';
    const card=button.closest('.option');
    card.style.gridArea=(i+1)+' / '+(isLeft?1:2);
    pairObserver.observe(card);
    button.onclick=()=>{
      if(button.disabled)return;
      buttons.forEach(b=>b.classList.remove('wrong'));
      if(isLeft){
        selected=i;
        buttons.forEach(b=>b.classList.toggle('selected',b===button));
        return;
      }
      if(selected===null){message('Tik eerst op een kaart links.');return}
      if(right[i].id!==selected){
        button.classList.add('wrong');
        message('Deze horen niet samen. Probeer nog eens.');
        return;
      }
      const left=buttons[selected];
      const number=links.length+1;
      const [color,bg]=pairColors[links.length%pairColors.length];
      for(const b of [left,button]){
        b.disabled=true;
        b.classList.remove('selected');
        b.classList.add('correct');
        const tile=b.closest('.option');
        tile.classList.add('paired');
        tile.style.setProperty('--pair-color',color);
        tile.style.setProperty('--pair-bg',bg);
        b.setAttribute('aria-label',b.getAttribute('aria-label')+', paar '+number);
        b.insertAdjacentHTML('beforeend','<b class="pair-number">'+number+'</b>');
      }
      links.push({left:left.closest('.option'),right:card,color});
      draw();
      selected=null;
      if(links.length===game.pairs.length){
        message('Je hebt alles goed verbonden!');
        $('#next').hidden=false;
      }else message('Goed verbonden! Zoek het volgende paar.');
    };
  }
}
$('#next').onclick=()=>{if(game.type==='choice'&&index<game.questions.length-1){index++;render()}else if(lessonQueue.length){start(lessonQueue.shift(),activeLesson)}else{view('home');speak('Goed geoefend! Je les is klaar. Kies een andere les.')}};
