"use strict";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=(lo,hi)=>lo+Math.random()*(hi-lo);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const TAU=Math.PI*2;
function heading(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
function nearest(origin,items,predicate=()=>true){
 let best=null,d=Infinity;
 for(const it of items){
   if(it.hp<=0||!predicate(it))continue;
   const r=(origin.x-it.x)**2+(origin.y-it.y)**2;
   if(r<d){d=r;best=it}
 }
 return best;
}
const LIMIT={left:118,right:1418,top:292,bottom:898};
const keep=(a,pad=0)=>{
 a.x=clamp(a.x,LIMIT.left-pad,LIMIT.right+pad);
 a.y=clamp(a.y,LIMIT.top-pad,LIMIT.bottom+pad)
};
const STATUS={
 know:"Critiques ×3",weed:"Fumée",vote:"Promesses",wall:"Madriers",code:"Triche",kev:"Push-ups",safe:"Protégé",twins:"Les fils",farm:"Radis"
};
class Party{
 constructor(index,notify){
   this.notify=notify;
   this.team=CREW.map(a=>({...a,hp:100,max:100,cd:0,frags:0,uses:0}));
   this.index=index;this.time=0;this.score=0;this.kills=0;this.used=new Set([index]);
   this.mod={power:1,speed:1,reload:1,dash:1,rate:1,extra:0};
   this.combo=0;this.longest=0;this.comboTime=0;
   this.stage(-1);
 }
 get hero(){return this.team[this.index]}
 get alive(){return this.team.filter(a=>a.hp>0).length}
 get zone(){return STAGES[this.level%4]}
 get round(){return 1+Math.floor(this.level/4)}
 get powerCd(){return Math.max(this.hero.cd,this.shared)}
 get enemies(){return this.mobs.filter(m=>m.hp>0&&!m.friend)}
 stage(prev){
   this.level=prev+1;this.state="run";this.t=0;this.count=0;this.boss=null;this.goal=this.zone.goal+6*(this.round-1);
   this.p={x:768,y:595,face:1,walk:0,moving:false,angle:0,ix:0,iy:0,inv:.9,dash:0,burst:0,hit:0};
   this.coolDash=0;this.shared=0;this.shot=.25;this.spawnIn=1.7;this.dropIn=7.5;
   this.banter=10;this.shake=0;this.flash=0;this.thud=0;this.clear=0;
   this.mobs=[];this.bolts=[];this.loot=[];this.traps=[];this.sparks=[];this.stains=[];this.flies=[];
   this.fx=[];this.text=[];this.summons=[];this.pulses=[];this.timers={};
   this.combo=0;this.comboTime=0;
   this.notice={name:"Nuit "+this.round+" · "+this.zone.title,line:this.zone.intro,until:3.35};
   if(this.round>1&&this.level%4===0)this.notice.line="Y’en a "+this.goal+" à sortir avant Gros Buck. Pis les morts d’hier sont encore morts.";
   this.bubble=null;
   for(let i=0;i<4+Math.min(this.level,3);i++){
     const a=i*TAU/(4+Math.min(this.level,3))+.4;
     this.spawn(i%3===0&&this.level?1:0,768+Math.cos(a)*rand(310,430),595+Math.sin(a)*278);
   }
 }
 say(line,n=2.7){this.bubble={line,until:this.t+n}}
 float(x,y,text,color="#ffef8e",size=32,life=.74){
   if(size>=30){
     for(let j=0;j<3;j++){
       const overlap=this.text.some(a=>a.size>=28&&Math.abs(a.x-x)<157&&Math.abs(a.y-y)<42);
       if(!overlap)break;
       y-=48;
     }
   }
   this.text.push({x,y,text,color,size,life,max:life,tilt:rand(-.14,.14)});
   if(this.text.length>35)this.text.shift()
 }
 ring(pos,r,color,life=.46,kind="ring",a=0){
   this.fx.push({x:pos.x,y:pos.y,r,color,life,max:life,kind,a})
 }
 sprinkle(pos,count,palette,speed=215){
   for(let i=0;i<count;i++){
     const a=rand(0,TAU),s=rand(35,speed),life=rand(.18,.58);
     this.sparks.push({x:pos.x,y:pos.y-16,vx:Math.cos(a)*s,vy:Math.sin(a)*s-85,color:pick(palette),life,max:life,size:rand(2,8)})
   }
   if(this.sparks.length>270)this.sparks.splice(0,this.sparks.length-270);
 }
 relay(id,death=false){
   if(this.state!=="run"||!this.team[id]||this.team[id].hp<=0||this.index===id)return false;
   this.index=id;this.used.add(id);this.p.hit=0;
   if(death){this.p.inv=2.1;this.p.dash=0;this.shared=0}
   this.ring(this.p,118,this.hero.color);
   this.sprinkle(this.p,15,[this.hero.color,"#ffffff"]);
   this.float(this.p.x,this.p.y-70,this.hero.name+" !",this.hero.color,42);
   if(!death){Music.fx("pick",id);this.say(this.hero.skill+" · "+(this.powerCd>.05?"Recharge en cours":"Pouvoir prêt"),1.7)}
   return true
 }
 dash(x,y){
   if(this.state!=="run"||this.coolDash>0)return;
   const p=this.p;
   let a=Math.atan2(y,x);
   if(Math.hypot(x,y)<.15){
      const target=nearest(p,this.enemies);
      a=target?heading(target,p):(p.face===1?0:Math.PI);
      if(p.x+Math.cos(a)*110>LIMIT.right||p.x+Math.cos(a)*110<LIMIT.left||p.y+Math.sin(a)*110<LIMIT.top||p.y+Math.sin(a)*110>LIMIT.bottom)a=heading(p,{x:768,y:590})
   }
   p.ix=Math.cos(a);p.iy=Math.sin(a);p.dash=.19;p.inv=Math.max(p.inv,.4);
   this.coolDash=2.7/this.mod.dash;this.ring(p,62,"#8cfdff",.22);Music.fx("dash")
 }
 spawn(kind,x,y){
   const boss=kind>=4;
   if(x===undefined){
     const p=this.p;
     let chosen;
     for(let i=0;i<14;i++){
       const a=rand(0,TAU),r=rand(360,550);
       const test={x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)};
       keep(test,40);
       if(!chosen||dist(p,test)>dist(p,chosen))chosen=test;
       if(dist(p,test)>340){chosen=test;break}
     }
     x=chosen.x;y=chosen.y;
   }
   const hp=Math.round([34,26,69,128,790,1290,1750,2640][kind]*(1+(this.round-1)*.36+(boss?0:this.level%4*.105)));
   const m={x,y,kind,hp,max:hp,boss,speed:([96,194,84,90,127,134,119,153][kind]+this.level*5)*rand(.94,1.08),r:boss?56:kind===3?34:kind===2?30:23,
     dmg:[26,20,26,36,43,36,36,45][kind],step:rand(0,5),life:0,face:x>this.p.x?-1:1,cd:boss?1.9:rand(1,2.2),turn:0,stun:0,
     vx:0,vy:0,wind:0,rush:0,hit:0,friend:0,chew:0,board:0};
   this.mobs.push(m);this.ring(m,boss?125:49,boss?"#ffcf19":"#cf5cec",.58,"portal");
   return m;
 }
 drop(pos,type){
   let a={x:pos.x,y:pos.y,life:14,type};keep(a,-16);
   this.loot.push(a);if(this.loot.length>9)this.loot.shift()
 }
 take(a){
    if(a.type===0){
       const amt=Math.min(36,this.hero.max-this.hero.hp);this.hero.hp+=amt;
       this.float(a.x,a.y-42,amt?("+"+amt+" PV"):"Poutine !","#baff69",32);
       this.score+=100;
    }else if(a.type===1){
       this.timers.safe=5;this.float(a.x,a.y-42,"Capote blindée !","#84fcff",31);
    }else{
       this.team.forEach(h=>h.cd=Math.max(0,h.cd-6));this.shared=0;
       this.float(a.x,a.y-42,"Recharge −6 s","#ffdc45",31);this.score+=75;
    }
    this.ring(a,78,["#aaff5a","#79e4ff","#ffce51"][a.type]);Music.fx("gain")
 }
 spawnWave(dt){
   this.spawnIn-=dt;this.dropIn-=dt;
   const p=this.p;
   if(this.dropIn<=0){
     const a=rand(0,TAU);
     this.drop({x:p.x+Math.cos(a)*207,y:p.y+Math.sin(a)*205},this.hero.hp<54?0:pick([0,1,2]));
     this.dropIn=rand(9,13);
   }
   if(!this.boss&&this.count>=this.goal){
     this.boss=this.spawn(4+this.level%4);
     this.notice={name:this.zone.boss,line:"« "+this.zone.taunt+" »",until:this.t+2.8};
     this.shake=9;Music.fx("boss");this.spawnIn=2;
   }
   if(this.spawnIn>0||this.mobs.length>=34)return;
   const level=this.level%4;
   const arr=level===0?[0,0,0,1,0,1,2]:level===1?[0,0,1,2,3,0]:[0,0,1,1,2,3,0,1];
   const qty=this.boss?1:1+(Math.random()<.32+.11*level?1:0)+(this.mobs.length<3?1:0);
   for(let i=0;i<qty;i++)this.spawn(this.count<6&&this.level===0?0:pick(arr));
   this.spawnIn=this.boss?Math.max(.82,1.97-.32*level):Math.max(.45,1.058-.131*this.level);
 }
 splat(m,big=false){
   const n=big?24:9;
   const drops=[];
   for(let i=0;i<n;i++){
     const a=rand(0,TAU),r=rand(4,big?75:39);
     drops.push([Math.cos(a)*r,Math.sin(a)*r*.64,rand(1.5,6)]);
   }
   this.stains.push({x:m.x,y:m.y,angle:rand(-.55,.55),size:big?42:22,drops,life:26});
   if(this.stains.length>52)this.stains.shift();
   this.sprinkle(m,big?45:14,["#ba0032","#ff164d","#ff3a39","#790729"],big?425:240);
 }
 hit(m,dmg,force=0,dir=0,show=true,owner=this.index){
   if(m.hp<=0)return;
   const value=Math.round(dmg*(this.timers.know>0?3:1));m.hp-=value;m.hit=.12;
   if(show&&m.hp>0)this.float(m.x+rand(-16,16),m.y-45,String(value),this.timers.know?"#fff239":"#ffffff",this.timers.know?33:23,.47);
   if(force&&!m.rush){let s=m.boss?force*.12:force;m.vx+=Math.cos(dir)*s;m.vy+=Math.sin(dir)*s}
   if(m.hp>0){this.sprinkle(m,3,["#ff2144","#ffecaa"],106);return}
   this.splat(m,m.boss);
   this.kills++;this.count++;this.team[owner].frags++;
   this.combo=this.comboTime>0?this.combo+1:1;this.comboTime=1.9;this.longest=Math.max(this.longest,this.combo);
   this.score+=(m.boss?1500:100+20*m.kind)*Math.min(5,1+Math.floor(this.combo/5));
   this.flies.push({x:m.x,y:m.y,kind:m.kind,face:m.face,age:0,vx:rand(-180,180),rot:rand(-6,6),r:m.r,boss:m.boss});
   if(this.combo%5===0)this.float(this.p.x,this.p.y-92,this.combo+" DE SUITE !","#fff348",42,1);
   else if(m.boss||Math.random()<.27)this.float(m.x,m.y-34,m.boss?"DÉCALISSÉ !":pick(["SPLAT !","POC !","VLAN !","BLARK !","PAF !"]),"#fff494",m.boss?52:32);
   if(this.thud<=0){Music.fx("splat");this.thud=.065}
   if(m.boss){
     this.shake=14;this.clear=1.35;this.state="clear";this.notice=null;this.bubble=null;
     Music.fx("win");this.ring(m,308,"#ffdf47",.8);
   }else if(Math.random()<.065)this.drop(m,pick([0,1,2]))
 }
 hurt(dmg,source){
   const p=this.p;
   if(this.state!=="run"||p.inv>0||this.timers.safe>0||this.timers.kev>0)return;
   const h=this.hero;h.hp=Math.max(0,h.hp-dmg);p.hit=.23;p.inv=.8;this.shake=7;this.flash=.65;
   this.float(p.x,p.y-67,"−"+dmg,"#ff5576",37);
   this.sprinkle(p,12,["#ff4246","#e81f49","#ff9186"]);Music.fx("hurt");
   const a=heading(source,p);p.x+=Math.cos(a)*29;p.y+=Math.sin(a)*29;keep(p);
   if(h.hp>0)return;
   this.splat(p,true);Music.fx("dead");this.comboTime=0;
   if(!this.alive){this.state="lost";this.notify("lost");return}
   const prev=this.index;
   for(let i=1;i<=this.team.length;i++)if(this.relay((prev+i)%this.team.length,true))break;
   this.notice={name:this.hero.name+" prend le relais !",line:h.name+" "+pick(DEATHS),until:this.t+2.2};
 }
 fire(a,b,damage,type="can",angle=0,owner=this.index){
   if(!b)return;
   const bad=type==="spit"||type==="heart",v=bad?(type==="heart"?248:224):670;
   const rot=heading(a,b)+angle;
   this.bolts.push({x:a.x,y:a.y,vx:v*Math.cos(rot),vy:v*Math.sin(rot),r:bad?12:10,bad,damage,owner,type,angle:rot,life:bad?3.6:1.2})
 }
 power(){
   if(this.state!=="run"||this.powerCd>0)return;
   const h=this.hero,i=this.index,p=this.p,s=this.timers;
   h.cd=h.cool;h.uses++;this.shared=1.35;
   this.say(h.quip,3);this.shake=6;this.float(p.x,p.y-154,h.skill,h.color,37,1.1);
   this.ring(p,140,h.color,.6);this.sprinkle(p,32,[h.color,"#ffffff","#ffe33d"],295);Music.fx("power",i);
   if(i===0){
     h.hp=Math.min(h.max,h.hp+30);this.ring(p,297,h.color,.47,"beer");
     for(const m of this.enemies)if(dist(m,p)<297+m.r)this.hit(m,118,690,heading(p,m))
   }
   if(i===1)s.know=7;
   if(i===2||i===9){
     const n=i===2?2:3,life=i===2?10:11;
     s[i===2?"twins":"farm"]=life;
     for(let j=0;j<n;j++){
       const a=j*TAU/n;
       const summon={x:p.x+Math.cos(a)*99,y:p.y+Math.sin(a)*99,a,life,role:i,cd:.15*j,face:1};
       keep(summon);this.summons.push(summon)
     }
   }
   if(i===3){s.weed=8;this.weedTick=0}
   if(i===10){
     s.kev=POMPES.duree;
     this.sensKev=p.face;
     for(let j=0;j<POMPES.n;j++)this.pulses.push({id:i,delay:(j+.5)*POMPES.periode})
   }
   if(i===4||i===5){
     const n=i===4?16:4;
     for(let j=0;j<n;j++)this.pulses.push({id:i,delay:j*(i===4?.18:i===5?.62:.7)})
   }
   if(i===6){
     s.vote=7;
     for(const m of this.enemies)if(!m.boss)m.friend=7;
   }
   if(i===7)s.wall=9;
   if(i===8)s.code=5;
 }
 pulse(id){
   const p=this.p;
   if(id===4){
     const m=nearest(p,this.enemies);
     if(!m)return;
     this.ring(m,83,"#ffd54c",.35,"drum");Music.fx("drum");
     for(const z of this.enemies)if(dist(z,m)<78){
       z.stun=z.boss?.075:.55;this.hit(z,28,12,0,true,id)
     }
   }else{
     const kev=id===10,r=kev?258:980;
     this.ring(p,r,CREW[id].color,kev?.54:.81,kev?"quake":"music");this.shake=kev?7:4;
     if(kev){
       this.ring(p,r*.59,"#ffc255",.44,"fissure",this.time);
       this.sprinkle(p,16,["#ffda53","#fa6b30","#fff5db"],245);
       Music.fx("impact")
     }
     for(const m of this.enemies)if(dist(m,p)<r+m.r)this.hit(m,kev?72:37,kev?220:50,heading(p,m),true,id)
   }
 }
 boards(){
   return Array.from({length:3},(_,i)=>{
     const a=this.time*4.1+i*TAU/3;
     return {x:this.p.x+Math.cos(a)*106,y:this.p.y+Math.sin(a)*106,a}
   })
 }
 effects(dt){
   const s=this.timers,p=this.p;
   for(const k in s)s[k]=Math.max(0,s[k]-dt);
   for(const b of this.pulses)b.delay-=dt;
   while(this.pulses.some(b=>b.delay<=0)){
      const i=this.pulses.findIndex(b=>b.delay<=0);this.pulse(this.pulses.splice(i,1)[0].id)
   }
   if(s.weed>0){
     if((this.weedTick-=dt)<=0){
       this.weedTick=.45;for(const m of this.enemies)this.hit(m,10,0,0,false,3);
       for(let i=0;i<8;i++)this.ring({x:p.x+rand(-345,345),y:p.y+rand(-200,200)},115,"#aaff44",1.55,"smoke")
     }
   }
   if(s.wall>0){
     for(const b of this.boards())for(const m of this.enemies)if(dist(b,m)<m.r+45&&m.board<=0){
       this.hit(m,54,414,heading(p,m),true,7);m.board=.28;
     }
   }
   for(const a of this.summons){
     a.life-=dt;a.cd-=dt;
     if(a.role===2){
        a.a+=dt*2.1;a.x=p.x+Math.cos(a.a)*95;a.y=p.y+Math.sin(a.a)*75;keep(a);
     }
     const z=nearest(a,this.enemies);
     if(!z)continue;
     a.face=z.x>a.x?1:-1;
     if(a.cd<=0){this.fire(a,z,a.role===2?14:17,a.role===2?"can":"radish",0,a.role);a.cd=a.role===2?.4:.59}
   }
   this.summons=this.summons.filter(a=>a.life>0)
 }
bossMove(m,target){
   const kind=m.kind,a=heading(m,target);
   m.cd=3.35-(kind-4)*.31;m.turn++;
   if(kind===4||(kind===7&&m.turn%3===1)){
     m.wind=.83;m.angle=a;this.float(m.x,m.y-97,"TASSE-TOÉ !","#ff9451",34,.74)
   }else if(kind===5||(kind===7&&m.turn%3===2)){
     const n=kind===5?10:14;
     for(let i=0;i<n;i++)this.fire(m,target,21,"heart",TAU*i/n);
     this.ring(m,180,"#ff54ca",.4);
   }else{
     for(let i=0;i<5;i++){
       const circle={x:target.x+(i?Math.cos(i*1.57+a)*202:0),y:target.y+(i?Math.sin(i*1.57+a)*155:0),life:1.26,r:87};
       keep(circle);this.traps.push(circle)
     }
   }
 }
 moveMobs(dt){
   const p=this.p,s=this.timers,slow=s.weed>0?.43:1;
   const step=s.code>0?0:dt;
   for(const m of this.mobs){
     if(m.hp<=0)continue;
     m.life+=dt;m.hit-=dt;m.friend=Math.max(0,m.friend-dt);m.chew-=step;m.board-=dt;
     m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=Math.exp(-7*dt);m.vy*=Math.exp(-7*dt);
     keep(m,48);
     if(!step||m.life<.54)continue;
     const isAlly=m.friend>0;
     let target=p;
     if(isAlly)target=nearest(m,this.mobs,n=>!n.friend)||nearest(m,this.mobs,n=>n!==m);
     if(!target)continue;
     const d=dist(m,target)||.01;const a=heading(m,target);
     if(m.stun>0){m.stun-=step;continue}
     const speed=step*slow*(s.vote>0&&m.boss?.22:1);
     if(m.wind>0){
       m.wind-=step;if(m.wind<=0)m.rush=.59
     }else if(m.rush>0){
       m.x+=Math.cos(m.angle)*step*749;m.y+=Math.sin(m.angle)*step*749;m.rush-=step;
       if(m.rush<=0)m.stun=.62;
       keep(m,12)
     }else{
       m.face=Math.cos(a)>0?1:-1;
       if(d>14&&!(m.kind===2&&d>144&&d<290&&!isAlly)){
         const v=m.speed*speed*(isAlly?1.7:1);m.x+=Math.cos(a)*v;m.y+=Math.sin(a)*v;
         m.step+=v*.056
       }
       m.cd-=speed;
       if(m.kind===2&&!isAlly&&m.cd<=0&&d<575){this.fire(m,p,17,"spit");m.cd=rand(2.5,3.7)}
       if(m.boss&&m.cd<=0&&d<590)this.bossMove(m,p)
     }
     if(isAlly){
       if(d<target.r+m.r+7&&m.chew<=0){
         this.hit(target,32,82,a,true,6);this.hit(m,19,54,a+Math.PI,false,6);m.chew=.52
       }
     }else if(dist(m,p)<m.r+20&&!m.wind){
       this.hurt(m.dmg,m);
       if(!m.rush){m.vx=-Math.cos(a)*146;m.vy=-Math.sin(a)*146}
     }
     if(this.state!=="run")return;
   }
   // Une répulsion légère évite que trente zombies occupent le même point.
   for(let i=0;i<this.mobs.length;i++){
    const a=this.mobs[i];
    if(a.boss||a.hp<=0)continue;
    for(let j=i+1;j<this.mobs.length;j++){
      const b=this.mobs[j],dx=a.x-b.x,dy=a.y-b.y,minimum=(a.r+b.r)*.86;
      if(Math.abs(dx)>minimum||Math.abs(dy)>minimum||b.hp<=0)continue;
      const d=Math.hypot(dx,dy)||.01;if(d>=minimum)continue;
      const k=Math.min(.4,dt*9)*(minimum-d)/d;
      a.x+=dx*k;a.y+=dy*k;
      if(!b.boss){b.x-=dx*k;b.y-=dy*k}
    }
   }
   for(const h of this.traps){
     h.life-=step;
     if(h.life<=0){
       if(dist(h,p)<h.r+8)this.hurt(29,h);
       this.ring(h,h.r,"#baff3f",.54,"quake");this.sprinkle(h,18,["#edff54","#7fda48"])
     }
   }
   this.traps=this.traps.filter(h=>h.life>0)
 }
 shots(dt){
    const p=this.p,s=this.timers;
    for(const a of this.bolts){
      const step=a.bad&&s.code>0?0:dt;
      a.life-=step;a.x+=a.vx*step;a.y+=a.vy*step;a.angle+=step*11;
      if(a.bad){
        if(s.wall>0&&dist(a,p)<116){a.life=0;this.sprinkle(a,5,["#fedb61"])}
        else if(dist(a,p)<32){
          a.life=0;this.hurt(a.damage,a);this.sprinkle(a,7,["#ff168b","#eaff39"])
        }
      }else for(const m of this.mobs){
        if(m.hp<=0||m.friend||m.life<.22||dist(a,m)>m.r+a.r+6)continue;
        this.hit(m,a.damage,65,Math.atan2(a.vy,a.vx),true,a.owner);a.life=0;break
      }
      if(this.state!=="run")break;
    }
    this.bolts=this.bolts.filter(a=>a.life>0&&a.x>=-15&&a.x<=1551&&a.y>=0&&a.y<=1030);
    for(const a of this.loot){
      a.life-=dt;
      const d=dist(p,a);
      if(d<114){a.x+=(p.x-a.x)*dt*6;a.y+=(p.y-a.y)*dt*6}
      if(d<48&&a.life>0){this.take(a);a.life=0}
    }
    this.loot=this.loot.filter(a=>a.life>0)
 }
 stepPlayer(dt,x,y){
   const p=this.p;const mag=Math.hypot(x,y)||0;
   if(mag>1){x/=mag;y/=mag}
   p.moving=mag>.08;p.hit=Math.max(0,p.hit-dt);p.inv=Math.max(0,p.inv-dt);
   if(p.dash>0){
     const duration=Math.min(p.dash,dt);
     p.x+=p.ix*duration*870;p.y+=p.iy*duration*870;p.dash-=duration;
     this.ring(p,42,"#8afaff",.14,"streak");
   }else if(p.moving){
     const speed=dt*238*this.mod.speed;
     p.x+=x*speed;p.y+=y*speed;p.walk+=dt*14;
     if(Math.abs(x)>.1)p.face=x>0?1:-1;
   }
   keep(p);
   this.shot-=dt;
   this.team.forEach(h=>h.cd=Math.max(0,h.cd-this.mod.reload*dt));this.shared=Math.max(0,this.shared-dt);
   this.coolDash=Math.max(0,this.coolDash-dt);
   const target=nearest(p,this.mobs,m=>!m.friend&&m.life>.23);
   if(target&&this.shot<=0&&dist(p,target)<472){
     p.face=target.x>=p.x?1:-1;p.angle=heading(p,target);p.burst=.14;
     this.shot=.34/this.mod.rate/(this.timers.code>0?3:1);
     const strength=19*this.mod.power;
     this.fire(p,target,strength);
     if(this.mod.extra){
       const other=nearest(p,this.mobs,m=>m!==target&&!m.friend&&m.life>.23&&dist(p,m)<512);
       this.fire(p,other||target,strength*.86,"can",other?0:.105)
     }
     Music.fx("can")
   }
   p.burst-=dt;
 }
 animate(dt){
   this.shake=Math.max(0,this.shake-36*dt);this.flash=Math.max(0,this.flash-2.35*dt);this.thud-=dt;
   for(const a of this.sparks){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=733*dt}
   for(const a of this.text)a.y-=65*dt;
   for(const a of this.flies){a.x+=a.vx*dt;a.age+=dt}
   this.flies=this.flies.filter(a=>a.age<.5);
   for(const key of ["stains","sparks","text","fx"])this[key]=this[key].filter(a=>(a.life-=dt)>0);
   if(this.notice&&this.t>=this.notice.until)this.notice=null;
   if(this.bubble&&this.t>=this.bubble.until)this.bubble=null;
 }
 update(dt,x,y){
   if(this.state!=="run"&&this.state!=="clear")return;
   this.time+=dt;this.t+=dt;this.animate(dt);
   if(this.state==="clear"){
     this.clear-=dt;
     if(this.clear<=0){
       this.state=this.level%4===3?"won":"perk";this.notify(this.state)
     }
     return
   }
   Music.tick(dt,this.level%4,!!this.boss);
   this.comboTime-=dt;if(this.comboTime<=0)this.combo=0;
   this.banter-=dt;
   if(this.banter<=0&&!this.bubble&&!this.notice){this.say(pick(BARKS));this.banter=rand(13,19)}
   this.stepPlayer(dt,x,y);this.spawnWave(dt);this.effects(dt);
   if(this.state==="run")this.moveMobs(dt);
   if(this.state==="run")this.shots(dt);
   this.mobs=this.mobs.filter(a=>a.hp>0)
 }
 perk(id){
    if(this.state!=="perk")return;
    const a=this.mod;
    if(id===0)a.power*=1.4;
    if(id===1)a.rate*=1.3;
    if(id===2)this.team.forEach(h=>{if(h.hp){h.max+=20;h.hp=Math.min(h.max,h.hp+45)}});
    if(id===3)a.extra=1;
    if(id===4)a.reload*=1.3;
    if(id===5){a.speed*=1.18;a.dash*=2}
    this.stage(this.level)
 }
}
