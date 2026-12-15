# Balance ta Roue
Jeu de soirée : la télé affiche la roue, la personne fêtée a la télécommande, les invités écrivent en secret. Aucune installation.

## Point d'étape (à coller dans une nouvelle conversation)
Projet de Damien, dépôt dam-cigogne/balance-ta-roue. Jamais de publication sans son « Ok Github ».
- Fait (v1, testé en local avec 3 invités) : mode anniversaire et EVG/EVJF, 3 QR (animateur sur la télé, X sur le téléphone de l'animateur, invités), rencontres/souvenirs et gages (1 de chaque par personne), STOP, vote du gage, 1 joker par partie, l'animateur valide la réponse de X (nom affiché seulement si trouvé), duel buzzer culture G (QCM), scores, fin de partie, parties gardées 90 jours.
- Musique : extraits Deezer 30 s (/api/music, non testé contre Deezer réel), boucle synthétique en secours. Transitions animées sur la télé.
- Animateur : banque de gages (28 intégrés, ajout/retrait mémorisés sur son téléphone), duel par catégorie (culture G, sport, cuisine, ciné et musique, src/questions.js), case JOKER (2 max : +2, gage collectif, duel, carte blanche).
- Parties : liste « Mes parties » à l'accueil (par appareil), préparation à l'avance par lien partagé ou QR invités imprimés (8 cartes par A4 ou affiche), rejouer, quitter, effacer.
- Photo facultative de la personne fêtée au centre de la roue (/api/photo, effacée avec la partie).
- Musique pilotée par l'animateur : pause, suivant, volume, ambiances, effets rapides, recherche d'un titre ; chaque gage de la banque lance sa musique (TUNES dans public/app.js).
- Priorité aux surprises des invités ; quand elles sont épuisées, la roue pioche dans la réserve (public/gages.js). Si l'objectif est atteint avant, l'animateur peut continuer.
- Technique : Cloudflare Worker + Durable Object (src/worker.js), pages statiques dans public/ servies par le même Worker. Test : npm i && npm run dev.
- Points : auteur trouvé +3, raté -1 (auteur +1) ; gage réussi +2, raté -1 ; duel gagné +2, perdu -1. Objectif 15/20/30. Limite : 600 invités.
- En ligne : https://balance-ta-roue.dam-cigogne.workers.dev (Cloudflare, déploiement auto à chaque push).
- Morceau entier : bouton Apple Music sur le téléphone animateur (ouvre la recherche, coupe la télé).
- Jauge : bouteille de champagne (bulles, +points animés, bouchon qui saute à l'objectif).
- Album : chaque invité envoie une photo, l'animateur en ajoute autant qu'il veut (300 max) ; affichage en grand ou diaporama, depuis le téléphone ou la vignette en bas à droite de la télé.
- Relier un écran : « Afficher une partie ici » sur l'accueil (code de partie + code écran à 4 chiffres affiché chez l'animateur).
- Pauses (anniversaire) : 10/20/30/45 min depuis l'animateur, décompte sur l'écran, alarme à la fin jusqu'à la reprise ; les photos déjà dévoilées défilent en fond (les autres restent masquées, y compris dans la galerie télé).
- Présentateur vocal (coupable depuis l'animateur), bruitages synthétisés, réactions emoji des invités sur l'écran.
- Modes : anniversaire, EVG, équipes (2 à 4, choisies par les invités) et solo (chacun pour soi). À chaque tour un joueur joue pour lui ou son équipe (rotation), peut lancer et stopper la roue depuis son téléphone, et on ne lui fait pas deviner ses propres écrits.
- Appli Android (android/, APK fabriqué par GitHub Actions) : https://github.com/dam-cigogne/balance-ta-roue/releases/download/apk/balance-ta-roue.apk
- À faire : modes Équipes (rouge contre bleu) et Solo (vert et laiton).

## Mise en ligne (une seule fois)
Cloudflare > Workers & Pages > Create > Import a repository > balance-ta-roue > Deploy. Ensuite chaque envoi sur GitHub met le jeu à jour.
