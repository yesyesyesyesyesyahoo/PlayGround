# Enemy models

## Enemy model assignment

Scout uses `models/anime/AnimeCharacterDaiWuShuang.glb`. The other nine enemy
archetypes use `models/anime/ElleSciFiAnimeGirl.glb`. Archetype-specific materials
and small geometry pieces distinguish their roles:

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

Ranger, Sapper, Sniper, and Medic use the lighter silhouette treatment:
Elle's jacket/coat/vest/armor-like materials are removed or hidden when such named
materials are present, reducing bulk without changing the shared mesh rig or skeleton.
Scout removes its clothing materials on death the same way while keeping the body,
hair, and face visible.

Scout's model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterdai-wu-shuang-v1unity-3d-8e8b534bee1f46a5897c3c6b33ab99eb
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterDaiWuShuang.glb.attribution.json`
- Asset: 14 meshes, 14 materials, 14 embedded textures, rigged skeleton, no embedded animations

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
