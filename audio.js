"use strict";
// Petite séquence originale. Le premier geste de l’utilisateur déverrouille le son.
const Music=(()=>{
 let ac,master,noise,seq=0,clock=0,muted=false;
 try{muted=localStorage.getItem("zpii-mute")==="1"}catch{}
 function unlock(){
   if(muted)return;
   try{
     const AC=window.AudioContext||window.webkitAudioContext;
     if(!AC)return;
     if(!ac){
       ac=new AC();master=ac.createGain();master.gain.value=.36;master.connect(ac.destination);
       noise=ac.createBuffer(1,ac.sampleRate*.36|0,ac.sampleRate);
       const samples=noise.getChannelData(0);
       for(let n=0;n<samples.length;n++)samples[n]=Math.random()*2-1;
     }
     if(ac.state==="suspended"||ac.state==="interrupted")ac.resume().catch(()=>{});
   }catch{muted=true}
 }
 function tone(hz,to,len,vol,type="sine",wait=0){
   if(!ac||muted||ac.state==="closed")return;
   const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();
   o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);
   o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02);
 }
 function hiss(hz,len,vol){
   if(!ac||!noise||muted)return;
   const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
   s.buffer=noise;f.type="bandpass";f.frequency.value=hz;
   g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
   s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+len);
 }
 function fx(type,n=0){
  if(!ac||muted)return;
  switch(type){
   case "pick":tone(280+26*n,500+32*n,.11,.16,"triangle");tone(110,55,.07,.13);break;
   case "can":tone(320,90,.085,.1,"triangle");hiss(5500,.046,.05);break;
   case "splat":hiss(660,.16,.18);tone(130,46,.14,.18);tone(430,105,.09,.08,"triangle",.025);break;
   case "hurt":tone(154,42,.28,.18,"sawtooth");hiss(1000,.17,.09);break;
   case "dash":hiss(2400,.23,.27);tone(110,650,.15,.08,"triangle");break;
   case "gain":tone(660,662,.11,.16);tone(990,991,.25,.16,"triangle",.09);break;
   case "boss":for(let i=0;i<3;i++)tone(240,52,.45,.23,"sawtooth",.25*i);break;
   case "dead":for(let i=0;i<4;i++)tone([220,165,155,110][i],50,.37,.14,"triangle",.12*i);break;
   case "win":for(let i=0;i<7;i++){const hz=[330,415,494,660,494,660,988][i];tone(hz,hz*1.005,.42,.24,"triangle",.095*i)}break;
   case "power":
     if(n===0){for(let i=0;i<9;i++)tone(80+i*6,51,.23,.14,"sawtooth",.062*i)}
     else if(n===5){for(let k of [110,165,220,329])tone(k,k*1.19,.9,.09,"sawtooth")}
     else {tone(125,795,.5,.14,"square");tone(79,38,.65,.4);hiss(1300,.25,.21)}
     break;
   case "drum":tone(199,55,.24,.4);hiss(1900,.11,.17);break;
   case "impact":tone(140,32,.35,.62);tone(60,38,.42,.26,"triangle");hiss(265,.25,.59);hiss(3700,.095,.19);break;
  }
 }
 function tick(dt,zone,boss){
   if(!ac||muted)return;
   clock-=dt;if(clock>0)return;
   clock+=60/(boss?148:114+zone*5)/4;
   const i=seq++%64;
   const key=[55,48.999,61.735,55][zone];
   const root=key*[1,1,1.189,1.498][i>>4];
   if(i%4===0)tone(148,38,.19,.36);
   if(i%8===4)hiss(1950,.115,.18);
   if(i%2===0||boss)hiss(7600,.045,i%4===2?.105:.047);
   if([0,3,6,8,10,14].includes(i%16)){
     const bass=root*(i%4?2:1);tone(bass,bass*.98,.235,.17,"triangle");
     tone(2*bass,2*bass,.13,.022,"square");
   }
   if([2,7,12,15].includes(i%16)&&(i>=16||boss)){
     let note=root*[6,8,9,12][i%4];tone(note,note,.14,.043,"triangle");
     tone(note,note,.13,.013,"triangle",.18);
   }
 }
 return {unlock,fx,tick,get muted(){return muted},toggle(){
   muted=!muted;if(!muted)unlock();if(master)master.gain.value=muted?0:.36;
   try{localStorage.setItem("zpii-mute",muted?"1":"0")}catch{}
   fx("pick");
 }};
})();
