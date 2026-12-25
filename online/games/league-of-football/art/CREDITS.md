# Credits

Adapted from *League of Football* by mindblown, https://mindblown.ai (captured browser client, kept unmodified in the offline library).

| In this game | From | Changes |
|---|---|---|
| `assets/heroes/{kira,nova,zane}.glb` | original `hero_*.glb` | none |
| `assets/heroes/clips.{bin,json}` | original clip pack `soma_clips_v22.json` and rig | baked to plain joint rotations, `tools/bake-clips.mjs` |
| `assets/arena/skyline.webp` | original `atlas_stadium_v30_hq.spz` | rendered to a panorama, near parts removed, `tools/bake-skyline.mjs` |
| `assets/arena/turf*.webp` | original turf textures | none |
| `assets/ui/poster_*.jpg`, `hud_*.webp` | original posters and HUD frames | none |
| `assets/ui/face_{kira,nova,zane}.webp` | original posters | cropped |
| `assets/audio/*.mp3` | original music and sounds | none |

The original bundle contained a copy of the `motionbricks` library without a licence text. It is used only by the bake tool and does not ship.
npm packages in the bundle: their licences are added to the build automatically.
Further sources of the packages: `art/credits/*.md`, merged here by the integrator.
