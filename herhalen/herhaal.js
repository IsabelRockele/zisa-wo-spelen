const {id,title,blocks,exam,extra}=lesson, app=document.querySelector('main'), grade=id[0]+(id[0]==1?'ste':'de')+' leerjaar',label=grade+' · Thema '+id[1],letters='ABCD',cells=['A1','B1','C1','A2','B2','C2'];
document.title=title+' · Herhalingsles WO';
const instr={P:'Schrijf het juiste nummer onder elke prent.',O:'Nummer van 1 tot en met ',Q:'Kruis aan.',W:'Vul in.',G:'Schrijf het vak op.',V:id[0]==1?'Vertel of teken.':'Schrijf of bespreek.'};
function table(a){return '<table class="map"><tr><th></th><th>A</th><th>B</th><th>C</th></tr>'+[0,1].map(y=>'<tr><th>'+(y+1)+'</th>'+a.slice(y*3,y*3+3).map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</table>'}
function printBlock([k,h,a,b,c],i,key){
 let body='',answer=t=>'<strong>'+(key?t:'')+'</strong>';
 if(k==='P')body='<div class="legend">'+b.map((x,j)=>'<span><b>'+(j+1)+'</b> '+x+'</span>').join('')+'</div><div class="pics">'+a.map((f,j)=>'<div><img src="'+f+'">'+answer(c[j])+'</div>').join('')+'</div>';
 if(k==='Q')body='<table><tr><th></th>'+a.map(v=>'<th>'+v+'</th>').join('')+'</tr>'+b.map((v,j)=>'<tr><td>'+v+'</td>'+a.map((x,n)=>'<td>'+answer(c[j]==n+1?'×':'')+'</td>').join('')+'</tr>').join('')+'</table>';
 if(k==='O')body='<div class="order">'+a.map((v,j)=>'<div>'+answer(b[j])+v+'</div>').join('')+'</div>';
 if(k==='G')body=table(a)+'<div class="coords">'+b.map((v,j)=>'<div>'+v+' '+answer(cells[c[j]-1])+'</div>').join('')+'</div>';
 if(k==='W')body=a.map((v,j)=>'<div class="write">'+v+'<b>'+(key?b[j]:'')+'</b></div>').join('');
 if(k==='V')body='<p>'+a+'</p>'+(key?'<p class="sol">'+b+'</p>':'<div class="lines"></div>');
 return '<article class="kind'+k+'"><h2><i>'+(i+1)+'</i>'+h+' <span>'+instr[k]+(k==='O'?a.length+'.':'')+'</span></h2>'+body+'</article>'
}
function paper(key){
 document.body.className='paper '+(key?'key':'');
 app.innerHTML=[0,1].map(n=>'<section><div class="mast"><small>WERELDORIËNTATIE &nbsp; / &nbsp; '+label+' &nbsp; / &nbsp; '+(key?'OPLOSSINGEN':'HERHALING')+'</small><h1>'+title+'</h1></div><div class="name">'+(key?(exam?'Gebaseerd op de toetsvormen en de lesstof.':'Gebaseerd op het werkboek met oplossingen.')+' Bespreek ook andere juiste antwoorden.':n===0?'Naam ............................................................................. &nbsp; Datum ....................................':'Naam ............................................................................. &nbsp; Blad 2')+'</div>'+blocks.slice(n*4,n*4+4).map((b,j)=>printBlock(b,n*4+j,key)).join('')+'<footer>Juf Zisa &nbsp; • &nbsp; WO Spelen <span>'+ (key?'Bespreek de aanpak en verbeter samen.':id[0]==1?'Luister goed. Wijs aan en vertel.':'Kijk je antwoorden na.')+'</span>'+(n+1)+(key?' / 3':' / 2')+'</footer></section>').join('')
}
function say(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='nl-BE';u.rate=.88;speechSynthesis.speak(u)}
const $=q=>app.querySelector(q);
let retry=new Set;
function start(){
 app.innerHTML='<header><a href="./index.html">← Terug naar het thema</a><b>'+label+'</b></header><section><small>HERHALINGSLES</small><h1>'+title+'</h1><div class="samples">'+blocks.find(b=>b[0]==='P')[2].slice(0,3).map(f=>'<img src="'+f+'">').join('')+'</div><button class="primary" id="start">Start de herhaling →</button><details><summary>Voor de leerkracht</summary><p>'+(exam?'Oefenen met de vraagvormen van de toets.':'Oefenen met de leerstof uit het werkboek. Deze les is nog niet vergeleken met de toets.')+'</p><p>Bekijk de prenten samen. Laat de kinderen daarna zelfstandig oefenen. Bespreek de open opdrachten in duo’s en sluit af met de moeilijkste vraag. Gebruik de eerste twee bladen als start. Plan de extra opdrachten op een tweede oefenmoment.</p><a href="herhaling.pdf?v=bundel7">Oefenbladen ↓</a> <a href="herhaling-oplossingen.pdf?v=bundel7">Oplossingen ↓</a></details></section>';$('#start').onclick=()=>{retry.clear();play(0)}
}
function play(i,j=0,list=blocks.map((_,n)=>n)){
 window.speechSynthesis?.cancel();scrollTo(0,0);
 if(i===list.length){
 app.innerHTML='<section><small>'+label+'</small><h1>Goed gewerkt!</h1><p>Vertel wat je vandaag geleerd hebt.</p>'+(retry.size?'<button class="primary" id="retry">Nog eens oefenen · '+retry.size+'</button>':'')+' <button id="home">Terug naar de start</button></section>';
 if($('#retry'))$('#retry').onclick=()=>{let x=[...retry];retry.clear();play(0,0,x)};$('#home').onclick=start;say('Goed gewerkt! Vertel wat je vandaag geleerd hebt.');return
 }
 const n=list[i],[k,h,a,b,c]=blocks[n],pic=k==='P',order=k==='O',open=k==='V',write=k==='W',grid=k==='G';
 let count=open?1:write||order?a.length:b.length,goal=pic?c.indexOf(String(j+1)):order?b.indexOf(String(j+1)):open||write?null:+c[j]-1;
 let q=open?a:order?'Tik alles in de juiste volgorde aan.':pic?'Zoek '+b[j]+'.':write?a[j]:b[j];
 let options=pic||order||grid||k==='Q'?a:[],locked=false;
 app.innerHTML='<header><button id="home">← Start</button><b>Opdracht '+(i+1)+' van '+list.length+'</b><span>'+(j+1)+' / '+count+'</span></header><progress value="'+(i+j/count)+'" max="'+list.length+'"></progress><section><h2>'+h+'</h2><div class="ask"><button id="speak" aria-label="Lees voor">🔊</button><h1>'+q+'</h1></div><div class="choices '+(grid?'rooster':'')+'"></div><div class="response"><div role="status"></div><button id="next" hidden>Verder →</button></div></section>';
 $('#home').onclick=()=>{window.speechSynthesis?.cancel();start()};
 $('#speak').onclick=()=>say(h+' '+q);if(!order||!j)$('#speak').click();
 const deck=$('.choices'),status=$('[role=status]'),next=$('#next');
 function good(text){locked=true;status.textContent=text;next.hidden=false;say(text)}
 function wrong(){retry.add(n);status.textContent='Probeer nog eens.';say(status.textContent)}
 next.onclick=()=>j+1<count?play(i,j+1,list):play(i+1,0,list);
 if(open){deck.innerHTML='<button>Ik heb het verteld. Toon een voorbeeld.</button>';deck.firstChild.onclick=()=>{deck.hidden=true;good(b)};return}
 if(write){deck.innerHTML='<form><input aria-label="Je antwoord" autocomplete="off"><button>Controleer</button></form>';let tries=0;const norm=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(de |het |een )/,'').replace(/( meter| m)$/,'');$('form').onsubmit=e=>{e.preventDefault();if(locked)return;if(norm($('input').value)===norm(b[j]))good('Goed zo! '+b[j]);else{wrong();if(++tries>=3)good('Kijk nog eens. Het antwoord is '+b[j]+'.')}};return}
 options.forEach((v,m)=>{
 const wrap=document.createElement('div'),btn=document.createElement('button');btn.className='pick';wrap.append(btn);deck.append(wrap);
 if(pic)btn.innerHTML='<img alt="Prent '+(m+1)+'" src="'+v+'">';else{
 btn.textContent=(grid?cells[m]+' · ':'')+v;
 const read=document.createElement('button');read.className='read';read.textContent='🔊';read.ariaLabel='Lees deze keuze voor';read.onclick=()=>say(v);wrap.append(read)
 }
 if(order&&Number(b[m])<=j){btn.disabled=true;btn.textContent=b[m]+' · '+v;btn.classList.add('ok')}
 btn.onclick=()=>{if(locked)return;if(m!==goal){btn.classList.add('bad');wrong();return}
 btn.classList.add('ok');if(order){btn.textContent=(j+1)+' · '+v;if(j+1<count){play(i,j+1,list);say('En daarna?');return}}
 good('Goed zo! '+(pic?b[j]:grid?cells[m]+' '+v:v))}
 })
}
function coach(){
 const sources=id==='32'?'<p class="refs">Bronnen voor de leerkracht · <a href="https://112.be/nl/how-call/hoe-bel-ik-naar-112">112 België</a> · <a href="https://www.brandwonden.be/nl/leven-met-brandwonden/eerste-hulp/eerste-hulp-bij-brandwonden">Stichting Brandwonden</a></p>':'';
 app.insertAdjacentHTML('beforeend','<section class="coach"><div class="mast"><small>LEERKRACHT &nbsp; / &nbsp; '+label+'</small><h1>'+title+'</h1></div><div class="samples">'+blocks.find(b=>b[0]==='P')[2].slice(0,3).map(f=>'<img src="'+f+'">').join('')+'</div><h2>Start samen · 5 minuten</h2><p>'+extra[0]+'</p><h2>Oefen in twee rondes · 20 minuten</h2><p>'+(id[0]==1?'Lees elke opdracht hardop. Laat eerst aanwijzen en dan pas aankruisen of nummeren. Tekenen of vertellen mag bij de open vragen.':'Laat blad 1 zelfstandig oplossen. Laat leerlingen bij blad 2 in duo’s uitleggen hoe ze het antwoord vonden.')+'</p><h2>Bespreek samen · 10 minuten</h2><p>'+extra[3]+'</p><h2>Slotvraag · 5 minuten</h2><p>'+extra[1]+'</p><p class="sol">'+extra[2]+'</p>'+sources+'<footer>Juf Zisa • WO Spelen <span>Lesverloop en observatie</span>3 / 3</footer></section>')
}
if(location.search.includes('key')){paper(true);coach()}else if(location.search.startsWith('?print'))paper(location.search.includes('key'));else {blocks.push(['V','Slotvraag',extra[1],extra[2]]);start()}
onpagehide=()=>window.speechSynthesis?.cancel()

