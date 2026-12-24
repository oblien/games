/**
 * V27 Synced Background Spark 2.1.0 Atlas Gaussian Splat Stadium Backdrop (Desktop Only).
 *
 * - Runs strictly on desktop (`!lowMem && !forceMobile`); mobile NEVER imports Spark or fetches `.spz`.
 * - Uses Spark 2.1.0's own sibling `three.module.js` on a dedicated behind-the-scene WebGL canvas
 *   (`#atlas-splat-canvas`, z-index: 0) synchronized frame-for-frame with our main r168 camera (z-index: 1).
 * - Automatically pauses rendering while Character Picker is open or tab is hidden (zero idle GPU!).
 * - Any load/CSP/WebGL failure falls back silently to our Concept C `colosseum_pano_v59.webp`.
 */

const SPARK_THREE_URL = '/vendor/mindblown/spark-2.1.0/three.module.js';
const SPARK_MODULE_URL = '/vendor/mindblown/spark-2.1.0/spark.module.min.js';

export function shouldSkipAtlasSplat({ lowMem = false, forceMobile = false } = {}) {
  if (lowMem || forceMobile) return true;
  if (typeof window !== 'undefined' && window.innerWidth <= 640) return true;
  if (typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent || '')) return true;
  return false;
}

export class AtlasSplatBackdrop {
  constructor({ enabled = false, lowMem = false, forceMobile = false, mainCanvas = null, url = './assets/atlas_stadium_v30_hq.spz', onReady = null } = {}) {
    this.enabled = !!enabled && !shouldSkipAtlasSplat({ lowMem, forceMobile });
    this.mainCanvas = mainCanvas;
    this.url = url;
    this.onReady = onReady;
    this.active = false;
    this.failed = false;
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.sparkRenderer = null;
    this.splat = null;
    this._lastFov = 50;
    this._lastAspect = 1;
    this._onResize = null;
    this._lastSortPos = null;
    this._lastSortAtMs = 0;
    this._didInitialSort = false;
    this._lastPreBlur = 0.30;
    this._lastBlur = 0.48;
  }

  async start() {
    if (!this.enabled || shouldSkipAtlasSplat() || typeof document === 'undefined' || typeof window === 'undefined') {
      return false;
    }
    try {
      const [THREE_S, sparkMod] = await Promise.all([
        import(/* @vite-ignore */ SPARK_THREE_URL),
        import(/* @vite-ignore */ SPARK_MODULE_URL),
      ]);
      const { SplatMesh, SparkRenderer } = sparkMod || {};
      if (!THREE_S?.WebGLRenderer || !SplatMesh || !SparkRenderer) {
        this.failed = true;
        return false;
      }

      const canvas = document.createElement('canvas');
      canvas.id = 'atlas-splat-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;';
      if (this.mainCanvas) {
        this.mainCanvas.style.position = 'fixed';
        this.mainCanvas.style.inset = '0';
        this.mainCanvas.style.zIndex = '1';
        this.mainCanvas.parentNode?.insertBefore(canvas, this.mainCanvas);
      } else {
        document.body.prepend(canvas);
      }

      const sRenderer = new THREE_S.WebGLRenderer({
        canvas,
        antialias: false,
        powerPreference: 'default',
      });
      // Gaussian splats are soft analytic Gaussians, so MSAA and >1x DPR waste 4x-16x fillrate on the backdrop.
      sRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
      sRenderer.setSize(window.innerWidth, window.innerHeight, false);

      const sScene = new THREE_S.Scene();
      sScene.background = new THREE_S.Color('#070c1c');

      const sCamera = new THREE_S.PerspectiveCamera(50, window.innerWidth / Math.max(1, window.innerHeight), 5.5, 400);
      const sparkRenderer = new SparkRenderer({
        renderer: sRenderer,
        autoUpdate: false,
        enableLod: false,
        sortRadial: true,
        minSortIntervalMs: 500,
        preBlurAmount: 0.30,
        blurAmount: 0.48,
        maxPixelRadius: 34,
        maxStdDev: 2.15,
        minAlpha: 0.02,
      });
      this.sparkRenderer = sparkRenderer;
      const splat = new SplatMesh({ url: this.url });
      // Fit the splat stadium around our pitch: its lower stand tier meets the barrier on every side.
      splat.scale.set(0.84, 0.8, 0.56);
      splat.position.set(0, -0.6, 1.5);
      sScene.add(sparkRenderer);
      sScene.add(splat);

      await splat.initialized;

      this.canvas = canvas;
      this.renderer = sRenderer;
      this.scene = sScene;
      this.camera = sCamera;
      this.splat = splat;
      this._lastFov = sCamera.fov;
      this._lastAspect = sCamera.aspect;
      this._lastSortPos = new THREE_S.Vector3(Infinity, Infinity, Infinity);
      this._lastSortAtMs = 0;
      this._didInitialSort = false;
      this.active = true;

      this._onResize = () => {
        if (!this.renderer || !this.camera) return;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
        this.renderer.setSize(window.innerWidth, window.innerHeight, false);
        const asp = window.innerWidth / Math.max(1, window.innerHeight);
        if (Math.abs(asp - this._lastAspect) > 1e-4) {
          this.camera.aspect = asp;
          this.camera.updateProjectionMatrix();
          this._lastAspect = asp;
        }
      };
      window.addEventListener('resize', this._onResize);

      this.onReady?.();
      return true;
    } catch (err) {
      this.failed = true;
      if (this.canvas?.parentNode) this.canvas.parentNode.removeChild(this.canvas);
      this.canvas = null;
      console.warn('AtlasSplatBackdrop unavailable, keeping Concept C panorama fallback:', err?.message || err);
      return false;
    }
  }

  syncAndRender(mainCamera, { paused = false } = {}) {
    if (!this.active || paused || !this.renderer || !this.scene || !this.camera || !mainCamera) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    // Clamp splat camera strictly inside an inner bounding box well clear of the splat stand walls
    // so pushing toward any pitch edge or corner never backs into or smears close-up Gaussian blobs.
    const softClamp = (v, lim) => lim * Math.tanh(v / lim);
    const sx = softClamp(mainCamera.position.x, 12.2);
    const sz = softClamp(mainCamera.position.z, 14.8);
    const sy = Math.max(1.2, Math.min(mainCamera.position.y, 15.5));
    this.camera.position.set(sx, sy, sz);
    if (this.sparkRenderer) {
      const camDist = Math.hypot(mainCamera.position.x, mainCamera.position.y, mainCamera.position.z);
      const farT = Math.max(0, Math.min(1, (camDist - 12) / 14));
      const nextPre = 0.28 + farT * 0.27;
      const nextBlur = 0.46 + farT * 0.28;
      if (Math.abs(nextPre - this._lastPreBlur) > 0.02) {
        this.sparkRenderer.preBlurAmount = nextPre;
        this._lastPreBlur = nextPre;
      }
      if (Math.abs(nextBlur - this._lastBlur) > 0.02) {
        this.sparkRenderer.blurAmount = nextBlur;
        this._lastBlur = nextBlur;
      }
    }
    this.camera.quaternion.set(
      mainCamera.quaternion.x,
      mainCamera.quaternion.y,
      mainCamera.quaternion.z,
      mainCamera.quaternion.w,
    );
    let projDirty = false;
    if (typeof mainCamera.fov === 'number' && Math.abs(mainCamera.fov - this._lastFov) > 0.02) {
      this.camera.fov = mainCamera.fov;
      this._lastFov = mainCamera.fov;
      projDirty = true;
    }
    if (typeof mainCamera.aspect === 'number' && Math.abs(mainCamera.aspect - this._lastAspect) > 1e-4) {
      this.camera.aspect = mainCamera.aspect;
      this._lastAspect = mainCamera.aspect;
      projDirty = true;
    }
    if (projDirty) {
      this.camera.updateProjectionMatrix();
    }
    // Radial depth sorting depends only on camera translation, not rotation. Re-sorting at <=2 Hz
    // only after moving >=3.0m eliminates per-frame GPU readRenderTargetPixelsAsync / getBufferSubData stalls.
    if (this.sparkRenderer) {
      const nowMs = performance.now();
      const movedFar = !this._lastSortPos || this.camera.position.distanceToSquared(this._lastSortPos) >= 9.0;
      if (!this._didInitialSort || (movedFar && nowMs - this._lastSortAtMs >= 500)) {
        this._didInitialSort = true;
        this._lastSortPos?.copy(this.camera.position);
        this._lastSortAtMs = nowMs;
        this.camera.updateMatrixWorld();
        this.sparkRenderer.update({ scene: this.scene, camera: this.camera });
      }
    }
    this.renderer.render(this.scene, this.camera);
  }
}
