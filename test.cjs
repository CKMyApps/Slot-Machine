'use strict';
const assert=require('node:assert/strict');
const E=require('./dist/engine.js');
assert.deepEqual(E.symbols,'JACKPOT BELL PLUM ORANGE LEMON GRAPE CHERRY APPLE MELON BAR'.split(' '));
for(const mode of ['classic','vintage']){
 const s=E.fresh(mode),counts={};
 let net=0;
 for(let code=0;code<1000;code++){
  let index=0;
  const reels=String(code).padStart(3,'0').split('').map(Number);
  const diff=new Set(reels).size;
  const expected=diff===3?-1:diff===2?2:code===0?20:code===999?10:5;
  const next=E.roll(s,100,()=>reels[index++]);
  assert.deepEqual(next.reels,reels);
  assert.equal(index,3);assert.equal(next.mode,mode);
  assert.equal(next.balance,10000+100*expected);
  assert.equal(next.win,Math.max(expected*100,0));
  assert.ok(E.valid(JSON.parse(JSON.stringify(next))));
  net+=next.balance-10000;
  counts[expected]=(counts[expected]||0)+1;
 }
 assert.deepEqual(counts,{'-1':720,2:270,5:8,10:1,20:1});
 assert.equal(net,-11000);
 console.log(mode,'PASS — all 1000 combinations',counts);
 for(const input of [0,-1,NaN,10001,20001,0.25])assert.throws(()=>E.roll(s,input));
 assert.equal(E.roll(s,10000,(()=>{let c=0;return ()=>c++})()).balance,0);
 assert.equal(E.roll({...s,balance:20000},20000,()=>0).balance,420000);
 assert.equal(E.roll(s,1,()=>9).balance,10010);
 assert.ok(!E.valid({...s,reels:[-1,0,10]}));
 assert.ok(!E.valid({...s,balance:-1}));
}
for(const [v,n] of [['.01',1],['10,50',1050],['200',20000],['0',0],['-2',0],['1e2',0],['1.234',0]])assert.equal(E.parse(v),n);
assert.match(E.error(0,10000),/HAVE TO BET/);assert.match(E.error(20001,99999),/REASONABLE/);
assert.ok(Array.from({length:1000},E.draw).every(n=>Number.isInteger(n)&&n>=0&&n<10));
console.log('PASS — limits, zero balance, parsing, save validation and draw range');

// Exercise startup separately from the NEW GAME handler in the shipped script.
{
  const vm=require('node:vm');
  const fs=require('node:fs');
  const code=fs.readFileSync(__dirname+'/dist/game.js','utf8');
  const start=code.indexOf('function launchSupport()');
  const menu=code.split('\n').find(line=>line.startsWith("$('new').onclick="));
  assert.ok(start>0&&menu);
  const launch=code.slice(start);
  for(const platform of ['browser','ios','installed']){
    for(const type of ['navigate',undefined,'reload','back_forward']){
      for(const action of ['skip','support-paypal','escape']){
        const events=[];
        const elements={
          app:{hidden:true},copyright:{hidden:true},new:{},
          support:{showModal(){this.open=true;events.push('support')},close(){this.open=false;this.onclose()}},
          paypal:{href:'https://www.paypal.com/donate/',cloneNode(){return {...this}}},
          skip:{before(a){elements[a.id]=a}}
        };
        const env={window:{navigator:{standalone:platform==='ios'},performance:{getEntriesByType:()=>[{type}]}},
          matchMedia:q=>({matches:platform==='installed'&&q==='(display-mode: standalone)'}),
          $:id=>elements[id],tick(){},show:id=>events.push(id)};
        vm.runInNewContext(menu+'\n'+launch,env);
        const expected=[];
        if(type==='navigate'||type===undefined){
          expected.push('support');
          vm.runInNewContext('launchSupport()',env);
          assert.deepEqual(events,expected);
          assert.ok(elements.app.hidden&&elements.copyright.hidden);
          assert.equal(elements['support-paypal'].href,elements.paypal.href);
          if(action==='escape')elements.support.close();else elements[action].onclick();
        }
        expected.push('home');
        assert.deepEqual(events,expected);
        assert.ok(!elements.app.hidden&&!elements.copyright.hidden&&!elements.support.open);
        elements.new.onclick();env.show('home');elements.new.onclick();
        assert.deepEqual(events,[...expected,'modes','home','modes']);
      }
    }
  }
  console.log('PASS — 36 browser and standalone startup sequences including repeated NEW GAME, Skip, donation, Escape, reload and history');
}

const createBanter=require('./dist/banter.js');
for (const random of [()=>0,()=>0.99999,Math.random]) {
 const banter=createBanter(random);
 for (const mode of ['classic','vintage']) {
  for(const [kind,n] of [['loss',4],['win',3],['broke',3],['exit',3]]) {
   const state={mode,balance:kind==='broke'?0:100,win:kind==='win'?10:0};
   let last;
   for(let round=0;round<5;round++){
    const seen=new Set();
    for(let i=0;i<n;i++){
     const line=kind==='exit'?banter.exit():banter.result(state);
     assert.ok(line && line!==last && !seen.has(line));
     last=line;seen.add(line);
    }
    if(kind==='exit')assert.ok(seen.has('SO LONG, CHICKEN!'));
    if(kind==='win')assert.ok(seen.has('YOU LUCKY BASTARD!'));
    if(kind==='loss')assert.ok(seen.has('EVEN MY HORSE PLAYS BETTER!'));
    if(kind==='broke')assert.ok(seen.has('GO GET A JOB!'));
   }
  }
 }
}
console.log('PASS — same four dialogue groups in Classic and Vintage, no immediate repeats');
