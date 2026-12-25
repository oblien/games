// The look of each store: backdrop, floor, walls, light, what stands around it. Colours only, no code.
const DAY = { key: '#fff0da', keyPower: 2.35, azimuth: -40, elevation: 53, sky: '#fff8ee', ground: '#c9a98d', hemi: 1.25, fill: '#cfe6ff', fillPower: 0.55, env: 0.32, exposure: 1, bloom: 0.22, vignette: 0.16 };

/**
 * floor: tiles | wood | lino | terrazzo | deck. outside: what surrounds the slab: street | sea | snow | park. tiles: two colours. props: decor on the walls in order.
 * @type {Record<string, any>}
 */
export const THEMES = {
  break: {
    backdrop: '#ff6f5e', drop: '#d9493c', floor: 'wood', tiles: ['#eab67c', '#e2a96b'], joint: '#c98a4d', wall: '#ffe8cb', panel: '#1fa7a0', cap: '#127a76', band: '#ffc83d', pave: '#f7dcc4', curb: '#fff4de', side: '#1fa7a0', side2: '#127a76', outside: 'park',
    decor: ['poster:rules', 'window', 'poster:team', 'poster:days', 'window'], light: { ...DAY, key: '#ffe9c8' },
  },
  corner: {
    backdrop: '#ff6f5e', drop: '#d9493c', floor: 'tiles', tiles: ['#fff6e4', '#fde6c3'], joint: '#e9cda6', wall: '#e4f3ef', panel: '#1fa7a0', cap: '#127a76', band: '#ffc83d', pave: '#f7dcc4', curb: '#fff4de', side: '#1fa7a0', side2: '#127a76', outside: 'street',
    decor: ['name', 'poster:hen', 'window', 'poster:sale', 'window', 'poster:fresh', 'clock'], light: DAY,
  },
  retail: {
    backdrop: '#ffc83d', drop: '#e09a1c', floor: 'lino', tiles: ['#f7f2e6', '#ece4d2'], joint: '#ddd2ba', wall: '#fff1cf', panel: '#ff6f5e', cap: '#d94f43', band: '#1fa7a0', pave: '#f3dfae', curb: '#fffaf0', side: '#ff6f5e', side2: '#d94f43', outside: 'street',
    decor: ['name', 'poster:sale', 'window', 'poster:hen', 'window', 'poster:big', 'window', 'poster:fresh', 'clock'], light: { ...DAY, key: '#fff2d2', keyPower: 2.4 },
  },
  arcade: {
    backdrop: '#8fe3c4', drop: '#5dbd9b', floor: 'terrazzo', tiles: ['#fff3f0', '#ffd9d6'], joint: '#f2bfba', wall: '#fff6e8', panel: '#ff4f9a', cap: '#c92f73', band: '#4fc3ff', pave: '#d5f0e2', curb: '#ffffff', side: '#ff4f9a', side2: '#c92f73', outside: 'park',
    decor: ['name', 'poster:throw', 'window', 'poster:hen', 'poster:sale', 'window', 'clock'], light: { ...DAY, key: '#fff4e2' },
  },
  ice: {
    backdrop: '#bfe9ff', drop: '#8cc7e8', floor: 'tiles', tiles: ['#eef7fb', '#d6eaf4'], joint: '#bcd9e8', wall: '#dff1fa', panel: '#3c8fd6', cap: '#27689f', band: '#ff6f5e', pave: '#f4fbff', curb: '#ffffff', side: '#4fa9e6', side2: '#27689f', outside: 'snow',
    decor: ['name', 'poster:cold', 'window', 'poster:fish', 'window', 'clock'], light: { ...DAY, key: '#fff6ea', sky: '#f2faff', ground: '#9dbfd4', fill: '#bfe2ff', fillPower: 0.6 },
  },
  sea: {
    backdrop: '#1c8c94', drop: '#146d75', floor: 'deck', tiles: ['#f0c78c', '#e6b877'], joint: '#a9743f', wall: '#fdf6ea', panel: '#e8392f', cap: '#a81f16', band: '#ffffff', pave: '#f6ead2', curb: '#ffffff', side: '#ffffff', side2: '#e8392f', outside: 'sea',
    decor: ['name', 'porthole', 'poster:ship', 'porthole', 'poster:hen', 'porthole', 'poster:sale', 'porthole', 'clock'], light: { ...DAY, key: '#fff3d8', ground: '#8fb9b4', fill: '#bff0f0' },
  },
  night: {
    backdrop: '#1d1b3a', drop: '#121026', floor: 'tiles', tiles: ['#9aa3c9', '#838db8'], joint: '#6d77a6', wall: '#59609a', panel: '#2f3370', cap: '#1f2150', band: '#ff4f9a', pave: '#3c3f6b', curb: '#6a6ea6', side: '#3b3f86', side2: '#23255a', outside: 'street',
    decor: ['name', 'poster:hen', 'nightwindow', 'poster:sale', 'nightwindow', 'poster:fresh', 'clock'],
    light: { key: '#b7c4ff', keyPower: 1.35, azimuth: -52, elevation: 50, sky: '#8f9cf0', ground: '#4a3f78', hemi: 1.05, fill: '#ff9ed0', fillPower: 0.4, env: 0.25, exposure: 1.04, bloom: 0.6, vignette: 0.3 },
  },
  street: {
    backdrop: '#a99bf0', drop: '#7f70cc', floor: 'tiles', tiles: ['#fff6e4', '#fbe2cb'], joint: '#e9cda6', wall: '#fdeef2', panel: '#ff4f9a', cap: '#c92f73', band: '#ffc83d', pave: '#efe2d3', curb: '#fffaf2', side: '#6d5fd0', side2: '#4c40a6', outside: 'street',
    decor: ['name', 'poster:hen', 'window', 'poster:sale', 'window', 'poster:fresh', 'window'], decor2: ['name2', 'poster:fox', 'window', 'poster:sale2', 'window', 'poster:fresh'], home: { panel: '#ff4f9a', cap: '#c92f73' }, rival: { wall: '#e6f3fd', panel: '#2f8fe0', cap: '#1c64ab', tiles: ['#f4fafd', '#dcedf8'], joint: '#bdd8ea' }, light: DAY,
  },
  mall: {
    backdrop: '#ffb59e', drop: '#e08a72', floor: 'terrazzo', tiles: ['#fffaf2', '#f3e7da'], joint: '#e0cfbd', wall: '#fdeef2', panel: '#ff4f9a', cap: '#c92f73', band: '#ffc83d', pave: '#f7e3d4', curb: '#fffaf2', side: '#1fa7a0', side2: '#127a76', outside: 'park',
    decor: ['name', 'poster:hen', 'window', 'poster:sale', 'window', 'poster:fresh', 'window'], decor2: ['name2', 'poster:fox', 'window', 'poster:sale2', 'window', 'poster:fresh'], home: { panel: '#ff4f9a', cap: '#c92f73' }, rival: { wall: '#e6f3fd', panel: '#2f8fe0', cap: '#1c64ab', tiles: ['#f4fafd', '#e2eff8'], joint: '#bdd8ea' }, light: DAY,
  },
};
export const themeOf = (layout) => THEMES[layout.theme] ?? THEMES.corner;
