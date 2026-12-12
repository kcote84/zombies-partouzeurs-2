"use strict";
// Cinq cycles sur la même horloge que les ondes de choc. Les bras sont formés
// de deux segments de longueur fixe entre les épaules et les paumes.
const POMPES = Object.freeze({n:5,duree:3.3,periode:3.3/5});
function phasePompe(seconds){
 const t=Math.min(POMPES.n,Math.max(0,seconds/POMPES.periode));
 return {bas:(1-Math.cos(t*Math.PI*2))/2,compte:Math.floor(t+.500001),phase:t%1};
}
function coude(sx,sy,wx,wy){
 const dx=wx-sx,dy=wy-sy,d=Math.hypot(dx,dy),L=28;
 const recul=Math.sqrt(Math.max(0,L*L-d*d/4))/d;
 return [(sx+wx)/2-dy*recul,(sy+wy)/2+dx*recul]
}
function positionPompe(sec){
 const q=phasePompe(sec),cheville=[-65,-13];
 const angle=-Math.asin((46-38*q.bas)/96);
 const epaule=[cheville[0]+96*Math.cos(angle),cheville[1]+96*Math.sin(angle)];
 const poignet=[19,-5],joint=coude(...epaule,...poignet);
 return {...q,cheville,angle,epaule,poignet,joint}
}
function dessinePompe(c,tete,sec){
 const k=positionPompe(sec),[sx,sy]=k.epaule,ink="#14091b";
 function trait(w,col,...pts){
   c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
 }
 function forme(fill,w,...pts){
   c.beginPath();c.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
   c.closePath();c.fillStyle=fill;c.fill();
   if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
 }
 function ovale(x,y,rx,ry,color){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function bras(lointain){
   const [ex,ey]=k.joint,[wx,wy]=k.poignet;
   c.save();if(lointain)c.translate(13,-6);
   const peau=lointain?"#cc6242":"#f89653",clair=lointain?"#e5925c":"#ffcf86";
   trait(18,ink,sx,sy,ex,ey,wx,wy);
   trait(13,peau,sx,sy,ex,ey,wx,wy);
   trait(9,clair,sx,sy-3,ex+2,ey-1);
   trait(5,clair,ex+1,ey+1,wx+1,wy-5);
   const x=wx+.29*(ex-wx),y=wy+.29*(ey-wy);
   trait(15,"#281934",x,y,x-1,y-1);
   trait(5,"#573b57",x-2,y+1,x-4,y);
   forme(peau,2.5,wx-6,wy,wx-4,wy-4,wx+5,wy-3,wx+14,wy,wx+16,wy+5,wx-5,wy+5);
   trait(2,"#ffdc90",wx,wy-1,wx+9,wy+1);
   for(let i=3;i<13;i+=4)trait(1,"#9e5531",wx+i,wy+2,wx+i+1,wy+4);
   c.restore();
 }
 function soulier(){
   forme("#e92e35",3,-77,-22,-70,-24,-60,-19,-58,-11,-54,-5,-54,-1,-68,-1,-73,-7);
   trait(3,"#fff4dc",-75,-20,-70,-7,-67,-3,-56,-3);
   trait(2,"#fff3bc",-67,-16,-63,-15);trait(2,"#fff3bc",-66,-12,-63,-11)
 }
 c.save();c.lineCap="round";c.lineJoin="round";
 ovale(-1,0,79,6,"#09031770");
 ovale(0,-1,51+16*k.bas,3+3*k.bas,"#0d051c99");
 c.save();c.translate(8,-5);soulier();c.restore();
 trait(14,ink,-56,-19,sx-26,sy-4);bras(true);soulier();
 c.save();c.translate(...k.cheville);c.rotate(k.angle);
 // Chevilles, bassin et torse restent alignés.
 forme("#28202e",3,0,-7,17,-8,26,-9,43,-13,55,-11,57,9,36,9,24,6,3,8);
 trait(3,"#fbf2dc",0,-3,28,-4,45,-9,54,-8);
 trait(1.35,"#af95bc",3,1,26,0,44,-5,50,-5);
 trait(2,"#110818",20,4,27,2,31,4);
 forme("#ca1430",3,50,-11,74,-13,95,-16,105,-9,102,0,90,14,70,12,60,9,52,11);
 forme("#f82d38",0,51,-10,92,-14,88,1,71,7,59,5);
 trait(2.1,"#ff9188",55,-8,74,-11,92,-13);
 trait(2,"#780d31",52,-1,67,4,59,4);
 trait(3,ink,95,-10,103,-12,108,-7);trait(8,"#eb844e",99,-9,111,-10);
 c.restore();
 bras(false);
 // La tête suit les épaules, en gardant le menton au-dessus du sol.
 c.save();c.translate(sx+24,sy-9);c.rotate(.19+.25*k.bas);c.drawImage(tete,-27,-27,54,54);c.restore();
 const a=(k.phase+.48)%1;
 if(a<.62){
   const t=a/.62,dx=sx+40+24*t,dy=sy-25-26*t+53*t*t;
   ovale(dx,dy,2.5,3.7,"#68efff");ovale(dx-1,dy-1,1,1.7,"#e7fbff")
 }
 if(k.bas>.75){
   c.globalAlpha=(k.bas-.75)*4;
   for(let i=0;i<3;i++)trait(2.5,"#ffdf86",sx+54+i*3,-11-i*5,sx+66+i*5,-14-i*10);
 }
 c.restore();
}
