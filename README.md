# FableFlight v49 — simulateur de vol dans le navigateur

Terrain réel (orthophotos IGN en France), bâtiments BD TOPO, relief
Mapterhorn/AWS, budgets tablette P1-P7 (DPR tactile 0,72→0,85 max,
tuiles ≤60/42, build total ≤5 ms/frame visé, fetch borné, caméra
pinch/orbite verrouillée). Aucune clé requise : imagerie Google
optionnelle uniquement avec la clé personnelle de l'utilisateur,
stockée sur son appareil.

## Crédits et licences

- Imagerie : orthophotos © IGN — Géoplateforme (Licence Ouverte
  Etalab) en France ; swisstopo SWISSIMAGE (Suisse) ; USGS Imagery
  (États-Unis, domaine public) ; Esri World Imagery ailleurs
  (Sources: Esri, Maxar, Earthstar Geographics, and the GIS User
  Community).
- Relief : Mapterhorn (terrarium), secours AWS Terrain Tiles /
  Tilezen-Mapzen (EU-DEM Copernicus, SRTM/GMTED USGS, ETOPO1 NOAA
  selon la zone).
- Bâtiments/végétation : © IGN, BD TOPO (Licence Ouverte 2.0) en
  France ; © OpenStreetMap contributors, tuiles OpenFreeMap (ODbL)
  hors France. Semis végétal sur orthophoto IGN.
- Moteur classique v12 (`classic.html`, inchangé) : portage
  WebAssembly non officiel de FableFlight (MIT), voir `SOURCE.md`
  dans le dépôt.

## Nouveautés v49 (locale, NON publiée)
- Mer/port moins bleu vif (deep/skyRef désaturés raccord tablier),
  billboards bas sous couvert assombris (fog clair quasi coupé),
  couture montagne fondu de bord recalé, centre ville : ombre portée
  étendue, AO/bandes lointaines, toits moyens saturés, perspective
  aérienne ville allégée. Budgets P1-P7 inchangés.

## Nouveautés v46 (locale, NON publiée)
- Eau intérieure (Var, plaine de Nice) gris-bleu mate raccordée à la mer,
  fini les plaques bleu vif ; billboards de nuages enfin visibles au-dessus
  de la mer en couvert 92 % (cap nuages inchangé) ; coutures LOD atténuées
  (fondu de bord, ton parent, sink réduit) ; Monaco : fusion OpenFreeMap
  prioritaire et tours d'abord à caps égaux ; ambient crépuscule relevé
  au sol et sur l'avion, halo du ciel intact. Budgets P1-P7 inchangés.

## Nouveautés v45 (locale, NON publiée)

- **Audit publication-ready** : titre/badge/panneau perf alignés v45
  (restaient v41/v43), attribution HUD visible aussi en écran étroit,
  crédits dynamiques complétés (OpenFreeMap, BD TOPO/OSM aussi en
  mode Google optionnel), crédits de sources non utilisées retirés,
  liens README relatifs cassés hors dépôt local supprimés. Aucun
  shader, aucun budget P1-P7 touché.

## Nouveautés v43 (locale, NON publiée)
- **Audit pièges commentaires (JS+GLSL, toutes fonctions)** : 3 fragments
  avalés trouvés. `blendFunc` mer réactivé (état première frame, avalé
  depuis v25) ; contraste GLSL v33 avalé retiré sans réactivation
  (compensé v41, visuel prouvé inchangé) ; `uCam` mer avalé retiré
  (déjà posé par `setCommon`). Aucun shader empilé, budgets P1-P7
  inchangés, aucune fonction morte (124), TODO/console.log 0.

## Nouveautés v42 (locale, NON publiée)

- **Centre Antibes tranché** : le cône « centre » v37 couvrait
  1,67×1,36 km — compteurs bons, densité diluée hors bas de cadre,
  et centre périmé après ~750 m de vol. Tier bas de cadre serré
  prioritaire (score/quota cellule/phase sommets), centre avancé
  ~6,5 s devant, partiels bas de cadre 25/55/95/150, upload ville
  part plus grande du même budget. Compteur `placedBottom` visible
  seulement après swap : sépare swap tardif et densité réelle.
- **Couture diagonale** : la bande de bord de 11 % dessinait
  elle-même la diagonale floue/désaturée ; bande étroite 3,5 %,
  mip doux, zéro désaturation, sink parent réduit.
- **Panel lines lisibles** : contraste renforcé, grille plus fine,
  fondu 45-95 m, zéro géométrie/draw en plus.
- Toits proches saturés/assombris (hauteur réelle inchangée).
  Budgets P1-P7 inchangés.

## Nouveautés v38 (locale, NON publiée)

- **Partiel centre dédié** : swap ville dès `placedCenter>=60`
  (puis 130), même si le compteur total est déjà haut — le centre
  bas de cadre devient visible sans attendre le job complet.
  Upload ville **prioritaire** : préempte les tranches d'upload
  végétation. Aucun sommet/draw en plus.
- **Partiel végétal far tôt** : billboards lointains visibles dès
  200 (puis 600), snapshot borné, même draw.
- **Couture LOD** : fondu opaque renforcé (bande 0,11, mip +2,2,
  désaturation de bord) — fondu alpha écarté, le parent retiré
  laisserait un trou. Fill constant.
- **Panel lines avion** : nervures/longeron via `aData` type 8
  (coords locales), dessus d'aile/fuselage moins blanc plat,
  zéro géométrie/draw en plus. Budgets P1-P7 inchangés.

## Nouveautés v37 (locale, NON publiée)

- **Ville centre/bas de cadre** : score d'écran avant/latéral (cône
  centre prioritaire, pas seulement distance avion), quota par cellule
  200 m (24 centre / 10 hors centre, différé en phase 3), centre du job
  avancé devant l'avion, quotas sommets 58/90 % (vertsCap inchangé),
  reconstruction tôt si centre pauvre. Compteur `placedCenter` exposé.
- **Couture tuile ortho** : fondu de bord vUv vers mip flouté borné,
  biais texture adouci, marche LOD (sink parent) réduite — fill constant.
- **Végétation Monaco** : epoch végétal comme la ville (reset/compteurs/
  purge uploads au saut >1 500 m, job périmé jamais terminé), cellules
  centre enfilées dès l'arrivée, slot BD garanti dès 220 bâtiments,
  spots proches protégés de l'amincissement landcover, semis ortho ville
  prioritaire et exempté d'exclusion bâtiment, sol inconnu ancré,
  partiel dès 30 arbres, végé affamée servie avant le job ville.
  Feuillage désaturé.
- **Plaque turquoise couvert** : `uCloud` dans le shader terrain,
  shallow/turquoise éteints et fond mer ortho grisé sous couvert,
  discard bas de cadre sous couvert, mer grise renforcée, glitter éteint.
- **Avion** : blanc propre non brûlé ni gris sale, ombre propre
  ventre/dessous, contrastes bleus francs (saumons, dérive bicolore,
  carénages), immatriculation plus lisible — géométrie/draws constants.
  Budgets P1-P7 inchangés.

## Nouveautés v36 (locale, NON publiée)

- **Cannes capture** : diagnostic s56 (25 cellules prêtes quasi vides
  mer/aéroport, batOut total 2, candidats 234 du seul fallback, ville
  123 à capture) — anneau cellules 3 200 m si ville affamée, bonus
  priorité cellules ville denses 2 400, cellules ville derrière
  conservées dans la file, job dès 36 candidats, partiels
  12/30/60/110/170/240/300, retry 350 ms si <150, fusion fallback
  élargie, fallback MVT 2 workers/lane 2 si très affamée (total
  fetch ≤7 inchangé), prepShare 0,45 quand job actif.
- **Mer** : tablier côtier supprimé (discard, plan de mer exact
  partout, shallow/écume rivage conservés, fill en moins), mer ortho
  tuile parente rejetée (sink gonflait l'élévation : arête basse de
  cadre), bande turquoise contenue, mer grise sous couvert.
- **Ville premier plan** : quotas sommets 52/88 % (vertsCap
  inchangé), maxPts proche 20, croupe <640 m, bonus devant réduit
  (premier plan derrière inclus), toits/murs plus profonds, fenêtres
  lisibles jusqu'à ~1 250 m, AO bas renforcé, perspective aérienne
  allégée.
- **Végétation** : 1 des 2 slots BD TOPO garanti si végé affamée,
  part scheduler garantie, partiel dès 55 arbres, cellules enfilées
  dès 220 bâtiments (fetch toujours ≥300).
- **Nuages/avion/minimap** : Beau plus présent (couvert quasi
  inchangé), blanc avion abaissé, fond/voile minimap mer éclaircis.
  Budgets P1-P7 inchangés.

## Nouveautés v35 (locale, NON publiée)

- **Latence ville, chemin critique** : réservation fetch (tuiles plafonnées
  5 en vol si ville affamée et BD TOPO en attente, 2 slots BD garantis,
  total ≤7 inchangé), parse→prep BD TOPO en flux (candidats pendant le
  parse), sources scan filtrées/triées proches, scheduler work-conserving
  même deadline, epoch uploads purges/coalescence partiels, végé enfilée
  seulement ville ≥300, fallback MVT différé, menu centré départ,
  retry job maigre 800 ms. Budgets P1-P7 inchangés.

## Nouveautés v33 (locale, NON publiée)

- **Latence ville fetch+prep** : file fetch globale équitable (un nouvel
  arrivant ne double plus les attendants, BD TOPO affamée à égalité
  tuiles en FIFO), cellule BD TOPO la plus proche d'abord (bonus devant
  réduit), végétation sans slot BD TOPO tant que ville <300, fallback
  MVT France 1 worker, prep ville 80 % de la part libre sans job/scan,
  partiels visibles dès 20 bâtiments. Budgets P1-P7 inchangés.
- **Tablier** : discard au-delà de 320 m (raccord saturé à 300 m, plan
  de mer seul au loin), même échelle jour que la mer, speckle, pas de
  fondu alpha tuile sur la mer, bande ortho sombre rejetée.
- **Nuages** : grappes plus petites, puffs fondus, alpha cœur plafonnée,
  nearFade reculé, count max inchangé.
- **Ville imprimée** : quotas premier plan 44/84, croupe jusqu'à 750 m
  financée par maxPts proche 24, ortho moins saturée, farDesat renforcé,
  AO contact sol tous murs. vertsCap/caps inchangés.

## Nouveautés v32 (locale, NON publiée)

- **Latence ville menu/départ** : le départ sélectionné (et le départ par
  défaut dès l'ouverture du menu) précharge ses cellules BD TOPO, file
  repriorisée sur le départ, cellule la plus proche parsée d'abord
  (62 % de la part prep) — même budget build total P1-P7.
- **Tablier côtier** : raccord couleur par distance (170-620 m) et angle
  rasant (fresnel renforcé), bord seaMask fondu large, profondeur
  raccordée plus tôt.
- **Ville moyenne distance** : caps bâtiments relevés à sommets constants
  (vertsCap inchangé), quotas d'anneaux renforcés, bandes AO dès 900 m.
- **Nuages** : puffs fins fondus, alpha douce, grappes larges
  recouvrantes, anneau resserré — count max inchangé.

## Nouveautés v30 (locale, NON publiée)

- **Latence ville** : partiels 80/150/300 bâtiments, job dès 120 candidats
  si ville vide, préfetch protégé à l'arrivée, parts scheduler ville
  affamée dans le même budget total P1-P7, instrumentation
  cityFirstMs/cityPartialMs/city300Ms.
- **Tablier côtier** : bande resserrée, fondu distance vers la couleur
  mer rasante (fresnel), ortho en filigrane réduit, écume discrète :
  arêtes de tuiles manquantes atténuées.
- **Nuages couvert** : stratus deck quasi uniforme, billboards aplatis/
  élargis/fantômes à 92 %, pas de puff géant proche.
- **Build** : instrumentation p50/p95/p99 + dépassements 5/16 ms exposés.

## Nouveautés v25

- **Mer : vagues réelles** — correction du bug d'interpolation `vWave`
  sur le quad de 140 km (les vagues étaient écrasées d'un facteur ~190) :
  coordonnées relatives caméra + phase CPU, grade ACES→fog unifié.
- **Ombre avion** : décalée à l'opposé du soleil (était du mauvais côté),
  alpha douce 0,52→0, pénombre réduite.

## Base v19

- **Ville moyenne distance** : quotas sommets par anneau (48 % <900 m,
  32 % 900–1 600 m, 20 % ≥1 600 m, reliquat ensuite), bâtiments
  lointains simplifiés (tolérance 2,2/3,5 m, 12/7 points max, toit plat,
  pas de fenêtres shader), croupe/parapet <550 m, caps bâtiments relevés
  à sommets inchangés (1 500 / 38 k qualité minimale), swaps partiels
  par anneau, fond orthophoto désaturé au loin (relief épargné).
- **Streaming** : préfetch BD TOPO ~10 s devant, rayon 1 950 m,
  3 requêtes en vol, cache 30 cellules, préparation prioritaire,
  budget ville 3,4 ms à 60 fps et 10 % du frame si ça rame,
  rebuilds plus fréquents (500 m / 5 s ville, 600 m / 6 s végétation).
- **Monaco/Cannes** : fusion OpenFreeMap dédupliquée si BD TOPO pauvre
  (<280 candidats), 9 tuiles MVT en parallèle, tours jusqu'à 120 m,
  port/front de mer inclus (sol ≥0,35 m), exclusion piste orientée,
  grands bâtiments jusqu'à 16 000 m², grands toits désaturés.
- **Végétation** : billboards lointains 2 300 (qualité minimale),
  anneaux recouvrants 520/720 m, swap proche partiel, semis allégé.
- **Mer** : turquoise bathymétrique côtier, écume rivage animée,
  mer orthophoto rejetée dès −0,8 m (fini les plaques), vagues
  basse altitude lisibles sans pointillé, horizon fondu.
- **Avion/minimap** : blanc non brûlé, reflets verrière/fuselage,
  ombre silhouette prolongée jusqu'à 1 500 m AGL ; minimap fond mer,
  ancêtres préchargés, mer éclaircie, zéro carré noir/blanc.

## Base v18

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
- Playtest étendu playtest local v18 : **71/71 assertions**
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
