"use strict";
const pictures={};
const media=["arena","spa","serre","final","heros","idle","morts","portraits","cover","tuque"];
function loadArt(){
 return Promise.all(media.map(key=>new Promise((ok,bad)=>{
   const img=pictures[key]=new Image();
   img.onload=ok;img.onerror=()=>bad(Error(key));img.src="art/"+key+".webp?v=2"
 })))
}
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
class Painter{
 constructor(canvas){
   this.canvas=canvas;this.c=canvas.getContext("2d",{alpha:false});this.resize();
 }
 resize(){
   const el=this.canvas,w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3400000/(w*h)));
   el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
   this.w=w;this.h=h;this.dpr=ratio;
   this.sy=Math.max(h/1024,w/2100);
   this.sx=Math.max(w/1536,this.sy*.71);
   this.s=Math.min(this.sy*1.15,this.sx*1.08);
   this.padY=h>w?Math.max(0,Math.min(96,164-h*.1)):0;
   this.mapScale=(h-this.padY)/h;
   this.c.imageSmoothingEnabled=true;this.c.imageSmoothingQuality="medium"
 }
 draw(g){
   if(!this.w)this.resize();
   const p=g.p,c=this.c,s=this.s,w=this.w,h=this.h;
   const shake=!reduced&&g.shake>0?g.shake*s:0;
   const dx=clamp(p.x*this.sx-w*.5,0,Math.max(0,1536*this.sx-w)),dy=clamp(p.y*this.sy-h*.55,0,Math.max(0,1024*this.sy-h));
   this.x0=-dx;this.y0=-dy;
   c.setTransform(this.dpr,0,0,this.dpr,0,0);
   c.fillStyle="#150d24";c.fillRect(0,0,w,h);
   c.translate(-dx+rand(-shake,shake),-dy+rand(-shake,shake));
   c.drawImage(pictures[g.zone.map],0,0,this.sx*1536,this.sy*1024);
   this.dance(g);
   for(const a of g.stains)this.stain(a);
   for(const a of g.traps)this.danger(a);
   for(const a of g.fx)if(a.kind!=="drum")this.effect(a);
   for(const a of g.loot)this.item(a,g.time);
   for(const m of g.mobs)if(m.wind>0)this.charge(m);
   const all=[...g.mobs.filter(m=>m.hp>0),p,...g.summons].sort((a,b)=>a.y-b.y);
   for(const a of all){
     if(a===p)this.player(g);
     else if(a.role!==undefined)this.ally(a,g);
     else this.zombie(a,g);
   }
   for(const a of g.flies){
      const size=(a.boss?165:85)*s;
      this.icon("morts",a.kind,this.X(a),this.Y(a)-size*.5-Math.sin(a.age*6.28)*size*.72,size,a.face,a.age*a.rot,a.age<.29?1:Math.max(0,1-(a.age-.29)*4.8))
   }
   if(g.timers.wall>0)for(const b of g.boards())this.board(b);
   for(const a of g.bolts)this.ammo(a);
   for(const a of g.fx)if(a.kind==="drum")this.effect(a);
   for(const a of g.sparks){
     c.fillStyle=a.color;c.globalAlpha=Math.min(1,a.life*5);
     const r=a.size*s;c.fillRect(this.X(a),this.Y(a),r,r*1.31)
   }
   c.globalAlpha=1;
   if(g.timers.code>0){
     c.fillStyle="#4adfff0d";c.fillRect(dx,dy,w,h);
     c.fillStyle="#2d00541e";for(let i=dy;i<dy+h;i+=5)c.fillRect(dx,i,w,2);
   }
   for(const l of g.text){
     c.save();c.translate(clamp(this.X(l),dx+62,dx+w-62),this.Y(l));c.rotate(l.tilt);c.globalAlpha=clamp(l.life*5,0,1);
     this.label(l.text,0,0,Math.max(15,l.size*s)*(1+.16*Math.sin((1-l.life/l.max)*Math.PI)),l.color,Math.min(w*.74,420));c.restore()
   }
   for(const m of g.mobs)if(m.boss&&m.hp>0)this.pointer(p,m,dx,dy,true);
   if(this.sx*1536>w*1.1){
     const near=nearest(p,g.mobs,m=>!m.boss&&!m.friend);
     if(near)this.pointer(p,near,dx,dy,false)
   }
 }
 X(a){return a.x*this.sx}
 Y(a){return (300+(a.y-300)*this.mapScale)*this.sy}
 ellipse(x,y,rx,ry,fill,stroke,sw=2){
   const c=this.c;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
 }
 bar(x1,y1,x2,y2,color,w){
   const c=this.c;c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineCap="round";
   c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 label(t,x,y,size,color,max=900){
   const c=this.c;c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
   c.font=size+"px Bangers, Impact, sans-serif";c.lineWidth=Math.max(3,.16*size);
   c.strokeStyle="#0c0717";c.strokeText(t,x,y,max);c.fillStyle=color;c.fillText(t,x,y,max)
 }
 icon(kind,id,x,y,size,dir=1,angle=0,alpha=1){
   const img=pictures[kind],sw=img.width/4,sh=img.height/(kind==="morts"?2:3),c=this.c;
   c.save();c.translate(x,y);if(angle)c.rotate(angle);if(dir<0)c.scale(-1,1);c.globalAlpha=alpha;
   c.drawImage(img,Math.floor(id%4)*sw+1,Math.floor(id/4)*sh+1,sw-2,sh-2,-size/2,-size/2,size,size);c.restore()
 }
 dance(g){
   const c=this.c,t=reduced?1:g.time;
   c.save();c.scale(this.sx,this.sy);c.globalCompositeOperation="lighter";
   for(let i=0;i<2;i++){
     const start=490+558*i,x=760+Math.sin(t*1.2+i*3.1)*475,y=577+Math.cos(t*1.63+i*2.2)*187;
     const grad=c.createLinearGradient(start,128,x,y);
     grad.addColorStop(0,i?"#ff369922":"#45e6ff21");grad.addColorStop(1,i?"#fe549407":"#45e6ff05");
     c.fillStyle=grad;c.beginPath();c.moveTo(start,128);c.lineTo(x-105,y);c.lineTo(x+105,y);c.fill();
     this.ellipse(x,y,105,37,i?"#ff388816":"#5bf6ff10");
   }
   for(let i=0;i<45;i++){
     const x=((i*127.27+t*25)%1545),y=(i*213.1+t*36)%1032;
     c.fillStyle=["#f7d65985","#fc22878a","#42fff37a"][i%3];
     c.fillRect(x+Math.sin(i+t*3)*13,y,3+Math.sin(t+i)*2,5)
   }
   c.restore()
 }
 stain(a){
   const c=this.c;c.save();c.translate(this.X(a),this.Y(a));c.scale(this.sx,this.sy*this.mapScale);
   c.rotate(a.angle);c.globalAlpha=Math.min(.86,a.life*.36);
   this.ellipse(0,0,a.size,a.size*.48,"#820829","#47061f",1.5);
   this.ellipse(-5,-4,a.size*.7,a.size*.32,"#b70c31");
   for(const [x,y,r] of a.drops)this.ellipse(x,y,r,r*.71,"#ae072f");c.restore()
 }
 danger(a){
   const c=this.c,x=this.X(a),y=this.Y(a),r=a.r;
   this.ellipse(x,y,r*this.sx,r*this.sy*this.mapScale,"#fa070c63","#ff8844",2);
   this.ellipse(x,y,r*(1-a.life/1.26)*this.sx,r*(1-a.life/1.26)*this.sy*this.mapScale,"#ffdf3d39","#ffeb61",2);
   this.label("!",x,y,29,"#ffff89")
 }
 charge(m){
   const x=this.X(m),y=this.Y(m),v=Math.cos(m.angle)*441*this.sx,w=Math.sin(m.angle)*441*this.sy*this.mapScale;
   this.bar(x,y,x+v,y+w,"#fa0c255a",100*this.s);
   this.bar(x,y,x+v,y+w,"#ffb85b",3)
 }
 effect(a){
   const c=this.c,u=1-a.life/a.max,s=this.s,r=a.r*(.05+.95*u);
   c.save();c.translate(this.X(a),this.Y(a));c.globalAlpha=Math.min(1,(1-u)*1.5);
   if(a.kind==="fissure"){
     c.scale(this.sx,this.sy*this.mapScale);c.rotate(a.a);
     for(let j=0;j<8;j++){
       c.rotate(TAU/8);const v=a.r*(.66+.33*Math.cos(j*3))*Math.min(1,u*5);
       c.beginPath();c.moveTo(8,0);c.lineTo(.36*v,3);c.lineTo(.6*v,-7);c.lineTo(v,6);
       c.lineWidth=6;c.strokeStyle="#291227";c.stroke();
       c.lineWidth=2.4;c.strokeStyle="#ffbb63";c.stroke();
     }
   }else if(a.kind==="drum"){
     c.scale(s,s);c.rotate(-.5+u*.88);
     this.bar(-18,-68,0,2,"#200d29",14);this.bar(-18,-68,0,2,"#ffcd60",7);
     this.ellipse(0,0,9,9,"#ffefab","#200d29",3)
   }else if(a.kind==="smoke"){
     this.ellipse(0,-37*s*u,r*s,r*s*.8,"#86ff3842","#9bfa4031",4)
   }else if(a.kind==="streak"){
     this.ellipse(0,-28*s,r*s,r*s,"#43eeff55")
   }else if(a.kind==="portal"){
     this.ellipse(0,0,a.r*s,a.r*.5*s,"#10021eae",a.color,3)
   }else{
     this.ellipse(0,0,r*this.sx,r*this.sy*this.mapScale*.92,a.color+"10",a.color,Math.max(2,s*7));
     if(a.kind==="music"||a.kind==="beer"||a.kind==="quake")for(let i=0;i<15;i++){
        const k=TAU/15*i+u*.36,px=Math.cos(k)*r*this.sx,py=Math.sin(k)*r*this.sy*this.mapScale*.92;
        if(a.kind==="music"){c.fillStyle=a.color;c.font="bold "+Math.max(19,32*s)+"px sans-serif";c.fillText("♫",px,py)}
        else if(a.kind==="beer")this.ellipse(px,py,14*s,14*s,"#ffedb8","#ecb736",3);
        else this.bar(px*.79,py*.79,px*1.09,py*1.09,"#ffcb74",3)
     }
   }
   c.restore()
 }
 player(g){
   const p=g.p,s=this.s,x=this.X(p),y=this.Y(p),c=this.c;
   const invKev=g.timers.kev>0,kev=invKev&&g.index===10;
   const step=p.moving?Math.sin(p.walk):0;
   const hop=kev?0:Math.abs(step)*9;
   const size=113*s,bodyY=y-(35+hop)*s;
   this.ellipse(x,y+13*s,49*s,18*s,"#11061b9f","#ceff21",3);
   this.ellipse(x,y+13*s,39*s,12*s,"#b8ff3c27","#ceff215e",2);
   if(g.timers.safe>0||p.inv>.45||invKev)this.ellipse(x,bodyY,(kev?99:67)*s,67*s,"#74ffff24",invKev?"#fa8649":"#a3faff",3);
   if(kev){
     const sec=POMPES.duree-g.timers.kev,phase=phasePompe(sec);
     c.save();c.translate(x,y+12*s);c.scale(g.sensKev*s*1.12,s*1.12);
     dessinePompe(c,pictures.tuque,sec);c.restore();
     this.label("Kev  "+phase.compte+" / "+POMPES.n,x,y-111*s,Math.max(17,25*s),"#ffe743");
     return
   }
   if(p.burst>0)this.bar(x+p.face*15*s,bodyY,x+p.face*38*s,bodyY+Math.sin(p.angle)*18*s,"#ffee8a",5*s);
   const running=p.dash>0||(p.moving&&Math.abs(step)>.45);
   this.icon(running?"heros":"idle",g.index,x,bodyY,size,p.face,p.dash>0?p.face*.35:step*.064+p.face*(p.burst>0?-.07:0),p.hit>0&&Math.sin(p.hit*58)<0?.57:1);
   const b=bodyY-size*.54-7;
   c.beginPath();c.moveTo(x,b+4);c.lineTo(x-7,b-6);c.lineTo(x+7,b-6);c.closePath();c.fillStyle="#dbff2c";c.fill();c.lineWidth=1.4;c.strokeStyle="#24122b";c.stroke();
   this.label(g.hero.name,x,b-15,Math.max(16,s*23),"#dcff31")
 }
 zombie(m,g){
   const s=this.s,c=this.c,x=this.X(m),y=this.Y(m);
   if(x+this.x0< -136||x+this.x0>this.w+136)return;
   const size=s*(m.boss?169:[87,79,101,112][m.kind]);
   const step=Math.sin(m.step),hop=Math.abs(step)*(m.boss?9:6)*s;
   const bodyY=y-size*.28-hop;
   this.ellipse(x,y+size*.15,size*.43,size*.145,"#06001596",m.boss?"#ff366c":null,3);
   if(m.friend>0)this.ellipse(x,bodyY,size*.57,size*.57,"#1edaff2e","#40fffa",2);
   const angle=m.wind>0?-.18*m.face:m.rush>0?m.face*.32:step*.097;
   this.icon("morts",m.kind,x,bodyY,size,m.face,angle,m.life<.45?.4+m.life:m.hit>.065?.56:1);
   if(m.stun>0||m.friend>0)this.label(m.friend>0?"VOTE !":"Zzz",x,bodyY-size*.55,18,"#8cf9fe");
   else if(m.hp<m.max&&!m.boss){
     const r=size*.29;
     this.bar(x-r,bodyY-size*.54,x+r,bodyY-size*.54,"#1d051c",5);
     this.bar(x-r,bodyY-size*.54,x-r+2*r*m.hp/m.max,bodyY-size*.54,"#ff4776",3)
   }
   if(g.timers.know>0){
     this.ellipse(x,bodyY-6,size*.2,size*.2,null,"#82fbff",2);
     this.bar(x-6,bodyY-6,x+6,bodyY-6,"#82fbff",2);this.bar(x,bodyY-12,x,bodyY,"#82fbff",2)
   }
 }
 ally(a,g){
   if(a.life<1&&Math.sin(a.life*20)<0)return;
   const x=this.X(a),y=this.Y(a),s=this.s;
   this.ellipse(x,y+7*s,26*s,10*s,"#160821aa","#58fcfe",1.7);
   if(a.role===2)this.icon("heros",2,x,y-s*(20+5*Math.sin(g.time*9)),s*76,a.face);
   else this.root(x,y-15*s,s)
 }
 root(x,y,s){
   const c=this.c;c.save();c.translate(x,y);c.scale(s,s);
   this.bar(0,-9,-12,-28,"#a8fb26",8);this.bar(1,-9,7,-30,"#6cd438",9);
   this.ellipse(0,0,18,18,"#ff3961","#1b1226",3);
   this.bar(-10,-3,-3,0,"#250c1a",4);this.bar(10,-3,3,0,"#250c1a",4);
   this.bar(-3,8,4,8,"#fff8dc",4);c.restore()
 }
 board(a){
   const c=this.c;c.save();c.translate(this.X(a),this.Y(a));c.rotate(a.a+Math.PI/2);c.scale(this.s,this.s);
   c.fillStyle="#d28536";c.fillRect(-48,-11,96,22);c.strokeStyle="#271428";c.lineWidth=4;c.strokeRect(-48,-11,96,22);
   this.bar(-42,-5,40,-5,"#fec670",3);this.bar(15,4,38,4,"#713d1c",3);
   this.ellipse(-32,1,4,4,"#efeacf","#1e0d25",2);c.restore()
 }
 ammo(a){
   const c=this.c,x=this.X(a),y=this.Y(a)-21*this.s,s=Math.max(.62,this.s);
   const color=a.bad?a.type==="heart"?"#ff349d":"#b4fe00":"#ffd431";
   this.bar(x-a.vx*.044,y-a.vy*.044,x,y,color+"94",6*s);
   if(a.type==="radish"){this.root(x,y,s*.57);return}
   c.save();c.translate(x,y);c.scale(s,s);
   if(a.type==="can"){
     c.rotate(a.angle);c.fillStyle="#ffc822";c.strokeStyle="#250d20";c.lineWidth=3;
     c.fillRect(-7,-11,14,22);c.strokeRect(-7,-11,14,22);this.bar(-4,0,4,-4,"#e53324",5);
     for(const dy of [-10,10])this.bar(-6,dy,6,dy,"#fff0d9",3)
   }else if(a.type==="heart"){
     c.font="bold 30px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#ffecf1";c.strokeText("♥",0,9);c.fillStyle=color;c.fillText("♥",0,9)
   }else{
     this.ellipse(0,0,12,12,color,"#f1ff97",2);this.ellipse(-4,-4,4,4,"#ffffff")
   }
   c.restore()
 }
 item(a,t){
   if(a.life<2&&Math.sin(a.life*19)<0)return;
   const c=this.c,x=this.X(a),y=this.Y(a),s=this.s;
   const color=["#c6ff57","#8cfbff","#ffcc30"][a.type];
   this.ellipse(x,y+7*s,27*s,11*s,"#120923c4",color,1.7);
   c.save();c.translate(x,y-s*(18+Math.sin(t*4)*4));c.scale(Math.max(.68,s),Math.max(.68,s));c.rotate(-.11);
   this.ellipse(0,0,26,26,"#100922bf",color,2.4);
   if(!a.type){
     for(let i=0;i<6;i++)this.bar(-10+i*4,0,-12+i*5,-11-i%3*3,"#ffcf3b",4);
     this.bar(-11,-3,11,-3,"#884218",4);
     this.bar(-12,3,12,3,"#f05335",10);this.bar(-9,10,9,10,"#f24736",8);
     this.bar(0,2,0,10,"#fff",3);this.bar(-4,6,4,6,"#fff",3)
   }else if(a.type===1){
     c.fillStyle="#63d8ff";c.strokeStyle="#e9fdff";c.lineWidth=2;c.fillRect(-14,-14,28,28);c.strokeRect(-14,-14,28,28);
     this.ellipse(0,0,10,10,"#1a6794","#cefdff",3);this.label("♥",0,0,12,"#fff")
   }else{
     this.bar(11,-7,15,-6,"#ffca2e",5);this.bar(15,-6,15,6,"#ffca2e",5);this.bar(15,6,10,7,"#ffca2e",5);
     c.fillStyle="#ff9e19";c.fillRect(-13,-10,24,26);for(let j=0;j<3;j++)this.bar(-9+j*7,-4,-9+j*7,10,"#ffe545",3);
     for(let j=0;j<3;j++)this.ellipse(-9+j*7,-10-j%2*2,7,6,"#fff2ba")
   }
   c.restore()
 }
 pointer(p,m,dx,dy,boss){
   const x=this.X(m)-dx,y=this.Y(m)-dy;if(x>0&&x<this.w&&y>0&&y<this.h)return;
   const c=this.c,a=heading(p,m);
   c.save();c.translate(dx+clamp(x,18,this.w-18),dy+clamp(y,85,this.h-70));c.rotate(a);
   c.fillStyle=boss?"#ff336a":"#ffe682";c.strokeStyle="#140725";c.lineWidth=2.5;
   c.beginPath();c.moveTo(12,0);c.lineTo(-9,-11);c.lineTo(-6,0);c.lineTo(-9,11);c.closePath();c.fill();c.stroke();c.restore()
 }
}
