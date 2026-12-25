// OWNER: architect. Single entry point for three.js so every module shares one instance.
// window.THREE (if present) wins: tools/stub-run*.py inject a stub THREE that way.
const panel = () => document.getElementById('panel');
let THREE;
try {
  THREE = window.THREE ?? await import('three');
} catch (e) {
  window.__boot?.fail('The 3D engine could not load. Check your connection and reload the page.');
  const p = panel();
  if (p) p.innerHTML = '<div class="sub">The 3D engine could not load. Check your connection and reload the page.</div>';
  throw e;
}
// Every file any loader asks for goes through here, so the loading screen (ui/boot.js) can show what is really arriving.
const pending = new Map();
/** Files the town still waits for (the arena model loads on in the background). */
export const filesPending = () => [...pending.keys()].filter(u => !/\/arena\/|draco|^(data|blob):/.test(u)).length;
if (THREE.DefaultLoadingManager && THREE.DefaultLoadingManager.itemStart) {
  const M = THREE.DefaultLoadingManager,
    start = M.itemStart,
    end = M.itemEnd;
  M.itemStart = u => {
    pending.set(u, (pending.get(u) || 0) + 1);
    window.__boot?.item(u, 0);
    start(u);
  };
  M.itemEnd = u => {
    const n = (pending.get(u) || 1) - 1;
    if (n > 0) pending.set(u, n);
    else pending.delete(u);
    window.__boot?.item(u, 1);
    end(u);
  };
}
let FBXLoader = null,
  SkeletonUtils = null;
try {
  ({
    FBXLoader
  } = await import('three/addons/loaders/FBXLoader.js'));
  SkeletonUtils = await import('three/addons/utils/SkeletonUtils.js');
} catch (e) {
  console.warn('Model loaders unavailable, using simple archers', e);
}

export {
  THREE,
  FBXLoader,
  SkeletonUtils
};
export default THREE;