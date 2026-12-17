# Antiquité School — site officiel

Site vitrine responsive du label indépendant Antiquité School, fondé par **Malounga Sedrique Djoni**, situé au **80, rue Abolo, Ouenzé, Brazzaville, République du Congo**.

## Pages et fonctionnalités
- Accueil et présentation institutionnelle (index.html, about.html).
- Roster des artistes et catalogue de sorties.
- Tableau de bord privé (admin.html) avec connexion Supabase.
- Gestion des artistes et des sorties (brouillon ou publié).
- Réception des messages du formulaire de contact dans la base de données.
- Les contenus publiés dans Supabase peuvent être affichés automatiquement sur la page d'accueil.
- Interface responsive pour mobiles et ordinateurs.

## Configuration Supabase — étape nécessaire avant utilisation
Le code d'intégration est prêt, mais le projet Supabase n'a pas été modifié depuis ce dépôt : le lien MCP communiqué précédemment était en lecture seule et ne donne pas accès à l'exécution SQL ni aux identifiants de l'application.

1. Ouvrir le projet Supabase correspondant au projet utilisé par Antiquité School.
2. Dans SQL Editor, ouvrir supabase/schema.sql depuis ce dépôt, copier son contenu et l'exécuter.
3. Dans Project Settings → API, copier l'URL du projet et la clé publique anon / publishable.
4. Remplacer les deux valeurs vides dans supabase-config.js par l'URL et la clé publique.
   - Cette clé publique peut être utilisée dans le navigateur avec les politiques RLS activées.
   - Ne jamais mettre la clé service_role dans ce dépôt, dans le navigateur ou dans un fichier public.
5. Dans Authentication → Users, créer le compte du fondateur ou de l'administrateur.
6. Copier l'UUID de cet utilisateur. Dans SQL Editor, exécuter la requête commentée à la fin de supabase/schema.sql en remplaçant UUID_DU_COMPTE_FONDATEUR par cet UUID.
7. Publier le site sur Netlify avec le dépôt GitHub, commande de build vide et dossier de publication ..

## Accès administrateur
Après configuration, ouvrir /admin.html et se connecter avec le compte créé dans Supabase Authentication. Les inscriptions publiques ne sont pas proposées. Un compte sans rôle admin ne peut pas accéder au tableau de bord.

## Sécurité et limites
- La sécurité des données repose sur les politiques Row Level Security (RLS) définies dans supabase/schema.sql.
- Le tableau de bord ne doit être utilisé qu'après exécution du schéma et attribution explicite du rôle administrateur.
- Le dépôt contient uniquement la clé publique Supabase à configurer. Ne jamais y ajouter de mot de passe, clé service_role ou secret serveur.
- Les images d'artistes et pochettes doivent être hébergées sur des URL HTTPS accessibles publiquement ; aucun stockage de fichiers n'est encore configuré.
- Le planning de sortie historique de la page d'accueil reste un outil local sur l'appareil ; la gestion centralisée des artistes et des sorties se fait dans le tableau de bord.
- Le formulaire enregistre les messages dans Supabase après configuration. Sans configuration, il conserve le comportement e-mail de secours.
- Le site n'effectue pas automatiquement la distribution musicale vers les plateformes.
