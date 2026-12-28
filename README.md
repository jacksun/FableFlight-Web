# FableFlight v18 — ville réelle BD TOPO, végétation, nuages doux (locale, NON publiée)

Base : v17 locale (non publiée) ; v16 publiée sur `main` le 28/12/2026.
Boucle NO STOP du 28/12/2026 : itération locale jouée en sessions headless
8 scènes, captures avant/après mêmes angles dans `../sessions/`
(s16-v17-avant → s21/s22-v18, journal `../sessions/JOURNAL.md`).
**Rien n'est publié : aucun push GitHub/Pages sans le oui explicite de
l’auteur sur la v18.**

## Nouveautés v18

- **Nuages non-boxy** : texture bouffées elliptiques sans bord clippé,
  grappes recouvrantes (150 billboards larges ~3:1, miroir texture),
  alpha douce (0,16 + 0,27 × couverture), base ombrée/sommet clair,
  ciel couvert gris marbré procédural, lumière voilée par la couverture.
- **Bâtiments BD TOPO IGN en France** : WFS `data.geopf.fr` sans clé,
  CORS `*`, Licence Ouverte 2.0 (crédits affichés), tuiles 1 km,
  `PROPERTYNAME` minimal + matériaux toit/murs, nature, usage, étages ;
  max 2 requêtes en vol, priorité devant l'avion, dédup par centroïde,
  préparation + extrusion en tranches budgétées (~2,6 ms/frame en qualité
  minimale, jamais synchrone), LOD anneaux (<900 m tol 0,5 m, 900–2 200 m
  tol 1,5 m, au-delà rien), caps bâtiments et sommets par qualité
  (750 / 38 k sommets en qualité minimale). Repli OpenFreeMap hors
  France ou échec WFS, repli procédural si aucune donnée.
- **Shader façades/toits `aData`** `(u local, vNorm, type+seed)` :
  fenêtres alignées par façade (fini les diagonales x+z monde et la
  casse fp16 loin de l'origine), volets teintés par bâtiment, encadrements,
  ombre de balcon, bandeau rez-de-chaussée, corniche, AO bas de façade,
  joints de pierre, annexes/commerciaux sans fenêtres, rangées de tuiles
  canal, gravier toit plat, fondu distance anti-aliasing. Toits en croupe
  inset près, parapets + boîtes techniques sur plats commerciaux/béton,
  ear-clipping des toits concaves. Couleurs par matériaux BD TOPO
  (tuile/pierre/enduit/béton), défaut tuile + enduit crème.
- **Végétation 3 sources** : BD TOPO `zone_de_vegetation` (forêts,
  collines, cap) + landcover/landuse/park OSM des tuiles MVT
  OpenFreeMap (1 tuile z14, parse par couches) + semis vert borné sur
  orthophoto IGN déjà téléchargée (indice ExG, exclusions bâtiments,
  eau, pente forte, piste, piscines/toits clairs). Arbres éco 36 sommets
  proches (cap 550 qualité minimale) + billboards croisés alpha-test
  lointains (cap 1 600) : 2 draw calls. Semis en tranches (générateur).
- **Perf** : GeoBuilder en tableaux typés croissants (zéro conversion
  JS→Float32 à l'upload), budgets ville/végétation proportionnels au
  frame avec plafond, throttles de reconstruction, reflet ciel fresnel
  sur l'avion.

## Preuves (banc headless SwiftShader, pas la Lenovo)

- Sessions 8 scènes avant/après mêmes angles : s16 (v17) → s21/s22 (v18),
  0 erreur console. Couvert 92 % : dalles blanches rectangulaires →
  bouffées douces + plafond gris marbré (non volumétrique, assumé).
- Ville par scène v18 (qualité minimale, ~14 s/scène téléportée) :
  Antibes 443, Nice 165, Monaco 162, mer basse 312, couvert 431→600
  bâtiments BD TOPO (38 k sommets cap) ; végétation jusqu'aux caps
  550 proches + 1 600 lointains quand le semis termine.
- Playtest étendu `../v18-playtest.mjs` : **71/71 assertions**
  (menu, orbite/zoom/pinch/multi-touch, clavier AZERTY, décollage piste,
  vol soutenu 60 s, cockpit, carte, BD TOPO/végétation/crédits,
  façades Antibes, couvert 92 %, zéro erreur console bloquante).
- Perf même sonde (médianes 8 scènes, SwiftShader ~1,5 fps = raster CPU,
  pas la Lenovo) : upd 4,8→2,4 ms, build 6,3→18,4 ms (tranches ville
  incluses, budget proportionnel au frame long du banc ; à 60 fps le
  budget ville est 2,6 ms/frame), draw 4,2→1,4 ms, draw calls 52→54.
  Spikes de tranche mesurés sur le banc (prep/city/veg jusqu'à ~50-70 ms
  en CPU partagé) : à re-mesurer sur la Lenovo via le panneau perf
  (upd/build/draw + build max affichés dans le jeu).

## Limites honnêtes

- Streaming ville/végétation progressif : après téléportation ou départ
  baie de Cannes, les bâtiments arrivent en quelques secondes (fetch
  WFS 0,5–3 s/cellule mesuré dans le rapport data-villes) ; en vol continu
  les cellules devant sont préfetchées par priorité.
- Végétation urbaine BD TOPO quasi vide (mesuré 1,6–3,9 %) : le vert
  ville vient du landcover OSM + semis orthophoto, donc inégal selon
  les quartiers. Semis complet parfois lent à terminer en qualité
  minimale sur le banc ; caps stricts tenus.
- Monaco : beaucoup de candidats écartés (sol pas prêt/pente/mer),
  ville plus clairsemée qu'Antibes/Nice à capture égale.
- Nuages billboards doux, pas volumétriques ; mer de près et minimap
  restent les écarts suivants.
- FPS Lenovo non prouvés ici : seul le test de l’auteur sur sa tablette
  dira si le budget tient (v15 terrain : 69 fps à 714×423).
