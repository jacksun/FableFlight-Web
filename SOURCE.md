# Provenance du code — FableFlight Web

## v13 (mode par défaut)

`index.html` est le code source complet et lisible du mode rapide v13
(HTML/CSS/JavaScript, WebGL). Il est publié tel quel dans ce dépôt :
auditable ligne par ligne, aucun build, aucun secret, aucune clé.

## Classique v12 (`classic.html` + `pkg/` + `assets/`)

FableFlightTeam/FableFlight est le simulateur desktop natif Rust/wgpu/winit ;
ce n'est pas le code source du portage WebAssembly classique v12, dont le
patch web n'est pas publié dans ce dépôt de déploiement. La v13, elle, est
du JS/HTML lisible publié dans le dépôt : auditable.

Le classique est un portage navigateur non officiel du projet amont
[FableFlight](https://github.com/FableFlightTeam/FableFlight), licence MIT,
© 2026 Rolandjg et les contributeurs du projet amont. Le même moteur Rust
est compilé en WebAssembly, rendu en WebGPU avec les mêmes shaders WGSL.

Nature des modifications web du classique (résumé honnête) :

- détection des petits GPU/tablettes (`small_gpu`) : échelle de rendu
  réduite, ombres réduites, allocations fixes supprimées ou différées
  (dont les imposteurs d'arbres jamais dessinés dans ce mode) ;
- préparation du vol découpée en ~122 étapes nommées et affichées, pour ne
  jamais créer modules/pipelines en rafale dans une seule frame ;
- contrôles tactiles (`touch.js`) et menu adapté au navigateur ;
- assets streamés depuis ce dépôt plutôt que téléchargés au premier vol.

Reconstruire en principe : cloner le projet amont, appliquer un patch de
portage wasm32/WebGPU équivalent (cibles wasm, suppression des threads
natifs sur le chemin web, mode petit GPU, préparation granulaire), compiler
avec cargo pour `wasm32-unknown-unknown`, générer le glue JS avec
wasm-bindgen (`--target web`), et servir `classic.html`, `pkg/`, `assets/`
et `touch.js` en statique. Le patch exact n'étant pas publié ici, le
classique doit être considéré comme un build de déploiement, pas comme un
source auditable — contrairement à la v13.

## Ce que la v13 ne fait pas, par conception

- Aucun multijoueur, aucun relais UDP, aucune position envoyée.
- Aucun téléchargement d'avions FGAddon, aucun zip, aucun pack de voix,
  aucun pont MCP, aucune télémétrie, aucun géocodage Nominatim.
- Aucun asset lourd type lumières nocturnes dans le chemin v13 ; le
  classique n'est chargé que sur choix explicite de l'utilisateur.
- Aucune clé API fournie : l'imagerie Google optionnelle exige la clé
  personnelle du joueur, stockée uniquement sur son appareil.
