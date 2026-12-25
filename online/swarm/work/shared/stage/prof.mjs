import { buildTypeface } from './type.gen.js';
for (let k = 0; k < 3; k++) for (const n of ['round','comic','nib','tech','pixel']) { const t=process.cpuUsage(); buildTypeface(n); const e=process.cpuUsage(t); console.log(n, ((e.user+e.system)/1000).toFixed(1)+'ms cpu'); }
