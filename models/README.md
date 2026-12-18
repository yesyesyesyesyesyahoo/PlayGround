# Enemy models

## Enemy model assignment

Scout uses `models/anime/AnimeCharacterChiyaNinjaV3.glb`, Ranger uses
`models/anime/AnimeCharacterArmorFemale.glb` (shared with Infantry), Sapper uses
`models/anime/AnimeCharacterArmorFemaleV1.glb` (shared with Heavy), Assault uses
`models/anime/AnimeCharacterEldaSailor.glb`, Sniper uses
`models/anime/AnimeCharacterFemale010.glb`, Medic uses the Sniper model
(shared), Officer uses
`models/anime/AnimeCharacterReiDressUnity3D.glb`, Breacher uses
`models/anime/AnimeCharacterArmorFemaleV1.glb` (shared with Sapper), and Heavy
uses `models/anime/AnimeCharacterArmorFemaleV1.glb`; Infantry uses
`models/anime/AnimeCharacterArmorFemale.glb`.
Archetype-specific materials and small geometry pieces distinguish their roles:

| Archetype | Variant treatment |
| --- | --- |
| Scout | Teal suit, cyan trim, hood/collar silhouette, and chest stripe |
| Ranger | Same model as Infantry; archetype-specific tints and gear remain |
| Sapper | Same model as Heavy; archetype-specific tints and gear remain |
| Assault | Charcoal suit, green trim, mohawk-like head spikes, and shoulder armor |
| Heavy | Dark armor suit, orange trim, large shoulder plates, helmet, and side armor |
| Breacher | Same model as Heavy; archetype-specific tints and gear remain |
| Infantry | Olive suit, yellow trim, peaked cap, chest badge, and shoulder plates |
| Sniper | Green camouflage suit, pale green trim, boonie hat, scope detail, and ring emblem |
| Medic | Same model as Sniper; archetype-specific tints and gear remain |
| Officer | Navy suit, gold trim, peaked command cap, badge, and shoulder armor |

Clothing materials are rendered at 100% opacity and hidden on enemy death while
keeping the body, hair, and face visible. Gameplay retains the procedural bone
mapping, pose, combat, death, revival, and restart behavior.

The unique-model GLBs (Scout, Assault, Sniper, and Officer) preserve the
Sketchfab viewer's material tints (hair, skin, eyebrows, eyeliner, and
eyelashes) as glTF `baseColorFactor` values, so their grayscale mask textures
render with the intended colors.

The Scout model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60chiya-ninja-v3-abe7a8a3244d480f8eb96da29247c678
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterChiyaNinjaV3.glb.attribution.json`
- Asset: 14 meshes, 14 materials, 14 embedded textures, rigged skeleton, no embedded animations

The Assault model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60elda-sailor-065225dd9b3848d58a5e264b88861f2e
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterEldaSailor.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The Sniper model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterfemale010-discountunity-3d-79d491b128754920ab5863275e11be29
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterFemale010.glb.attribution.json`
- Asset: 17 meshes, 17 materials, 17 embedded textures, rigged skeleton, no embedded animations

The Heavy model (shared by Sapper and Breacher) is by 3D動漫風角色屋 /
3D Anime Character Store under the Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterarmor-female-v1unity-3d-75bc464aa79a4353af12917c423cfc07
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterArmorFemaleV1.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The Officer model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterrei-dressunity-3d-369ffe0ad6a9422d97857af432f8059a
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterReiDressUnity3D.glb.attribution.json`
- Asset: 16 meshes, 16 materials, 16 embedded textures, rigged skeleton, no embedded animations

The shared Armor Female model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterarmor-female-v2unity-3d-7debfe4baac9435aaa2d15ddc42747b0
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterArmorFemale.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The previously shared `anime/ElleSciFiAnimeGirl.glb` remains available for
comparison. Elle is by Kai Sama and distributed under CC Attribution:

- Source: https://sketchfab.com/3d-models/elle-sci-fi-anime-girl-e16bf07a62e54b8ea99ca2653675bb41
- Author: https://sketchfab.com/kaisamafab
- License: https://creativecommons.org/licenses/by/4.0/
- Metadata: `ElleSciFiAnimeGirl.attribution.json`

The GLB contains 302-joint skinning, 28 textures, and no embedded animations.

The previously trialed `anime/AnimeSchoolGirl.glb` remains available for later
comparison as “Anime School Girl (rigged)” by TopNotch Assets, used under CC Attribution 4.0:

- Source: https://sketchfab.com/3d-models/anime-school-girl-rigged-bea3dca0fa2a47b8a65faf37e810dbf7
- License: https://creativecommons.org/licenses/by/4.0/

The previously trialed `anime/AnimeCharacterCasualFemale.glb` remains available
for comparison as “【Anime Character】Casual Female (V1/Unity 3D)” by
3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-charactercasual-female-v1unity-3d-8057f1c2cb4347f2ae58ad2c1fc42c07
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterCasualFemale.glb.attribution.json`

The previously trialed `anime/AnimeCharacterDaiWuShuang.glb` also remains available
for comparison as “【Anime Character】Dai Wu Shuang (V1/Unity 3D)” by
3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterdai-wu-shuang-v1unity-3d-8e8b534bee1f46a5897c3c6b33ab99eb
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterDaiWuShuang.glb.attribution.json`
