# LotrProject offline maps

Open **Open Offline.command** on an Apple silicon Mac with the repository's portable runtime. The map opens in a fresh offline browser. Use **Menu** to switch maps. Keep the directory structure intact so that the local root paths resolve correctly.

| Map | Interactive 3D | Drawn view |
| --- | --- | --- |
| [Middle-earth](map/) | 296 places | 469 tiles |
| [Beleriand](map/beleriand/) | 142 places | 152 tiles |
| [Númenor](map/numenor/) | 35 places | The source offers 3D only |

The map pages, place data, scene code, fonts, Three.js, Leaflet and tile images are stored here. The menu is limited to these maps. External wiki navigation and unrelated site pages are omitted. The original place descriptions, map credits and project notices remain in the atlas.

Run the following from the repository root to repeat the offline checks.

```sh
./Play.command --lotr-map --test
```

This opens all three maps, zooms, searches for a place, opens its details and toggles labels. It also switches to each available drawn map and back, pans, and decodes every tile. Failed responses, external requests and page exceptions fail the test.

## Attribution

The [original interactive atlas](https://lotrproject.com/map/) is from LotrProject by Emil Johansson. The maps, place data, artwork and source code remain subject to their owners' rights. This private local copy does not grant publication rights. See [third-party notices](licenses/) for the bundled libraries and fonts.
