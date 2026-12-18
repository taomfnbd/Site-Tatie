# Site Tatie — consignes de maintenance

Site React 18 + Vite + Tailwind d’Alaïs Tavernier, naturopathe à Vacqueyras. Dépôt `taomfnbd/Site-Tatie`, branche principale `main`. Node 24 LTS.

## Vérifier avant publication

Exécuter `npm run check`, `npm run test:e2e` et `npm audit`. Ne pas pousser directement sur main : branche → PR → contrôles → merge. Préserver les modifications locales et ne pas inclure HANDOFF.md ou un fichier d’identifiants dans un commit.

Production : https://alais-tavernier-naturopathe.fr
Hébergement (depuis le 16/12/2026) : VPS Netcup `159.195.86.141`, app Coolify `site-tatie (netcup)` (uuid `9q4tgmtgtpky35jw1ydhbo6l`, projet « Site Tatie (Alais Tavernier) »). `Dockerfile` : build Vite + pré-rendu, puis `server.mjs` (Node 24, sans dépendance) sert `dist/` avec les mêmes en-têtes, URL propres (`/x.html` → 301 `/x`), redirection `/admin` et vraie 404 que l’ancien `netlify.toml`. Redirection http et www → `https://alais-tavernier-naturopathe.fr` en 301, un seul saut : middleware Traefik `canon-<uuid>` dans les étiquettes personnalisées de l’app (le middleware partagé `redirect-to-https` du VPS fait du 302, ne pas le modifier). DNS chez GoDaddy (`ns81/82.domaincontrol.com`), A `@` et `www` → `159.195.86.141`. Mise en ligne : redéployer l’app dans Coolify. Coolify construit sans `.git` : le `lastmod` du sitemap prend alors la date du build. Ancien site Netlify `lucent-cucurucho-5d32b0` (`e9872838-c910-4bf1-9797-eb046ce90f69`) conservé pour retour arrière, builds automatiques coupés (`stop_builds`) ; `netlify.toml` et `netlify/` restent pour cette raison mais ne sont plus servis.

## Routage et rendu

BrowserRouter et pré-rendu HTML intégral au build. Onze routes publiques, dont `/about`, `/fleurs-de-bach` et `/confidentialite`, plus une 404. `scripts/prerender.mjs` génère les pages, le sitemap, `llms.txt` (résumé pour les assistants IA, via `src/utils/llms.js`) et `version.json` à partir des routes connues et des données. Les anciennes URL en hash sont migrées par main.jsx, en préservant le paramètre admin.

Garder le contenu public visible dès le HTML initial ; ne pas réintroduire une liste de sections vide au premier rendu, une cascade de Suspense au-dessus de la ligne de flottaison ou des animations qui masquent le contenu avant JavaScript. MotionConfig respecte la réduction des mouvements. Les FAQ utilisent details/summary et restent utilisables sans JavaScript.

## Suivi SEO (16/12/2026)

- [!] Site en 503 du 09/12 ~23h30 au 16/12 ~17h30 (crédits du compte Netlify gratuit épuisés, partagés avec d’autres sites), puis bascule sur Netcup. Exclure cette semaine de toute comparaison Search Console.
- Une semaine de 503 = panne temporaire pour Google : pas de réindexation massive. Vers le 22-23/12, rapport Pages : si « Erreur de serveur (5xx) » apparaît, « Valider la correction » ; vérifier l’accueil et les pages prestations par Inspection de l’URL. Vers le 30/12, clics et impressions revenus au niveau d’avant ?
- Accès Search Console : la propriété n’est sur aucun des comptes Google de Tao (taomarigoulo, taocopywriting, contact@performai). Probablement sur le compte d’Alaïs (2 TXT google-site-verification dans le DNS GoDaddy) : lui demander d’ajouter taomarigoulo@gmail.com comme utilisateur.
- Surveillance : le site est dans la sonde du serveur production (`/root/monitoring/sites.txt`, toutes les 5 min, alerte Telegram) depuis le 16/12.

## CMS et audience : retirés de la production (16/12/2026)

Alaïs n’utilisait pas le CMS. La version Netcup ne sert aucune fonction : connexion admin, publication, envoi de photos et statistiques d’audience n’existent plus côté serveur (`/api/*` répond 404, sauf `/api/audience/event` qui répond 204 sans rien enregistrer). Le bandeau de consentement est retiré et la page confidentialité l’indique. Le code d’édition (`?admin`, `src/components/admin`, contextes) reste dans le front, inerte : le retirer est un chantier à part, avec comparaison visuelle. Les 7 compteurs d’audience Netlify Blobs (404 octets) n’ont pas été repris. Les paragraphes ci-dessous décrivent l’ancien fonctionnement sur Netlify.

## CMS et sécurité

L’accès se fait avec `?admin`. Mot de passe vérifié côté serveur, session HttpOnly/Secure/SameSite=Strict. Aucun secret ne doit utiliser le préfixe VITE_. Ne jamais réintroduire un jeton Bearer de publication dans le client, un mot de passe codé en dur, ou une authentification déduite de sessionStorage.

Préserver ConfirmModal, ToastContainer, l’édition inline et les garde-fous de brouillon/publication. Un brouillon authentifié ne doit jamais remplacer le contenu public d’un visiteur. Vérifier la révision avant toute publication ; rejeter les conflits en 409. Nettoyer le HTML côté serveur et côté rendu. Les règles d’autorisation précèdent tout accès à GitHub et à la médiathèque. Les fonctions ne doivent pas exposer leurs secrets ou les réponses internes GitHub.

`ADMIN_PASSWORD_HASH` et `ADMIN_SESSION_SECRET` sont des variables serveur. Les clés GitHub sont réservées aux fonctions. Les photos importées sont converties et stockées dans Netlify Blobs, jamais en base64 dans siteContent. Les uploads supportent JPG, PNG, WebP et AVIF, 5 Mo max.

## Contenu et médias

`src/data/siteContent.js` est la source publiée. Header/footer partagent les liens. Le catalogue de prestations alimente les cartes de l’accueil, les tarifs synchronisés et les offres JSON-LD. Les FAQ du graphe proviennent du contenu visible. Utiliser `syncServicePrices` pour toute évolution des tarifs.

Les photos historiques sont disponibles en WebP local, aux tailles 480/800/1200. Le portrait dispose aussi de variantes AVIF. Préserver `imageDimensions` dans le helper média : dimensions réelles des photos connues, aucune dimension inventée pour un nouvel upload. Le helper media mappe aussi les anciennes URL connues vers ces assets. Le portrait principal est eager et prioritaire ; les images sous le premier écran restent lazy. Le CMS conserve les textes alternatifs. Les libellules décoratives sont locales et ont un alt vide.

Conserver l’identité sauge/beige. Les fonds d’action utilisent `#5e7056` ou plus sombre avec texte blanc ; ne pas utiliser blanc sur `#95a58d` (contraste insuffisant). Les éléments de navigation et le zoom doivent rester accessibles.

Contact utilise téléphone/Resalib ; pas de formulaire public. Garder la page de confidentialité cohérente avec les usages réels.

## Audience et présence locale

Le suivi optionnel est actif uniquement après consentement explicite. `src/analytics/events.js` et `Audience.jsx` gèrent le choix pendant 180 jours, son expiration dans un onglet ouvert et son retrait entre onglets. Refuser et accepter doivent rester également accessibles. Exclure administration, previews et robots ; ne jamais enregistrer de nom, contenu libre, données de santé, IP, identifiant visiteur ou URL/referrer complets.

Les fonctions `/api/audience/event` et `/api/admin/audience` utilisent des agrégats Netlify Blobs avec mises à jour conditionnelles ETag. Conservation de 90 jours, tableau privé dans l’administration, périodes 7/30/90 jours et export CSV. Un clic Resalib, téléphone ou email ne prouve jamais une réservation, un appel ou un message. Les rendez-vous confirmés ne sont pas connectés. Voir `TRACKING.md`.

Les coordonnées et liens proviennent de `getBusinessProfile` dans `src/utils/business.js`. La fiche Google vérifiée porte le Place ID `ChIJG-MmWnE9HY0RX9u_WlAr-KU`. Ne pas inventer de GPS, avis, note ou équipement. Le propriétaire de ce projet n’est pas administrateur de la fiche Google : ne pas modifier cette fiche ni demander des droits sans instruction explicite.

Les horaires du lundi/jeudi divergent encore : site 9–17 h, fiche Google 14–18 h. Attendre la confirmation d’Alaïs avant de les harmoniser. Ne pas garantir indexation, classement ou citations par les IA. Voir `SEO-LOCAL.md` et le kit généré par `npm run export:local -- "/chemin/de/sortie"`.

## Design

Préserver la palette sauge/beige, le portrait réel et le contenu éditable. Les titres éditoriaux utilisent Georgia système via `.font-editorial`, sans police distante. Conserver les contrastes, le focus clavier, la réduction des mouvements et les cibles tactiles. Examiner les rendus mobile et bureau après toute modification visuelle ; éviter défilement horizontal, recadrage du visage et décalages de mise en page.

## Maintenance

Le keep-alive Supabase et les composants de formulaire/cookies inutilisés ont été retirés. Les sauvegardes Supabase sont conservées sans migration de données. Pas de suppression des archives ou de ressources distantes sans besoin établi.

Un commit accepté par GitHub n’est pas encore une mise en ligne. Le CMS attend la révision de version.json. Ne pas annoncer qu’une erreur a été signalée automatiquement si aucun système de suivi n’est configuré.
