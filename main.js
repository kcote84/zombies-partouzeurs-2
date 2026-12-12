"use strict";
const $=id=>document.getElementById(id);
const svg=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const set=(el,t)=>{if(el.textContent!==String(t))el.textContent=t};
const pos=id=>"--px:"+(id%4*100/3)+"%;--py:"+(Math.floor(id/4)*50)+"%";
const nameOf=id=>id===11?"Au hasard":CREW[id].name;
const scoreLabel=n=>Number(n).toLocaleString("fr-CA");
const touch=()=>matchMedia("(pointer:coarse)").matches||innerWidth<750;
const screen= $("selection"),play=$("play"),shade=$("shade"),modal=$("modal");
const cinema=$("cinema"),video=$("introVideo");
const stick=$("stick"),renderer=new Painter($("arena"));
let selected=0,game=null,open=null,lastFocus,frame=0,prior=0,joy=null,held=new Set(),high=0,displayed=-1,ready=false,storySeen,said;
try{high=Number(localStorage.getItem("zpii-score"))||0}catch{}
const pickHtml=(id,roster=false)=>{
 const a=roster?game.team[id]:null;
 return '<button data-i="'+id+'" class="tile" aria-label="'+nameOf(id)+(a?" · "+a.hp+" PV":id===11?"":" · "+CREW[id].skill)+'" '+(a&&!a.hp?"disabled":"")+' aria-pressed="'+(roster?id===game.index:selected===id)+'">'+
  '<span class="portrait" style="'+pos(id)+'"></span>'+(a?'<span class="health" style="--hp:'+a.hp/a.max*100+'%"></span>':'')+
  (id===11?'<span class="luck">?</span>':'')+'<span class="nick">'+nameOf(id)+'</span><span class="mark">'+svg("check")+'</span></button>'
};
function choose(n,quiet=false){
 selected=n;
 if(!quiet){Music.unlock();Music.fx("pick",n)}
 const a=CREW[n]||{skill:"Au hasard",info:"Le destin choisit le premier chum. Tu gardes toute la gang en réserve.",color:"#ffed5b"};
 for(const b of $("grid").children)b.setAttribute("aria-pressed",Number(b.dataset.i)===n);
 $("fighter").style.cssText=pos(n);$("fighter").getAnimations?.().forEach(anim=>{anim.cancel();anim.play()});
 $("skill").innerHTML=svg("bolt")+a.skill;
 $("bio").style.setProperty("--gold",a.color);
 $("ability").textContent=a.info;
 if(ready)$("go").innerHTML="Partir le party "+svg("arrow")
}
function setRecord(){
 if(game&&game.score>high){high=game.score;try{localStorage.setItem("zpii-score",String(high))}catch{}}
 if(high>0)$("best").textContent="Record "+scoreLabel(high)
}
function syncSound(){
 video.muted=Music.muted;
 for(const el of document.querySelectorAll(".sound")){
   el.innerHTML=svg(Music.muted?"mute":"sound")+(el.dataset.label?(Music.muted?"Son coupé":"Son activé"):"");
   el.setAttribute("aria-label",el.title=Music.muted?"Activer le son":"Couper le son");
   el.setAttribute("aria-pressed",!Music.muted)
 }
 for(const el of document.querySelectorAll(".full")){
    if(!document.fullscreenEnabled){el.hidden=true;continue}
    el.setAttribute("aria-label",el.title=document.fullscreenElement?"Quitter le plein écran":"Plein écran");
 }
}
function resetInputs(){
 held.clear();joy=null;
 stick.classList.remove("moving");stick.firstElementChild.style.transform="";
 stick.style.removeProperty("left");stick.style.removeProperty("top");stick.style.removeProperty("bottom")
}
function movement(){
 let x=Number(held.has("arrowright")||held.has("d"))-Number(held.has("arrowleft")||held.has("a")||held.has("q"));
 let y=Number(held.has("arrowdown")||held.has("s"))-Number(held.has("arrowup")||held.has("w")||held.has("z"));
 if(joy){x=joy.dx;y=joy.dy}
 return [x,y]
}
function show(which,html){
 if(!open)lastFocus=document.activeElement;
 open=which;resetInputs();modal.innerHTML=html;shade.hidden=false;
 screen.inert=true;play.inert=true;modal.scrollTop=0;syncSound();
 const first=modal.querySelector("[data-focus],button:not(:disabled)");
 if(first)first.focus({preventScroll:true})
}
function close(){
 shade.hidden=true;open=null;screen.inert=false;play.inert=false;prior=performance.now();
 resetInputs();if(!game&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
 if(game)Music.unlock()
}
function home(){
 close();setRecord();game=null;cancelAnimationFrame(frame);prior=0;
 document.body.classList.remove("ingame");screen.hidden=false;play.hidden=true;choose(selected,true);
 window.scrollTo(0,0)
}
// Aucun MP4 demandé à l'accueil. Le cadrage est choisi au lancement de la vidéo.
function filmSrc(mode){return "films/"+mode+".mp4?v=3"}
let session=null,seen=false;
try{seen=localStorage.getItem("zpii-intro-v1")==="1"}catch{}
function finishFilm(reason="skip"){
 if(!session)return;
 const {launch,timer}=session,failed=reason==="error";
 session=null;clearTimeout(timer);
 if(!failed){
   seen=true;try{localStorage.setItem("zpii-intro-v1","1")}catch{}
 }
 video.pause();video.removeAttribute("src");video.load();
 cinema.hidden=true;screen.inert=false;document.body.classList.remove("watching");
 if(launch)start(reason==="end");
 else{
    $("watch").focus({preventScroll:true});
    if(failed)show("film",'<h2 id="mt">Le film a figé !</h2><p>Ton navigateur n’a pas pu lire l’intro. Tu peux jouer tout de suite ou revoir le film sur le site du jeu.</p>'+mainBtn("resume","Retour au chalet"))
 }
}
function filmButton(){
 const b=$("filmPause");
 b.innerHTML=svg(video.paused?"play":"pause");
 b.setAttribute("aria-label",b.title=video.paused?"Continuer l’intro":"Pause")
}
function playFilm(){
 const current=session;
 video.play().catch(e=>{
    if(session!==current||e.name==="AbortError")return;
    if(e.name!=="NotAllowedError"){finishFilm("error");return}
    clearTimeout(current.timer);filmButton();
    $("loadingFilm").textContent="Touche l’écran pour lancer l’intro"
 })
}
function toggleFilm(){
 if(!session)return;
 if(video.paused)playFilm();else video.pause()
}
function intro(launch){
 if(session||game||open)return;
 Music.unlock();resetInputs();
 const vertical=innerHeight>innerWidth,src=filmSrc(vertical?"portrait":"paysage");
 session={launch,timer:setTimeout(()=>finishFilm("error"),src.startsWith("data:")?3000:10000)};
 screen.inert=true;cinema.hidden=false;document.body.classList.add("watching");
 $("skipIntro").innerHTML=(launch?"Passer":"Retour")+svg(launch?"dash":"arrow");
 $("skipIntro").focus({preventScroll:true});
 $("loadingFilm").textContent="On chauffe le spa…";video.classList.add("waiting");
 video.muted=Music.muted;
 video.classList.toggle("vertical",vertical);
 video.src=src;
 playFilm()
}
function debut(){
 if(!ready||session)return;
 if(seen||reduced)start();else intro(true)
}
$("watch").onclick=()=>intro(false);
$("skipIntro").onclick=()=>finishFilm();
$("filmPause").onclick=video.onclick=toggleFilm;
video.onplay=filmButton;
video.onpause=()=>{if(session){clearTimeout(session.timer);filmButton()}};
video.onplaying=()=>{if(session){clearTimeout(session.timer);video.classList.remove("waiting");filmButton()}};
video.onerror=()=>{if(video.hasAttribute("src"))finishFilm("error")};
video.onended=()=>finishFilm("end");
function start(apresFilm=false){
 if(!ready)return;
 Music.unlock();Music.fx("pick",6);close();cancelAnimationFrame(frame);
 game=new Party(selected===11?Math.floor(Math.random()*11):selected,after);
 if(apresFilm)game.notice.line="Trop tard pour le chlore. Sors les "+game.goal+" premiers zombies du chalet pis sauve la gang !";
 document.body.classList.add("ingame");screen.hidden=true;play.hidden=false;
 window.scrollTo(0,0);renderer.resize();displayed=-1;storySeen=null;said=null;
 $("story").hidden=true;$("say").hidden=true;
 game.say(touch()?"Glisse pour bouger. Les canettes partent toutes seules.":"Bouge avec les flèches. Les canettes partent toutes seules.",5);
 prior=performance.now();frame=requestAnimationFrame(loop)
}
const btn=(action,text,style="secondary")=>'<button class="'+style+'" data-act="'+action+'">'+text+'</button>';
const mainBtn=(action,text)=>btn(action,text+" "+svg("arrow"),"cta");
const kicker=s=>'<div class="kicker">'+s+'</div>';
function instructions(){
 return '<div class="details">'+svg("dash")+'<span><em>Bouge</em> en glissant le doigt sur la piste, ou avec les flèches, WASD ou ZQSD. Tu lances automatiquement des canettes sur le zombie le plus proche.</span></div>'+
 '<div class="details">'+svg("bolt")+'<span><em>Pouvoir</em> ou Espace déclenche ta spécialité. <em>Esquive</em> ou Maj te fait traverser la horde sans te faire mordre.</span></div>'+
 '<div class="details">'+svg("swap")+'<span><em>Relève</em> ou E change de chum. Les pouvoirs se rechargent sur le banc. Un mort, c’est pour la vie. Si les onze y passent, c’est fini.</span></div>'+
 '<p class="tip">La poutine soigne, la capote protège et la bière recharge les pouvoirs. Tasse-toi des zones rouges !</p>'
}
function help(){
 show("help",kicker("Survie en solo · 18+")+'<h2 id="mt">Reste en vie !</h2><p>Onze chums, quatre boss pis un chalet à remettre propre pour 11 h.</p>'+instructions()+mainBtn("resume","Compris"))
}
function pause(){
 if(!game||open||game.state!=="run")return;
 show("pause",kicker("Nuit "+game.round+" · "+game.zone.title+" · "+game.alive+" en vie")+'<h2 id="mt">Pause pipi</h2>'+
 mainBtn("resume","Reprendre")+'<div class="menuRow"><button class="secondary sound" data-label="1"></button>'+btn("rules","Commandes")+'</div>'+
 '<div class="menuRow">'+btn("confirm","Quitter la partie")+'</div>')
}
function roster(){
 if(!game||open||game.state!=="run")return;
 let chosen=game.index;
 const render=()=>{
   const h=game.team[chosen];
   $("switchInfo").innerHTML='<h3 style="color:'+h.color+'">'+h.name+" · "+h.skill+'</h3><p>'+h.info+'</p><div class="kicker">'+h.hp+" / "+h.max+" PV · "+(Math.max(h.cd,game.shared)>0?"Prêt dans "+Math.ceil(Math.max(h.cd,game.shared))+" s":"Pouvoir prêt")+'</div>';
   for(const b of $("reserve").children)b.setAttribute("aria-pressed",Number(b.dataset.i)===chosen);
   $("switchGo").innerHTML=(chosen===game.index?"Reprendre":"Envoyer "+h.name)+" "+svg("arrow")
 };
 show("reserve",kicker(game.alive+" / 11 en vie")+'<h2 id="mt">Passe le relais !</h2><div class="grid" id="reserve">'+game.team.map(h=>pickHtml(h.id,true)).join("")+'</div><div id="switchInfo"></div><button class="cta" id="switchGo"></button><div class="menuRow">'+btn("resume","Annuler")+'</div>');
 $("reserve").onclick=e=>{const b=e.target.closest("[data-i]");if(b&&!b.disabled){chosen=Number(b.dataset.i);Music.fx("pick",chosen);render()}};
 $("switchGo").onclick=()=>{game.relay(chosen);close()};render()
}
function after(state){
 setRecord();
 const m=game,level=m.level%4;
 if(state==="perk"){
   const ids=[[0,1,2],[3,4,5],[0,2,4]][level];
   const reward=ids.map(n=>'<button class="reward" style="--gold:'+PERKS[n][2]+'" data-perk="'+n+'"><strong>'+PERKS[n][0]+'</strong>'+PERKS[n][1]+'</button>').join("");
   const msg='<div class="mug" style="'+pos(level)+'"></div>'+kicker("Boss "+(level+1)+" / 4 · "+m.alive+" en vie")+'<h2 id="mt">'+m.zone.boss+(level===1?' est morte':' est mort')+' !</h2><p>'+m.zone.exit+'</p><h3>Choisis un bonus pour la gang</h3>'+reward+'<p class="tip">Prochain arrêt · '+STAGES[level+1].title+'</p>';
   show("perk",msg);return
 }
 const win=state==="won",best=m.team.reduce((a,b)=>a.frags>=b.frags?a:b);
 const result='<div class="stats"><span><b class="scoreBig">'+scoreLabel(m.score)+'</b>Points</span><span><b class="scoreBig">'+m.kills+'</b>Victimes</span><span><b class="scoreBig">'+m.alive+'/11</b>En vie</span></div>';
 const message=win?m.zone.exit:"Les onze chums sont morts. Y’a juste la facture de location qui est encore en vie.";
 show(state,kicker("Nuit "+m.round+" · "+m.zone.title)+'<h2 id="mt">'+(win?"Le party est sauvé !":"Game over")+'</h2><p>'+message+'</p>'+result+'<p><em>'+best.name+'</em> mène le carnage avec '+best.frags+' zombies. La meilleure série de la gang atteint '+m.longest+'.</p>'+
 (win?mainBtn("next","Une autre nuit !")+'<p class="tip">Six zombies de plus par décor. Ils courent plus vite et encaissent plus de coups. Tu gardes tes bonus et tes survivants.</p>':mainBtn("again","Rejouer"))+
 '<div class="menuRow">'+btn("scorecard","Bilan des chums")+btn("home","Accueil")+'</div><div class="menuRow">'+btn("souvenir","Ma carte de score")+'</div>')
}
function scorecard(){
 const rows=game.team.slice().sort((a,b)=>b.frags-a.frags).map(h=>'<div class="line" style="margin:6px 0"><span style="color:'+h.color+'">'+h.name+'</span><span>'+h.frags+(h.frags===1?' victime':' victimes')+' · '+(h.hp?h.hp+" PV":"Mort")+'</span></div>').join("");
 show("scorecard",kicker(scoreLabel(game.score)+" points")+'<h2 id="mt">Le tableau de chasse</h2>'+rows+mainBtn("back","Retour"))
}
function act(action){
 switch(action){
   case "resume":close();break;
   case "confirm":show("confirm",'<h2 id="mt">Sacrer ton camp ?</h2><p>Tu perdras ta partie en cours.</p>'+mainBtn("resume","Rester au party")+'<div class="menuRow">'+btn("home","Quitter")+'</div>');break;
   case "rules":show("rules",'<h2 id="mt">Commandes</h2>'+instructions()+mainBtn("resume","Reprendre"));break;
   case "home":home();break;
   case "again":start();break;
   case "next":game.stage(game.level);close();break;
   case "scorecard":scorecard();break;
   case "souvenir":souvenir();break;
   case "back":after(game.state);break
 }
}
function hud(g){
 const h=g.hero,i=g.index;
 if(displayed!==i){
   displayed=i;$("active").firstElementChild.style.cssText=pos(i);
   $("name").textContent=h.name;$("active").title="Changer de chum · "+h.name;
   $("power").title=h.skill+" — "+h.info
 }
 const lives=$("lives");
 if(lives.dataset.n!=g.alive){lives.dataset.n=g.alive;lives.innerHTML=svg("people")+g.alive}
 $("health").style.width=h.hp/h.max*100+"%";$("health").style.backgroundColor=h.hp<40?"#ff3655":"";
 $("health").style.backgroundImage=h.hp<40?"none":"";
 set($("points"),scoreLabel(g.score));
 set($("place"),g.zone.title);set($("goal"),g.boss?g.zone.boss:g.count+" / "+g.goal+" zombies");
 $("bossTrack").hidden=!g.boss;if(g.boss)$("bossTrack").firstElementChild.style.width=100*Math.max(0,g.boss.hp/g.boss.max)+"%";
 $("damage").style.opacity=reduced?0:g.flash;
 if(storySeen!==g.notice){
   storySeen=g.notice;const a=$("story");a.hidden=!g.notice;a.classList.toggle("lower",g.p.y<470);
   if(g.notice){a.firstElementChild.textContent=g.notice.name;a.lastElementChild.textContent=g.notice.line}
 }
 if(said!==g.bubble){
   said=g.bubble;$("say").hidden=!g.bubble;$("say").classList.toggle("higher",g.p.y>700);
   if(g.bubble)$("say").textContent=g.bubble.line
 }
 const timers=Object.keys(g.timers).filter(k=>g.timers[k]>0).sort((a,b)=>g.timers[a]-g.timers[b]);
 set($("buff"),timers.slice(0,3).map(k=>STATUS[k]+" "+Math.ceil(g.timers[k])+" s").join(" • "));
 cool("power",g.powerCd,h.cool);cool("dash",g.coolDash,2.7/g.mod.dash)
}
function cool(id,cd,max){
 const btn=$(id);btn.classList.toggle("cool",cd>0);
 if(cd>0){set(btn.lastElementChild,Math.ceil(cd));btn.style.setProperty("--a",Math.round(360*cd/max)+"deg")}
}
function loop(now){
 if(!game)return;
 const dt=Math.max(0,Math.min(.083,(now-prior)/1000));prior=now;
 if(!open){
   let left=dt,[x,y]=movement();
   while(left>0&&!open){
     const step=Math.min(left,1/60);game.update(step,x,y);left-=step;
   }
   renderer.draw(game);hud(game)
 }
 frame=requestAnimationFrame(loop)
}
function shotKey(kind){
 if(open||!game||game.state!=="run")return;
 Music.unlock();
 if(kind==="power")game.power();
 if(kind==="dash")game.dash(...movement());
 if(kind==="swap")roster()
}
function movePointer(e){
 if(!joy||joy.id!==e.pointerId)return;
 const dx=e.clientX-joy.x,dy=e.clientY-joy.y,mag=Math.hypot(dx,dy);
 const max=stick.clientWidth*.32;
 joy.dx=dx/Math.max(mag,max);joy.dy=dy/Math.max(mag,max);
 stick.firstElementChild.style.transform="translate("+joy.dx*max+"px,"+joy.dy*max+"px)";
}
play.addEventListener("pointerdown",e=>{
 if(e.target.closest("button")||e.button!==0||joy||open||!game)return;
 e.preventDefault();Music.unlock();
 const old=stick.getBoundingClientRect(),zone=$("controls").getBoundingClientRect();
 const onBase=Math.hypot(e.clientX-old.x-old.width/2,e.clientY-old.y-old.height/2)<old.width/2;
 let x=onBase?old.x+old.width/2:e.clientX,y=onBase?old.y+old.height/2:e.clientY;
 joy={id:e.pointerId,x,y,dx:0,dy:0};
 if(!onBase){
   stick.style.left=(x-old.width/2)+"px";stick.style.top=(y-zone.top-old.height/2)+"px";stick.style.bottom="auto"
 }
 stick.classList.add("moving");play.setPointerCapture(e.pointerId);movePointer(e)
});
play.addEventListener("pointermove",movePointer);
for(const type of ["pointerup","pointercancel","lostpointercapture"])play.addEventListener(type,e=>{if(joy?.id===e.pointerId)resetInputs()});
play.addEventListener("contextmenu",e=>e.preventDefault());
for(const id of ["dash","power"]){
 $(id).addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();shotKey(id)}});
 $(id).addEventListener("click",e=>{if(e.detail===0)shotKey(id)})
}
$("active").onclick=$("swap").onclick=roster;$("pause").onclick=pause;
$("help").onclick=help;
$("grid").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)choose(Number(b.dataset.i))});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.classList.contains("sound")){Music.toggle();syncSound()}
 if(b.classList.contains("full")){
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    promise?.catch(()=>{b.hidden=true})
 }
 if(b.dataset.act)act(b.dataset.act);
 if(b.dataset.perk!==undefined&&open==="perk"){game.perk(Number(b.dataset.perk));Music.fx("gain");close()}
});
document.addEventListener("fullscreenchange",syncSound);
window.addEventListener("keydown",e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.key.toLowerCase();
 if(session){
   if(k==="escape"){e.preventDefault();if(!e.repeat)finishFilm()}
   if(k===" "||k==="p"){e.preventDefault();if(!e.repeat)toggleFilm()}
   return
 }
 if(open){
   if(e.key==="Escape"&&!e.repeat){
     if(["help","film","pause","rules","reserve","confirm"].includes(open))close();
     else if(open==="scorecard"||open==="souvenir")after(game.state)
   }
   return
 }
 if(!game){
   if(k.startsWith("arrow")){
     e.preventDefault();const delta={arrowright:1,arrowleft:-1,arrowup:-4,arrowdown:4}[k];
     if(delta){choose((selected+delta+12)%12);$("grid").children[selected].focus({preventScroll:true})}
   }else if(k==="enter"&&(!document.activeElement.closest("button")||document.activeElement.closest("#grid"))){e.preventDefault();if(!e.repeat)debut()}
   return
 }
 if(["arrowright","arrowleft","arrowdown","arrowup","a","d","w","s","z","q","e","shift"," ","escape","p"].includes(k))e.preventDefault();
 if(e.repeat)return;
 held.add(k);
 if(k===" "||k==="shift"||k==="e")shotKey(k===" "?"power":k==="e"?"swap":"dash");
 if(k==="escape"||k==="p")pause()
});
window.addEventListener("keyup",e=>held.delete(e.key.toLowerCase()));
function lostFocus(){resetInputs();if(session)video.pause();if(game&&!open)pause()}
window.addEventListener("blur",lostFocus);
document.addEventListener("visibilitychange",()=>{if(document.hidden)lostFocus()});
const rescale=()=>{if(game){resetInputs();renderer.resize();renderer.draw(game)}};
window.addEventListener("resize",rescale);window.visualViewport?.addEventListener("resize",rescale);
function poster(){
  $("grid").innerHTML=Array.from({length:12},(_,i)=>pickHtml(i)).join("");
  $("motes").innerHTML=Array.from({length:24},(_,i)=>'<i style="--x:'+rand(0,98)+'%;--d:-'+rand(0,7)+'s;--t:'+rand(5,10)+'s;--c:'+["#fff846","#dfff24","#ff389f","#8ffff1"][i%4]+'"></i>').join("");
  syncSound();choose(0,true);setRecord()
}
function prepare(){
 $("go").disabled=true;$("go").textContent="Chargement…";
 loadArt().then(()=>{
  ready=true;$("go").disabled=false;$("go").onclick=debut;choose(selected,true)
 }).catch(e=>{
  console.error("Illustration manquante",e.message);
  $("go").disabled=false;$("go").textContent="Réessayer le chargement";$("go").onclick=prepare
 })
}
poster();prepare();
// Affiche locale créée seulement sur demande. Rien n’est transmis au réseau.
function souvenir(){
 const g=game,C=document.createElement("canvas"),w=C.width=1080,h=C.height=1512,c=C.getContext("2d");
 const text=(s,x,y,n,col,width=980,face="Bangers",align="center")=>{
    c.textAlign=align;c.textBaseline="middle";c.fillStyle=col;c.font=(face==="Bangers"?"400 ":"800 ")+n+"px "+face+",sans-serif";c.fillText(s,x,y,width)
 };
 const ink="#100b20",cream="#fff5cf",lime="#dbff2e",rose="#ff327e";
 const bg=c.createLinearGradient(0,500,w,h);bg.addColorStop(0,ink);bg.addColorStop(1,"#390e4e");c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.drawImage(pictures.cover,0,0,pictures.cover.width,535,0,0,w,460);
 const fade=c.createLinearGradient(0,383,0,462);fade.addColorStop(0,"#100b2000");fade.addColorStop(1,ink);c.fillStyle=fade;c.fillRect(0,383,w,83);
 c.save();c.translate(540,483);c.rotate(-.035);c.fillStyle=g.state==="won"?lime:rose;c.fillRect(-498,-47,996,94);
 text(g.state==="won"?"Le party est sauvé !":"Les onze y sont passés !",0,1,72,ink);c.restore();
 const best=g.team.reduce((a,b)=>a.frags>=b.frags?a:b);
 text(scoreLabel(g.score),364,673,189,cream,568);
 text("POINTS   /   NUIT "+g.round,358,798,49,rose,450,"Cond");
 const art=pictures.idle;
 c.drawImage(art,best.id%4*256,Math.floor(best.id/4)*256,256,256,655,529,324,324);
 for(const [i,k,v] of [[0,"ZOMBIES",g.kills],[1,"EN VIE",g.alive+"/11"],[2,"MEILLEURE SÉRIE",g.longest]]){
   const x=205+335*i;text(v,x,928,96,lime,275);text(k,x,1005,38,cream,290,"Cond")
 }
 c.fillStyle=rose;c.fillRect(52,1064,976,5);
 text("Meilleur chum",56,1146,68,cream,528,"Bangers","left");
 text(best.name+"  /  "+best.frags+" K.O.",1024,1146,75,lime,475,"Bangers","right");
 for(const [i,a] of g.team.entries()){
   const img=pictures.portraits,b=img.width/4,x=53+(i%6)*166,y=1220+Math.floor(i/6)*108;
   c.save();c.globalAlpha=a.hp>0?1:.42;c.drawImage(img,i%4*b+2,Math.floor(i/4)*b+2,b-4,b-4,x,y,77,77);c.restore();
   text(a.name,x+117,y+20,29,a.hp?cream:rose,66);text(a.frags,x+117,y+59,37,"white",60)
 }
 text("18+",944,1367,49,rose);
 text("LE TABLEAU DE CHASSE   /   "+g.zone.title.toUpperCase(),540,1471,35,"#e2c6fa",970,"Cond");
 const back=btn("back","Retour");
 let uri;
 try{uri=C.toDataURL("image/png")}catch{}
 show("souvenir",'<h2 id="mt">Ta carte de score</h2><div id="ticket"></div><div class="menuRow">'+back+(uri?'<a download="Party-'+g.score+'.png" id="saveCard" class="secondary">Enregistrer</a>':'')+'</div><p class="tip">'+(uri?"Sur téléphone, tu peux aussi garder le doigt sur la carte pour la sauvegarder.":"Fais une capture d’écran pour garder ta carte.")+'</p>');
 if(uri){
   const img=new Image();img.alt="Carte de score de la gang";img.src=uri;
   $("ticket").append(img);$("saveCard").href=uri
 }else $("ticket").append(C)
}
