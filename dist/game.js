'use strict';
const $=id=>document.getElementById(id), E=SlotEngine;
const key='ckmyapps.slotmachine.v1.', warning='Virtual euros only. No real money or prizes.';
const read=k=>{try{return localStorage.getItem(key+k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(key+k,v);return true}catch{return false}};
let state, busy=false, audio, sound=read('audio')!=='off', session, page='home', current=0;
const banter=createBanter();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const columns=Array.from($('reels').children);
const money=n=>'€'+decimal(n);
function decimal(n){return (n/100).toFixed(n%100===0?0:2)}
function tick(f=310,d=.09,delay=0,type='triangle',v=.07){
  if(!sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d);
  }catch{}
}
function saved(){
  if(session)return session;
  try{const s=JSON.parse(read('save'));return E.valid(s)?s:null}catch{return null}
}
function persist(){
  session=state;
  const ok=write('save',JSON.stringify(state));
  $('storage').textContent=ok?warning:'Storage unavailable. Progress lasts only in this tab.';
  return ok;
}
function show(id){
  if(busy)return;
  page=id;document.body.dataset.view=id;
  document.querySelectorAll('.screen').forEach(e=>e.hidden=e.id!==id);
  $('load').disabled=!saved();
  window.scrollTo(0,0);
}
function ask(title,body,yes){
  const d=$('dialog');
  $('question').textContent=title;$('detail').textContent=body;
  d.returnValue='no';d.onclose=()=>{if(d.returnValue==='yes')yes()};
  d.showModal();
}
function icon(i){
  const el=document.createElement('span');
  el.className='icon'+(i===9?' bar':'');
  el.style.setProperty('--pos',((i%3)*50)+'% '+(Math.floor(i/3)*50)+'%');
  el.setAttribute('aria-hidden','true');
  return el;
}
for(const i of [6,0,1])document.querySelector('.faces').append(icon(i));
E.symbols.forEach((name,i)=>{
  const box=document.createElement('div'), picture=document.createElement('i');
  box.className='entry';picture.append(icon(i));box.append(picture,name);$('legend').append(box);
});
function payoutTable(){
  document.querySelectorAll('.table').forEach(el=>{
    el.replaceChildren();
    for(const [name,n] of [['3-3-3 JACKPOT',20],['3 BAR',10],['Other triple',5],['Exactly one pair',2],['All different',-1]]){
      const row=document.createElement('div'),amount=document.createElement('strong');
      row.className='pay';
      amount.textContent=el.closest('#game')&&current>0&&current<=20000?(n<0?'−':'+')+money(Math.abs(n*current)):(n<0?'−1 bet':'+'+n+'× bet');
      row.append(name,amount);el.append(row);
    }
  });
}
function soundLabel(){
  $('sound').textContent='SOUND: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',sound);
}
$('sound').onclick=()=>{sound=!sound;write('audio',sound?'on':'off');soundLabel();tick(520)};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{tick();show(b.dataset.go)});
$('new').onclick=()=>{tick();show('modes')};
for(const id of ['vintage','classic'])$(id).onclick=()=>{
  tick();
  const start=()=>begin(E.fresh(id));
  if(saved())ask('NEW GAME?','Replace your saved game and start with €100 in virtual funds?',start);
  else start();
};
$('load').onclick=()=>{const s=saved();if(s)begin(s)};
function begin(s){
  state=s;show('game');$('game').dataset.mode=s.mode;
  $('game').querySelector('details').open=false;
  persist();settle();tick(410);
  $('message').textContent=s.balance?'Ready to spin.':E.error(0,0);
}
$('menu').onclick=()=>{
  tick();ask(banter.exit(),'Return to the menu? You can resume with LOAD GAME.',()=>{
    show('home');tick(260);tick(174,.22,.14);
  });
};
$('save').onclick=()=>{$('message').textContent=persist()?'Game saved on this device.':'Saved for this tab only.';tick(550)};
function setMoney(id,n){
  const el=$(id);el.textContent=money(n);el.classList.toggle('long',el.textContent.length>=8);
}
function readBet(){
  current=E.parse($('bet').value);
  $('amount').textContent=current?money(current):'';
  $('prompt').textContent='> BET? '+(current?money(current):'_');
  payoutTable();
}
function step(d){
  if(busy||!state.balance)return;
  const options=[1,10,50,100,200,500,1000,2000,2500,5000,10000,15000,20000].filter(n=>n<=state.balance);
  if(state.balance<20000)options.push(state.balance);
  const n=d>0?options.find(x=>x>current)??options.at(-1):options.reverse().find(x=>x<current)??1;
  $('bet').value=decimal(n);readBet();tick(290+d*40);
}
$('less').onclick=()=>step(-1);$('more').onclick=()=>step(1);
$('bet').oninput=readBet;
$('bet').onfocus=()=>$('bet').select();
function lock(value){
  busy=value;
  for(const id of ['spin','less','more','bet','save','menu'])$(id).disabled=value||(!state.balance&&!['menu','save'].includes(id));
}
function strip(div,ids){
  const list=document.createElement('div');list.className='strip';
  for(const id of ids){const cell=document.createElement('div');cell.className='symbol';cell.append(icon(id));list.append(cell)}
  div.replaceChildren(list);return list;
}
function word(i){return i===0?"3":E.symbols[i]}
function settle(){
  const {balance,win,reels,bet,rolls}=state;
  lock(false);setMoney('balance',balance);setMoney('win',win);
  $('bet').value=decimal(Math.min(bet,balance));readBet();
  $('words').replaceChildren(...reels.map(i=>{const s=document.createElement('span');s.textContent=word(i);return s}));
  $('reels').setAttribute('aria-label',reels.map(i=>i===0?"JACKPOT (3)":word(i)).join(', '));
  $('result').textContent=rolls?win?'> WON '+money(win):'> LOST '+money(bet):'> PRESS SPIN';
  columns.forEach((col,i)=>{
    strip(col,[reels[i]]);
    col.classList.toggle('hit',win>0&&reels.filter(n=>n===reels[i]).length>1);
  });
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function animate(i,from,to){
  const col=columns[i],target=$('words').children[i];
  col.classList.remove('hit');
  const dur=reduced.matches?90+i*35:780+360*i;
  let motion, timer;
  try{
    if(!reduced.matches&&state.mode==='vintage'&&col.animate){
      const list=strip(col,[to,...Array.from({length:9+4*i},(_,j)=>(j+3*i+1)%10),from]);
      motion=list.animate([{transform:'translateY(-'+(list.childElementCount-1)*100+'%)'},{transform:'translateY(0)'}],{duration:dur,easing:'cubic-bezier(.22,.28,.27,1)',fill:'forwards'});
    }else if(!reduced.matches&&state.mode==='classic'){
      let k=3*i;timer=setInterval(()=>{target.textContent=word(k++%10)},75);
    }
    await wait(dur);
  }finally{
    clearInterval(timer);motion?.cancel();strip(col,[to]);target.textContent=word(to);
    tick(420+i*100,.15);tick(105,.09);
  }
}
async function spin(){
  if(busy||page!=='game'||$('dialog').open)return;
  readBet();
  const err=E.error(current,state.balance);
  if(err){$('message').textContent=err;tick(124,.23);return}
  const start=state,bet=current;
  state=E.roll(start,bet);
  lock(true);persist();
  $('bet').blur();setMoney('win',0);
  const tease=bet<100?'CHEAPSKATE! ':'';
  $('message').textContent=tease+'Spinning…';$('result').textContent='> ROLLING...';
  tick(145,.2);
  if(!reduced.matches)for(let i=0;i<14;i++)tick(140+i*6,.045,i*.09,'square',.014);
  try{await Promise.all(state.reels.map((id,i)=>animate(i,start.reels[i],id)))}
  finally{
    settle();
    let msg=state.win?(E.factor(state.reels)===20?'JACKPOT! ':'')+'You won '+money(state.win)+'.':'You lost '+money(bet)+'.';
    if(!state.balance)msg+=' Game over.';
    const outcome=document.createElement('span');
    outcome.textContent=tease+msg;
    const line=document.createElement('strong');
    line.className='banter';
    line.textContent=banter.result(state);
    $('message').replaceChildren(outcome,line);
    if(state.win)[523,659,784,1046].forEach((f,i)=>tick(f,.3,i*.11));
  }
}
$('spin').onclick=spin;
document.addEventListener('keydown',e=>{
  if($('dialog').open||$('support').open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||busy)return;
  if(e.key==='Escape'){if(page==='game')$('menu').click();else if(page!=='home')show('home');return}
  if(page!=='game')return;
  if((e.key==='Enter'&&e.target===$('bet'))||(e.code==='Space'&&!e.target.closest('input,button,summary,a'))){
    e.preventDefault();spin();
  }
});
soundLabel();payoutTable();

// The entry screen runs before the menu. In-game navigation never calls it.
function launchSupport(){
  if(!$('app').hidden || $('support-paypal'))return;
  const enterMenu=()=>{
    show('home');
    $('app').hidden=false;
    $('copyright').hidden=false;
  };
  const navigation=window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  const modal=$('support');
  if(navigation==='reload' || navigation==='back_forward' || typeof modal.showModal!=='function'){
    enterMenu();
    return;
  }
  const donate=$('paypal').cloneNode(true);
  donate.id='support-paypal';
  $('skip').before(donate);
  $('skip').onclick=()=>modal.close();
  donate.onclick=()=>modal.close();
  modal.onclose=enterMenu;
  modal.showModal();
}
launchSupport();
