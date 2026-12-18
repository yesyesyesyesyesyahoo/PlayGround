# Enemy models

## Enemy model assignment

For performance, some archetypes share the same model asset.
Scout uses `models/anime/AnimeCharacterAgentFemaleV2.glb`.
Sniper uses `models/anime/AnimeCharacterFemale010.glb`.
Medic uses `models/anime/AnimeCharacterTaiwanPackage.glb`.
Heavy, Breacher, and Sapper use `models/anime/AnimeCharacterArmorFemaleV1.glb`.
Infantry uses `models/anime/AnimeCharacterArmorFemale.glb`.
Ranger uses `models/anime/AnimeCharacterFemale1213.glb`.
Assault uses `models/anime/AnimeCharacterFemale011.glb`.
Officer uses `models/anime/AnimeCharacterJapanPackage.glb`.
Archetype-specific materials and small geometry pieces distinguish their roles:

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

Enemy models render fully opaque while alive (clothes included; only
fully transparent texture padding is clipped). On death clothes, shoes, and
other non-body parts become fully transparent while the skin, face, eyes, and
hair stay visible. Gameplay retains the procedural bone mapping, pose, combat,
death, revival, and restart behavior.

The Scout, Sniper, Infantry, and Officer GLBs preserve the
Sketchfab viewer's material tints (hair, skin, eyebrows, eyeliner, and
eyelashes) as glTF `baseColorFactor` values, so their grayscale mask textures
render with the intended colors.

The Scout model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characteragent-female-v2unity-3d-8477805e36774d3a9e12910e9c69affb
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterAgentFemaleV2.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The previously trialed `anime/AnimeCharacterEldaSailor.glb` remains available
for comparison as "【Anime Character】Elda (Sailor)" by
3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard license:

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

The Ranger model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60chloe-cheongsamv2-59d01b9f8d924ca19f4100bc789b1f05
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterChloeCheongsamV2.glb.attribution.json`
- Asset: 13 meshes, 13 materials, 13 embedded textures, rigged skeleton, no embedded animations

The Infantry model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterarmor-female-v1unity-3d-75bc464aa79a4353af12917c423cfc07
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterArmorFemaleV1.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The Sapper model is intended to be the VRoid Hub model "闇落ち魔法少女ちゃん" (character
"魔法少女") by the VRoid Hub user, model page:
https://hub.vroid.com/en/characters/7186765307431809146/models/1422268910831560484

- License (VRoid Hub): modification allowed; redistribution allowed; credit unnecessary; characterization allowed for everyone; sexual/violent expression allowed; personal commercial use nonprofit; corporate commercial use disallowed.
- Place the VRM at `models/anime/VRoidSapper.vrm`.

The Medic model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60taiwan-package-552c1d49b94c4653b4d060c71b16d096
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterTaiwanPackage.glb.attribution.json`
- Asset: 13 meshes, 12 materials, rigged skeleton, no embedded animations

The Assault model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterfemale011-discountunity-3d-cb286867b35142faa2fd74114c6979b4
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterFemale011.glb.attribution.json`
- Asset: 16 meshes, rigged skeleton, no embedded animations

The Ranger model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterfemale1213-discountunity-3d-8c875b77f5e34ab383413c37f86993bd
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterFemale1213.glb.attribution.json`
- Asset: 15 meshes, 15 materials, 15 embedded textures, rigged skeleton, no embedded animations

The Breacher model is intended to be the VRoid Hub model "ワンピ" (character
"宇凪ナミ") by the VRoid Hub user, model page:
https://hub.vroid.com/en/characters/4326019872753264855/models/337492813729824900

- License (VRoid Hub): modification allowed; redistribution disallowed; credit necessary; characterization allowed for everyone; sexual/violent expression allowed; personal/corporate commercial use disallowed.
- Because redistribution is disallowed, the VRM file is **not committed** to this repository. Place the legally obtained VRM at `models/anime/VRoidBreacher.vrm` locally to use it.
- The game loads it via Three.js `GLTFLoader` (VRM is glTF-based); if the file is missing, the Breacher falls back to the default shared model.

The Officer model is by 3D動漫風角色屋 / 3D Anime Character Store under the
Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60japan-package-1a0a9cc82bf740d4a7158c91f9d65573
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterJapanPackage.glb.attribution.json`
- Asset: 14 meshes, 14 materials, 14 embedded textures, rigged skeleton, no embedded animations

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

The previously trialed `anime/AnimeCharacterReiDressUnity3D.glb` remains
available for comparison as “【Anime Character】Rei (Dress/Unity 3D)” by
3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterrei-dressunity-3d-369ffe0ad6a9422d97857af432f8059a
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterReiDressUnity3D.glb.attribution.json`

The previously trialed `anime/AnimeCharacterChiyaNinjaV3.glb` remains
available for comparison as “【Anime Character / alex94i60】Chiya (Ninja V3)”
by 3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard
license:

- Source: https://sketchfab.com/3d-models/anime-character-alex94i60chiya-ninja-v3-abe7a8a3244d480f8eb96da29247c678
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterChiyaNinjaV3.glb.attribution.json`

The previously trialed `anime/AnimeCharacterDaiWuShuang.glb` also remains available
for comparison as “【Anime Character】Dai Wu Shuang (V1/Unity 3D)” by
3D動漫風角色屋 / 3D Anime Character Store under the Sketchfab Standard license:

- Source: https://sketchfab.com/3d-models/anime-characterdai-wu-shuang-v1unity-3d-8e8b534bee1f46a5897c3c6b33ab99eb
- Author: https://sketchfab.com/alex94i60
- License: https://sketchfab.com/licenses
- Metadata: `AnimeCharacterDaiWuShuang.glb.attribution.json`
