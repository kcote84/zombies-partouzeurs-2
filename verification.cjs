"use strict";
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const assert=require("node:assert/strict");
const lire=f=>fs.readFileSync(path.join(__dirname,f+".js"),"utf8");
const contexte=vm.createContext({Music:{tick(){},fx(){}}});
const Partie=vm.runInContext(lire("team")+"\n"+lire("pompes")+"\n"+lire("engine")+"\nParty;",contexte);
vm.runInContext("let seed=84;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)",contexte);
const avance=(g,n)=>{for(let i=0;i<n;i++)g.update(1/60,0,0)};
const verifie=[
 g=>g.hero.hp===80&&g.mobs[0].hp<1,
 g=>g.timers.know===7,
 g=>g.summons.length===2,
 g=>g.timers.weed===8,
 g=>g.pulses.length===16,
 g=>g.pulses.length===4,
 g=>g.mobs.every(m=>m.friend===7),
 g=>g.boards().length===3&&g.timers.wall===9,
 g=>g.timers.code===5,
 g=>g.summons.length===3,
 g=>g.pulses.length===5&&g.timers.kev>0
];
for(const [i,effet] of verifie.entries()){
 const g=new Partie(i,()=>{});
 assert.equal(g.team.length,11);g.mobs[0].x=g.p.x+60;g.mobs[0].y=g.p.y;g.hero.hp=50;
 g.power();g.power();assert.equal(g.hero.uses,1);assert(effet(g),g.hero.name);
 const h=g.hero;assert(g.relay((i+1)%11));avance(g,70);
 assert(h.cd<h.cool);assert(g.mobs.every(m=>Number.isFinite(m.x+m.y)))
}
{
 const g=new Partie(1,()=>{});g.power();g.relay(8);const m=g.mobs[0];
 g.hit(m,3);assert.equal(m.max-m.hp,9);
 g.dash(1,0);avance(g,10);assert(g.p.x>850);assert(g.coolDash>0)
}
{
 const events=[],g=new Partie(4,ev=>events.push(ev));
 const indices=new Set();
 for(let i=0;i<11;i++){
    indices.add(g.index);g.p.inv=0;g.hurt(200,{x:0,y:0});assert.equal(g.alive,10-i);
    assert.equal(g.state,i<10?"run":"lost");assert(!g.relay(4))
 }
 assert.equal(indices.size,11);assert.deepEqual(events,["lost"])
}
{
 const events=[],g=new Partie(3,ev=>events.push(ev));
 for(let i=0;i<4;i++){
   assert.equal(g.level,i);g.count=g.goal;avance(g,1);assert.equal(g.boss.kind,i+4);
   g.hit(g.boss,10000);avance(g,90);
   if(i<3){assert.equal(g.state,"perk");g.perk([2,3,0][i])}
 }
 assert.equal(g.state,"won");assert.deepEqual(events,["perk","perk","perk","won"]);
 g.stage(g.level);assert.equal(g.round,2);assert.equal(g.zone.map,"arena")
}
{
 const g=new Partie(10,()=>{}),impacts=[];
 const pose=vm.runInContext("positionPompe",contexte);
 const longueur=([x,y],[u,v])=>Math.hypot(x-u,y-v);
 g.mobs=[];g.power();const debut=pose(0);
 g.pulse=id=>{assert.equal(id,10);impacts.push(3.3-g.timers.kev)};
 for(let i=0;i<330;i++){
   g.effects(.01);const p=pose(3.3-g.timers.kev);
   assert.deepEqual(p.cheville,debut.cheville);assert.deepEqual(p.poignet,debut.poignet);
   assert(Math.abs(longueur(p.epaule,p.joint)-28)<.001);
   assert(Math.abs(longueur(p.joint,p.poignet)-28)<.001)
 }
 assert.equal(impacts.length,5);
 impacts.forEach((t,i)=>{
   assert(Math.abs(t-(i+.5)*.66)<.011);
   assert( pose(t).bas>.995 && pose(t).compte===i+1 )
 })
}
{
 const g=new Partie(0,()=>{});g.team[1].hp=0;g.mod.power=1.2;
 for(let n=0;n<3;n++){
   for(let i=0;i<4;i++){
     g.stage(n*4+i-1);assert.equal(g.round,n+1);
     assert.equal(g.goal,[18,26,32,40][i]+6*n);
     const zombie=g.spawn(0),boss=g.spawn(4+i);
     assert.equal(zombie.max,Math.round(34*(1+n*.36+i*.105)));
     assert.equal(boss.max,Math.round([790,1290,1750,2640][i]*(1+n*.36)));
     const vitesse=96+20*n+5*i;
     assert(zombie.speed>=vitesse*.94&&zombie.speed<=vitesse*1.08);
     assert.equal(g.alive,10);assert.equal(g.mod.power,1.2)
   }
 }
}
console.log("OK · 11 pouvoirs, 5 push-ups synchronisés, relève, esquive, 11 décès, 4 boss, bonus et progression sur 3 nuits.");
