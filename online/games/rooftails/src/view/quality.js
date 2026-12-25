// Quality levels inside the budgets of docs/PLAN.md 10. Rules, hit tests and what players can see of each other never depend on them.
export const LEVELS = [
  { name: 'low', pixels: 0.62, shadows: 1024, shadowEvery: 2, area: 24, post: true, bloom: true, aa: 'none', ssao: false, particles: 0.35, drops: 160, decals: 24, detail: 5, cats: 5, reflections: false, rich: false, closed: false, rain: true },
  { name: 'medium', pixels: 1, shadows: 1024, shadowEvery: 2, area: 24, post: true, bloom: true, aa: 'fxaa', ssao: false, particles: 0.6, drops: 160, decals: 24, detail: 7, cats: 7, reflections: false, rich: false, closed: false, rain: true },
  { name: 'high', pixels: 1, shadows: 2048, shadowEvery: 1, area: 34, post: true, bloom: true, aa: 'fxaa', ssao: true, particles: 1, drops: 420, decals: 48, detail: 12, cats: 13, reflections: true, rich: true, closed: true, rain: true },
  { name: 'ultra', pixels: 1.35, shadows: 2048, shadowEvery: 1, area: 34, post: true, bloom: true, aa: 'msaa', ssao: true, particles: 1, drops: 420, decals: 48, detail: 12, cats: 13, reflections: true, rich: true, closed: true, rain: true },
];
