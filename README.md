# La revanche des zombies partouzeurs II

**[Jouer dans le navigateur](https://kcote84.github.io/zombies-partouzeurs-2/)** · Survie en solo · Téléphone, tablette et ordinateur · 18+

Onze chums ont loué un chalet. La seule règle était de ne pas organiser de partouze dans le spa. Ils ont tenu douze minutes.

À la première partie, « Partir le party » lance une intro de 14 secondes avant le combat. « Passer » ou Échap envoie directement ton chum au chalet. « Intro » sur l’affiche permet de revoir le film sans démarrer de partie. La vidéo respecte le réglage du son et se met en pause si tu changes d’onglet. Si la réduction des animations est activée sur ton appareil, seul le bouton « Intro » lance le film.

<p align="center"><img src="art/affiche.jpg" alt="Un zombie en chemise hawaïenne lève sa bière devant le chalet" width="440"></p>

## Comment survivre

Choisis ton premier chum. Les canettes partent automatiquement vers le zombie le plus proche à portée. Évite la horde et les zones rouges. Quand tu atteins le nombre de victimes demandé, le boss arrive. Débarrasse-toi de lui pour changer de décor.

| Action | Téléphone | Clavier |
| --- | --- | --- |
| Se déplacer | Glisse le doigt sur la piste | Flèches, WASD ou ZQSD |
| Utiliser le pouvoir | Pouvoir | Espace |
| Esquiver | Esquive | Maj |
| Changer de chum | Relève ou portrait en haut à gauche | E |
| Faire une pause | Bouton en haut à droite | P ou Échap |

Une poutine redonne de la vie, une capote rend invincible pendant cinq secondes et une bière accélère le retour des pouvoirs. Les chums en réserve gardent leurs points de vie et rechargent leur pouvoir. Si le chum actif meurt, la relève arrive automatiquement. La partie finit quand les onze sont morts.

## La gang

| Chum | Pouvoir |
| --- | --- |
| FX | Un rot qui soigne et repousse les morts. |
| Alex | Ses connaissances révèlent les points faibles. La gang fait des dégâts triples. |
| Chat | Ses deux fils déjà adultes et barbus viennent prêter main-forte. |
| PY | Son nuage de weed ralentit et empoisonne les zombies. |
| Lucky | Ses baguettes lancent une rafale de coups de batterie. |
| Stevo | Quatre accords de guitare frappent la horde. |
| JP | Un discours politique monte les morts les uns contre les autres. |
| Lexis | Trois madriers en rotation tiennent les zombies à distance. |
| Sim | Un code de triche fige les adversaires et triple la cadence. |
| Lad | Trois radis poussent et défendent la piste. |
| Kev | Cinq push-ups. À chaque descente, le plancher fend et une onde de choc repousse les zombies. Kev est invincible pendant la série. |

## Les nuits suivantes

Entre deux boss, choisis un bonus pour la gang. Après le quatrième, « Une autre nuit ! » te ramène au chalet avec les survivants et les bonus que tu as gagnés. Les morts restent morts. La carte de score se sauvegarde en PNG depuis le bilan.

À chaque nouvelle nuit, il faut éliminer six zombies de plus dans chaque décor avant le boss. Les ennemis et les boss se déplacent plus vite et gagnent 36 % de leurs points de vie de base. Le rythme d’arrivée des vagues ordinaires augmente jusqu’à une vague toutes les 0,45 seconde.

| Zombies à éliminer avant le boss | Nuit 1 | Nuit 2 | Nuit 3 |
| --- | ---: | ---: | ---: |
| Le chalet | 18 | 24 | 30 |
| Le spa louche | 26 | 32 | 38 |
| La serre à PY | 32 | 38 | 44 |
| Le dernier call | 40 | 46 | 52 |

## Fichiers

Le jeu tourne avec HTML, Canvas 2D, JavaScript et Web Audio. La racine du dépôt est directement utilisable sur un hébergement statique. Les graphismes et les polices sont inclus.

- Pour un essai local, lance `python -m http.server 8080 --bind 127.0.0.1` dans le dossier puis ouvre [le jeu local](http://127.0.0.1:8080/).
- Pour créer un HTML autonome avec les médias intégrés, exécute `node assembler.cjs`. Le fichier produit porte le nom `Zombies-Partouzeurs-II.html`.
- Pour tester les règles de combat, exécute `node verification.cjs`. Aucun module npm n’est requis.

Le jeu conserve le record, le réglage du son et la préférence de lecture de l’intro dans le navigateur. Aucun compte, aucun classement distant. Les cartes de score sont produites localement.

Sur le site, la vidéo est chargée uniquement à la lecture. L’écran détermine le cadrage [portrait](films/portrait.mp4) ou [paysage](films/paysage.mp4). La version HTML autonome inclut les deux fichiers. Si ton navigateur ne lit pas les vidéos intégrées au fichier HTML, la partie démarre quand même. Pour garder l’intro hors ligne sur ces navigateurs, décompresse le dépôt complet et ouvre `index.html` en conservant le dossier `films` à côté.

Comédie d’horreur fictive pour adultes, avec vulgarité, allusions sexuelles, alcool, cannabis et violence de bande dessinée. Les personnages sont des caricatures fictives. Illustrations originales générées avec ImageGen, musique et effets synthétisés dans le navigateur. Les polices Bangers, Barlow et Barlow Condensed sont fournies avec leurs licences SIL Open Font License dans [fonts](fonts/).
