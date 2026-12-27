# Visages · Charte graphique

Le visage identifie le personnage. La réplique donne le ton. L’objectif indique ce qu’il tente d’obtenir des PJ. Cette séquence guide la composition de la fiche en jeu.

## Couleurs

| Teinte | Valeur | Usage |
|---|---|---|
| Encre | `#080F14` | Fond de l’application |
| Bleu pétrole | `#10272D` | Relief des panneaux et des dialogues |
| Ivoire | `#FFF3DD` | Titres et répliques |
| Or clair | `#F2D39A` | Objectif, sélection et action principale |
| Laiton | `#C59A58` | Filets et facettes décoratives |
| Vert-de-gris | `#99D6C9` | Voix, geste et indications de jeu |
| Cuivre | `#B86554` | Bordure des secrets du MJ, avec texte clair sur fond brun |

Associer chaque couleur fonctionnelle à un libellé explicite. Les ornements restent hors du texte. Vérifier la lisibilité des titres sur le paysage le plus lumineux.

## Composition

- Les noms et les titres utilisent une police à empattements disponible sur l’appareil, avec une préférence pour Iowan Old Style. Réserver l’italique aux répliques. Utiliser la police système pour les commandes, les valeurs et la saisie.
- Garder le portrait carré à la source. Fondre ses bords sur la fiche. Préserver le regard dans le recadrage. Un visage choisi par le MJ a priorité sur le portrait automatique.
- Sur un écran large, placer la réplique à droite du portrait. Jusqu’à 700 px de largeur, placer le nom à côté du visage, puis la réplique et l’objectif sur toute la largeur. Laisser les noms longs passer à la ligne.
- Une facette de laiton prolonge le filet séparant l’identité de la réplique. Appliquer le grain aux surfaces et conserver un fond uni sous les textes denses.
- Pour chaque action fréquente, viser une surface tactile d’au moins 44 × 44 pixels CSS. Conserver un indicateur de focus visible et respecter la réduction des animations.

## À la table

Le MJ touche directement la réplique, l’objectif, la voix ou le geste pour les corriger. Les panneaux de connaissance et de secret s’ouvrent séparément. Changer de fiche les referme.

La vue joueurs repart du portrait seul. Un masque remplace les initiales si aucune illustration n’est disponible. Le nom et le champ « Ce que savent les joueurs » sont facultatifs. Vérifier le contenu de ce champ libre, puis lancer l’affichage avant de tourner l’écran. Reprendre l’appareil avant de toucher « Retour MJ ».

## Entretien

Les variables et les règles de composition sont dans [orfevre.css](orfevre.css). La fiche et la sélection des champs publics sont dans [scene.js](scene.js). Exécuter [les tests de la fiche](tests/scene.test.js) lors de toute modification des portraits, des onglets ou de la projection.

## Atlas et album

[atlas.js](atlas.js) relie les six planches de portraits et les vingt planches de paysages aux fiches. [atlas.css](atlas.css) adapte leur cadrage. Chaque planche géographique contient huit panoramas de haut en bas, dans l’ordre des identifiants GEO. Chaque planche de visages comprend seize cases de gauche à droite, sur quatre rangées.

Conserver les identifiants et les positions existants lors des prochains ajouts. Un portrait source occupe environ 313 × 313 pixels et un panorama environ 887 × 222 pixels avant la petite marge de recadrage. Ces formats sont destinés à l’interface. Les arrière-plans restent assombris sous les textes. La projection aux joueurs exclut le lieu et la région du PNJ.
