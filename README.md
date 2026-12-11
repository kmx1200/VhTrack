# VhTrack

PWA minimaliste de suivi et d'enregistrement des tracés VH, pensée pour le Crosscall M5 (écran 960 × 480), utilisable en paysage comme en portrait (boutons à droite en paysage, en bas en portrait).
Dérivée de VHMaps : mêmes données `donnees/lineaire.json` (référentiel RD) et `donnees/pr.json` (PR).

## Structure

```
index.html            application complète (Leaflet chargé depuis cdnjs, mis en cache par le service worker)
sw.js                 hors ligne (appli, RD/PR, tuiles consultées, cartes téléchargées)
manifest.json         installation plein écran, paysage
itineraires/          déposer ici les tracés VH au format .gpx
itineraires.json      liste de secours (hors GitHub Pages) : ["fichier1.gpx", ...]
donnees/              lineaire.json, pr.json
icons/
.nojekyll
```

## Publier sur GitHub Pages

1. Envoyer tout le contenu à la racine d'un dépôt public.
2. Settings → Pages → branche `main`, dossier `/ (root)`.
3. Ouvrir `https://PSEUDO.github.io/NOM-DU-DEPOT/` sur le M5 (HTTPS requis pour le GPS), puis menu Chrome → « Installer l'application ».

## Utilisation (colonne de boutons à droite)

- **Fond** : IGN → Photo → Plan (OSM), un appui change de fond.
- **Tracé VH** : liste des tracés enregistrés dans l'appareil, chargement depuis `itineraires/` (internet), ou import d'un fichier GPX. Un tracé choisi est copié dans l'appareil : il reste disponible hors ligne.
- **RD / PR** : référentiel coloré par site (toucher une ligne : axe et PR de début/fin) ; points PR dès le zoom 12, numéros dès 14, route + numéro dès 16.
- **GPS** : 1er appui = position + centrage ; si la carte est déplacée, un appui recentre ; nouvel appui = coupe le GPS. Avec un tracé affiché, la barre du haut indique la distance au tracé, la progression et le reste à parcourir (vert quand on est à moins de 30 m).
- **REC** : enregistre la trace (point tous les 3 m minimum, précision ≤ 50 m). Un second appui demande confirmation puis sauvegarde. La trace en cours est conservée si l'appli se ferme (reprise proposée).
- **Traces** : traces enregistrées, Voir / Partager (partage natif Android du fichier GPX : e-mail, messagerie…, sinon téléchargement) / Supprimer.
- Onglet **Hors ligne** : télécharge les tuiles IGN (plan, photo) autour du tracé affiché, ou de la zone visible, jusqu'au zoom choisi, et met RD/PR en cache.

## Limites à connaître

- Le fond OSM ne peut pas être téléchargé en masse (conditions d'usage OpenStreetMap) : il n'est disponible hors ligne que sur les zones déjà consultées.
- Les traces sont stockées dans le navigateur (`localStorage`) : exporter les GPX régulièrement. Effacer les données du site les supprime.
- Premier lancement : une connexion est nécessaire pour mettre Leaflet et les données en cache.

## Cloudflare Pages

L'API GitHub n'est pas utilisée hors `github.io` : la liste des tracés vient de `itineraires.json`.
- Dépôt Git relié : *Build command* `python3 outils/generer_itineraires.py`, *Output directory* `/` — la liste se met à jour à chaque déploiement.
- Envoi manuel (glisser-déposer) : ajouter le nom de chaque nouveau `.gpx` dans `itineraires.json`, ou lancer le script en local avant l'envoi.
