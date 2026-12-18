'use strict';
const SlotEngine=(()=>{
  const symbols=['JACKPOT','BELL','PLUM','ORANGE','LEMON','GRAPE','CHERRY','APPLE','MELON','BAR'];
  const fresh=mode=>({mode,balance:10000,bet:1000,win:0,rolls:0,reels:[6,0,1]});
  function valid(s){
    return !!s && ['classic','vintage'].includes(s.mode) &&
      ['balance','bet','win','rolls'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0) &&
      s.balance<=Number.MAX_SAFE_INTEGER-400000 && s.bet>=1 && s.bet<=20000 && s.win<=400000 &&
      Array.isArray(s.reels)&&s.reels.length===3&&s.reels.every(i=>Number.isInteger(i)&&i>=0&&i<10);
  }
  // Reject the last six byte values to give each symbol exactly 25 outcomes.
  function draw(){
    const byte=new Uint8Array(1);
    do{crypto.getRandomValues(byte)}while(byte[0]>=250);
    return byte[0]%10;
  }
  function factor([a,b,c]){
    if(a===b && b===c)return a===0?20:a===9?10:5;
    return a===b||b===c||a===c?2:-1;
  }
  function parse(raw){
    const value=raw.trim().replace(',','.');
    if(!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value))return 0;
    return Math.round(Number(value)*100);
  }
  function error(bet,balance){
    if(!balance)return 'Out of virtual funds. Start a new game.';
    if(!Number.isSafeInteger(bet)||bet<=0)return 'YOU HAVE TO BET TO PLAY!';
    if(bet>20000)return 'BE REASONABLE NOW! Max €200.';
    if(bet>balance)return 'BE REASONABLE NOW! Check your balance.';
    return '';
  }
  function roll(s,bet,random=draw){
    if(!valid(s)||error(bet,s.balance))throw new RangeError('Invalid spin');
    const reels=[random(),random(),random()];
    const delta=factor(reels)*bet;
    return {...s,reels,rolls:s.rolls+1,balance:s.balance+delta,bet,win:Math.max(0,delta)};
  }
  return {symbols,fresh,valid,draw,factor,parse,error,roll};
})();
if(typeof module!=='undefined')module.exports=SlotEngine;
