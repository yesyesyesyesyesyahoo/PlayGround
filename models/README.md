# Enemy models

## Shared Elle - Sci-Fi Anime Girl assignment

All ten enemy archetypes use `models/anime/ElleSciFiAnimeGirl.glb`.
This keeps one shared skinned character and procedural J_Bip_* rig for every enemy
while archetype-specific materials and small geometry pieces distinguish their roles:

| Archetype | Variant treatment |
| --- | --- |
| Scout | Teal suit, cyan trim, hood/collar silhouette, and chest stripe |
| Ranger | Burgundy/brown suit, gold trim, fedora, brim, and circular emblem |
| Sapper | Orange suit, amber trim, simplified visor, cross emblem, and compact helmet |
| Assault | Charcoal suit, green trim, mohawk-like head spikes, and shoulder armor |
| Heavy | Dark armor suit, orange trim, large shoulder plates, helmet, and side armor |
| Breacher | Purple armor, cyan trim, riot helmet, side panels, and shoulder plates |
| Infantry | Olive suit, yellow trim, peaked cap, chest badge, and shoulder plates |
| Sniper | Green camouflage suit, pale green trim, boonie hat, scope detail, and ring emblem |
| Medic | Pale suit, red trim, nurse cap, and prominent chest/hat red cross |
| Officer | Navy suit, gold trim, peaked command cap, badge, and shoulder armor |

Scout, Ranger, Sapper, Sniper, and Medic use the lighter silhouette treatment:
Elle's jacket/coat/vest/armor-like materials are removed or hidden when such named
materials are present, reducing bulk without changing the shared mesh rig or skeleton.

Elle is by Kai Sama and distributed under CC Attribution:

- Source: https://sketchfab.com/3d-models/elle-sci-fi-anime-girl-e16bf07a62e54b8ea99ca2653675bb41
- Author: https://sketchfab.com/kaisamafab
- License: https://creativecommons.org/licenses/by/4.0/
- Metadata: `ElleSciFiAnimeGirl.attribution.json`

The GLB contains 302-joint skinning, 28 textures, and no embedded animations.
Gameplay retains the procedural J_Bip_* bone mapping, pose, combat, death, revival,
and restart behavior. Color and cosmetic geometry changes do not replace the rig or
alter enemy archetype stats and AI behavior.

The previously trialed `anime/AnimeSchoolGirl.glb` remains available for later
comparison as “Anime School Girl (rigged)” by TopNotch Assets, used under CC Attribution 4.0:

- Source: https://sketchfab.com/3d-models/anime-school-girl-rigged-bea3dca0fa2a47b8a65faf37e810dbf7
- License: https://creativecommons.org/licenses/by/4.0/
