# Antiquité School — site officiel

Site web responsive du label indépendant **Antiquité School**, fondé par **Malounga Sedrique Djoni**, situé au **80, rue Abolo, arrondissement de Ouenzé, Brazzaville, République du Congo**.

## État du projet
- Site vitrine bilingue : accueil, présentation institutionnelle, artistes, catalogue, clips, journal, activités et contact.
- Pages dédiées : présentation du label, espace presse bilingue (FR/EN), version anglaise et notice de confidentialité à valider.
- Espace privé : authentification Supabase et gestion des artistes, sorties et messages.
- Base Supabase du projet `usyifuctjhcgicjdynon` : tables `user_roles`, `artists`, `releases` et `contact_messages` documentées dans `supabase/schema.sql`.
- Configuration navigateur : URL et clé publishable uniquement ; aucune clé service-role ne doit être publiée.
- Configuration Netlify préparée avec en-têtes de sécurité et politique CSP ; aucun déploiement n’a été effectué.
- Les tests dans un vrai navigateur restent obligatoires avant publication.

## Hébergement sans dépense
- Objectif : utiliser uniquement une offre gratuite, sans acheter de domaine, sans abonnement payant et sans activer d’option facturée.
- Nom de marque : **Antiquité School**. Le domaine personnalisé `antiquiteschool.com` n’est pas acheté et ne doit pas être présenté comme acquis.
- Adresse publique prévue : un sous-domaine gratuit Netlify de la forme `antiquiteschool.netlify.app`, sous réserve de sa disponibilité au moment de la création du site Netlify.
- Le nom du sous-domaine ne peut être réservé qu’au moment de créer le site dans Netlify. Aucun déploiement ni création de site n’a été effectué à ce stade.
- Avant toute mise en ligne, vérifier que l’offre sélectionnée affiche bien un coût de 0 ; ne pas ajouter de domaine personnalisé, module ou service payant.

## Publication Netlify (à effectuer uniquement après validation)
1. Dans Netlify, choisir **Add new site → Import an existing project**.
2. Connecter GitHub et sélectionner `B9-Marker/ANTIQUIT-SCHOOL-`.
3. Laisser la commande de build vide.
4. Définir le répertoire de publication à la racine : `.`.
5. Choisir un sous-domaine Netlify gratuit disponible, idéalement `antiquiteschool.netlify.app`.
6. Vérifier le coût affiché (0), puis seulement après accord explicite, déployer et tester `/`, `/about.html` et `/admin.html`.

## Espace presse
- Page française : `/press.html` ; page anglaise : `/en/press.html`.
- Présentation institutionnelle, fiche d’identité et visuels SVG disponibles dans le dépôt.
- Les ressources ne remplacent pas un kit haute définition ; confirmer les droits et crédits avant toute republication.

## Sécurité Supabase
- RLS est activé sur les quatre tables exposées : `artists`, `releases`, `contact_messages` et `user_roles`.
- Les visiteurs anonymes peuvent uniquement lire les fiches et sorties publiées. Les demandes de contact passent par l’Edge Function `submit-contact`, qui vérifie Turnstile avant insertion ; aucune insertion directe n’est accordée aux rôles `anon` ou `authenticated`.
- Les visiteurs ne peuvent pas modifier le catalogue, envoyer directement des lignes dans `contact_messages`, lire les messages reçus ou consulter les rôles administrateur.
- Les opérations de gestion du catalogue et la lecture des messages sont réservées au rôle administrateur, contrôlé côté base.
- Les privilèges par défaut du rôle de migration `postgres` sont restreints pour les futures tables, séquences et fonctions du schéma public.
- Le contrôle Supabase confirme que la protection contre les mots de passe compromis est désactivée. Aucun réglage d’authentification modifiable n’est exposé par la connexion disponible ; activer cette protection dans le tableau de bord Supabase si l’option est disponible.

## Administration
- Ouvrir `/admin.html`.
- Se connecter avec un utilisateur Supabase Authentication auquel le rôle `admin` a été attribué dans `public.user_roles`.
- Les inscriptions publiques ne sont pas proposées.
- Les artistes et sorties sont enregistrés en brouillon par défaut ; publier uniquement les informations vérifiées.
- Avec Supabase actif, les messages sont enregistrés dans `contact_messages`. Sinon, le formulaire ouvre un brouillon e-mail que le visiteur doit envoyer lui-même.

## Contenus et médias
- Les tables Supabase `artists` et `releases` sont actuellement sans entrée (état relevé lors du dernier contrôle) ; les quelques profils et la fiche Bad Girl visibles sur la page d’accueil sont des contenus éditoriaux de référence issus de l’ancien site.
- Les visuels de démonstration sont signalés comme concepts et ne constituent pas des sorties commerciales.
- Les images ajoutées depuis l'administration doivent utiliser des URL HTTPS publiques. Aucun stockage de fichiers Supabase n'est configuré.
- Vérifier les droits d'utilisation de chaque photo, pochette, logo et extrait audio avant publication.
- L’adresse de contact affichée est `luqmanafrika@gmail.com`. Confirmer que cette boîte est surveillée et adaptée aux demandes professionnelles.

## Sécurité
- Ne jamais publier de mot de passe, clé `service_role`, jeton privé ou secret serveur dans GitHub.
- La clé publishable du navigateur n'est pas un secret ; la protection des données dépend des politiques RLS Supabase.
- Vérifier les politiques RLS avant le lancement public et limiter le rôle administrateur aux comptes autorisés.
- Le formulaire public utilise une architecture Cloudflare Turnstile + Edge Function Supabase. L'activation attend encore les clés Turnstile et le nom d'hôte définitif (voir « Activation anti-spam »).
- Point restant : activer la protection contre les mots de passe compromis dans Supabase Auth si l’option est disponible.

## Présentation et conformité
- Le site présente les activités du label sans prétendre que des services non contractualisés sont déjà opérationnels.
- Les artistes issus de l’ancien site Bloodce 96 sont signalés comme profils hérités tant que leur statut actuel au sein du roster n’est pas confirmé.
- La notice `privacy.html` reste une base de travail : faire valider les informations juridiques, la conservation des données, l’identité de l’exploitant et les prestataires avant publication.
- Les photos, pochettes, logos, extraits audio et vidéos doivent être utilisés avec les autorisations nécessaires.

## Vérifications avant publication
- Autoriser dans Supabase Auth les URL de redirection nécessaires, dont `/admin.html`, pour la réinitialisation du mot de passe.
- Tester le compte administrateur, la réinitialisation, la création/suppression d’entrées et la réception des messages.
- Tester les vidéos, les liens externes, les formulaires et les pages FR/EN sur mobile et ordinateur.
- Vérifier la CSP sur un déploiement de prévisualisation : elle autorise les polices Google, le SDK Supabase et les lecteurs YouTube utilisés ici.

## Limites connues
- Le site ne distribue pas automatiquement la musique vers Spotify, Apple Music ou d'autres plateformes.
- Il ne gère pas les contrats, les paiements, la comptabilité, les droits d'auteur ou la collecte de redevances.
- Tester navigation, formulaires et espace administrateur sur le site déployé avant l'annonce officielle.

## Activation anti-spam (configuration partielle — validation finale requise)
- Le formulaire FR/EN charge le widget Cloudflare Turnstile avec la Site Key publique configurée dans `supabase-config.js`.
- L'Edge Function `submit-contact` est déployée et vérifie le jeton côté serveur avant l'insertion dans `contact_messages`.
- Les droits d'insertion directs sur `contact_messages` ont été retirés à `anon` et `authenticated` : les visiteurs ne peuvent plus contourner Turnstile en appelant directement l'API REST. Seule la fonction serveur utilise le rôle de service pour enregistrer les demandes.
- La clé secrète doit rester dans Supabase Edge Function Secrets sous `TURNSTILE_SECRET_KEY` ; elle ne doit jamais être stockée dans GitHub ni dans le navigateur.
- L'administrateur a confirmé l'enregistrement du secret renouvelé dans Supabase. Sa valeur ne peut pas être lue depuis le dépôt ou vérifiée indépendamment ici. Un test réel du formulaire reste à effectuer.
- Le nom d'hôte autorisé dans le widget doit inclure le domaine final du site avant les tests en ligne. Le nom d'hôte définitif n'est pas encore choisi ; ne pas considérer `localhost` comme le domaine de production.
- `TURNSTILE_EXPECTED_HOSTNAME` peut être ajouté dans les secrets Supabase après choix du domaine, avec le nom d'hôte exact (sans protocole ni chemin).

Configuration finale avant publication :
1. Ajouter le domaine final dans la liste des noms d'hôte du widget Cloudflare.
2. Vérifier que `TURNSTILE_SECRET_KEY` contient la clé secrète renouvelée.
3. Ajouter `TURNSTILE_EXPECTED_HOSTNAME` dans Supabase avec le domaine exact.
4. Effectuer un envoi réel valide et vérifier l'apparition du message dans l'espace administrateur.
5. Vérifier les refus pour jeton invalide, champs trop longs et mauvais nom d'hôte.

Sans secret serveur, la fonction répond volontairement `503 contact_service_not_configured` : elle échoue de manière fermée.
\n\n## Propriété intellectuelle et crédits\n\nLe site affiche la mention : « © 2026 Antiquité School — Tous droits réservés au label. » Toute utilisation des œuvres, productions, visuels et contenus appartenant au label requiert son autorisation préalable. Cette mention reste soumise aux droits des artistes, auteurs, producteurs, photographes, contributeurs et tiers, ainsi qu’aux crédits et accords contractuels applicables. Ne pas présenter comme propriété du label un élément dont les droits n’ont pas été confirmés.\n

## Dernier contrôle de sécurité — 17 décembre 2026

- Le projet Supabase est actif et les quatre tables publiques (user_roles, artists, releases, contact_messages) ont la sécurité RLS activée.
- Les visiteurs anonymes disposent uniquement de la lecture du catalogue publié. Ils ne peuvent ni créer, ni modifier, ni supprimer des artistes ou des sorties.
- Les visiteurs anonymes ne disposent d'aucun accès à contact_messages. Les demandes doivent passer par l'Edge Function submit-contact, qui vérifie Turnstile côté serveur.
- Les comptes authentifiés ne peuvent gérer le catalogue que si leur identifiant possède le rôle admin. La lecture des messages est également réservée aux administrateurs.
- Les droits SQL et les politiques RLS ont été relus directement dans la base et concordent avec ces règles.
- Avertissement Supabase restant : la protection contre les mots de passe compromis est désactivée. La documentation Supabase indique que cette option est réservée aux offres Pro et supérieures ; elle n'est donc pas activable dans le cadre actuel sans changement d'offre. Aucun changement payant n'a été effectué.
- Les trois index signalés comme inutilisés sont conservés : les tables sont encore vides et ces index correspondent aux tris/filtres prévus du catalogue et de la boîte de réception. Réévaluer après mise en service et données réelles.
- Les tests de navigateur, connexion réelle à l'administration, réinitialisation par e-mail et soumission réelle du formulaire restent à effectuer avant publication. Le domaine final n'étant pas choisi, la configuration de domaine Turnstile et les URL de redirection Auth restent également à finaliser.
