# Antiquité School — site officiel

Site vitrine responsive du label indépendant Antiquité School, avec identité visuelle afro-futuriste premium.

## Contenu
- Présentation du label et de sa vision.
- Espace roster avec emplacements de fiches artistes à compléter.
- Catalogue de démonstration avec recherche par titre et filtre par format.
- Outil local de préparation des sorties : ajout et suppression de projets, format, date et statut.
- Formulaire de contact qui prépare un e-mail via l'application de messagerie du visiteur.
- Mise en page adaptée aux écrans mobiles.

## Déploiement Netlify
Importer ce dépôt GitHub dans Netlify :
- Build command : laisser vide.
- Publish directory : `.` (racine du dépôt).
- Le fichier `netlify.toml` définit la publication à la racine.

## À compléter avant lancement public
1. Confirmer l'adresse e-mail affichée dans le site.
2. Ajouter les noms, biographies, photos autorisées et liens officiels des artistes.
3. Remplacer les visuels et intitulés conceptuels par les vraies sorties et pochettes.
4. Ajouter les liens de streaming et réseaux sociaux vérifiés.
5. Connecter un backend avec authentification et base de données pour une gestion partagée et sécurisée.

## Limites techniques actuelles
- Le catalogue présenté contient des maquettes, pas des sorties commerciales réelles.
- Le planning utilise le stockage local du navigateur : les données restent sur l'appareil et ne sont pas synchronisées avec une équipe.
- Le formulaire ouvre un e-mail prérempli ; il ne stocke ni ne transmet les demandes à un serveur.
- L'espace de préparation n'est pas protégé par une connexion administrateur.
- Le site n'effectue pas lui-même la distribution musicale vers les plateformes.
