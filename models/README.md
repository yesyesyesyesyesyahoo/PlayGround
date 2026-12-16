# Enemy models

## Shared Elle - Sci-Fi Anime Girl assignment

All ten enemy archetypes use `models/anime/ElleSciFiAnimeGirl.glb`.
This keeps one shared skinned character and procedural J_Bip_* rig for every enemy
while archetype-specific materials and small geometry pieces distinguish their roles:

| Archetype | Variant treatment |
| --- | --- |
| Scout | Teal suit tint, cyan trim, compact hood and collar |
| Ranger | Burgundy/brown suit tint, gold trim, hat-like head gear |
| Sapper | Orange suit tint, amber trim, welder-style head gear |
| Assault | Charcoal suit tint, green trim, shoulder pads and side details |
| Heavy | Dark armor tint, orange trim, large shoulder plates |
| Breacher | Purple suit tint, cyan trim, shoulder armor and face-side details |
| Infantry | Olive suit tint, yellow trim, shoulder plates |
| Sniper | Green camouflage tint, pale green trim, head band and optic-style weapon |
| Medic | Pale suit tint, red trim, nurse cap and red cross |
| Officer | Navy suit tint, gold trim, shoulder plates and head band |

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
