// Mini-jeux : vrai ou faux express + défis face à face
export const VF = [
  ["Les chauves-souris sont aveugles.", false], ["Le miel ne se périme jamais.", true], ["La Grande Muraille de Chine se voit à l'œil nu depuis la Lune.", false],
  ["Un poulpe a trois cœurs.", true], ["Les chameaux stockent l'eau dans leurs bosses.", false], ["Paris est la capitale la plus peuplée d'Europe.", false],
  ["La foudre ne tombe jamais deux fois au même endroit.", false], ["Le Groenland est la plus grande île du monde.", true], ["Un jour sur Vénus dure plus longtemps qu'une année sur Vénus.", true],
  ["L'Australie est plus large que la Lune.", true], ["Les requins ont des os.", false], ["Les tomates sont des fruits.", true],
  ["Napoléon était très petit pour son époque.", false], ["Le mont Everest est la montagne la plus haute en partant de sa base.", false], ["Les dauphins dorment avec la moitié du cerveau.", true],
  ["Le verre est un liquide très lent.", false], ["Le Sahara est le plus grand désert chaud du monde.", true], ["Les fourmis ne dorment jamais.", false],
  ["La Tour Eiffel grandit un peu en été.", true], ["Le Mont-Saint-Michel est dans le département de la Manche.", true], ["Les empreintes digitales des jumeaux identiques sont identiques.", false],
  ["Le cœur d'une crevette est dans sa tête.", true], ["On utilise seulement 10 % de notre cerveau.", false], ["Les escargots ont des dents.", true],
  ["Les dromadaires ont une seule bosse.", true], ["Le cœur humain a quatre cavités.", true], ["Les girafes ont plus de vertèbres du cou que les humains.", false],
  ["Un nuage peut peser plus de 100 tonnes.", true], ["Les manchots vivent au pôle Nord.", false], ["La Russie est traversée par 11 fuseaux horaires.", true],
  ["Il n'y a pas de son dans le vide de l'espace.", true], ["Le sang des humains est bleu dans les veines.", false], ["La France compte plus de 100 départements.", true],
  ["L'abeille domestique meurt généralement après avoir piqué un humain.", true], ["Le soleil est une planète.", false], ["Les kiwis (fruits) viennent de Nouvelle-Zélande à l'origine.", false],
  ["Il y a plus d'étoiles dans l'univers que de grains de sable sur Terre (estimation).", true], ["Les éléphants sont les seuls animaux à ne pas pouvoir sauter.", false], ["Le Nil est un fleuve qui coule vers le nord.", true],
  ["La pizza margherita porte les couleurs du drapeau italien.", true], ["Un octet contient 8 bits.", true], ["Les araignées sont des insectes.", false],
  ["Le Vatican est le plus petit pays du monde.", true], ["Le Mont Blanc est le plus haut sommet d'Europe de l'Ouest.", true], ["Les vaches boivent du lait toute leur vie.", false],
  ["L'or est plus lourd que le plomb.", true], ["Le Japon est composé de plus de 6000 îles.", true], ["Un homme moyen produit de la salive en continu pendant toute sa vie.", true],
  ["Le koala est un ours.", false], ["Mars est la planète la plus proche du Soleil.", false], ["On a 206 os à l'âge adulte.", true],
  ["Le thé est la boisson la plus consommée au monde après l'eau.", true], ["Les poissons rouges ont une mémoire de 3 secondes.", false], ["Le chocolat est toxique pour les chiens.", true],
  ["La Joconde est exposée au musée d'Orsay.", false], ["Les manchots empereurs sont les plus grands manchots.", true],
];
export const DEFIS = [
  "Qui tient le plus longtemps sur une jambe, les yeux fermés ?", "Qui fait la plus belle grimace ? (les autres jugent)", "Pierre-feuille-ciseaux : au meilleur des 3 !",
  "Qui fait le plus de pompes en 20 secondes ?", "Qui imite le mieux un animal au choix ? (les autres jugent)", "Qui tient le plus longtemps sans rire face à l'autre ?",
  "Bras de fer, le premier qui cède perd !", "Qui récite le plus de pays d'Afrique en 20 secondes ?", "Qui fait le meilleur pas de danse ? (les autres jugent)",
  "Qui retient sa respiration le plus longtemps ?", "Qui dit le plus de prénoms commençant par M en 15 secondes ?", "Concours de regards : le premier qui cligne des yeux perd !",
  "Qui fait la meilleure imitation d'une célébrité ? (les autres jugent)", "Qui tient le plus longtemps en chaise (dos au mur, sans bouger) ?", "Qui chante le mieux le refrain d'une chanson tirée au sort par les autres ?",
  "Qui compte à l'envers de 50 à 0 le plus vite ?", "Qui fait le plus de sauts sur place en 15 secondes ?", "Qui raconte la meilleure blague ? (les autres jugent)",
];

// Dictons et proverbes : on cache 1 à 3 mots au hasard, le plus rapide à les retrouver gagne
export const DICTONS = [
  "Petit à petit, l'oiseau fait son nid", "Qui sème le vent récolte la tempête", "L'habit ne fait pas le moine", "Tel père, tel fils", "Après la pluie, le beau temps",
  "Pierre qui roule n'amasse pas mousse", "Rira bien qui rira le dernier", "Chat échaudé craint l'eau froide", "À cœur vaillant rien d'impossible", "Il n'y a pas de fumée sans feu",
  "Les chiens ne font pas des chats", "Mieux vaut tard que jamais", "Qui va à la chasse perd sa place", "L'argent ne fait pas le bonheur", "Aide-toi, le ciel t'aidera",
  "La nuit porte conseil", "Tout ce qui brille n'est pas or", "Un tiens vaut mieux que deux tu l'auras", "Les murs ont des oreilles", "Qui aime bien châtie bien",
  "On n'est jamais si bien servi que par soi-même", "À chaque jour suffit sa peine", "Le temps, c'est de l'argent", "Chaque chose en son temps", "Les petits ruisseaux font les grandes rivières",
  "Quand le chat n'est pas là, les souris dansent", "Il faut tourner sept fois sa langue dans sa bouche avant de parler", "Rien ne sert de courir, il faut partir à point", "La faim justifie les moyens", "Qui ne dit mot consent",
  "L'union fait la force", "Un malheur n'arrive jamais seul", "Les bons comptes font les bons amis", "Loin des yeux, loin du cœur", "Toute peine mérite salaire",
  "Il ne faut pas vendre la peau de l'ours avant de l'avoir tué", "La critique est aisée mais l'art est difficile", "Les cordonniers sont toujours les plus mal chaussés", "Après l'effort, le réconfort", "Au royaume des aveugles, les borgnes sont rois",
  "Ce n'est pas la peine de réveiller le chat qui dort", "On ne change pas une équipe qui gagne", "À l'impossible nul n'est tenu", "Il ne faut pas mettre tous ses œufs dans le même panier", "Les loups ne se mangent pas entre eux",
  "Qui se ressemble s'assemble", "Qui trop embrasse mal étreint", "Autres temps, autres mœurs", "La curiosité est un vilain défaut", "Mieux vaut prévenir que guérir",
  "C'est en forgeant qu'on devient forgeron", "Bien mal acquis ne profite jamais", "Il vaut mieux être seul que mal accompagné", "L'appétit vient en mangeant", "Quand on parle du loup, on en voit la queue",
  "Le mieux est l'ennemi du bien", "Les apparences sont trompeuses", "La parole est d'argent, le silence est d'or", "Un homme averti en vaut deux", "Il n'y a que le premier pas qui coûte",
  "Pas de nouvelles, bonnes nouvelles", "Les voyages forment la jeunesse", "L'erreur est humaine", "Charité bien ordonnée commence par soi-même", "Le jeu n'en vaut pas la chandelle",
  "Tout vient à point à qui sait attendre", "Qui veut voyager loin ménage sa monture", "À force de tirer sur la corde, elle finit par casser", "La plus belle fille du monde ne peut donner que ce qu'elle a", "Chassez le naturel, il revient au galop",
  "Une hirondelle ne fait pas le printemps", "En avril, ne te découvre pas d'un fil", "En mai, fais ce qu'il te plaît", "Noël au balcon, Pâques au tison", "À la Saint-Glinglin",
  "Ventre affamé n'a point d'oreilles", "Le soleil luit pour tout le monde", "Mauvaise herbe pousse toujours", "Il n'est pire sourd que celui qui ne veut pas entendre", "Dis-moi qui tu hantes, je te dirai qui tu es",
  "La fin justifie les moyens", "Plus on est de fous, plus on rit", "Après moi le déluge", "Ce qui ne tue pas rend plus fort", "Qui paie ses dettes s'enrichit",
  "Les jours se suivent et ne se ressemblent pas", "Il faut battre le fer tant qu'il est chaud", "Une fois n'est pas coutume", "Mieux vaut être riche et bien portant que pauvre et malade", "On reconnaît l'arbre à ses fruits"
];

// Petit bac : lettres (sans les plus difficiles) et catégories
export const BAC_LETTERS = "ABCDEFGHIJLMNOPRSTV".split("");
export const BAC_CATS = ["Un animal", "Un métier", "Un pays", "Une ville", "Un fruit ou un légume", "Un prénom", "Un objet de la maison", "Un plat ou une boisson", "Un sport", "Un vêtement", "Un film ou une série", "Un chanteur ou un groupe", "Une marque", "Un instrument de musique", "Une partie du corps", "Un mot qui fait peur", "Quelque chose qu'on trouve à la plage", "Un truc qu'on emporte en vacances", "Un héros ou un personnage de fiction", "Un outil de bricolage", "Un moyen de transport", "Un dessert ou une friandise", "Un truc qu'on trouve dans une trousse", "Un mot d'argot ou familier"];

// Pendu : mots sans accent, 5 à 9 lettres
export const PENDU_WORDS = ["CHAPEAU", "BALLON", "FROMAGE", "VOITURE", "BANANE", "GUITARE", "MAISON", "PLAGE", "TELEPHONE", "CHOCOLAT", "ORDINATEUR", "PARAPLUIE", "CROISSANT", "MONTAGNE", "ELEPHANT", "GIRAFE", "BICYCLETTE", "CAROTTE", "FENETRE", "LUNETTES", "CUISINE", "JARDIN", "PIRATE", "TRESOR", "DRAGON", "SORCIERE", "CHATEAU", "FUSEE", "ASTRONAUTE", "DAUPHIN", "PINGOUIN", "KANGOUROU", "SERPENT", "ARAIGNEE", "PAPILLON", "ESCARGOT", "CHAUSSURE", "MANTEAU", "ECHARPE", "VALISE", "AVION", "BATEAU", "TRACTEUR", "POMPIER", "MUSICIEN", "BOULANGER", "PLOMBIER", "SAUCISSON", "PIZZA", "SPAGHETTI", "HAMBURGER", "CREPE", "GATEAU", "BONBON", "CINEMA", "THEATRE", "CONCERT", "VACANCES", "SOLEIL", "TEMPETE", "NUAGE", "ARC EN CIEL".replace(/ /g, ""), "BOUTEILLE", "VERRE", "FOURCHETTE", "COUTEAU", "CANAPE", "ARMOIRE", "MIROIR", "BROSSE", "SAVON", "SERVIETTE", "ANNIVERSAIRE", "CADEAU", "BOUGIE", "CONFETTI", "BALLONS", "DANSE", "KARAOKE", "MICROPHONE", "TROPHEE", "CHAMPION", "FOOTBALL", "TENNIS", "NATATION", "RANDONNEE"];
