# Visages · L’Atelier du MJ 0.8 en préparation

## Portraits peints · Branche de travail

Cette branche contient 693 illustrations individuelles sur les 1 215 prévues, dont les 27 pilotes validés. Les autres restent soumis au contrôle artistique. La version publiée conserve ses 96 portraits historiques.

- Depuis l’accueil, ouvre **Portraits peints** pour explorer la collection. Filtre par peuple, apparence ou âge et cherche par métier, origine ou identifiant.
- Dans la fiche d’un PNJ, touche **Portrait**, puis **Parcourir les 693 portraits peints**. Confirme ton choix sur l’aperçu. **Rétablir le portrait précédent** retrouve la photo ou le portrait historique conservé sur la fiche. Un nouveau portrait peint ne remplace jamais automatiquement une ancienne apparence.
- Sauvegarde la galerie dans un fichier JSON avant tout changement d’appareil. Les portraits peints y sont référencés par leur identifiant stable. Une copie de Visages contenant la même illustration est nécessaire pour les afficher.

### Fichiers et contrôles

Le manifeste [bibliotheque.json](bibliotheque.json) relie les [portraits WebP](portraits) et leurs [miniatures](thumbnails). Les originaux individuels sont conservés à part. La majorité des WebP mesurent 418 × 418 pixels, trois corrections individuelles mesurent 768 × 768 et les miniatures 192 × 192.

Le [catalogue](atelier/grilles.json) définit les 1 215 profils. Le [suivi des grilles](atelier/suivi.json) distingue production et validation. Les 522 emplacements de la [liste de reprise](atelier/reprise.json) sont regroupés en 58 planches de fabrication. Les [correspondances historiques](atelier/correspondances.json) sont indicatives.

Depuis la racine, avec Node.js, ces commandes reconstruisent et vérifient la version d’essai localement.

```sh
sh release.sh
cmp index.html dist/index.html
for t in tests/*.test.js; do node "$t" || exit 1; done
```

Le contrôle des portraits vérifie les identifiants, les dimensions, les doublons binaires, les sauvegardes et la restauration. Le test du cache hors ligne utilise un navigateur simulé. La vérification sur iPad reste à faire avant publication.

## Versions précédentes

Application web de création et de suivi de PNJ pour Eberron. Le code, les illustrations et le registre de génération sont publics. Les personnages créés, le journal et les portraits personnels restent dans le stockage du navigateur. Les exports de jeu contiennent des informations destinées au MJ. Conserve-les en dehors du dépôt.

## Atlas et portraits · 0.7

**Atlas des lieux** ouvre 160 panoramas classés selon les 33 catégories du registre. La recherche accepte « oeil », « zul'khar » ou un nom de région. Sélectionne « Aussirath » pour retrouver ses 25 entrées, y compris les îles et les cinq sites de la Toundra. Touche un paysage pour en faire le lieu des prochains tirages. Les anciens PNJ gardent leur lieu.

**Choisir le portrait** ouvre les illustrations du peuple du PNJ. Le sélecteur permet de changer de peuple pour parcourir les 96 portraits, sans modifier la fiche. Les 42 peuples disposent d’au moins un portrait automatique pour chacune des deux listes de prénoms. Les six modèles forgeliers et les deux illithids peuvent servir aux deux listes. Un kobold des territoires qorrashi reçoit un portrait blanc en tenue polaire.

**Mise à jour**. Sur la même adresse et dans le même navigateur, les personnages qui avaient déjà un portrait conservent leur apparence. Un ancien choix automatique susceptible de changer devient un choix fixe. Pour revenir au tirage actuel, touche « Portrait automatique ». Fais une sauvegarde JSON avant toute restauration. Le menu Sauvegardes → Installation et transfert confirme la fin du téléchargement des illustrations.

## Fiche en jeu · 0.6

La [charte graphique](CHARTE.md) unifie les menus, les dialogues et les fiches. Dans **En jeu**, touche la réplique, l’objectif, la voix ou le geste pour les modifier. Le bandeau de personnages permet de passer aux autres membres du groupe ou, pour un personnage indépendant, aux autres PNJ du lieu.

Ouvre **Vue joueurs** pour prévisualiser le portrait seul. Coche le nom ou les informations révélées si nécessaire. Pour renseigner celles-ci, utilise **Mémoire → Ce que savent les joueurs**. Lance la projection avant de montrer ton écran. **Retour MJ** réaffiche ta fiche privée.

## Sur iPhone et iPad

Ouvre le site en HTTPS dans Safari, utilise Partager puis Sur l’écran d’accueil et ouvre l’icône une première fois avec Internet. Sous Sauvegardes, ouvre Installation et transfert pour vérifier la disponibilité hors ligne. Garde une copie JSON avant de changer d’appareil ou de navigateur. Choisis une seule adresse pour jouer. Chaque installation peut avoir sa propre galerie.

Le service worker conserve uniquement les fichiers de l’application. Le navigateur peut supprimer ses données. La synchronisation entre appareils s’effectue par export puis import manuel. Le mode Ajout garde les fiches locales en cas de doublon d’identifiant. Pour transférer toutes les modifications, sauvegarde les deux appareils puis utilise le mode Restaurer sur le destinataire. Une copie de secours locale précède le remplacement ou l’ajout de nouvelles fiches quand le stockage est actif.

Voir [le bilan des contrôles](AUDIT.md).

## Essai

Ouvre le fichier HTML autonome dans un navigateur qui exécute JavaScript. L’aperçu d’un fichier téléchargé sur iOS peut rester statique. Aucun serveur distant, compte ou abonnement requis. Pour servir le projet en local, exécute la construction puis utilise un serveur local sur le dossier de sortie. L’installation nécessite une origine sécurisée et les fichiers associés.

1. Choisis les Fours de Nacre dans Lieu actif, puis touche Improviser. Les fiches tirées sont des ébauches, sans effet sur la chronologie de la campagne.
2. Dans Préparer, touche Compléter la fiche. Une sélection manuelle fixe la valeur. Les contrôles détectent certaines incompatibilités entre références. Les textes libres et les contradictions narratives demandent toujours une relecture.
3. Dans En jeu, choisis Si les PJ… puis Note la scène si elle a été jouée. Seule la fiche publique sert au partage avec les joueurs. Vérifie le portrait et le texte avant affichage.
4. Dans Cockpit, choisis une fiche ou un lot. Le JSON MJ contient les secrets. Cockpit recrée ses identifiants à chaque import.
5. Conserve une sauvegarde Visages en JSON avant tout changement de fichier, adresse ou appareil. Elle contient aussi les portraits, les notes et les secrets. Le mode Ajout ignore les identifiants déjà présents. Le mode Restauration remplace toute la galerie après confirmation.

## Données

Le bandeau indique l’état du stockage IndexedDB dans le navigateur actif. Le stockage des fichiers locaux dépend du navigateur. Les données peuvent être effacées ou devenir inaccessibles si le fichier change de chemin. Si la mémoire est temporaire, seule la sauvegarde manuelle permet la reprise. La sauvegarde ne chiffre pas les données. Les photos sont recadrées et réduites en JPEG. Conserve les originaux séparément.

## Développement

Le moteur est indépendant du navigateur. Sa graine reproduit les choix pour la même version, les mêmes paramètres et une galerie initiale identique. Les préférences géographiques sont des choix de conception modifiables dans moteur.js. Les tirages à thème n’imposent aucune vérité de campagne.

- moteur.js regroupe la sélection, les compatibilités et les contrôles.
- atelier.js gère IndexedDB, le contexte, les formulaires et les portraits.
- interface.js relie les fiches, la galerie, les sauvegardes et Cockpit.
- page.html fournit la structure et les styles.
- registre.json contient les tables de génération de la version 3. Le suivi des parties et les données de galerie ne sont pas intégrés dans le fichier construit.

Avec Node 24, depuis le dossier décompressé, sans dépendance supplémentaire, lance les commandes suivantes.

```sh
node tests/moteur.test.js
node tests/collectifs.test.js
node tests/chronique.test.js
node tests/scene.test.js
sh release.sh
node tests/publication.test.js
node tests/atlas.test.js
```

La version à héberger est dans dist avec ses sous-dossiers art, portraits et thumbnails. Pour obtenir un fichier HTML autonome qui intègre toutes les illustrations, lance `node build.js Visages.html`. Pour exporter les 256 illustrations historiques en PNG individuels dans un nouveau dossier, installe ImageMagick 7 et lance `node export-art.js Illustrations` en dehors de tout dossier de publication. Les exports utilisent la résolution des vignettes du jeu. Pour déployer depuis la racine du dépôt, copie aussi dist/index.html vers index.html et actualise la version du cache dans sw.js lors de chaque mise à jour. Pour réimporter un classeur de même structure avec Python 3, utilise une copie et conserve le registre antérieur. Les identifiants et découpages culturels du modèle v3 doivent rester stables.

```sh
python3 importer.py Registre_des_noms_Eberron.xlsx registre.json
node tests/moteur.test.js
node tests/collectifs.test.js
node tests/chronique.test.js
node tests/scene.test.js
sh release.sh
node tests/publication.test.js
node tests/atlas.test.js
```

Le fichier .gitignore exclut les exportations Visages et Cockpit nommées par défaut. Vérifie les fichiers avant chaque publication.

## Repères dans l’interface

Accueil présente six propositions par lieu. Choisir une carte ouvre son aperçu. Ajouter à ma galerie crée une fiche sauvegardée. Le bouton Improviser crée directement la fiche. Dans Galerie, bascule entre mosaïque et liste. Les archives de PNJ se trouvent dans le menu de tri. Les sauvegardes se gèrent depuis Sauvegardes ou la sacoche de l’accueil.

Touche le portrait de la fiche pour changer de visage. Les 96 illustrations sont réutilisables. Lorsque les visages adaptés sont épuisés dans un groupe, les initiales distinguent les membres restants. Le champ folio mémorise une sélection de 0 à 95 ou -1 pour les initiales. Une image personnelle prend le dessus. L’option Portrait automatique supprime le choix manuel et la copie locale de la photo. Vérifie le résultat avant tout partage avec les joueurs.

Les 160 peintures évoquent les lieux du registre. Les détails architecturaux et les couleurs relèvent de l’interprétation artistique. Un lieu libre sans correspondance utilise un fond neutre.

## Groupes et relations

Depuis l’accueil, touche Créer un groupe. Choisis l’un des huit modèles et un effectif de 2 à 20. Déplie les fiches de l’aperçu pour lire les motivations et les liens. Ajuste le nom, l’objectif et la tension, puis ajoute tout le groupe. Relancer génère une nouvelle proposition. Un groupe déjà enregistré se retrouve dans le filtre de la galerie. La famille partage un peuple, un milieu et un patronyme, un clan ou une désignation d’unité. Ce modèle ne simule ni les générations ni les familles mixtes.

Pour un essai à partir d’une galerie vide sans réglages personnalisés, choisis Camp du Dernier Feu, Équipe du tournoi, cinq membres et la référence Mèche0. Donne au groupe le nom « Les Cinq de la Veille ». L’iota a perdu trois minutes de son rapport. Demande aux PJ quel témoin ils interrogent en premier, puis ouvre la fiche correspondante.

Dans Liens, touche le nom d’un autre PNJ pour passer à sa fiche. Un seul lien suffit pour les deux sens. Douze types sont disponibles. La dernière modification de lien peut être annulée avant rechargement ou modification du groupe. Les monogrammes sur fond de paysage évitent de donner le même portrait à plusieurs membres dans un tirage. Tu peux toujours choisir un portrait manuellement.

L’export de groupe Cockpit inclut les membres archivés du groupe. Le rôle mentionne le groupe et le champ MJ reprend la tension et les relations sous forme de texte. Seule la sauvegarde Visages conserve les liens éditables, leurs notes et les profils de population. Les sauvegardes de la version 0.2 sont acceptées. Pour le transfert vers un appareil déjà utilisé, le mode Ajouter des fiches préserve les fiches, les liens entre fiches existantes et les profils locaux. Le mode Restaurer remplace toute la galerie.

## Population

Sélectionne le lieu actif et ouvre Population. Le premier bouton cible le lieu, le second son territoire. Tout à zéro permet de repartir de zéro. Cherche les peuples à inclure puis indique des poids entiers. Avec un poids de 3 pour Nain et 1 pour Gnome, seuls ces deux peuples apparaîtront, avec respectivement 75 % et 25 % de chances par tirage. Un petit groupe peut s’écarter de ces proportions. Les poids sont des préférences de jeu, sans prétention de recensement officiel.

Un peuple explicite prime sur la règle du lieu, qui prime sur celle du territoire. Les métiers imposés peuvent restreindre le tirage. Sans réglage personnel, les propositions illustrées de l’accueil privilégient la variété des portraits. Les boutons de réinitialisation rétablissent le comportement par défaut. Les fiches existantes restent intactes.

Les modèles sont dans collectifs.js et les formulaires de gestion dans liens.js. Le contrôle automatique vérifie des compatibilités de données, pas la cohérence de chaque phrase de fiction.

## Suivi de campagne · 0.4

Avant de changer de version, enregistre une copie JSON dans Sauvegardes. La version 0.4 utilise son propre emplacement dans IndexedDB. Au premier lancement sur la même origine, elle lit la galerie locale antérieure si elle est visible. Les versions 0.4, 0.5, 0.6 et 0.7 utilisent le même stockage sur une origine commune. Les versions antérieures évoluent séparément. Si la galerie est vide, utilise Sauvegardes et choisis le fichier JSON de la version précédente. Le mode Ajout conserve les fiches et les événements qui portent déjà un identifiant connu. Il ne fusionne pas deux modifications d’une même fiche. Restaurer remplace toute la galerie. La version 0.3 ne peut pas lire les sauvegardes 0.4.

### En cours de séance

- Campagne puis Carte affiche jusqu’à six voisins directs du personnage sélectionné. Feuillette les pages pour les groupes plus nombreux. Touche un voisin pour le centrer, la flèche pour revenir et le centre pour ouvrir la fiche. Les pointillés relient les voisins visibles entre eux. La liste donne le sens précis de chaque relation. Le crayon la modifie.
- Dans Mémoire ou Campagne, choisis Événement. Sélectionne le PNJ principal, la date réelle de séance et un libellé libre. Renseigne seulement les éléments utiles. Les autres témoins voient la scène dans leur mémoire sans hériter des changements du PNJ principal.
- Sous Affiliation et rôle, écris un nom ou sélectionne une organisation. Avec le bouton Affiliation d’une fiche, la valeur ORG sert de suggestion. Chaque entrée concerne une faction. Un nouveau rôle daté remplace le rôle antérieur dans cette organisation. « A quitté la faction » conserve l’historique.
- La situation, l’attitude et les rôles sont calculés séparément selon la date de séance. Pour une même date, la saisie la plus récente l’emporte. L’échéance est facultative. Une suite passe de « À jouer » à « Terminée » en la touchant. Le journal filtre les séances, les suites en cours et les textes. Les anciennes notes sont consultables dans Notes de rencontre et sur les fiches.
- L’attitude de campagne s’affiche en haut de la fiche en jeu. Elle ne modifie pas les textes générés. Les événements et les changements de liens se saisissent séparément. La carte montre les liens actuels.
- L’export Cockpit conserve ses huit champs. Le champ privé hides contient aussi les rôles, la situation, l’attitude et les suites en cours. Seule la sauvegarde Visages conserve tout l’historique. N’envoie pas ces deux exports aux joueurs.

Le modèle de suivi se trouve dans chronique.js, les vues dans campagne.js et les styles de la carte dans carte.css.
