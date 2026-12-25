import sharp from '/home/games/node_modules/sharp/lib/index.js';
await sharp('/home/games/online/games/nightfall/art/chase.png').resize(1000).jpeg({quality:80}).toFile('/tmp/claude-0/s/473610495019/scratchpad/work/nightfall/chase.jpg');
await sharp('/home/games/online/games/nightfall/art/reef.png').resize(800).jpeg({quality:80}).toFile('/tmp/claude-0/s/473610495019/scratchpad/work/nightfall/reef.jpg');
