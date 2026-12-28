# FableFlight Web

Simulateur de vol dans le navigateur, par **Sejuo-Kajio**.

**Jouer : https://sejuo-kajio.github.io/FableFlight-Web/**

## Deux modes

- **v16 (par défaut)** — mode rapide WebGL, un seul fichier HTML/JS lisible
  (`index.html`, auditable dans ce dépôt). Terrain réel de la Côte d'Azur
  streamé avec un budget strict pour tablette : décollage de Cannes
  Mandelieu (LFMD), vol rapide, Antibes, Nice, Monaco, avion C172 détaillé
  (gouvernes animées), imagerie nette en LOD z16/z15/z14/z12 avec filtrage
  anisotrope, contrôles tactiles refaits et clavier complet AZERTY
  (ZQSD manche, A/E palonnier, Maj/Ctrl gaz, Espace frein), HUD compact,
  panneau Vol / Aller à / Météo, minimap satellite temps
  réel et bouton « Ouvrir dans Google Maps ». Caméra orbitale au doigt :
  glisser sur l'écran libre pour tourner autour de l'avion (360°, de côté,
  de devant, de dessus), pincer pour zoomer en même temps, retour doux
  derrière l'avion après quelques secondes ou bouton « Recentrer ».
  Aucun compte, aucune clé, aucune facturation pour jouer.
- **Classique v12** (`classic.html`) — le moteur original porté en
  WebAssembly/WebGPU (Rust/wgpu), chargé uniquement si tu le choisis
  explicitement depuis le menu v16. Voir `SOURCE.md` pour la provenance.

## Navigateurs

- v16 : tout navigateur récent avec WebGL (Chrome/Edge/Firefox/Safari).
  Conçu et budgété pour une tablette Android sous Chrome : DPR plafonné,
  qualité adaptative selon les FPS mesurés, anneau de tuiles LOD borné,
  file de téléchargement annulable avec priorité devant l'avion.
- Classique v12 : Chrome ou Edge récent avec WebGPU.

GitHub Pages ne sert pas d'en-têtes COOP/COEP personnalisés (l'ancien
`_headers` a été retiré) : la v16 n'en a pas besoin — aucun
SharedArrayBuffer, mono-thread, les tuiles tierces ne sont pas bloquées.

## Données et licences

Imagerie du sol 3D gratuite, routée par zone GPS, avec fallback par tuile :

- **France** : orthophotos © IGN — Géoplateforme (BD ORTHO, Licence
  Ouverte Etalab).
- **Suisse** : swisstopo SWISSIMAGE.
- **États-Unis** : USGS Imagery (domaine public).
- **Reste du monde** : Esri World Imagery — Sources: Esri, Maxar,
  Earthstar Geographics, and the GIS User Community.

Relief : **Mapterhorn** (tuiles terrarium) en principal, **AWS Terrain
Tiles / Tilezen-Mapzen** en secours (EU-DEM Copernicus, SRTM/GMTED USGS,
ETOPO1 NOAA selon la zone).

Mode classique : bâtiments, routes et eau © **OpenStreetMap contributors**,
**OpenFreeMap** (ODbL) ; aéroports **OurAirports** ; lumières nocturnes
**NASA Black Marble** ; polices Barlow et IBM Plex Mono ; assets avions
**FGAddon** selon les avions embarqués ; AMD FidelityFX si présent dans le
build classique.

Carte : minimap temps réel sur la même imagerie que le sol, attributions
visibles. Le bouton « Ouvrir dans Google Maps » ouvre Google Maps satellite
centré sur l'avion ou le départ, sans clé ni facturation.

**Imagerie Google optionnelle** (comme le FableFlight original) : un champ
permet de saisir ta propre clé Google Maps Platform pour remplacer
l'imagerie du sol par les tuiles satellite Google (Map Tiles API). C'est
optionnel, désactivé par défaut, facturé par Google à chaque tuile, et
depuis le 8 juillet 2025 Google renvoie 403 pour les nouveaux projets
facturés dans l'EEE — probablement inutilisable depuis la France. La clé
reste uniquement dans le localStorage de ton appareil, n'est envoyée qu'à
`tile.googleapis.com`, peut être effacée en un bouton, et n'est jamais
dans ce dépôt. Compteur de requêtes et attribution du viewport affichés.

Aucun multijoueur, aucun relais, aucune télémétrie, aucune position
envoyée, aucun géocodage : le jeu ne contacte que les fournisseurs de
tuiles ci-dessus (et Google Maps uniquement si tu cliques le bouton).

## Licence

Code v16 : voir `LICENSE`. FableFlight original : MIT, © 2026 Rolandjg et
les contributeurs du projet amont
https://github.com/FableFlightTeam/FableFlight — voir `SOURCE.md`.
