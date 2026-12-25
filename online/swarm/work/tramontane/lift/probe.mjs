import { cut, idents } from './lift.mjs';
for (const [n, ...r] of [['obstacles', 'm', 24437, 24551], ['track', 'm', 24552, 25110], ['bike', 'm', 25111, 25626]]) console.log(n, idents(cut(...r)).free.join(' '));
