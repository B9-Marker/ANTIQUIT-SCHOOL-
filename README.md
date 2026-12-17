# Antiquité School — site officiel

Site web responsive du label indépendant **Antiquité School**, fondé par **Malounga Sedrique Djoni**, situé au **80, rue Abolo, arrondissement de Ouenzé, Brazzaville, République du Congo**.

## État du projet
- Site vitrine : accueil, présentation institutionnelle, artistes, catalogue, services et contact.
- Espace privé : authentification Supabase et gestion des artistes, sorties et messages.
- Base Supabase du projet `usyifuctjhcgicjdynon` : tables `user_roles`, `artists`, `releases` et `contact_messages` créées.
- Configuration navigateur présente dans `supabase-config.js` avec URL et clé publishable uniquement.
- Déploiement Netlify : à effectuer et à vérifier après publication.

## Publication Netlify
1. Dans Netlify, choisir **Add new site → Import an existing project**.
2. Connecter GitHub et sélectionner `B9-Marker/ANTIQUIT-SCHOOL-`.
3. Laisser la commande de build vide.
4. Définir le répertoire de publication à la racine : `.`.
5. Déployer puis tester les pages `/`, `/about.html` et `/admin.html` sur l'URL Netlify attribuée.

## Administration
- Ouvrir `/admin.html`.
- Se connecter avec un utilisateur Supabase Authentication auquel le rôle `admin` a été attribué dans `public.user_roles`.
- Les inscriptions publiques ne sont pas proposées.
- Les artistes et sorties sont enregistrés en brouillon par défaut ; publier uniquement les informations vérifiées.
- Les messages du formulaire sont enregistrés dans `contact_messages` et consultables depuis le tableau de bord.

## Contenus et médias
- Les fiches artistes et sorties sont vides tant que le label n'a pas ajouté ses contenus officiels.
- Les visuels de démonstration sont signalés comme concepts et ne constituent pas des sorties commerciales.
- Les images ajoutées depuis l'administration doivent utiliser des URL HTTPS publiques. Aucun stockage de fichiers Supabase n'est configuré.
- Vérifier les droits d'utilisation de chaque photo, pochette, logo et extrait audio avant publication.
- L'adresse `contact@antiquiteschool.com` affichée sur le site reste à confirmer et doit être remplacée si elle n'est pas active.

## Sécurité
- Ne jamais publier de mot de passe, clé `service_role`, jeton privé ou secret serveur dans GitHub.
- La clé publishable du navigateur n'est pas un secret ; la protection des données dépend des politiques RLS Supabase.
- Vérifier les politiques RLS avant le lancement public et limiter le rôle administrateur aux comptes autorisés.
- Le planning local de sorties utilise le stockage du navigateur et n'est pas partagé avec l'équipe.

## Limites connues
- Le site ne distribue pas automatiquement la musique vers Spotify, Apple Music ou d'autres plateformes.
- Il ne gère pas les contrats, les paiements, la comptabilité, les droits d'auteur ou la collecte de redevances.
- Tester navigation, formulaires et espace administrateur sur le site déployé avant l'annonce officielle.