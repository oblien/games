import sharp from '/home/games/node_modules/sharp/lib/index.js'
const p = new URL('.', import.meta.url).pathname; const m = await sharp(p + 'turf.jpg').metadata(); console.log(m.width, m.height)
await sharp(p + 'turf.jpg').extract({ left: 240, top: 150, width: 480, height: 270 }).resize(1440).png().toFile(p + 'turf-crop.png')
