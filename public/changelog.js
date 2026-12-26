/* Numéro de version et historique : à mettre à jour à chaque publication */
const APP_VERSION = "2.25.0";
const CHANGELOG = [
  { v:"2.25.0", d:"26/12/2026", t:"Tirage au sort : un vrai suspense", n:["Les visages tournent en grand carrousel, devant puis derrière la boîte, de plus en plus vite, avant d'y plonger un par un","Le plateau s'assombrit, la boîte tremble trois fois au rythme d'un cœur, puis elle s'ouvre","Bruitage fait exprès, calé sur l'image : clacs qui accélèrent, souffle, plongeons, battements de cœur, roulement et explosion. La musique se fait discrète pendant le tirage"] },
  { v:"2.24.0", d:"26/12/2026", t:"Case DÉFI : un invité tiré au sort affronte la personne fêtée", n:["Nouvelle case DÉFI en anniversaire et EVG : tous les visages tournent autour d'une boîte, elle s'ouvre et un invité en sort. Il choisit un mini-jeu et affronte la personne fêtée, qui joue sur son iPad ou son téléphone","Bouton « Défi surprise » pour l'animateur. « Défi buzzer » disparaît de l'écran de la personne fêtée","Après chaque réponse ou gage : les points gagnés ou perdus en grand (+3, +2 ou −1). Plus de bruitages : bonne réponse, buzzer d'erreur, tic à chaque vote","Joker : l'animateur voit et choisit tout avant d'envoyer. Nouveau joker piégé (points en moins avec une excuse bidon) et 10 gages collectifs au choix, ou le tien","Musique : les effets rapides (slow, chenille, suspense…) et les titres demandés sont remontés au niveau des autres musiques","Rallonge : l'excuse choisie reste bien sélectionnée, et c'est elle qui s'affiche","Titre « Joyeux anniversaire » ou « EVG de… » en grand, et la bouteille est remplacée par dix flûtes de champagne qui se remplissent","Invités : on choisit ses 3 photos en une seule fois","Photos mystère : 1, 3 ou 5 d'affilée, au choix de l'animateur. Chacune passe en grand, puis toutes ensemble. La case PHOTO de la roue tombe au plus tard tous les 5 tours","Mode test : les faux invités ont aussi une photo dessinée"] },
  { v:"2.23.0", d:"26/12/2026", t:"Anniversaire et EVG : tout sur le grand écran", n:["L'écran de la personne fêtée : un iPad ou un autre téléphone, à connecter avant ou pendant la partie (onglet Joueurs). Elle y arrête la roue, puis touche la photo de celui qui a écrit le souvenir. Le verdict est automatique","Gage : on ne devine plus qui l'a écrit. La photo de son auteur s'affiche en grand à côté du gage, puis le résultat du vote","Votes en direct sur le grand écran : deux barres, OK et Pas OK, qui montent à chaque vote","Souvenir, gage et réponse : la roue disparaît, le texte s'affiche en très gros sur tout l'écran","Après le suspense : la photo de l'invité démasqué en grand avec « Bonne réponse », ou une grosse croix rouge avec « Erreur »","Chaque invité peut mettre son selfie à l'inscription ou en attendant, l'animateur qui joue aussi","Écran d'attente : à partir de 15 invités, les photos prennent la moitié de l'écran","Animateur, bouton Photos : les selfies de tous les invités. Touche une photo, elle passe en grand sur la télé","« À toi de jouer » est remplacé par des petites phrases d'anniversaire ou d'EVG qui changent à chaque tour","Les invités sont prévenus à l'inscription : garder son téléphone, leur vote décide","Animateur : si l'objectif est atteint trop vite, bouton +10, +20 ou +50 avec une excuse au choix. Une alerte s'affiche en grand, et une partie déjà finie repart","Mode test : 30 faux invités d'un coup, avec visage, souvenir et gage, pour voir une grande soirée sans personne"] },
  { v:"2.22.0", d:"26/12/2026", t:"Équipes : on joue vraiment ensemble", n:["Mime et dessin : seule ton équipe cherche ton mot. Dans le dernier tiers du temps, les adversaires peuvent voler la réponse","Quiz : un capitaine par équipe donne la réponse (il change à chaque fois), les autres voient la question et le conseillent. Un seul essai, puis la question peut être volée. Quiz pour une équipe : 20 secondes pour se mettre d'accord","Mini-jeux : seul le meilleur de chaque équipe rapporte des points, une équipe plus nombreuse n'est plus avantagée","Tous les points vont à l'équipe : il n'y a plus de points individuels","Animateur, écran et téléphones : les joueurs sont rangés par équipe. Fin de partie : les photos de toute l'équipe gagnante"] },
  { v:"2.21.1", d:"26/12/2026", t:"Applaudissements avec des cris du public", n:["Bruitages choisis à l'écoute : le public applaudit et crie sa joie. Les autres sons ne changent pas"] },
  { v:"2.21.0", d:"26/12/2026", t:"Vrais bruitages de plateau télé, et écrans plus lisibles", n:["Nouveaux bruitages : fanfare, applaudissements, buzzer, bonne et mauvaise réponse, clac de la roue, tic-tac, fin du temps, roulement de tambour, victoire. Tous réglés au même niveau","Grand écran : chrono bien plus gros au mime, au calcul et dans les défis, pour le lire de loin","Téléphone : boutons plus faciles à toucher, couleurs plus contrastées, lettres du pendu plus grandes","Carte « Appel vidéo » plus simple tant que personne n'est à distance"] },
  { v:"2.20.0", d:"25/12/2026", t:"Vidéo : ta caméra sur l'écran, et moins de décalage", n:["Quiz : plus de 560 questions au lieu de 105, avec deux nouveaux thèmes (Histoire, Nature et sciences), et 134 Vrai ou faux au lieu de 56","Vraie file d'attente : une question ne revient pas tant qu'il en reste une jamais posée, d'une partie à l'autre. Quand tout est passé, la plus ancienne revient d'abord. Les défis à deux, dictons, petit bac et pendu suivent aussi cette règle","Dicton à trous : chaque bon mot s'affiche tout de suite sur ton téléphone et se pose dans la phrase, tu n'as plus qu'à écrire ce qui manque. Petites fautes acceptées, et « n' » ou « l' » reste visible devant le trou","iPhone : le téléphone ne redemande plus la caméra et le micro en boucle. S'ils sont coupés, un bouton « Rallumer » s'affiche","Animateur, carte « Appel vidéo » : bouton pour mettre aussi ta caméra sur l'écran (sans le son, pour ne pas siffler)","Moins de décalage : la voix n'attend plus l'image, elle passe en premier, et l'image envoyée à l'écran est plus légère","Si l'écran ne suit pas, il demande tout seul une image plus légère. L'animateur voit le nombre d'images par seconde et le retard","« Voir les règles » ne faisait rien sur l'écran Joueur de l'animateur quand la partie se joue avec un écran : corrigé","Le même bouton est aussi dans l'onglet Jeu de l'animateur"] },
  { v:"2.19.0", d:"25/12/2026", t:"Vidéo : volumes au choix, et image sur l'écran", n:["Vidéo en grand : un curseur pour la musique et un curseur pour la voix de chaque personne. Chacun règle les siens, son téléphone s'en souvient","Avec un écran ou un rétroprojecteur : l'animateur y envoie les vidéos, à côté du jeu ou en grand entre les épreuves (onglet Joueurs, carte « Appel vidéo »)","Les voix restent sur le téléphone de l'animateur, ou passent sur l'écran si tu préfères"] },
  { v:"2.18.0", d:"25/12/2026", t:"Vidéo en direct avec ceux qui jouent à distance", n:["Partie « Certains à distance » : l'animateur invite en vidéo les joueurs à distance. On se voit et on se parle sans quitter le jeu, jusqu'à 4 maisons","Petites vignettes à déplacer avec le doigt. Touche-les pour voir en grand, couper le micro ou la caméra, retourner la caméra ou quitter","Animateur, onglet Joueurs : carte « Appel vidéo ». Tu choisis qui inviter, un par un. La personne reçoit l'invitation sur son téléphone et accepte. Tu peux la rappeler ou la couper","La caméra ne s'allume jamais toute seule. Partie « Tous ensemble » : rien n'apparaît"] },
  { v:"2.17.2", d:"25/12/2026", t:"À distance ou tous ensemble : tu choisis au départ", n:["Création de la partie : « Où sont les joueurs ? ». « Tous ensemble » : aucun réglage de distance n'apparaît. « Certains à distance » : tout ce qu'il faut est là. On peut changer d'avis dans Réglages","Animateur, onglet Joueurs : touche la photo d'un joueur pour dire s'il est « Ici » ou « À distance »","Sous chaque photo, un bouton « Son / Muet » : tu choisis les téléphones qui font le son, le tien compris. Un seul par maison suffit","Quand quelqu'un est à distance, la chaise musicale sort de la roue. Elle revient quand tu le remets « Ici »","Ceux qui entrent par « Inviter à distance, avec le son » sont marqués tout seuls"] },
  { v:"2.17.1", d:"25/12/2026", t:"Buzzer plus juste, chaise musicale retirée à distance", n:["Musique qui tournait en boucle sur le même passage : corrigé. Si le téléphone qui mène est bloqué par la visio, un autre prend le relais, et la liste des morceaux se renouvelle toute seule","Quiz : le buzzer reste fermé le temps de lire la question (5 à 9 secondes selon sa longueur), puis s'ouvre pour tout le monde","Appuyer trop tôt retarde de 1,5 seconde. Celui qui a buzzé en premier au dernier quiz part 1,5 seconde après les autres, davantage s'il recommence","Dès qu'un joueur a activé le son sur son téléphone (partie à distance), la chaise musicale sort de la roue et des règles : le décalage de la visio la rendait injouable","Elle revient toute seule quand tout le monde joue dans la même pièce"] },
  { v:"2.17.0", d:"25/12/2026", t:"L'animateur choisit qui fait le son", n:["Animateur, onglet Musique : « Qui fait le son ? ». La liste de tous les téléphones, avec un bouton Son / Muet pour chacun. Un seul par maison suffit","À côté de chaque nom : joue le son, muet, ou doit toucher son écran une fois","Si le téléphone de l'animateur est bloqué (visio) ou muet, la musique continue sur les autres téléphones choisis"] },
  { v:"2.16.1", d:"25/12/2026", t:"Son du téléphone et questions mieux réparties", n:["Partie « Avec télé » sans télé branchée : le son passe tout seul sur le téléphone de l'animateur, et la télé le reprend quand elle se connecte","Si un appel ou une visio coupe le son du jeu, un bandeau jaune le dit et le jeu essaie de le relancer","Quiz : tirage au hasard, mais équilibré : environ 2 questions sur 3 pour tout le monde, 1 sur 3 pour le joueur dont c'est le tour","Jamais deux questions « pour un seul joueur » de suite, et chacun en reçoit à tour de rôle"] },
  { v:"2.16.0", d:"24/12/2026", t:"Jouer à distance avec le même son", n:["Animateur, onglet Joueurs : « Inviter à distance, avec le son ». La personne ouvre le lien, met son prénom, touche l'écran : elle suit la partie en direct","Son téléphone joue la même musique que toi, au même endroit du morceau, avec le présentateur et les bruitages","Règles : sans télé ou à distance, chaque joueur voit la même fiche que l'animateur, elle s'ouvre toute seule. Avec télé, un bouton « Voir les règles »","Fiche des règles : bouton « Écouter les règles », lues à voix haute par le téléphone du joueur","Chaise musicale et mini-jeux avec du son : ils marchent aussi à distance, la musique démarre et s'arrête en même temps","Un joueur déjà inscrit peut aussi toucher « Je joue à distance : activer le son ». Les téléphones des joueurs de la pièce restent muets"] },
  { v:"2.15.11", d:"24/12/2026", t:"Fini le robot sur le rétroprojecteur, et son sur ton téléphone", n:["Rétroprojecteur et télé Android : les voix naturelles passent par le même lecteur que la musique. La voix robot ne parle plus que si tu la choisis","Animateur, onglet Musique : « Mettre le son sur ce téléphone ». L'image reste sur l'écran, la musique et les voix sortent de ton téléphone (à relier à l'enceinte)","Animateur, onglet Musique : une ligne indique si l'écran joue bien la voix naturelle, avec sa version"] },
  { v:"2.15.10", d:"24/12/2026", t:"Écran prêt plus simple", n:["« Écran prêt » : le QR code est retiré, il ne reste que le code à 4 chiffres, plus gros. La version du jeu est affichée en bas à droite"] },
  { v:"2.15.9", d:"24/12/2026", t:"Quiz sans fuite des réponses, écran d'attente stable, voix de la télé", n:["Quiz et duel : les 4 réponses ne s'affichent plus sur le grand écran. Seul celui qui a buzzé et choisi « Choix multiple » les voit, sur son téléphone. S'il se trompe, le suivant repart de zéro (indice et 50/50 compris)","Dessins à plusieurs mots (« Plage avec un parasol ») : trouver un mot affiche « Tu as trouvé la moitié » et donne +1. Le mot reste acquis, il n'y a plus qu'à trouver le reste","Quiz à deux : une erreur ne fait plus passer la question suivante (la partie restait bloquée). À partir de 3 joueurs, la règle reste, mais jamais pour celui dont c'est le tour","Dessin : vraie liste de 115 dessins difficiles. Le choix facile / dur est maintenant dans le pop-up de départ, et le jeu s'en souvient","Musique : l'ambiance GIMS ne passe plus que GIMS et Sexion d'Assaut, avec bien plus de titres","Grand écran, Solo : pendant la partie, le QR code laisse la place au classement complet de tous les joueurs. Pour un retardataire : animateur, onglet Joueurs, « Faire entrer un joueur »","Grand écran : le bouton maison passe en petit en haut à gauche, il ne cache plus les scores","Emojis : plus gros sur le grand écran, avec une méthode d'affichage plus solide","Écran d'attente : le titre, le logo et le QR code ne bougent plus quand quelqu'un s'inscrit","Les photos des joueurs restent en bas et rétrécissent au fur et à mesure pour que tout le monde soit visible","Télé et rétroprojecteur : la voix naturelle Emma est maintenant utilisée d'office, comme sur le téléphone, à la place de la voix robot","Si l'écran n'arrive pas à lire une voix naturelle, il essaie une deuxième méthode avant le robot, et l'animateur voit la raison dans l'onglet Musique"] },
  { v:"2.15.8", d:"24/12/2026", t:"Emojis visibles sur tous les téléphones", n:["Emojis : ils partent du bouton touché, en grand, même si « Réduire les animations » est activé sur le téléphone","Même réglage : les grandes annonces (« Attention ! », « Quiz ! »…) et les effets des jeux s'affichent de nouveau normalement"] },
  { v:"2.15.7", d:"24/12/2026", t:"Voix naturelles et prénoms au micro", n:["4 voix naturelles à comparer dans l'onglet Musique : Emma, Louise, Antoine et Victor. Elles passent avec la musique, avec ou sans télé","Elles connaissent environ 1 500 prénoms et surnoms. Si le tien n'y est pas, ton téléphone te propose de le dire au micro (facultatif)","Animateur, onglet Joueurs : « Prénoms inconnus ». Dis-les toi-même, écoute, efface, ou copie la liste. Sinon la voix dit « Joueur suivant ! »","La voix Robot lit aussi les textes écrits par les invités ; les voix du téléphone, qui coupaient la musique, sont retirées sans télé"] },
  { v:"2.15.6", d:"24/12/2026", t:"Simon et Stop au chrono réparés sans télé", n:["Simon : les couleurs s'allument de nouveau sur les téléphones, bien plus visibles, et la couleur que tu touches s'allume aussi","Stop au chrono : le compteur tourne de nouveau au début (il restait à 0)","Bandeau du haut : le chrono ne passe plus sous l'appareil photo"] },
  { v:"2.15.5", d:"24/12/2026", t:"6 voix du jeu, quiz et vrai/faux chacun son écran, penalty et bras de fer plus clairs", n:["Sans télé : 6 voix intégrées au jeu (Claire, Sophie, Marc, Hugo, Mamie, Robot), à écouter dans l'onglet Musique dès la salle d'attente","Elles disent les prénoms et tous les textes, sans couper la musique","Voix du téléphone : l'essai part maintenant de la page que tu touches","Bras de fer et Tape-tape : la position des bras (ou les deux scores) et qui prend l'avantage s'affichent sur l'écran vert pendant que tu tapes","Penalty : « TU TIRES » ou « TU ES GARDIEN » en très grand, 3 secondes pour se préparer, plus de temps pour choisir et pour voir le tir","Mini-défis Quiz et Vrai ou faux (à deux) : chacun répond sur son écran, à son rythme (20 s et 10 s maximum par question), sans attendre l'autre. À la fin : bonnes réponses, pourcentage, temps et gagnant"] },
  { v:"2.15.4", d:"24/12/2026", t:"Voix du jeu : la musique ne se coupe plus", n:["Sans télé : nouvelle « Voix du jeu ». Elle passe avec la musique, qui baisse sans s'arrêter","Onglet Musique : les voix du téléphone restent au choix, pour les questions seulement ou tout le temps","Si la Voix du jeu est indisponible, la voix du téléphone lit les questions"] },
  { v:"2.15.3", d:"24/12/2026", t:"Défi sur un seul écran, son et voix au choix, tablettes", n:["Animateur : bouton « Demander une photo à tout le monde ». Chaque téléphone propose d'en prendre ou d'en choisir une, jamais en pleine épreuve","Emojis : ils s'envolent de nouveau, sur tous les téléphones quand il n'y a pas de télé","Fin de la roue : les photos des deux joueurs ne sont plus coupées","Sans télé : le son de ton téléphone marche dès la salle d'attente, avant même le début de la partie, et ne se recharge plus","iPhone : un petit son signale le tour au Pendu, au Morpion et à la Bataille navale","Présentateur : choisis la voix parmi celles de ton appareil, et le ton (normale, grave, aiguë, animateur télé, mystérieuse) ; chaque appui la fait écouter","Tablettes et iPad : textes et boutons plus grands, vraie disposition en deux colonnes quand l'écran est couché","Jeux à deux (bataille navale, morpion…) : la grille s'adapte à la hauteur de l'écran","Plus besoin de faire défiler : adversaires en haut, les épreuves au milieu, la règle de l'épreuve choisie toujours visible en bas avec le bouton « Lancer le défi »","À chaque nouvelle étape, l'écran joueur repart du haut","Les noms des épreuves ne sont plus coupés par un tiret"] },
  { v:"2.15.2", d:"24/12/2026", t:"Animateur / Joueur, écran vide, musique et voix", n:["Animateur qui joue aussi : deux gros boutons « Animateur » et « Joueur » toujours fixes en bas, on passe de l'un à l'autre sans rien recharger","Écran joueur vide sans télé : corrigé (le selfie manquait et la carte pour le refaire était cachée) ; le selfie est renvoyé tout seul si l'envoi échoue","iPhone : les morceaux s'enchaînent en fondu, sans coupure ; la musique baisse quand le présentateur parle","La voix parle aussi quand l'animateur est sur son panneau","Présentateur : bouton marche / arrêt et essai de la voix directement dans l'onglet Musique","Anniversaire et EVG : le téléphone de la personne fêtée s'affiche de nouveau correctement"] },
  { v:"2.15.1", d:"24/12/2026", t:"Buzzer, son iPhone, photos et création", n:["Créer une partie : on choisit d'abord le jeu, puis « Sur une télé » ou « Sans télé »","Anniversaire et EVG : le QR code pour le téléphone de la personne fêtée est replié (facultatif)","Photos des invités : bouton 📷 toujours visible pour l'animateur, photo en plein écran, puis « Montrer à tous » (sans télé) ou « Afficher sur la télé »","Sans télé : la photo montrée s'affiche en grand sur tous les téléphones","iPhone : la musique ne se coupe plus à chaque appui ; elle s'arrête seulement pendant la lecture d'une question","Sans télé : le gros bouton STOP / BUZZ est plus petit et s'affiche en entier","La flèche de la roue n'est plus coupée à droite","Le bouton photo ne recouvre plus « Appuie sur STOP ! »"] },
  { v:"2.15.0", d:"24/12/2026", t:"Défi : une vraie page de choix", n:["Défi et Mini-jeux : photos des adversaires avec leurs points, un logo pour chaque épreuve, la règle en une phrase et le détail à déplier","Celui qui est défié voit qui le défie et à quelle épreuve","Télé : le logo et la règle de l'épreuve s'affichent sous les deux joueurs"] },
  { v:"2.14.1", d:"24/12/2026", t:"Panneau animateur complet", n:["Pause, défi buzzer avec choix du thème et de l'adversaire, face à face : tout est là, dans tous les modes","Photos et classement accessibles aussi pendant une épreuve","Choix des musiques et liste des gages : la page s'ouvre bien depuis les onglets"] },
  { v:"2.14.0", d:"23/12/2026", t:"Nouveau look : émission de télé", n:["Tout le jeu change de style, dans tous les modes (Anniversaire, EVG, Équipes, Solo, Mini-jeux) : plateau avec projecteurs, bandeaux, roue lumineuse. Les règles ne changent pas","Télé : question en grand, 4 réponses de couleur, chrono rond. Les règles tiennent en entier à l'écran. En cas d'égalité, tous les gagnants sont affichés","Roue : une couleur par type de jeu, la flèche est à droite et la case gagnante s'allume en blanc","Accueil : 3 onglets (Créer, Rejoindre, Écran télé)","Animateur : 4 onglets (Jeu, Joueurs, Musique, Réglages) et un seul gros bouton à la fois","Téléphone : « À toi de jouer » et « Ce n'est pas ton tour » ne s'affichent plus en même temps","Plus fluide : seul ce qui change est mis à jour, décor fixe, logo 6 fois plus léger"] },
  { v:"2.13.46", d:"23/12/2026", t:"Nombre de points au choix", n:["À la création de la partie : « ✏️ Autre nombre de points… » permet de choisir l'objectif lui-même (de 5 à 100 points)","Sans télé : le bouton « ⚔️ Lancer un défi » est maintenant bien visible sous la roue, sur tous les téléphones (l'iPhone le rognait : il marchait mais on ne le voyait pas)","Message d'attente corrigé pendant la partie : « Ce n'est pas ton tour » au lieu de « La partie va bientôt commencer »"] },
  { v:"2.13.45", d:"23/12/2026", t:"Règles en grand sur le téléphone de l'animateur", n:["Sans écran, quand l'animateur joue aussi : les règles s'ouvrent en plein écran, par-dessus l'écran joueur (elles restaient cachées derrière). Le bouton « Règles expliquées, on commence » est en bas de la page des règles"] },
  { v:"2.13.44", d:"23/12/2026", t:"Grimace : le bon titre", n:["Quand la roue tombe sur Grimace, le grand message affiche « Grimace ! » (il affichait « Souvenir ! »)","Quiz : en recommençant une partie, personne n'est plus bloqué « Tu as raté la question d'avant » à cause de la partie précédente","Patate chaude : plus de barre de progression, une vraie bombe dont la mèche brûle et raccourcit. La vitesse n'est pas exacte, c'est juste un ordre d'idée : on ne sait pas quand elle explose"] },
  { v:"2.13.43", d:"23/12/2026", t:"Bouton Défi visible", n:["Bouton « ⚔️ Défi » de l'écran joueur de l'animateur : il était caché derrière la roue, il est maintenant bien visible (à gauche des boutons photo et son)"] },
  { v:"2.13.42", d:"23/12/2026", t:"Animateur : fini le doublon « Au programme »", n:["Avant de commencer (solo / équipes), le bloc « Au programme » n'est plus affiché : on choisit le programme dans la fenêtre « On joue à quoi ? » à chaque partie (et à chaque relance). Les défis face à face restent réglables ici.","Sans écran : les règles s'affichent sur le téléphone de l'animateur (bouton « 📜 Voir les règles », ouvert tout seul au départ) au lieu de n'apparaître nulle part","Petit bac : un mot avec des chiffres ou des symboles est refusé tout de suite (« Hot3178 » ne passe plus)","Petit bac : le bouton « ❌ Refuser » d'un mot est aussi disponible quand l'animateur joue (dans son écran joueur), pour trancher les cas litigieux"] },
  { v:"2.13.41", d:"22/12/2026", t:"Style musique Rap old school", n:["Nouveau style « 🎤 Rap old school (80-90-2000) » : les grands classiques du rap français et américain"] },
  { v:"2.13.40", d:"22/12/2026", t:"Classement télé lisible + musique variée", n:["Classement sur la télé : tous les joueurs jusqu'à 4, sinon les 3 premiers + « +N autres joueurs » (classement complet = bouton de l'animateur)","Fond noir du classement supprimé (il était décalé), titre du mode sur une ligne","Musique : nouveau style « 🎲 Un peu de tout (vrac) » avec ~70 artistes (français, variété, disco, rock, rap, pop…) ; nouveau style « 🕶️ Maître Gims & co » ; « Fête » garde son genre (+ Maître Gims) ; 3 titres au hasard par artiste"] },
  { v: "2.13.39", d: "22/12/2026", t: "📺 Lobby remonté · 🔤 Petit bac en direct · 🪢 Pendu", n: ["Lobby télé : le titre tient sur une seule ligne tout en haut, le QR code est à droite et les photos ne le cachent plus (testé de 4 à 20 joueurs).", "Petit bac : les mots tentés par chacun s'affichent en direct sur la télé (✅ accepté, ❌ refusé avec la raison) et sur le téléphone de l'animateur. Le mot reste dans la case s'il est refusé, pour le corriger.", "Pendu en duel : une bonne lettre = on rejoue ; la main ne passe qu'après une erreur.", "La voix annonce à qui c'est de jouer dans les duels au tour par tour (pendu, morpion, bataille navale).", "Le clavier ne se ferme plus tout seul pendant la saisie (petit bac, dicton)."] },
  { v: "2.13.38", d: "22/12/2026", t: "Encart casque VR retiré du lobby", n: ["La VR est mise en pause : l'encart « Casque VR » n'apparaît plus sur les téléphones."] },
  { v: "2.13.37", d: "22/12/2026", t: "🥽 Casque : recharger + diagnostic", n: ["Bouton « Recharger » dans le casque et encadré de diagnostic qui montre ce que touche la gâchette (pour trouver pourquoi les boutons du jeu ne répondent pas)."] },
  { v: "2.13.36", d: "22/12/2026", t: "🥽 Casque : clics et texte corrigés", n: ["Clic à la gâchette refait : un point blanc montre où tu vises et la manette vibre quand tu cliques.", "Panneau plus étroit, texte plus gros qui passe à la ligne sans être coupé, bandeau parasite en haut à gauche supprimé."] },
  { v: "2.13.35", d: "22/12/2026", t: "📱 Roue entière sur téléphone · 🥽 casque mieux cadré", n: ["Sans télé : les joueurs sont rangés sur 2 colonnes compactes, la roue s'affiche en entier même à 4 joueurs ou plus.", "Casque : panneau plus près et plus bas, roue au loin, texte qui ne se chevauche plus. Attrape un élément avec la gâchette latérale (grip) et déplace-le ; joystick haut/bas pour l'agrandir ou le réduire."] },
  { v: "2.13.34", d: "22/12/2026", t: "🥽 Casque : bouton Quitter + boutons lisibles", n: ["Dans le casque, un bouton « 🏠 Quitter la partie » est toujours sous le panneau (plus jamais bloqué dans une partie). Les boutons dorés ont maintenant un texte lisible."] },
  { v: "2.13.33", d: "22/12/2026", t: "📱 Lancement : tout sur le téléphone", n: ["« Lancer sur cet écran » depuis un téléphone passe tout seul en mode sans écran (roue en haut, jeu en bas). « Écran sur un autre appareil » passe en mode avec écran. Fini les mélanges."] },
  { v: "2.13.32", d: "22/12/2026", t: "🥽 Entrer dans le casque avec un code", n: ["Casque VR : plus de lien à copier. Dans le casque, ouvre /vr, tape le code de la partie et le « code casque » à 4 chiffres affiché sur ton téléphone. Le casque retient la partie pour les fois suivantes"] },
  { v: "2.13.31", d: "22/12/2026", t: "🥽 Jouer dans le casque VR", n: ["Casque VR (Quest) : on peut maintenant rejoindre une vraie partie depuis le casque. L'écran du jeu (quiz, boutons…) devient un panneau flottant que l'on clique avec la manette, avec la roue en 3D qui tourne comme dans le jeu","Sur le téléphone, dans le salon d'attente : un bloc « Casque VR » donne le lien à ouvrir dans le navigateur du casque"] },
  { v: "2.13.30", d: "22/12/2026", t: "🥽 VR : le loquet bouge", n: ["Roue en réalité virtuelle : le loquet du haut est poussé par chaque cheville qui passe et claque, puis se stabilise quand la roue s'arrête"] },
  { v: "2.13.29", d: "22/12/2026", t: "🥽 Test casque VR (Quest)", n: ["Nouvelle page de test /vr.html : la roue en 3D dans une salle virtuelle, à ouvrir dans le navigateur du casque Meta Quest (bouton ENTER VR, gâchette pour lancer la roue)"] },
  { v: "2.13.28", d: "19/12/2026", t: "🪢 Pendu : fin animée", n: ["Pendu : à la fin le bonhomme se balance (perdu) ou fait la fête (sauvé), avec un gros « PERDU » ou « GAGNÉ » sur la télé et sur le téléphone des deux joueurs (marche aussi sans écran)"] },
  { v: "2.13.27", d: "18/12/2026", t: "🔤 Petit bac + 🪢 Pendu", n: ["Nouveau mini-jeu « Petit bac » (solo et équipes) : une lettre et une catégorie, le plus rapide gagne +2, le deuxième +1 ; l'animateur peut refuser un mot", "Nouveau défi « Pendu » : chacun son tour une lettre, le bonhomme se dessine sur la télé à chaque erreur ; celui qui trouve le mot gagne, celui qui fait pendre le bonhomme perd", "Programme : le Petit bac et le Pendu se cochent comme les autres jeux"] },
  { v: "2.13.26", d: "18/12/2026", t: "🔢 Chiffres en lettres acceptés", n: ["Quiz et mime : « quatre » et « 4 » comptent comme la même réponse (aussi « quatre-vingt-dix-sept » = 97, « vingt et un » = 21, « mille » = 1000…)"] },
  { v: "2.13.25", d: "18/12/2026", t: "⏱️ Stop au chrono : temps variable", n: ["Le défi « Stop à 5 secondes » devient « Stop au chrono » : le temps à viser change à chaque fois (4, 5, 6, 7, 8, 9, 10, 12 ou 15 secondes) et s'affiche sur le téléphone"] },
  { v: "2.13.24", d: "18/12/2026", t: "🎨 Couleurs : le temps de se préparer + ⚽ penalty sans spoiler", n: ["Penalty : la voix et les applaudissements attendent la fin du tir à l'écran avant d'annoncer « But ! » ou « Arrêté ! »","Défi des couleurs : 3 secondes de préparation avant que les tuiles s'allument, avec un message « Prépare-toi ! »"] },
  { v: "2.13.23", d: "18/12/2026", t: "📜 Dictons plus faciles + télé qui ne saute plus", n: ["Dicton : surtout 1 mot caché (parfois 2, rarement 3), et des mots plus courts à écrire","Dicton : les phrases longues sont réduites pour ne plus dépasser de l'écran","Télé : l'écran n'est plus reconstruit quand rien n'a changé (fini les clignotements et sauts à chaque mise à jour)"] },
  { v: "2.13.22", d: "18/12/2026", t: "✏️ Dessin stable à la télé, grimace sans confusion", n: ["Dessin : à la télé, le dessin n'est plus reconstruit à chaque mise à jour (plus de clignotement ni de saut)","Grimace : le bloc « envoyer une photo au diaporama » est masqué pendant la grimace, pour que la photo parte bien dans la grimace et s'affiche en grand"] },
  { v: "2.13.21", d: "18/12/2026", t: "🤪 Grimace vraiment en grand", n: ["Grimace : la photo (petite, 400 px) est maintenant agrandie pour remplir toute la hauteur de la télé"] },
  { v: "2.13.20", d: "18/12/2026", t: "⌨️ Le clavier ne se ferme plus", n: ["Dicton, quiz écrit, calcul… : quand tu tapes ta réponse, la page ne se reconstruit plus (le clavier restait fermé / la page sautait). Elle se met à jour dès que tu quittes le champ ou que l'épreuve change"] },
  { v: "2.13.19", d: "18/12/2026", t: "📜 Dicton : l'annonce à la télé", n: ["Dicton : l'écran d'annonce affichait « undefined » au lieu de l'explication ; corrigé (et plus jamais de texte vide « undefined » sur une annonce)"] },
  { v: "2.13.18", d: "18/12/2026", t: "📊 Barres de scores qui grandissent", n: ["Télé : la barre de chaque joueur s'allonge avec ses points (le leader a la plus longue, elle remplit tout l'espace à l'objectif)"] },
  { v: "2.13.17", d: "18/12/2026", t: "🤳 Selfie obligatoire pour entrer", n: ["Solo / Équipes : le bouton « J'entre dans la partie » reste grisé tant que le selfie n'est pas pris (ou choisi dans la galerie) ; la photo part toute seule dès l'entrée"] },
  { v: "2.13.16", d: "18/12/2026", t: "☑️ Le pop-up de départ garde tes choix", n: ["« On joue à quoi ? » : les épreuves déjà cochées dans « Au programme » sont cochées d'office au démarrage"] },
  { v: "2.13.15", d: "18/12/2026", t: "🤳 Selfie obligatoire", n: ["Solo / Équipes : le selfie est obligatoire pour jouer. Tant qu'il n'est pas envoyé, le téléphone du joueur n'affiche que le bouton selfie (ou galerie)"] },
  { v: "2.13.14", d: "18/12/2026", t: "📜 Dicton : les réponses de tout le monde à la télé", n: ["Roue : plus jamais deux fois de suite la même épreuve, et la Grimace sort au plus une fois tous les 6 tours","Grimace : la photo s'affiche en plein écran sur la télé et reste tant que l'animateur n'appuie pas sur « Suite » (de quoi bien rigoler)","Roue : le mot GRIMACE n'est plus coupé par le centre","Fin du Dicton : toutes les réponses des joueurs (même les ratées, souvent les plus drôles) s'affichent en grand sur la télé, jusqu'à ce que l'animateur passe à la suite"] },
  { v: "2.13.13", d: "18/12/2026", t: "✏️ Dessin sans saccades + retour auto sur son jeu + fin des allers-retours plein écran", n: ["Télé : plus de va-et-vient entre la roue et le plein écran. Le plein écran ne sert que pendant l'épreuve elle-même (question, dessin, jeu) ; les annonces restent sur l'écran de la roue, puis on revient à la roue à la fin","Un invité qui regarde l'écran de la télé sur son téléphone est ramené tout seul sur SON jeu dès qu'une épreuve commence (Vrai/Faux, quiz, mini-jeu…) : plus d'écran bloqué","Dessin : l'écran du téléphone ne se reconstruit plus pendant que tu traces (le trait ne se coupe plus et la page ne saute plus de haut en bas)"] },
  { v: "2.13.12", d: "18/12/2026", t: "✍️ Nom facultatif en solo / équipes", n: ["Solo et Équipes : le prénom suffit pour entrer dans la partie, le nom est facultatif (toujours obligatoire en Anniversaire et EVG/EVJF)"] },
  { v: "2.13.11", d: "18/12/2026", t: "🔁 Tours stricts, titre centré, 🤪 Grimace au choix", n: ["🤪 Grimace : vrai choix dans « Au programme » et dans le pop-up de départ (avant, elle sortait au hasard avec les gages)","Solo : l'ordre des tours est strict (ordre d'inscription), plus de joueur qui rejoue deux fois de suite ; un téléphone en veille garde sa place 30 min","Nom de la soirée centré au-dessus du tableau des scores"] },
  { v: "2.13.10", d: "18/12/2026", t: "📺 Attente : plus rien ne dépasse à droite", n: ["Écran d'attente : les photos des inscrits restent dans l'écran (elles dépassaient à droite)"] },
  { v: "2.13.9", d: "18/12/2026", t: "📺 Attente : photos sur toute la largeur", n: ["Écran d'attente : à partir de 3 joueurs, les photos occupent toute la largeur sous le logo et le QR, plus grosses et sans être coupées ; le logo reste bien visible"] },
  { v: "2.13.8", d: "18/12/2026", t: "🪑 Chaise musicale : musique à part", n: ["Chaise musicale : une musique bien différente de la playlist habituelle (tubes de fête de type Macarena, Village People…) pour ne pas confondre ; la playlist reprend après le jeu"] },
  { v: "2.13.7", d: "18/12/2026", t: "📺 Attente : plus de place pour les photos", n: ["Écran d'attente : le bloc « Scanne et rejoins » remonte juste sous le titre, les photos ne sont plus coupées"] },
  { v: "2.13.6", d: "18/12/2026", t: "📺 Attente : QR plus petit, noms lisibles", n: ["Écran d'attente : QR code plus petit avec le code et le nombre d'inscrits à côté, pour laisser la place aux photos ; les noms ne se chevauchent plus"] },
  { v: "2.13.5", d: "18/12/2026", t: "📸 Photos plus grosses à l'attente", n: ["Écran d'attente : la photo des inscrits en grand, le nom en petit dessous ; plus il y a de joueurs, plus le logo rétrécit et plus les photos prennent la place","La voix off ne dit plus que les prénoms (« Cyril » au lieu de « Cyril DEJEANS »)"] },
  { v: "2.13.4", d: "18/12/2026", t: "✏️ Dessin : 1 sur 2 difficile par défaut", n: ["Réglage du dessin : par défaut un dessin sur deux est difficile (au lieu d'un sur trois)"] },
  { v: "2.13.3", d: "18/12/2026", t: "📸 Photos des inscrits à l'écran d'attente", n: [
    "Pendant l'attente, la photo de chaque inscrit s'affiche sous son nom (qui bat doucement) ; sans photo, on voit son initiale",
  ] },
  { v: "2.13.2", d: "18/12/2026", t: "🛠 Bras de fer réparé, défi plein écran, règles claires", n: [
    "Bras de fer : le gros bouton « TAPE TAPE » s'affiche enfin sur les téléphones (il disparaissait tout seul)",
    "Patate chaude : une mèche qui se consume (visible sur la télé et les téléphones) montre le temps qui reste avant l'explosion",
    "Les règles du jeu restent affichées sur tous les téléphones pendant la partie (même pour un défi lancé par l'animateur)",
    "Nouveau mini-jeu « 📜 Dicton à trous » dans la roue (solo et équipes) : 1 à 3 mots cachés, la phrase en grand sur la télé avec des traits _____, le plus rapide à écrire les mots gagne +2, les autres bonnes réponses +1 (activable dans « Au programme »)",
    "Dessin : le dessinateur gagne +2 quand le 1er trouve, +1 quand le 2e trouve (avant +4 puis +1 par autre)",
    "Annonce d'un défi : « DÉFI ! » en très grand sur tout l'écran, la roue laisse la place",
    "Toutes les règles des mini-jeux réécrites en étapes ①②③ pour les débutants ; défi des couleurs : « REGARDE… » puis « À TOI ! » bien visibles",
  ] },
  { v: "2.13.1", d: "18/12/2026", t: "🛠 Écran TV, dessin et défis plus clairs", n: [
    "Écran TV : le texte du défi tient toujours à l'écran (il se réduit tout seul), le titre ne cache plus les scores, et le nom du jeu est juste (patate chaude, bras de fer…)",
    "Jeux sur la télé (morpion…) : fond sombre derrière pour rester lisibles même sur une photo de fond ; bouton son en bas à gauche",
    "Défi : « 1 · Qui tu défies ? » en premier, dans un bloc jaune bien visible, puis le choix du jeu",
    "Dessin sur téléphone : tout tient sur un écran, couleurs / gomme / taille juste sous le dessin, la page ne bouge plus quand on dessine",
    "Traits parasites : les points invalides ne sont plus envoyés ni acceptés",
    "« Voir l'écran sur mon téléphone » s'ouvre par-dessus le jeu avec un bouton « Retour à mon jeu » (plus de joueur coincé sur la page de la télé)"
  ] },
  { v: "2.13.0", d: "18/12/2026", t: "🧠 Mémoire des questions entre les parties", n: [
    "Les questions, gages, mimes et défis déjà posés sont mémorisés (par appareil d'animateur) : ils ne reviennent pas à la partie suivante, même le lendemain, ni au « Rejouer »",
    "Panneau animateur : carte « Mémoire des questions » avec le nombre d'éléments déjà posés et un bouton « Tout remettre à zéro »",
    "Quand tout a été posé, la liste repart toute seule"
  ] },
  { v: "2.12.9", d: "17/12/2026", t: "🗣 Voix au choix + mode Haut-parleur", n: [
    "Mode Haut-parleur : l'animateur envoie un lien à ouvrir sur l'appareil branché à l'enceinte (jack ou Bluetooth) ; musique, voix et bruitages sortent de lui, l'écran TV se met en muet. Bouton pour remettre le son sur l'écran",
    "Animateur (panneau musique) : liste des voix françaises de l'appareil qui joue le son, avec « Écouter cette voix » ; le choix s'applique à toute la partie",
    "Cartes « Son » plus claires : le son sort de l'appareil qui affiche l'écran TV (ou de ton téléphone en mode sans écran), jamais des téléphones des invités"
  ] },
  { v: "2.12.8", d: "17/12/2026", t: "📺 iPad : le tableau des scores ne dépasse plus", n: [
    "Écran TV sur iPad (4:3) : la page ne déborde plus à droite, le titre passe au-dessus des scores qui restent entiers",
    "Bouton « activer le son » plus petit, en bas à côté de la maison"
  ] },
  { v: "2.12.7", d: "17/12/2026", t: "📺 iPad / Safari : écran TV bien cadré", n: [
    "Sur iPad (et iPhone), la hauteur tenait compte de la barre d'adresse cachée : roue coupée en bas, scores coupés à droite. La hauteur réelle visible est maintenant mesurée",
    "Le bouton « Appuie ici pour activer le son » ne cache plus la roue sur l'écran TV (il passe en bas à droite)"
  ] },
  { v: "2.12.6", d: "17/12/2026", t: "🎨 Dessin sans écran : un seul dessin", n: [
    "Grimace sans écran : la photo de grimace s'affiche en grand en haut sur le téléphone de tout le monde",
    "Pendant un quiz, un mime, un vote ou un jeu, la roue devient une petite roue en haut avec le nom du jeu, le joueur et le temps restant (bataille navale : « À TOI ! » ou « X joue ») : elle ne recouvre plus le jeu",
    "Celui qui dessine a tout l'écran pour dessiner ; ceux qui devinent voient le dessin en haut et leur champ de réponse en bas (plus de double dessin)",
  ] },
  { v: "2.12.5", d: "17/12/2026", t: "👆 Tape-tape : plus de sortie de Safari", n: [
    "Pendant le tape-tape, tout l'écran devient la zone de tape (avec ton compteur) : impossible de toucher la barre de Safari ou de faire défiler la page en tapant vite",
  ] },
  { v: "2.12.4", d: "17/12/2026", t: "⏳ Salle d'attente plus claire", n: [
    "Dès la connexion, le téléphone affiche en grand « Ne fais rien, tu es en attente » (au lieu d'un long texte)",
  ] },
  { v: "2.12.3", d: "17/12/2026", t: "📱 Sans écran : une seule page", n: [
    "Le gros bouton « Activer la musique et les sons » devient une petite icône 🔊 en sans écran",
    "Photos : plus de cartes en bas pendant le jeu, une petite icône 📷 en haut à gauche ouvre le choix (photo de jeu ou photo pour le diaporama) ; elles restent à l'inscription",
    "Sans écran, chaque téléphone n'a plus qu'une seule page et une seule connexion : la roue en haut et ton jeu en bas sont dans le même écran (fini les deux écrans empilés)",
    "La roue est un peu moins grande sur le téléphone pour que « Au tour de… » ne soit plus coupé et qu'il reste plus de place pour les boutons",
    "Le message « Tu es dans la partie ! » est masqué en sans écran ; photo de roue sur une seule ligne",
    "Photo, selfie et réactions rétrécis (une seule ligne) pour laisser la place au jeu",
    "Plus de doublons : « Au tour de… » et ton nom/points ne s'affichent plus deux fois (en haut avec la roue et en bas)",
  ] },
  { v: "2.12.0", d: "17/12/2026", t: "📱 Sans écran : nouvel affichage + resynchronisation", n: [
    "La roue est grande pendant qu'elle tourne, puis devient une petite roue avec le nom du jeu et du joueur en haut pendant les duels : tout l'écran sert au jeu",
    "Resynchronisation automatique toutes les 5 s et au réveil du téléphone : un appareil en retard (ou bloqué) rattrape tout seul",
    "Connexion zombie détectée (plus de message depuis 20 s) : reconnexion automatique",
  ] },
  { v: "2.11.5", d: "17/12/2026", t: "📱 Mode sans écran", n: [
    "En mode « sans écran », la roue s'affiche toujours sur les téléphones, même si une page télé est restée ouverte quelque part",
  ] },
  { v: "2.11.4", d: "16/12/2026", t: "⚽ Gardien de penalty plus joli", n: [
    "Nouveau gardien dessiné : maillot numéro 1, shorts, chaussettes, gros gants, visage expressif",
  ] },
  { v: "2.11.3", d: "16/12/2026", t: "🚢 Correctif bataille navale", n: [
    "La grille pour placer ses bateaux s'affichait toute petite : elle est maintenant en pleine largeur et les cases se touchent bien (idem Simon, morpion, intrus)",
  ] },
  { v: "2.11.2", d: "16/12/2026", t: "⚽ Penalty avec gardien, bras de fer en grand, jeux sans clignotement", n: [
    "Le but s'affiche en grand sur la télé : le ballon file dans la lucarne choisie (gauche, centre, droite) et le gardien plonge",
    "Tous les jeux passent en plein écran sur la télé pendant qu'on joue (la roue revient à la fin)",
    "Bataille navale plus claire : consignes, légende, compteur de bateaux touchés",
    "Animateur : nouveau bouton « Lancer un jeu face à face » pour envoyer n'importe quel jeu entre deux joueurs au choix",
    "Simon en 3 manches (premier à 2) ; le duel Vrai/Faux affiche le bon symbole sur la télé",
    "Correctif Mini-jeux : le tour passe bien au joueur suivant (plus de joueur bloqué)",
    "Penalty en direct : on voit sur la télé le but pendant que le tireur et le gardien choisissent, puis un petit suspense avant le tir",
    "Bras de fer en grand : deux bras qui s'affrontent et se déplacent vers le perdant, avec les noms de chaque côté, tremblement quand ça chauffe",
    "Penalty : vrai gardien (personnage jaune) qui plonge, pelouse et ballon sur le point de penalty ; plus de clignotement sur la télé pendant les jeux rapides (bras de fer, tape-tape)",
    "Voix : le duel Quiz / Vrai-Faux n'annonce plus « calcul » ; bouton « Lancer ce jeu » avec message si ça ne part pas",
    "Effet BUUUT (filet qui tremble, flash) ou ARRÊTÉ ; même animation sur les téléphones",
  ] },
  { v: "2.11.0", d: "16/12/2026", t: "🎮 7 nouveaux mini-jeux à 2 téléphones", n: [
    "🔥 Patate chaude · 💪 Bras de fer · ⏱️ Stop à 5 secondes · 🎨 Simon · 🔍 Trouve l'intrus · ⭕ Morpion · 🚢 Bataille navale",
    "Tout se voit en direct sur la télé : la bombe qui passe, la barre du bras de fer, les couleurs de Simon, la grille de l'intrus, le morpion et les tirs de la bataille navale",
    "Dispo dans les défis et dans la partie Mini-jeux (roue avec le nom du jeu) ; on active ou coupe chaque jeu dans « Au programme »",
  ] },
  { v: "2.10.1", d: "16/12/2026", t: "🎡 Mini-jeux : le nom du jeu sur la roue", n: [
    "Dans la partie Mini-jeux, chaque case de la roue porte le nom d'un jeu (Calcul, Quiz, Vrai/Faux, Penalty, Réflexe, Tape-tape, Pierre-feuille-ciseaux) et la roue s'arrête vraiment sur le jeu qui va être joué",
  ] },
  { v: "2.10.0", d: "16/12/2026", t: "🎮 Nouvelle partie : Mini-jeux", n: [
    "Sur l'accueil, nouveau bouton « 🎮 Mini-jeux (duels, sans gages) » : la roue ne propose que les jeux face à face (calcul, quiz, vrai/faux, penalty, réflexe, tape-tape, pierre-feuille-ciseaux)",
    "Le joueur dont c'est le tour choisit son adversaire (le mieux classé est présélectionné), le gagnant +2, le perdant −2, puis la partie enchaîne toute seule",
    "Dans « Au programme », on peut couper les jeux qu'on ne veut pas. D'autres mini-jeux pourront être ajoutés à cette partie",
  ] },
  { v: "2.9.8", d: "16/12/2026", t: "👆 Défis : Tape-tape et Pierre-feuille-ciseaux", n: [
    "👆 Tape-tape : 10 secondes pour taper le plus de fois possible sur son bouton, les compteurs montent en direct sur la télé",
    "✊ Pierre-feuille-ciseaux : choix en secret puis révélation en même temps, premier à 2 manches (égalité = on rejoue)",
    "Activables ou coupables dans « Au programme » → ⚔️ Défis face à face",
  ] },
  { v: "2.9.7", d: "16/12/2026", t: "⚽ Défis : Penalty et Réflexe", n: [
    "⚽ Penalty : à tour de rôle, l'un tire (gauche, centre, droite) et l'autre plonge. 3 tirs chacun, en cas d'égalité on continue",
    "⚡ Réflexe : l'écran du téléphone passe du rouge au vert au hasard, le premier à taper gagne la manche (taper trop tôt = manche perdue). Premier à 2 manches",
    "Mime / dessin à deux morceaux (ex. « Cactus dans le désert ») : trouver seulement « cactus » ou « désert » donne déjà +1 (une fois), le reste des points si on trouve tout",
    "Les deux se choisissent dans le défi et se coupent / s'activent dans « Au programme » → ⚔️ Défis face à face",
  ] },
  { v: "2.9.6", d: "16/12/2026", t: "⚔️ Défis : quiz et vrai/faux en face à face", n: [
    "Quand tu lances un défi, tu peux maintenant choisir : 🧮 Calcul, ❓ Quiz (5 questions à 4 choix) ou ⚡ Vrai/Faux (5 phrases)",
    "Le gage jugé par vote (blagues…) est coupé par défaut. Tout se règle dans « Au programme » → ⚔️ Défis face à face : tu actives ou coupes chaque épreuve",
    "Même règle que le calcul : un seul essai par question, le meilleur gagne +2, le perdant −2, la partie reprend toute seule",
  ] },
  { v: "2.9.5", d: "16/12/2026", t: "✏️ Dessins et mimes plus indulgents", n: [
    "Les réponses sont acceptées plus facilement : « cow-boy », « cowboy sur un cheval » ou « cowboy cheval » valident « Cowboy à cheval » (l'essentiel du mot suffit, fautes légères tolérées)",
    "Pendant qu'on dessine, la barre d'émojis ne recouvre plus les outils (gomme, effacer, taille)",
    "Chaise musicale : le premier à buzzer gagne +1 au lieu de +3 (le décalage des téléphones jouait trop pour un si gros gain)",
  ] },
  { v: "2.9.4", d: "16/12/2026", t: "🛟 Quiz pour tous : plus de blocage", n: [
    "Si tout le monde avait raté (ou laissé filer) la question d'avant, plus personne n'est bloqué sur la suivante : avant, la question restait sans joueur",
  ] },
  { v: "2.9.3", d: "16/12/2026", t: "⚔️ Défis sans animateur", n: [
    "Face à face en défi : plus besoin de l'animateur. Quand l'épreuve est finie, les autres joueurs votent pour le gagnant (s'il n'y a que 2 joueurs, ce sont eux qui votent)",
    "Après un défi, la partie reprend toute seule au bout de quelques secondes",
    "Duel de calcul : le niveau Dur est un peu plus facile",
    "Quiz : le chrono ne se perd plus pendant le choix « Choix multiple / J'écris » : les 10 s (ou 20 s en écrivant) démarrent une fois le choix fait",
    "Quiz « J'écris la réponse » : la case repart vierge à chaque nouvelle question ou nouvel essai, et un bouton ✖ efface d'un coup",
  ] },
  { v: "2.9.2", d: "16/12/2026", t: "⚔️ Défis : calcul ou face à face", n: [
    "Le face à face et le duel de calcul ne sortent plus sur la roue : ils sont réservés aux défis entre joueurs",
    "Celui qui défie choisit l'épreuve (calcul avec niveau, ou face à face avec une épreuve tirée au hasard), puis son adversaire",
    "Face à face en défi : l'animateur désigne le gagnant (+2), le perdant perd 2 points",
    "Les règles affichées sur la télé expliquent les défis",
    "Solo et équipes : plus de case Joker sur la roue, les défis la remplacent (elle reste pour Anniversaire et EVG/EVJF)",
  ] },
  { v: "2.9.1", d: "16/12/2026", t: "⚔️ Défis entre joueurs", n: [
    "Solo et équipes : en haut du téléphone, le bouton « ⚔️ Défi » permet à n'importe qui de défier quelqu'un en duel de calcul pendant une pause (quand la roue attend), 2 fois par joueur et par partie",
    "Grand écran d'alerte sur la télé : « ATTENTION — DÉFI ! » avec le nom et la photo du joueur qui défie, pendant qu'il choisit son adversaire et le niveau",
    "Gagnant +2, perdant −2 ; ensuite la partie reprend avec la personne qui devait tourner la roue",
  ] },
  { v: "2.9.0", d: "16/12/2026", t: "🧮 Duel de calcul", n: [
    "Nouveau mini-jeu dans la roue : 5 calculs (5+5, 3+8… puis de plus en plus durs), le plus rapide à donner le bon résultat marque le point",
    "Le joueur dont c'est le tour choisit qui il provoque (le mieux classé est proposé par défaut, avec les points affichés) et le niveau : facile, moyen ou dur",
    "À la fin : le meilleur gagne +2 points, le perdant en perd 2 (jamais sous zéro). un seul essai par calcul, 15 s par calcul",
    "Activable ou coupable comme les autres mini-jeux (Au programme)",
  ] },
  { v: "2.8.3", d: "16/12/2026", t: "🃏 Jokers du quiz plus clairs", n: [
    "Les boutons Indice et 50/50 expliquent ce qu'ils font (lettres de la réponse / 2 mauvaises réponses retirées)",
    "Rappel : 2 jokers par partie, chacun coûte 5 secondes au quiz",
    "Le 50/50 n'apparaît qu'une fois « Choix multiple » choisi, quand les réponses sont visibles",
  ] },
  { v: "2.8.2", d: "16/12/2026", t: "✅ Vrai ou faux plus clair", n: [
    "Après un vrai ou faux, chaque joueur voit ce qu'il a répondu (VRAI ou FAUX) avec ✅ ou ❌, et plus seulement les gagnants sur l'écran",
    "Phrase du Mont-Saint-Michel reformulée (Manche, plus de débat Bretagne / Normandie)",
  ] },
  { v: "2.8.1", d: "16/12/2026", t: "🔄 Mise à jour de l'écran", n: [
    "Le bouton « Mettre à jour l'appli » de l'animateur met aussi à jour l'écran de la télé (appli Android ou navigateur)",
  ] },
  { v: "2.8.0", d: "16/12/2026", t: "✏️ Dessins : difficulté, durée, liste", n: [
    "Dessin : environ 1 sur 3 est difficile (réglable : que des faciles, 1 sur 3, 1 sur 2, que des difficiles)",
    "Durée du dessin réglable (1 min à 3 min), 1 min 30 par défaut",
    "Liste des dessins : voir tout, retirer ceux qu'on ne veut pas, ajouter les siens (faciles ou difficiles)",
    "Roue : la languette du haut est poussée par chaque picot et revient comme un ressort (plus réaliste)",
    "Correction : à l'arrêt de la roue, un dessin n'affiche plus « Mime ! » (ni « Souvenir ! » pour les mini-jeux)",
  ] },
  { v: "2.7.19", d: "16/12/2026", t: "✏️ Fin de dessin", n: [
    "Dessin : à la fin du chrono, la télé revient à la roue avec le mot et les gagnants (plus de mots écrasés en bas), et le tracé des traits est moins gourmand",
  ] },
  { v: "2.7.18", d: "16/12/2026", t: "🎚 Réglages du son + dessin maître", n: [
    "Bouton « Réglages du son » : curseurs musique, voix et bruitages, qui agissent tout de suite sur l'écran",
    "Quand quelqu'un dessine, l'animateur voit son dessin sur son téléphone (il avait disparu en 2.7.10 quand une télé est connectée)",
  ] },
  { v: "2.7.17", d: "16/12/2026", t: "🔊 Voix plus claire", n: [
    "Pendant que la voix parle, les bruitages (fanfare, applaudissements, clacs de la roue) baissent aussi, pas seulement la musique",
    "Roue : le « clac clac » de la languette ne sonnait jamais (bug) : il est enfin audible",
    "Voix un peu plus posée et choix de la voix française la plus nette disponible",
  ] },
  { v: "2.7.16", d: "16/12/2026", t: "🎵 Musique plus stable", n: [
    "Musique : fin des bruits bizarres et des retours en arrière (deux fondus qui se battaient, boucle de secours qui continuait sous la vraie musique)",
    "« Bienvenue ! » ne s'affiche plus à chaque rechargement de la télé",
  ] },
  { v: "2.7.15", d: "16/12/2026", t: "🕐 Heures dans Mes parties", n: [
    "La liste « Mes parties » affiche aussi l'heure (dernière ouverture de la partie)",
  ] },
  { v: "2.7.14", d: "16/12/2026", t: "🔄 Mise à jour en pleine partie", n: [
    "Bouton « Mettre à jour l'appli » dans le panneau animateur, utilisable à tout moment",
    "Roue : le « clac clac » de la languette est plus net et plus fort, comme une vraie roue",
    "En pleine partie, un bandeau prévient quand une nouvelle version est disponible (sans recharger tout seul)",
  ] },
  { v: "2.7.13", d: "16/12/2026", t: "🪑 Chaise musicale expliquée", n: [
    "La voix explique le jeu avant de commencer, puis lance « Attention, soyez prêts ! 3, 2, 1, c'est parti ! »",
    "La musique de la chaise musicale est plus forte",
  ] },
  { v: "2.7.12", d: "16/12/2026", t: "🖼️ Dessin plus grand", n: [
    "Sur la télé, le carré de dessin est agrandi (environ 8 % de plus)",
  ] },
  { v: "2.7.11", d: "16/12/2026", t: "📜 Règles : la voix attend", n: [
    "Pendant l'affichage des règles, la voix ne désigne plus le premier joueur : elle l'annonce quand l'animateur valide « Règles expliquées »",
  ] },
  { v: "2.7.10", d: "16/12/2026", t: "✏️ Dessin : réponse visible", n: [
    "Sur un téléphone sans télé, le champ pour écrire sa réponse remonte juste sous le dessin (plus de 2e dessin qui le pousse en bas)",
  ] },
  { v: "2.7.9", d: "16/12/2026", t: "🔁 Chacun son tour", n: [
    "Un joueur dont le téléphone se met en veille quelques secondes ne perd plus sa place : fini les tours qui s'enchaînent pour le même joueur",
  ] },
  { v: "2.7.8", d: "16/12/2026", t: "🔊 Voix bien audible", n: [
    "Quand la voix lit une question, la musique baisse beaucoup plus (et ne remonte plus par erreur entre deux phrases)",
    "Relecture des Vrai ou faux : 11 affirmations discutables remplacées par des certitudes (ex. les bananes)",
  ] },
  { v: "2.7.7", d: "16/12/2026", t: "📜 Règles sous le contrôle de l'animateur", n: [
    "Au départ, les règles restent affichées sur la télé et la roue est bloquée : l'animateur les explique, puis touche « Règles expliquées, on commence »",
    "Le bouton « 📜 Afficher les règles sur la télé » fonctionne pareil en cours de partie",
  ] },
  { v: "2.7.6", d: "16/12/2026", t: "✂️ Recadrer sa photo de fond", n: [
    "Deux nouveaux fonds : 🎄 Noël (sapins illuminés, guirlandes, neige) et 🎆 Nouvel An (feux d'artifice)",
    "Photo de fond : on la déplace au doigt et on zoome (pincer ou curseur) pour choisir le cadrage exact avant de l'envoyer sur la télé",
  ] },
  { v: "2.7.5", d: "16/12/2026", t: "🎨 Fonds plus élégants", n: [
    "Nouveaux arrière-plans animés, plus soignés et sans emoji : coucher de soleil sur la mer, neige, forêt avec lucioles, aurore boréale, soirée club, océan, automne, or et noir",
  ] },
  { v: "2.7.4", d: "16/12/2026", t: "🎨 Fond : liste compacte", n: [
    "Choix du fond sur téléphone : thèmes en 2 colonnes, aperçu toujours visible en haut, plus de contenu coupé",
  ] },
  { v: "2.7.3", d: "16/12/2026", t: "🎨 Aperçu du fond", n: [
    "Arrière-plan de la télé : aperçu animé directement sur ton téléphone avant de valider (réglable dès le salon, avant de commencer)",
  ] },
  { v: "2.7.2", d: "16/12/2026", t: "✏️ Dessin en plein écran", n: [
    "Pendant le dessin, la télé affiche uniquement le dessin en grand (la roue et le tableau reviennent ensuite sur l'écran principal)",
    "Bouton « 🎨 Arrière-plan de la télé » pour l'animateur : thèmes animés (plage, neige, forêt, espace, fête, océan, automne) ou une photo de son téléphone",
    "Bouton « 🏆 Classement en grand écran » pour l'animateur : tous les joueurs (ou équipes) s'affichent en plein écran sur la télé, jusqu'à ce qu'il referme ou relance la roue",
    "Beaucoup de joueurs : le tableau montre les 5 premiers, le joueur dont c'est le tour s'il est plus loin, et « + N autres joueurs »",
  ] },
  { v: "2.7.1", d: "16/12/2026", t: "🎲 Mini-jeux à la carte", n: [
    "Vrai/Faux, Chaise musicale, Pari et Face à face se cochent maintenant un par un dans « On joue à quoi ? » et « Au programme »",
  ] },
  { v: "2.7.0", d: "16/12/2026", t: "🎲 4 mini-jeux dans la roue", n: [
    "⚡ Vrai ou faux express : tout le monde répond en 10 s (+1, le plus rapide des bons +2)",
    "🪑 Chaise musicale du buzz : la musique s'arrête d'un coup, le premier à buzzer gagne +3 (buzzer trop tôt = −1)",
    "🔮 Le pari : les autres parient que le joueur trouve ou se plante (+1 si bon pari), lui gagne +2 s'il trouve",
    "🥊 Face à face : deux joueurs s'affrontent sur un défi, l'animateur désigne le gagnant (+2)",
    "Chaque mini-jeu s'active ou se coupe séparément dans « On joue à quoi ? » (solo et équipes)",
  ] },
  { v: "2.6.4", d: "16/12/2026", t: "✏️ Dessine, c'est gagné !", n: [
    "Nouveau jeu dans la roue (solo / équipes, à cocher dans « On joue à quoi ? ») : un joueur reçoit un mot secret et le dessine sur son téléphone (couleurs, 3 épaisseurs, gomme, tout effacer)",
    "Le dessin apparaît en direct sur l'écran et sur les téléphones des autres, qui écrivent leur réponse : 2 minutes, devineurs +3 / +2 / +1, et le dessinateur gagne plus : +4 dès qu'un joueur trouve, +1 par autre",
  ] },
  { v: "2.6.3", d: "16/12/2026", t: "Écran WINNERS et case Grimace", n: [
    "Fin de partie solo / équipes : écran « WINNERS » avec la photo du gagnant en grand, son nom, ses points et un feu d'artifice (✕ pour le fermer)",
    "Nouvelle case 🤪 GRIMACE sur la roue (solo / équipes, avec les gages) : le joueur se prend en photo avec sa plus belle grimace, +1 point dans tous les cas, et la photo s'affiche en grand sur l'écran",
  ] },
  { v: "2.6.2", d: "16/12/2026", t: "Joker : c'est le joueur qui choisit", n: [
    "Solo et équipes : quand la roue tombe sur Joker, la personne choisit elle-même sur son téléphone (l'animateur peut toujours le faire aussi)",
    "Tour des joueurs : ordre fixe (ordre d'inscription) au lieu d'un tirage au sort à chaque tour, pour que ce soit toujours logique",
    "Ses choix : 🎁 Cadeau +2 · ✖️2 Quitte ou double (quiz : points ×2 si juste, −2 si faux) · 🎯 Voler 3 points à quelqu'un (quiz) · ⚔️ Défier quelqu'un en duel de quiz · 🙌 Gage collectif",
  ] },
  { v: "2.6.1", d: "16/12/2026", t: "Quiz pour tous OU pour le joueur seul", n: [
    "Quand la roue tombe sur Quiz, c'est tiré au sort (solo et équipes) : soit « pour tous » (buzz), soit « pour le joueur seul » : il répond direct, sans buzz, en 10 s (20 s en écrivant), les autres regardent",
    "Pour le joueur seul : bonne réponse +2 (ou +4 en écrivant), mauvaise réponse ou trop lent −1, et la question est finie",
  ] },
  { v: "2.6.0", d: "16/12/2026", t: "La musique baisse quand la voix parle", n: [
    "Quand la voix lit une question (quiz, duel) ou une annonce, la musique descend et remonte dès la fin de la phrase (sur iPhone : courte pause puis reprise)",
  ] },
  { v: "2.5.9", d: "16/12/2026", t: "Écran d'attente avec beaucoup d'inscrits", n: [
    "Avant le départ, le tableau des scores (tous à 0) ne s'affiche plus : il recouvrait le QR quand il y avait du monde",
    "Les inscrits apparaissent en petites puces qui rétrécissent selon leur nombre (jusqu'à 48, puis « +N »)",
  ] },
  { v: "2.5.8", d: "16/12/2026", t: "iPhone : la musique ne se coupe plus au 2e morceau", n: [
    "Sur iPhone/iPad, la musique enchaîne les morceaux sans couper (un seul lecteur audio, pas de fondu)",
    "Écran d'attente sur téléphone : le petit QR animateur est masqué (le bouton suffit), plus de coupure en bas de page",
  ] },
  { v: "2.5.7", d: "16/12/2026", t: "Musique sur l'écran « Écran prêt »", n: [
    "L'écran en attente de connexion (rétro / télé) peut jouer la musique d'ambiance pendant que tu règles ta partie : un appui sur OK (ou sur l'écran) la lance",
    "Dès que tu connectes l'écran à ta partie, il affiche l'attente avec le QR invités ; un nouvel appui sur OK relance le son",
  ] },
  { v: "2.5.6", d: "16/12/2026", t: "Choix « Avec écran / Sans écran »", n: [
    "Animateur, avant le départ : deux boutons « 📺 Avec écran » ou « 📱 Sans écran », modifiables à tout moment dans l'attente",
    "Sans écran : le son (musique, voix, effets) sort de ton téléphone ; avec écran : de la télé. Le bloc « Connecter l'écran » disparaît en mode sans écran",
  ] },
  { v: "2.5.5", d: "16/12/2026", t: "Écran d'attente : le QR sert aux invités", n: [
    "L'écran du début affiche en grand le QR pour rejoindre la partie (avec le code) et la liste des inscrits, sur fond de musique",
    "Le QR animateur passe en petit en bas, et seulement tant qu'aucun animateur n'est connecté",
    "« C'est moi l'animateur » s'ouvre dans un nouvel onglet : la musique d'attente ne s'arrête plus",
  ] },
  { v: "2.5.4", d: "16/12/2026", t: "La voix lit les questions", n: [
    "Quiz et duel : la voix énonce la question à voix haute au moment où le buzz s'ouvre",
  ] },
  { v: "2.5.3", d: "16/12/2026", t: "Quiz : fini le buzz « pour réfléchir après »", n: [
    "Après un buzz, tu as 10 s pour répondre (20 s si tu choisis d'écrire, +5 s par joker) : compte à rebours visible sur ton téléphone et sur la télé",
    "Trop lent ou mauvaise réponse : −1 point, et tu passes la question suivante (le buzz est bloqué pour toi)",
    "Parties sans télé : le téléphone de l'animateur peut jouer la musique et les sons (bouton « Activer sur ce téléphone »)",
    "Paysage : roue plus petite et panneau d'infos défilable, plus rien n'est coupé",
  ] },
  { v: "2.5.2", d: "16/12/2026", t: "L'animateur-joueur ne se perd plus", n: [
    "Quand tu joues aussi, ton écran joueur se rouvre tout seul au départ de la partie (plus besoin de recliquer sur « Je joue aussi »), et le bouton devient « Mon écran joueur »",
    "Le bouton « Je ne joue pas » n'est plus accessible depuis ton écran joueur : plus de risque de quitter ta place par erreur",
    "Dans la barre du haut de ton écran joueur, « Commencer le jeu » est disponible dès l'attente",
    "Parties sans télé en paysage : la roue et l'info en colonne à gauche, plus de chevauchement avec les scores",
  ] },
  { v: "2.5.1", d: "16/12/2026", t: "Pop-up de départ, minuteur de gage, duel « Prêt »", n: [
    "Solo et équipes : un gros pop-up « On joue à quoi ? » (Gages / Quiz / Mimes) s'affiche à chaque début de partie, il faut choisir avant de commencer",
    "Gages : l'animateur peut lancer un minuteur (30 s, 1, 2, 3 min ou durée libre), affiché sur la télé et les téléphones, avec tic-tac sur la fin",
    "Duel : les deux joueurs se préparent, puis « Prêt, c'est parti » ouvre les buzzers",
    "Parties sans télé : astuce rappelant qu'en paysage la roue passe à gauche et le jeu à droite",
  ] },
  { v: "2.5.0", d: "16/12/2026", t: "Une vraie logique : roue, « Prêt », écrans", n: [
    "La roue freine d'abord : rien n'est dévoilé ni chronométré tant qu'elle n'est pas arrêtée (télé, téléphones joueurs et animateur)",
    "Mime et quiz : une fois la case révélée, le mimeur (ou le joueur dont c'est le tour, ou l'animateur) appuie sur « Prêt, c'est parti ». Le chrono d'1 minute et les buzz ne démarrent qu'à ce moment-là, annoncés par la télé",
    "Télé connectée : le téléphone de l'animateur n'affiche plus la roue en double. Sans télé : roue en direct sur son téléphone, et chaque joueur voit la roue puis son jeu",
    "L'animateur qui joue aussi voit exactement comme les autres joueurs (plein écran, sans le mot du mime ni les réponses) avec une barre de commandes en haut (Tourner, STOP, C'est parti, Suite…)",
  ] },
  { v: "2.4.8", d: "15/12/2026", t: "Le son de l'écran, enfin visible", n: [
    "Le téléphone animateur indique si le son de la télé est activé (✅) ou pas encore (🔇)",
    "Sur la télé, n'importe quelle touche de la télécommande débloque le son ; si le navigateur l'autorise déjà, il s'active tout seul",
  ] },
  { v: "2.4.7", d: "15/12/2026", t: "Roue et annonce bien synchronisées", n: [
    "Après STOP, « Mime ! » / « Quiz ! », la voix et le chrono ne démarrent qu'une fois la roue vraiment arrêtée sur la case (buzz et réponses bloqués pendant le freinage)",
    "La roue en direct de l'écran animateur se recharge toute seule si elle décroche de la partie",
  ] },
  { v: "2.4.6", d: "15/12/2026", t: "Le jeu s'affiche même sans appui sur la télé", n: [
    "Quand la partie démarre, le rideau « Démarrer le jeu » de la télé disparaît tout seul (les règles et la roue ne restent plus cachées) ; un bouton « 🔊 Appuie ici pour activer le son » apparaît, à presser une fois",
    "Appli Android : le son et le rideau se débloquent tout seuls",
  ] },
  { v: "2.4.5", d: "15/12/2026", t: "Écran sans retour vers l'appli", n: [
    "Écran en attente : plus de bouton « Accueil », et le bouton 🏠 de l'écran ramène à « Écran prêt » (jamais à l'appli entière)",
  ] },
  { v: "2.4.4", d: "15/12/2026", t: "Écran, roue et mise à jour automatique", n: [
    "Correctif important : on peut de nouveau TAPER dans la recherche de musique et dans les réponses écrites (quiz et mime) sur iPhone ; le champ ne se vide plus quand l'écran se met à jour",
    "Apple Music : le bouton est maintenant un vrai lien direct vers le titre (préparé à l'avance), le titre est aussi copié",
    "Adresse courte pour la télé / le rétroprojecteur : balance-ta-roue.dam-cigogne.workers.dev/ecran ouvre directement « Écran prêt »",
    "Mise à jour automatique : quand la partie est au calme (attente, entre deux tours), l'appli se recharge toute seule si une nouvelle version est publiée (écran, animateur, joueurs)",
    "Roue géante sur l'écran (elle prend toute la hauteur), photo de la personne agrandie au centre",
    "La roue s'arrête sur la même case sur tous les écrans (télé et téléphones) : celle qui correspond à ce qui est annoncé",
    "Téléphone en paysage : la roue à gauche, les commandes de l'animateur à droite (et pareil pour l'écran de joueur combiné)",
    "Animateur : un gros bouton d'action toujours visible en bas (Tourner la roue, STOP, Résultat du vote, Suite, Annuler)",
    "Écran : « Scanne et rejoins la partie ! » et « N joueurs inscrits » au lieu de « Scanne et balance » / « surprises » (qui ne concernent que l'anniversaire et l'EVG)",
    "Téléphone des joueurs (Solo / Équipes) : message d'accueil et de confirmation adaptés (gages, quiz et mimes ; plus de « personne ne saura que c'est toi »)",
    "Écran : sous le QR, « Scanne pour rejoindre la partie » ; la ligne « la roue décide » liste ce qui est activé (gage, quiz, mime)",
  ] },
  { v: "2.4.3", d: "15/12/2026", t: "Mime 1 min, roue cohérente, son constant", n: [
    "Roue plus grande sur l'écran, avec la photo de la personne agrandie au centre",
    "Solo / Équipes : les cases de la roue portent maintenant GAGE, QUIZ et MIME selon ce que tu as choisi, et la roue s'arrête sur la case qui correspond (fini « Souvenir » ou « Quiz » quand c'est un mime)",
    "Musique : volume constant (plus de hauts et de bas selon les étapes), réglable avec − / + par l'animateur",
    "Le mime dure maintenant 1 minute (au lieu de 2)",
    "Quand l'animateur joue aussi : son écran de joueur passe en plein écran avec une barre de commandes en haut (🎡 Tourner, STOP, Suite, Résultat du vote, Annuler), la roue s'ouvre avec 🎡 et ⏭ passe la musique ; fini l'écran coupé en deux",
  ] },
  { v: "2.4.2", d: "15/12/2026", t: "Son avant le départ et mode test", n: [
    "Salon d'attente : carte « 🔊 Son de l'écran » (musique d'ambiance en option, volume, bouton 🔔 Tester le son qui joue une fanfare sur l'écran)",
    "Mode test : le faux joueur dont c'est le tour arrête la roue tout seul (plus de blocage sur STOP)",
    "Mode test : si tu joues aussi, les faux joueurs te laissent le temps de buzzer au quiz",
    "Le bouton STOP n'est plus caché par le bouton « Je joue aussi »",
  ] },
  { v: "2.4.1", d: "15/12/2026", t: "Écran en attente plus fiable", n: [
    "L'appli Android (APK) s'ouvre directement sur « Écran prêt » : plus besoin de passer par l'accueil sur la télé",
    "Connecter l'écran : le message (⏳ / ✅ / ❌) reste affiché et la télé vérifie la connexion sans cache",
  ] },
  { v: "2.4", d: "15/12/2026", t: "Salon entre amis : mime et programme au choix", n: [
    "Solo et Équipes : tu choisis ce qu'on joue (🎯 gages, ❓ quiz, 🎭 mime), avant le départ et pendant la partie",
    "Quiz solo / équipes ouvert à tous : tout le monde buzze, le plus rapide répond, s'il se trompe (−1 pt) le buzz se rouvre pour les autres",
    "Quiz solo / équipes : après le buzz, on choisit « choix multiple » (+2 pts) ou « j'écris la réponse » (+4 pts, jugé par l'appli)",
    "2 jokers par joueur et par partie : 🔤 indice (premières lettres de la réponse) et ✂️ 50/50 (retire 2 mauvaises réponses)",
    "Au départ d'une partie Solo ou Équipes, les règles s'affichent sur la télé (points gagnés et perdus) ; bouton « 📜 Règles » pour les réafficher",
    "Mime : tic-tac sur la télé pendant les 10 dernières secondes (de plus en plus aigu) et buzzer de fin",
    "Anti-triche mime : le mimeur gagne 1 point seulement si au moins une personne trouve",
    "Mime chronométré (1 min) : le mimeur voit le mot sur son téléphone, tous les autres écrivent leur réponse, l'appli juge toute seule ; le plus rapide marque le plus (3, 2 puis 1 pt), le mimeur gagne 1 pt si au moins un joueur trouve",
    "9 catégories de mots : films, animaux, métiers, actions, sports, objets, personnages, situations, chansons",
    "Bouton « Lancer un mime maintenant » pour l'animateur",
    "Invités : en rouvrant le lien sur un autre téléphone avec le même prénom et nom, on retrouve sa place (plus de doublon)",
    "Le lien de l'appli Android (APK) est sur l'accueil, avec l'adresse à taper dans Downloader",
    "Écran en attente (Fire Stick, rétro, PC) : la télé affiche un code à 4 chiffres, tu le tapes sur ton téléphone animateur (ou tu scannes le QR) et la télé se connecte, sans rien taper à la télécommande" ] },
  { v: "2.3", d: "15/12/2026", t: "Logo géant avant le départ", n: [
    "Avant le démarrage, le logo s'affiche en très grand sur la télé et pulse doucement : la roue reste une surprise",
    "Fondu enchaîné de 2 secondes entre les morceaux, comme un DJ",
    "Le bouton Apple Music ouvre directement le bon titre (sinon le titre est copié pour le coller)",
    "Musique : 19 idées de tubes à toucher, et le champ de recherche ne se vide plus" ] },
  { v: "2.2", d: "15/12/2026", t: "Consigne IA toute prête", n: [
    "La consigne pour l'IA est complète dans l'appli : un bouton la copie, ou tu la lis et la sélectionnes toi-même" ] },
  { v: "2.1", d: "15/12/2026", t: "Tes gages et tes quiz", n: [
    "Liste des gages et quiz modifiable : masquer, remettre, modifier, supprimer, ajouter",
    "Importer des listes faites par une IA (texte ou fichier) avec une consigne toute prête, et exporter ta liste",
    "Pack IA n°1 : 15 gages et 16 questions à ajouter en un clic",
    "Tes choix sont gardés sur ton téléphone et appliqués à chaque partie" ] },
  { v: "2.0", d: "15/12/2026", t: "Bouteille centrée", n: [
    "Nouvelle carte de score sur le téléphone animateur : anneau doré, barre de progression et compte à rebours",
    "La bouteille de champagne est recentrée sur l'écran",
    "Roue plus grande et centrée dans l'écran animateur" ] },
  { v: "1.9", d: "15/12/2026", t: "Liste des gages et quiz", n: [
    "Liste complète des gages et des quiz (avec réponses) pour l'animateur, avec recherche",
    "Réservée à l'animateur : les invités n'y ont pas accès" ] },
  { v: "1.8", d: "15/12/2026", t: "Écran plus lisible", n: [
    "Le bouton photo ne cache plus le texte sur les téléphones et les écrans en portrait" ] },
  { v: "1.7", d: "15/12/2026", t: "Roue toujours visible chez l'animateur", n: [
    "La roue en direct s'affiche sur le téléphone de l'animateur, avec ou sans télé" ] },
  { v: "1.6", d: "15/12/2026", t: "Consignes plus claires pour les invités", n: [
    "Souvenir : une anecdote croustillante sur la rencontre ou un souvenir commun, sans trop en dire et sans se nommer",
    "Gage : faisable dès aujourd'hui pendant la soirée, drôle mais correct",
    "Photo : une photo insolite ou drôle de la personne fêtée",
    "Exemples dans les champs d'écriture" ] },
  { v: "1.5", d: "15/12/2026", t: "Mises à jour visibles", n: [
    "Numéro de version et historique des nouveautés à l'ouverture",
    "Bouton « Mettre à jour » pour recharger la dernière version à la main",
    "Bouton « Voir le lien » de la page invité pour l'animateur" ] },
  { v: "1.4", d: "15/12/2026", t: "Duel, photos et scores", n: [
    "Duel buzzer en Solo/Équipes : le plus rapide répond, une erreur coûte 1 point et l'autre peut répondre",
    "Nouveau visuel des scores : barre de progression, couronne du leader, tour en cours",
    "Case PHOTO sur la roue : une photo se dévoile toute seule avec une animation",
    "3 photos par invité, photos déjà montrées grisées chez l'animateur",
    "Bouton « Démarrer le jeu »" ] },
  { v: "1.3", d: "15/12/2026", t: "Trois concepts de jeu", n: [
    "Anniversaire / EVG : souvenirs et gages des invités, la personne fêtée gagne ou perd les points",
    "Équipes : gages et quiz de l'appli, quiz équipe contre équipe",
    "Solo : chacun pour sa peau, gages et quiz de l'appli",
    "Roue visible en direct sur l'écran de l'animateur quand il n'y a pas de télé" ] },
  { v: "1.2", d: "15/12/2026", t: "Sans télé et mode test", n: [
    "Écran de la partie sur le téléphone des joueurs, animateur qui pilote depuis son téléphone",
    "Mode test avec faux joueurs, « Je joue aussi » pour l'animateur",
    "Affichage adapté à l'iPad ou à la télé en portrait" ] },
  { v: "1.1", d: "15/12/2026", t: "Équipes, Solo et logo", n: [
    "Modes Équipes (2 à 4) et Solo avec photo du joueur au centre de la roue",
    "Nouveau logo bleu nuit, icônes de l'appli" ] },
  { v: "1.0", d: "2026", t: "Le jeu de base", n: [
    "Roue, souvenirs et gages des invités, joker, jauge de champagne",
    "Quiz et duel buzzer, musique de fête, voix et sons, album photos",
    "Cartes QR à imprimer, parties sauvegardées" ] },
];
