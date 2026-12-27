# Audit de publication · Visages 0.7

## Contrôles de la version 0.7

- Les 160 identifiants géographiques correspondent à 160 cadrages distincts dans 20 planches. Vérification des correspondances en page d’accueil et dans les fiches. Le filtre Aussirath inclut les 25 entrées du continent, de ses sites et de ses îles.
- Les 96 positions de portrait sont accessibles. Les 84 combinaisons de peuple et liste de prénoms ont au moins un choix automatique. Les choix explicites et les photos gardent la priorité. Le test de migration porte aussi sur les anciens portraits automatiques.
- Dans Chromium, reprise des deux fiches de test de la version précédente, filtre Toundra, sélection des Fours de Nacre, improvisation et ouverture de l’album complet.
- Simulation de la mise en cache des 32 ressources publiques et lecture hors connexion de la page, d’un panorama et d’une planche de portraits. Les données privées restent hors du cache de l’application.
- L’essai physique sur iPhone ou iPad et la validation de chaque interprétation artistique par le MJ restent à faire.

## Contrôles de la version 0.6

- En préversion Chromium, création instantanée, aperçu, projection du portrait et du nom, retour MJ et passage de Préparer à En jeu.
- Rendu des cinq onglets pour les 42 peuples, contrôle des champs modifiables et des volets privés.
- Vérification de 24 combinaisons de projection avec portrait du registre, image personnelle simulée et sceau anonyme. Contrôle du texte échappé et de l’absence des champs privés.
- Navigation entre PNJ d’un lieu et entre membres d’un groupe. Les quatre suites de tests précédentes ont été relancées.

## Bilan initial de la version 0.5

| Domaine | Contrôle | Résultat |
|---|---|---|
| Registre | Réimport du classeur v3 par importer.py | Données identiques octet par octet à registre.json |
| Noms | 42 peuples, 200 prénoms par sexe et 200 noms par peuple | 25 200 entrées distinctes après normalisation |
| Banques | Identifiants et volumes | 9 561 entrées réparties dans 69 banques |
| Création individuelle | 1 980 générations, 500 métiers, 210 milieux et 160 lieux | Tests automatisés réussis |
| Groupes | 66 groupes, 1 064 membres | Connexions, noms, familles et tailles vérifiés |
| Population | Simulation de 1 000 tirages à 75 % de nains | 746 nains. Test des exceptions locales réussi |
| Accueil | 6 propositions pour chacun des 160 lieux | Les 960 propositions respectent la liste locale de peuples |
| Campagne | État, départ de faction, témoins, identifiants invalides | Tests réussis |
| Transfert | Restauration du modèle et rejet d’une relation orpheline | État conservé. Huit champs Cockpit vérifiés |
| Publication | Chargement et improvisation en préversion Chromium | Fiche créée et stockage local actif |
| Hors connexion | Simulation de la coupure de réseau dans le service worker | Retour de la page pour la racine et index.html. Cinq ressources en cache |

## Correctifs apportés

- Les propositions de l’accueil respectent les peuples du lieu même sans réglage personnalisé.
- Les sauvegardes conservent les dates de modification et la fiche sélectionnée. Les imports refusent les identifiants entrants en double.
- Lors d’un remplacement, la copie précédente et la nouvelle galerie sont écrites ensemble dans IndexedDB si le stockage est actif. Une seule copie locale est conservée.
- Une icône, un manifeste, le cache et son indicateur dans Sauvegardes accompagnent la version hébergée.

## Points à valider en conditions réelles

L’intégration des tables ne garantit pas la cohérence narrative de tous les tirages. Les contrôles automatisés ne remplacent ni un essai Safari sur iPhone et iPad en mode avion, ni un import dans l’application Cockpit réelle. La synchronisation interappareils reste manuelle. Les données locales peuvent être effacées et les exports ne sont pas chiffrés. Une fois la galerie restaurée, vérifie le dernier personnage et la dernière séance avant de supprimer une copie externe.
