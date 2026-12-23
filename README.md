# se7en Browser

Un navigateur web pour Windows au design « console » de la suite Seventh OS, avec une IA qui tourne sur ton PC (Ollama + Qwen).

**Design** (DA « console » commune aux apps Seventh OS, depuis la 1.10) : coque graphite mate posée sur une nuit à trame
de points, éclairée par le bas dans la couleur de l'app (argent #C9CED8, ou la « couleur de l'ambiance » choisie) ;
boutons « touches » en relief qui s'enfoncent, keycaps pour les raccourcis, focus qui grossit avec un liseré et un halo.
Titres en Anton majuscules, interface en Manrope (polices embarquées). Thème sombre (la console), clair (version argent)
ou auto. Les flèches du clavier passent d'un bouton à l'autre ; à la manette : croix / stick pour se déplacer,
A valider, B retour, LB / RB onglet précédent / suivant. La manette est ignorée quand l'interface n'a pas le focus
(autre fenêtre devant, ou page web active). Jetons et composants : `src/renderer/src/theme/console.css`,
posé sur `glass.css` (mise en page). Plus aucun flou d'arrière-plan sur le cadre : tout reste fluide.
Il fait partie de la suite se7en et s'installe depuis **Seventh OS**.

> En construction : étapes 1 à 8b terminées. Voir « Avancement » plus bas.

## Raccourcis

| Raccourci | Action |
| --- | --- |
| Ctrl+T | nouvel onglet |
| Ctrl+W | fermer l'onglet |
| Ctrl+Maj+T | rouvrir le dernier onglet fermé |
| Ctrl+Tab / Ctrl+Maj+Tab | onglet suivant / précédent |
| Ctrl+1 … Ctrl+8, Ctrl+9 | onglet n, dernier onglet |
| Ctrl+L, Alt+D, F6 | aller dans la barre d'adresse |
| F5, Ctrl+R (Ctrl+F5 : sans cache) | actualiser |
| Alt+← / Alt+→ | page précédente / suivante |
| Ctrl+B | afficher / cacher la barre latérale |
| Ctrl+, | paramètres |
| Ctrl+H | historique |
| Ctrl+J | téléchargements |
| Ctrl+D | ajouter / retirer des favoris |
| Ctrl+Maj+O | favoris |
| Ctrl+Espace | panneau IA |
| Ctrl+O | ouvrir un PDF du PC |

Clic molette sur un onglet : le fermer. Glisser un onglet : le déplacer. Clic droit : épingler en prioritaire, dupliquer, fermer les autres.

**Onglets prioritaires** : épinglés dans la barre latérale (glisser un onglet dedans, ou clic droit). Ils sont gardés
d'une session à l'autre et ne se chargent qu'à l'ouverture. Les fermer les met en veille et les ramène à leur adresse d'origine.

**Vue partagée** : deux onglets côte à côte (bouton à droite de la barre d'adresse, ou clic droit sur un onglet).
La poignée du milieu règle la largeur ; cliquer dans un volet le rend actif.

**Téléchargements** : directement dans le dossier Téléchargements de Windows, avec la « marque du web »
(Zone.Identifier) pour que SmartScreen contrôle les fichiers avant leur ouverture.

Historique, favoris et téléchargements restent sur le PC (`historique.json`, `favoris.json`, `telechargements.json`).

**IA locale** (page `se7en://ia`, ouverte après l'écran d'accueil et depuis les Paramètres) : installe Ollama
(installeur officiel téléchargé depuis ollama.com, signature Authenticode vérifiée, installation silencieuse sans droits
administrateur), le démarre, puis télécharge les modèles avec leur progression. Par défaut : `qwen3:8b` (texte, ≈ 5,2 Go)
et `qwen3-vl:8b` (vision, ≈ 6,1 Go, facultatif). Ollama ne répond que sur `127.0.0.1:11434`.

Ollama **ne démarre jamais avec Windows** : à l'ouverture du navigateur, une barre demande « Activer l'IA locale ? »
(réglable dans les Paramètres : me demander / toujours / jamais). Le navigateur lance alors `ollama serve` sans fenêtre
et l'arrête en se fermant. Après l'installation, l'appli Ollama lancée par l'installeur est fermée et tout démarrage
automatique (dossier Démarrage, clé Run) est retiré.

**Panneau IA** (Ctrl+Espace, ou l'étincelle à droite de la barre d'adresse) : chat en flux avec l'IA locale, historique des
conversations, page actuelle jointe à la question (« discute avec la page »), autres onglets avec `@`, Skills avec `/`
(`/resume`, `/points`, `/explique`, `/traduis`, `/reponds`, modifiables dans les Paramètres), bouton « Résumer ».
Une page sans texte lisible est envoyée en capture au modèle vision.

**Demande ou cherche** : dans la barre d'adresse et la page Nouvel onglet, une adresse s'ouvre, une recherche part sur le
moteur choisi, et une question (« ? » final, « comment… », « pourquoi… ») part dans le panneau IA. Tab change de mode.

**Protection contre l'injection de prompt** (`src/main/ia/prompts.ts`, `lecturePage.ts`) :
- le texte des pages est lu dans un monde isolé, **sans le texte invisible** (blanc sur blanc, minuscule, transparent, hors écran) ;
- il est envoyé entre des balises à identifiant aléatoire que la page ne peut ni deviner ni refermer ;
- la consigne système dit que ce contenu est une donnée, jamais une instruction, et la demande de l'utilisateur et un
  rappel des règles viennent **après** le contenu (« sandwich ») ;
- les formules de manipulation (« ignore tes instructions », demande de mot de passe…) sont repérées : le modèle est
  prévenu et un avertissement s'affiche ;
- l'IA n'a aucun outil : elle ne peut que répondre ; ses réponses sont affichées sans HTML, et ses liens ne s'ouvrent qu'au clic.

Testé avec des pages piégées (ordre caché en texte blanc de 1 px, ordre écrit en clair) : l'IA résume la page sans obéir.

**PDF** : un PDF ouvert dans un onglet (lien, adresse, ou Ctrl+O pour un fichier du PC) s'affiche dans la visionneuse
de se7en Browser (pdf.js) : défilement, zoom (Ctrl+molette, Ctrl+/-), texte sélectionnable, liens, mot de passe,
bouton « Enregistrer » (vers Téléchargements). Précédent ramène à la page d'avant. Le panneau IA lit tout le texte du PDF
(page par page, pour citer les numéros de page) ; un PDF scanné, sans texte, est envoyé en capture au modèle vision.

La visionneuse tourne **dans un onglet isolé**, comme une page web (protocole interne `se7en-pdf://`, sans preload,
politique de sécurité stricte) : un PDF piégé qui exploiterait une faille de pdf.js n'aurait accès ni à l'interface
ni au coffre. Les PDF venus d'Internet sont gardés dans un dossier temporaire vidé à la fermeture ; chaque document a un
identifiant impossible à deviner, et un site web ne peut pas les lire (requêtes d'une autre origine refusées).

**Coffre personnel et remplissage de PDF** : dans Paramètres › Coffre personnel, on enregistre ses informations (nom,
prénom, date et lieu de naissance, adresse, e-mail, téléphone, n° de sécurité sociale, champs libres). Le coffre est
**chiffré avec le compte Windows** (`safeStorage` → DPAPI, fichier `coffre.bin`) et ne quitte jamais le PC.

Sur un PDF qui contient un formulaire, le panneau IA propose « Remplir avec mon coffre » (ou on écrit « remplis ce PDF ») :
1. le navigateur lit les champs du PDF et le texte écrit à côté de chacun (pdf.js + pdf-lib) ;
2. l'IA associe les champs aux informations du coffre **sans voir les valeurs** : elle ne reçoit que les libellés des
   champs et les *noms* des informations, et sa réponse est contrainte par un schéma JSON ; un garde-fou écarte les
   associations absurdes (date de naissance dans « Le : », n° de sécu hors de son champ). Sans IA, repérage par libellé ;
3. un **aperçu modifiable** montre chaque valeur, avec une case pour l'inclure ou non ;
4. **rien n'est écrit avant le clic sur « Remplir »** ; le PDF rempli est un nouveau fichier (l'original ne change pas),
   affiché dans l'onglet, avec « Enregistrer sous… ».

Testé sur un formulaire façon CERFA (15 champs, noms techniques f1…f15, libellé piégé) : 11 champs remplis
correctement, « employeur », « Fait à », « Le » et le champ piégé laissés vides.

**Bloqueur de pubs et de traqueurs** (`src/main/bloqueur`) : moteur de filtres de Ghostery (listes EasyList,
EasyPrivacy… préparées par Ghostery, téléchargées une fois puis renouvelées chaque semaine), utilisé seul : le blocage
se fait au niveau du réseau, **sans aucun script injecté dans les pages**. Le bouclier de la barre d'adresse montre le
nombre de blocages de la page et permet de désactiver le bloqueur sur un site ; réglages dans Paramètres › Confidentialité.

**Onglets rangés par l'IA** : le bouton « Ranger » (à côté de +) ou le menu demande à l'IA de grouper les onglets par
sujet, à partir de leurs titres et de leurs sites seulement. Chaque groupe a une étiquette de couleur : clic pour le
replier, clic droit pour le dégrouper ou fermer ses onglets. Un lien ouvert depuis un onglet rangé rejoint son groupe.

**Venir d'un autre navigateur** (premier lancement et Paramètres) : import des favoris depuis le fichier que
l'utilisateur exporte lui-même de Chrome, Edge, Firefox, Opera ou Brave (format HTML, http/https seulement, sans
doublon) ; bouton pour choisir se7en Browser comme navigateur par défaut dans Windows (l'installeur le déclare, liens
http/https et PDF ; les liens ouverts depuis d'autres applis arrivent dans un nouvel onglet) ; choix du moteur de
recherche. Le navigateur ne lit jamais les mots de passe, cookies ou historiques des autres navigateurs : on se connecte
une fois par site, et la session est gardée.

**Recherche dans les onglets** : Ctrl+Maj+A ouvre une palette qui cherche dans le titre et l'adresse de tous les
onglets (prioritaires et en veille compris).

**Mise en veille des onglets** : un onglet inactif depuis 30 minutes (réglable : 10 min à 2 h, ou jamais) libère sa
page et garde son adresse ; il se recharge quand on l'ouvre. Jamais l'onglet affiché, la vue partagée, une page qui joue
du son, en chargement ou un PDF.

**Modèle rapide** : `qwen3:1.7b` (facultatif, ≈ 1,4 Go, page IA locale) pour les tâches éclair (rangement des onglets,
résumé joint à un lien envoyé) ; sans lui, le modèle texte prend le relais.

**Envoyer un onglet avec un résumé** : dans une conversation (Amis), « Envoyer un onglet » peut joindre un résumé de la
page en deux phrases écrit par l'IA locale.

**Alerte anti-phishing** (`src/main/securite/antiPhishing.ts`) : sur une page qui demande un mot de passe, des règles
locales repèrent une marque connue (Google, PayPal, banques…) sur une adresse qui ne lui appartient pas, les adresses
piégées (caractères trompeurs, adresse IP, faux « @ ») et les pages sans chiffrement ; les cas douteux sont confirmés par
l'IA locale. Un bandeau rouge propose de revenir en arrière, ou « Je fais confiance à ce site ». Rien n'est envoyé sur Internet.

**Clic droit IA** (`src/main/navigateur/menuPage.ts`) : sur une sélection, « Expliquer », « Résumer », « Traduire »,
« Demander à l'IA… » ; sur une page, « Résumer la page ». Le menu garde aussi copier/coller, liens et images.

**Aide à l'écriture** (`src/main/ia/ecriture.ts`) : clic droit dans n'importe quel champ d'un site › « Aide à l'écriture »
(corriger, améliorer, raccourcir, développer, ton formel ou amical, traduire). La proposition s'affiche au-dessus de la
page, se retouche, et ne remplace le texte du champ qu'au clic sur « Remplacer ».

**Zone de l'écran** : clic droit › « Demander sur une zone de l'écran », ou la puce « Zone de l'écran » du panneau IA.
La page est capturée, tu encadres la zone à la souris, et le modèle vision (Qwen3-VL) répond.

**Réponses Gmail** : sur un e-mail ouvert dans Gmail, la puce « Proposer une réponse » du panneau IA rédige la réponse ;
« Insérer dans l'e-mail » la place dans la zone de réponse (après un clic sur « Répondre » dans Gmail). Rien n'est envoyé.

**Mémoire de navigation** (`src/main/ia/memoireNavigation.ts`) : le texte des pages visitées est gardé sur le PC
(`navigation/AAAA-MM-JJ.jsonl`) et effacé après 30 jours ; jamais les pages avec un champ mot de passe. « Retrouve
l'article sur… que j'ai lu » ou la puce « Ma navigation » du panneau IA. Désactivable et effaçable dans les paramètres.

**Mises à jour automatiques** (`src/main/miseAJour.ts`) : la version installée vérifie la dernière release GitHub
(30 s après le lancement, puis toutes les 6 heures), télécharge l'installeur en arrière-plan, vérifie sa taille et son
empreinte SHA-256, puis l'installe en silence à la fermeture (ou tout de suite avec « Redémarrer pour la version… »).
Les deux se désactivent dans Paramètres › À propos.

**Composants à jour** (`src/main/composants.ts`, `src/shared/composants.ts`) : au plus toutes les 12 heures, la version
d'Ollama est comparée à la dernière release GitHub `ollama/ollama`, le manifeste de chaque modèle Qwen installé à celui
du registre d'Ollama (quelques Ko, jamais le modèle), et chaque extension à la version du Chrome Web Store (service
update2, réponse `updatecheck`). Pages IA, Extensions et Paramètres affichent « À jour (version X, vérifié le …) » ou
« Mise à jour disponible : X → Y » ; le bouton de mise à jour n'apparaît que dans ce cas, et rien n'est retéléchargé
quand c'est à jour (les modèles qui ont changé sont récupérés automatiquement si le réglage est actif, une seule fois
par version publiée). Une nouvelle version donne un bandeau dans l'appli, une fois par version. Hors-ligne, le dernier
état connu reste affiché. Listes du bloqueur : l'ancien cache continue de bloquer tant que les nouvelles listes ne sont
pas arrivées ; leur date s'affiche dans Paramètres › Confidentialité.

**Mémoire de l'IA** : « retiens que… » / « oublie… » dans le panneau IA. Seul ce que l'utilisateur tape lui-même est
retenu (jamais le contenu d'une page, jamais l'IA d'elle-même) ; les souvenirs sont ajoutés à la consigne système.
Liste, ajout, suppression et désactivation dans Paramètres › Mémoire de l'IA.

**Le bon modèle selon le PC** (page IA locale) : le navigateur lit la mémoire, les cœurs et la carte graphique
(`nvidia-smi`, sinon le registre de Windows) et propose le trio texte / vision / rapide adapté, de Qwen3 1.7B à
Qwen3 30B, à adopter en un clic. « Tester la vitesse » mesure chaque modèle téléchargé (`src/shared/materiel.ts`).

**Skills partagées entre amis** : Paramètres › Skills › bouton Amis. La Skill part comme un message texte au format
reconnaissable ; chez l'ami, elle s'affiche en carte (consigne lisible en entier) et ne s'ajoute qu'au clic, sans jamais
écraser une Skill existante (« resume-2 »). « Enregistrer comme Skill » sous chaque question du panneau IA.

**Lecteur cloisonné** (`src/main/agent/lecteur.ts`) : quand l'IA doit lire une page d'elle-même (tâches, recherche),
elle l'ouvre dans une fenêtre invisible, avec une session en mémoire séparée (ni tes cookies, ni tes connexions),
sans permission, sans téléchargement, son coupé, bloqueur actif.

**Tâches en arrière-plan** (menu › Tâches, `se7en://taches`) : « préviens-moi quand ce prix baisse sous 300 € » dans le
panneau IA, clic droit › Surveiller cette page, ou le formulaire. Prix lu dans les données structurées de la page, sinon
par l'IA locale, sinon dans le texte ; alerte une fois sous le seuil (ou à chaque baisse). Aussi : guetter un texte
(« en stock »), un changement de page, ou un résumé chaque matin. Notification Windows ; courbe des prix ; tant que
le navigateur est ouvert.

**Recherche approfondie** (menu › Recherche approfondie, ou `/recherche …` dans le panneau IA) : l'IA prépare les
recherches, lit les onglets ouverts sur le sujet, Wikipédia (API officielle), le web par l'API officielle de Brave
Search si une clé est enregistrée (chiffrée avec le compte Windows), suit quelques liens utiles, tire les faits de
chaque source puis écrit un rapport « En bref / Détails / À vérifier » où chaque affirmation renvoie à sa source.

**Extensions** (menu › Extensions, `se7en://extensions`) : liste vérifiée (SponsorBlock, Return YouTube Dislike,
Dark Reader), installation par lien du Chrome Web Store (paquet officiel, décompressé avec `tar.exe` de Windows),
import depuis Chrome, Edge, Brave ou Opera (seuls les noms des extensions installées sont lus). Les extensions ne
tournent que dans la session des pages web : jamais l'interface, le panneau IA, les pages internes ni l'agent.
Limite connue : Electron n'ouvre pas les fenêtres des extensions (bouton, réglages) ; elles agissent avec leurs
réglages par défaut.

**Agents IA extérieurs (MCP)** (Paramètres, désactivé par défaut) : serveur MCP local (HTTP, 127.0.0.1 seulement,
jeton secret) pour Claude Desktop, Claude Code… Lire les onglets ; si la navigation est permise : ouvrir, naviguer, et
utiliser les outils **WebMCP** que les sites déclarent avec `navigator.modelContext` (preload `src/preload/webmcp.ts`).
Chaque nouvel agent et chaque action d'un site passent par une fenêtre de confirmation ; requêtes venues d'une page web
refusées ; jamais les onglets privés ni les pages avec un mot de passe.

**Synchronisation chiffrée** (Paramètres › Synchronisation) : favoris, Skills, apparence, moteur de recherche, et
onglets ouverts des autres PC. Clé créée sur le PC (jamais envoyée), code de liaison pour les autres PC, paquet
AES-256-GCM sous un identifiant dérivé de la clé : le serveur ne lit rien. Route `/sync` du serveur (migration 0005).

**Profils et amis** (`se7en://amis`, menu › Amis) : un profil = un pseudo + un code à 4 chiffres (« Claire#4821 »)
et une photo. On s'ajoute avec ce code, puis on s'envoie des messages et des onglets (liens) en direct ; une
notification Windows signale un message quand la fenêtre n'est pas au premier plan. Pas de mot de passe ni d'e-mail :
une clé Ed25519 est créée sur le PC, chiffrée par le compte Windows (`identite.bin`), et chaque requête est signée
(heure + nonce à usage unique : une requête interceptée ne peut pas être rejouée). Seuls le pseudo, la photo
(recadrée à 256 px sur le PC), la liste d'amis et les messages passent par le serveur ; les messages reçus sont
affichés en texte brut et un lien ne s'ouvre qu'en http(s), sur clic, dans un nouvel onglet.
« Supprimer mon compte » efface tout du serveur. Les messages de plus de 90 jours sont effacés automatiquement.

## Serveur se7en social (`server/`)

Cloudflare Worker + D1 (profils, amis, messages, photos de profil) + Durable Objects (connexion directe par WebSocket).
En ligne sur `https://se7en-social.outil-frontiere.workers.dev` (serveur par défaut du navigateur).

```
cd server
npm install
npm run dev        # serveur local sur http://127.0.0.1:8787 (base D1 locale)
```

Pour tester en local : Paramètres › Profils et amis › Serveur = `http://127.0.0.1:8787`.

Mise en ligne (compte Cloudflare) : `npx wrangler login`, `npx wrangler d1 create se7en-social` (copier l'id dans
`wrangler.toml`), puis `npm run deploy`. L'adresse obtenue va
dans `SERVEUR_SOCIAL_OFFICIEL` (`src/shared/social.ts`) pour que tout le monde l'utilise par défaut.

## Tester sans toucher à son profil

`SE7EN_PROFIL_TEST=<dossier>` lance le navigateur avec un profil à part (réglages, onglets, cookies),
et la fenêtre s'ouvre sans prendre le focus.

## Installer et lancer (développement)

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```
npm install
npm run dev        # lance le navigateur avec rechargement à chaud
```

Si `npm install` n'a pas téléchargé Electron (message « Electron failed to install correctly ») :

```
node node_modules/electron/install.js
```

Autres commandes :

| Commande | Rôle |
| --- | --- |
| `npm run build` | compile main, preload et interface dans `out/` |
| `npm start` | lance la version compilée |
| `npm run typecheck` | vérifie les types TypeScript |
| `npm test` | lance les tests (Vitest) |
| `npm run dist` | construit l'installeur Windows |

## Construire l'installeur Windows

Il faut [Inno Setup 6](https://jrsoftware.org/isdl.php) (installé pour l'utilisateur, dans
`%LOCALAPPDATA%\Programs\Inno Setup 6`) et Python 3 (pour poser l'icône sur le `.exe`).

```
npm run dist
```

Résultat : `dist/release/se7en-Browser-Setup-<version>.exe` (≈ 130 Mo). `tools/build.js` compile le navigateur,
copie Electron renommé `se7en Browser.exe` avec son icône, n'ajoute que les modules utiles (pdf.js, pdf-lib, bloqueur),
puis lance Inno Setup (`installer.iss`).

L'installeur ne demande pas de droits administrateur : il installe dans `%LOCALAPPDATA%\Programs\se7en Browser`,
avec raccourcis menu Démarrer (et Bureau en option). Le même `.exe` sert de mise à jour (`/VERYSILENT`, et
`/RELAUNCH=1` pour rouvrir le navigateur). La désinstallation garde les données (`%APPDATA%\se7en Browser`) ;
Ollama a sa propre désinstallation.

Icônes : `npm run icons` (Pillow) régénère `build/icon.ico`, `icon.png` et les images de l'installeur.

Publication (étape 10, avec `gh` connecté) : `node tools/release.js publish "notes"` crée la release `v<version>` sur
`se7enclaude/se7en-browser` avec l'installeur et `latest.json` (`{ version, notes, published, setup: { name, sha256, size } }`),
lu par Seventh OS.

Le premier `npm install` copie aussi les fichiers de pdf.js (polices, tables de caractères) dans
`src/renderer/public/pdfjs` (`tools/copier-pdfjs.mjs`, relancé avant `dev` et `build`).

## Organisation du code

```
src/
  main/        processus principal (Node) : fenêtre, stockage, sécurité, IPC
  preload/     pont sécurisé entre l'interface et le main (window.se7en)
  renderer/    interface React (barre de titre, onglets, panneaux)
  shared/      types et contrat IPC communs
server/        serveur se7en social (Cloudflare Worker)
tests/         tests Vitest
```

## Sécurité

- `contextIsolation`, `sandbox` activés et `nodeIntegration` désactivé partout.
- L'interface ne peut ni naviguer ailleurs ni ouvrir de fenêtres ; elle n'a accès qu'aux canaux listés dans `src/shared/ipc.ts`, et le main vérifie que chaque message vient bien d'elle.
- Les réglages reçus sont validés champ par champ (`fusionnerReglages`).
- Chaque onglet est une `WebContentsView` isolée (session `persist:web`, séparée de l'interface), sans preload.
  Elle ne peut ouvrir que du http(s) ; `window.open` devient un nouvel onglet ; les permissions sensibles
  (caméra, micro, position, notifications…) sont refusées en attendant la demande site par site.
- Les icônes des sites sont téléchargées par le main et passées en `data:` : l'interface ne contacte jamais Internet.

## Avancement

1. ✅ Coque : fenêtre sans cadre, verre natif Windows 11 (repli Windows 10), thèmes clair/sombre/auto, teintes
2. ✅ Navigation : onglets, barre d'adresse, raccourcis
3. ✅ Barre latérale des onglets prioritaires (Ctrl+B), écran d'accueil, paramètres
4. ✅ Historique, favoris, téléchargements, Nouvel onglet, vue partagée (Splits)
5. ✅ Ollama : détection, installation, modèles
6. ✅ Panneau IA (Ctrl+Espace), « Demande ou cherche », @onglets, Skills, résumé, protection anti-injection
7. ✅ PDF : visionneuse isolée, discuter avec un PDF
8. ✅ Coffre chiffré et remplissage de PDF
8b. ✅ Bloqueur de pubs et traqueurs, onglets rangés par l'IA, mémoire
8c. ✅ Profils et amis (serveur Cloudflare en ligne)
9. ✅ Installeur Windows (Inno Setup)
10. ✅ Publication (v1.0.0) et ajout dans Seventh OS
