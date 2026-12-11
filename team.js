"use strict";
// La position de chaque chum correspond à sa case dans les deux planches.
const CREW = [
  ["FX","Cale ta bière","Un rot repousse la horde. Tu récupères 30 PV.","J’ai roté si fort que le voisin a changé son testament.","#ffbf26",14],
  ["Alex","Connaissances","Il repère les points faibles. La gang frappe trois fois plus fort pendant 7 s.","Un zombie, c’est 70 % d’eau pis 30 % de mauvaises décisions.","#55faff",15],
  ["Chat","Faire des enfants","Deux fils déjà adultes et barbus débarquent pour te couvrir pendant 10 s.","Y’ont 34 ans pis ils sont encore sur mon forfait cellulaire.","#ff6cb5",18],
  ["PY","Fume un bat","Un nuage de weed ralentit et empoisonne les morts pendant 8 s.","Y viennent-tu nous bouffer ou se chercher des Doritos ?","#aafa18",16],
  ["Lucky","Coup de baguette","Son roulement de batterie frappe les zombies en rafale et les étourdit.","Un, deux, trois, quatre… dans vos dents, tabarnak !","#ffac2c",13],
  ["Stevo","Solo de guitare","Quatre accords crèvent les tympans de toute la horde.","Celle-là, c’est pour le cave qui crie « Wonderwall » !","#d99aff",16],
  ["JP","Discours politique","Les zombies se tapent dessus pendant 7 s. Les boss s’endorment un peu.","Je m’engage à baisser le taux de mortalité à 100 %.","#61deff",18],
  ["Lexis","Menuiserie","Trois madriers tournent autour de toi et bloquent les crachats pendant 9 s.","C’est pas d’équerre, mais c’est en crisse de bois.","#ff8750",16],
  ["Sim","Jeux vidéo","Code de triche ! Le temps gèle et ta cadence triple pendant 5 s.","J’ai mis ça à facile. T’as pu d’excuse, mon grand.","#d295ff",17],
  ["Lad","Pousse tes légumes","Trois radis en tabarnak s’enracinent et canardent les zombies pendant 11 s.","C’est bio, local, pis ça rentre par le cul.","#96ff51",18],
  ["Kev","Push-up","Cinq push-ups, cinq séismes. Tu es invincible pendant la série.","Le chalet est sur pieux. Le plancher, lui, capote.","#ff7844",15]
].map(([name,skill,info,quip,color,cool],id)=>({name,skill,info,quip,color,cool,id}));
const STAGES=[
  {map:"arena",title:"Le chalet",goal:18,boss:"Gros Buck",intro:"Une seule règle de location. Pas de partouze dans le spa. La gang a tenu 12 minutes.",taunt:"Qui a pissé dans mon fût ? Ça goûte la bière légère !",exit:"Le fût est vide. Le spa est plein. Y’a juste personne qui sait plein de quoi.",color:"#ffe343"},
  {map:"spa",title:"Le spa louche",goal:26,boss:"Ginette Point G",intro:"Les jets sont éteints depuis hier. Ça bouillonne encore, câlisse.",taunt:"Le premier qui me parle de chlore, j’y arrache le filtre !",exit:"Le spa est enfin propre. L’inspecteur a quand même demandé de brûler le chalet.",color:"#ff6cbd"},
  {map:"serre",title:"La serre à PY",goal:32,boss:"Bob Marécage",intro:"Du pot bio fertilisé au compost humain. Les plants ont des dents.",taunt:"Mange pas les brownies ! Y’a mon beau-frère dedans.",exit:"La fumée se dissipe. Le DJ a branché la génératrice sur les câbles du défibrillateur.",color:"#baff3d"},
  {map:"final",title:"Le dernier call",goal:40,boss:"DJ Rigor Mortis",intro:"Ça fait trois jours qu’il dit « une dernière toune ». Arrête le DJ avant le lever du soleil.",taunt:"JUSTE UNE AUTRE ! Après ça, j’vous remets du country.",exit:"Le voisin se plaint enfin du silence. Le proprio garde le dépôt pour le vieux condom dans le grille-pain.",color:"#ff935d"}
];
const PERKS=[
  ["Grosse canette","Tes canettes font 40 % plus mal.","#ffce29"],
  ["Café de trucker","La gang lance ses canettes 30 % plus vite.","#41efff"],
  ["Poutine extra sauce","Chaque survivant récupère 45 PV et gagne 20 PV max.","#f870b8"],
  ["Deux pour un","Une deuxième canette part en biais à chaque lancer.","#b3ff28"],
  ["Retour de brosse","Les pouvoirs se rechargent 30 % plus vite.","#b495ff"],
  ["Semelles de feu","Tu cours 18 % plus vite. L’esquive recharge deux fois plus vite.","#ff9b44"]
];
const BARKS=[
  "Le DJ a mis du slow. Là, ça frotte.",
  "J’ai trouvé le dentier. Il court après moi !",
  "Ça va prendre plus qu’un ostie de Swiffer.",
  "Le sang, c’est-tu couvert par le dépôt ?",
  "Y’en a un qui m’a mordu le cul. C’était-tu un zombie ?",
  "Qui a mis « événement public » sur l’invitation ?",
  "Ta mère demande si on dort ici.",
  "La seule affaire raide icitte, c’est les morts.",
  "On devait jouer aux cartes, câlisse.",
  "Une minute de silence pour le foie de tout le monde."
];
const DEATHS=[
  "a fini dans le bac brun.",
  "s’est fait manger. Pas comme prévu.",
  "a quitté la conversation.",
  "a perdu son combat contre le buffet.",
  "est officiellement moins frais que le spa.",
  "a donné son corps à l’apéro.",
  "a pris une dernière pour la route."
];
