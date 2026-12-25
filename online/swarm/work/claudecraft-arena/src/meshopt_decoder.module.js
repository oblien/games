import {
  $n as e,
  $r as t,
  Ar as n,
  Bn as r,
  Br as i,
  Cn as a,
  Cr as o,
  Dn as s,
  Dr as c,
  Er as l,
  Fn as u,
  Fr as d,
  Gn as f,
  Hr as p,
  Ir as m,
  Jn as h,
  Kn as g,
  Kr as _,
  Mn as v,
  Or as ee,
  Qn as te,
  Qr as y,
  Sn as b,
  Tr as ne,
  Un as re,
  Vr as ie,
  Wn as ae,
  Wr as oe,
  Zn as se,
  _n as x,
  _r as ce,
  ar as le,
  c as S,
  cr as ue,
  dr as C,
  er as de,
  fr as w,
  gr as et,
  hn as tt,
  hr as nt,
  ir as T,
  kr as E,
  lr as D,
  mn as rt,
  mr as it,
  nr as at,
  or as O,
  pn as ot,
  pr as k,
  qn as st,
  qr as ct,
  rr as lt,
  sr as A,
  ti as j,
  tr as ut,
  ur as dt,
  vn as M,
  vr as N,
  xn as en,
  xr as tn,
  yr as P,
  zn as nn,
} from './nodes-CZbcYd5U.js';

function rn(e) {
  let t = new Map(),
    n = new Map(),
    r = e.clone();
  return (
    F(e, r, function(e, r) {
      (t.set(r, e), n.set(e, r));
    }),
    r.traverse(function(e) {
      if (!e.isSkinnedMesh) return;
      let r = e,
        i = t.get(e),
        a = i.skeleton.bones;
      ((r.skeleton = i.skeleton.clone()),
        r.bindMatrix.copy(i.bindMatrix),
        (r.skeleton.bones = a.map(function(e) {
          return n.get(e);
        })),
        r.bind(r.skeleton, r.bindMatrix));
    }),
    r
  );
}

function F(e, t, n) {
  n(e, t);
  for (let r = 0; r < e.children.length; r++) F(e.children[r], t.children[r], n);
}
var an = class extends le {
  constructor(e) {
    (super(e),
      (this.dracoLoader = null),
      (this.ktx2Loader = null),
      (this.meshoptDecoder = null),
      (this.pluginCallbacks = []),
      this.register(function(e) {
        return new un(e);
      }),
      this.register(function(e) {
        return new dn(e);
      }),
      this.register(function(e) {
        return new er(e);
      }),
      this.register(function(e) {
        return new lr(e);
      }),
      this.register(function(e) {
        return new ur(e);
      }),
      this.register(function(e) {
        return new dr(e);
      }),
      this.register(function(e) {
        return new nr(e);
      }),
      this.register(function(e) {
        return new rr(e);
      }),
      this.register(function(e) {
        return new ir(e);
      }),
      this.register(function(e) {
        return new ar(e);
      }),
      this.register(function(e) {
        return new ln(e);
      }),
      this.register(function(e) {
        return new or(e);
      }),
      this.register(function(e) {
        return new tr(e);
      }),
      this.register(function(e) {
        return new cr(e);
      }),
      this.register(function(e) {
        return new sr(e);
      }),
      this.register(function(e) {
        return new sn(e);
      }),
      this.register(function(e) {
        return new R(e, L.EXT_MESHOPT_COMPRESSION);
      }),
      this.register(function(e) {
        return new R(e, L.KHR_MESHOPT_COMPRESSION);
      }),
      this.register(function(e) {
        return new ei(e);
      }));
  }
  load(e, t, n, r) {
    let i = this,
      a;
    if (this.resourcePath !== ``) a = this.resourcePath;
    else if (this.path !== ``) {
      let t = O.extractUrlBase(e);
      a = O.resolveURL(t, this.path);
    } else a = O.extractUrlBase(e);
    this.manager.itemStart(e);
    let o = function(t) {
        (r ? r(t) : console.error(t), i.manager.itemError(e), i.manager.itemEnd(e));
      },
      s = new v(this.manager);
    (s.setPriority(this.priority),
      s.setCache(this.cache),
      s.setPath(this.path),
      s.setResponseType(`arraybuffer`),
      s.setRequestHeader(this.requestHeader),
      s.setWithCredentials(this.withCredentials),
      s.load(
        e,
        function(n) {
          try {
            i.parse(
              n,
              a,
              function(n) {
                (t(n), i.manager.itemEnd(e));
              },
              o,
            );
          } catch (e) {
            o(e);
          }
        },
        n,
        o,
      ));
  }
  setDRACOLoader(e) {
    return ((this.dracoLoader = e), this);
  }
  setKTX2Loader(e) {
    return ((this.ktx2Loader = e), this);
  }
  setMeshoptDecoder(e) {
    return ((this.meshoptDecoder = e), this);
  }
  register(e) {
    return (this.pluginCallbacks.indexOf(e) === -1 && this.pluginCallbacks.push(e), this);
  }
  unregister(e) {
    return (
      this.pluginCallbacks.indexOf(e) !== -1 &&
      this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e), 1),
      this
    );
  }
  parse(e, t, n, r) {
    let i,
      a = {},
      o = {},
      s = new TextDecoder();
    if (typeof e == `string`) i = JSON.parse(e);
    else if (e instanceof ArrayBuffer) {
      if (s.decode(new Uint8Array(e, 0, 4)) === z) {
        try {
          a[L.KHR_BINARY_GLTF] = new ti(e);
        } catch (e) {
          r && r(e);
          return;
        }
        i = JSON.parse(a[L.KHR_BINARY_GLTF].content);
      } else i = JSON.parse(s.decode(e));
    } else i = e;
    if (i.asset === void 0 || i.asset.version[0] < 2) {
      r && r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));
      return;
    }
    let c = new ra(i, {
      path: t || this.resourcePath || ``,
      crossOrigin: this.crossOrigin,
      priority: this.priority,
      cache: this.cache,
      withCredentials: this.withCredentials,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder,
    });
    c.fileLoader.setRequestHeader(this.requestHeader);
    for (let e = 0; e < this.pluginCallbacks.length; e++) {
      let t = this.pluginCallbacks[e](c);
      (t.name || console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),
        (o[t.name] = t),
        (a[t.name] = !0));
    }
    if (i.extensionsUsed)
      for (let e = 0; e < i.extensionsUsed.length; ++e) {
        let t = i.extensionsUsed[e],
          n = i.extensionsRequired || [];
        switch (t) {
          case L.KHR_MATERIALS_UNLIT:
            a[t] = new cn();
            break;
          case L.KHR_DRACO_MESH_COMPRESSION:
            a[t] = new ni(i, this.dracoLoader);
            break;
          case L.KHR_TEXTURE_TRANSFORM:
            a[t] = new ri();
            break;
          case L.KHR_MESH_QUANTIZATION:
            a[t] = new ii();
            break;
          default:
            n.indexOf(t) >= 0 &&
              o[t] === void 0 &&
              console.warn(`THREE.GLTFLoader: Unknown extension "` + t + `".`);
        }
      }
      (c.setExtensions(a), c.setPlugins(o), c.parse(n, r));
  }
  parseAsync(e, t) {
    let n = this;
    return new Promise(function(r, i) {
      n.parse(e, t, r, i);
    });
  }
};

function on() {
  let e = {};
  return {
    get: function(t) {
      return e[t];
    },
    add: function(t, n) {
      e[t] = n;
    },
    remove: function(t) {
      delete e[t];
    },
    removeAll: function() {
      e = {};
    },
  };
}

function I(e, t, n) {
  let r = e.json.materials[t];
  return r.extensions && r.extensions[n] ? r.extensions[n] : null;
}
var L = {
    KHR_BINARY_GLTF: `KHR_binary_glTF`,
    KHR_DRACO_MESH_COMPRESSION: `KHR_draco_mesh_compression`,
    KHR_LIGHTS_PUNCTUAL: `KHR_lights_punctual`,
    KHR_MATERIALS_CLEARCOAT: `KHR_materials_clearcoat`,
    KHR_MATERIALS_DIFFUSE_ROUGHNESS: `KHR_materials_diffuse_roughness`,
    KHR_MATERIALS_DISPERSION: `KHR_materials_dispersion`,
    KHR_MATERIALS_IOR: `KHR_materials_ior`,
    KHR_MATERIALS_SHEEN: `KHR_materials_sheen`,
    KHR_MATERIALS_SPECULAR: `KHR_materials_specular`,
    KHR_MATERIALS_TRANSMISSION: `KHR_materials_transmission`,
    KHR_MATERIALS_IRIDESCENCE: `KHR_materials_iridescence`,
    KHR_MATERIALS_ANISOTROPY: `KHR_materials_anisotropy`,
    KHR_MATERIALS_UNLIT: `KHR_materials_unlit`,
    KHR_MATERIALS_VOLUME: `KHR_materials_volume`,
    KHR_TEXTURE_BASISU: `KHR_texture_basisu`,
    KHR_TEXTURE_TRANSFORM: `KHR_texture_transform`,
    KHR_MESH_QUANTIZATION: `KHR_mesh_quantization`,
    KHR_MATERIALS_EMISSIVE_STRENGTH: `KHR_materials_emissive_strength`,
    EXT_MATERIALS_BUMP: `EXT_materials_bump`,
    EXT_TEXTURE_WEBP: `EXT_texture_webp`,
    EXT_TEXTURE_AVIF: `EXT_texture_avif`,
    EXT_MESHOPT_COMPRESSION: `EXT_meshopt_compression`,
    KHR_MESHOPT_COMPRESSION: `KHR_meshopt_compression`,
    EXT_MESH_GPU_INSTANCING: `EXT_mesh_gpu_instancing`,
  },
  sn = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_LIGHTS_PUNCTUAL), (this.cache = {
        refs: {},
        uses: {}
      }));
    }
    _markDefs() {
      let e = this.parser,
        t = this.parser.json.nodes || [];
      for (let n = 0, r = t.length; n < r; n++) {
        let r = t[n];
        r.extensions &&
          r.extensions[this.name] &&
          r.extensions[this.name].light !== void 0 &&
          e._addNodeRef(this.cache, r.extensions[this.name].light);
      }
    }
    _loadLight(e) {
      let t = this.parser,
        n = `light:` + e,
        r = t.cache.get(n);
      if (r) return r;
      let i = t.json,
        a = (((i.extensions && i.extensions[this.name]) || {}).lights || [])[e],
        o,
        c = new b(0xffffff);
      a.color !== void 0 && c.setRGB(a.color[0], a.color[1], a.color[2], T);
      let l = a.range === void 0 ? 0 : a.range;
      switch (a.type) {
        case `directional`:
          ((o = new s(c)).target.position.set(0, 0, -1), o.add(o.target));
          break;
        case `point`:
          ((o = new ne(c)), (o.distance = l));
          break;
        case `spot`:
          ((o = new oe(c)),
            (o.distance = l),
            (a.spot = a.spot || {}),
            (a.spot.innerConeAngle = a.spot.innerConeAngle === void 0 ? 0 : a.spot.innerConeAngle),
            (a.spot.outerConeAngle =
              a.spot.outerConeAngle === void 0 ? Math.PI / 4 : a.spot.outerConeAngle),
            (o.angle = a.spot.outerConeAngle),
            (o.penumbra = 1 - a.spot.innerConeAngle / a.spot.outerConeAngle),
            o.target.position.set(0, 0, -1),
            o.add(o.target));
          break;
        default:
          throw Error(`THREE.GLTFLoader: Unexpected light type: ` + a.type);
      }
      return (
        o.position.set(0, 0, 0),
        Z(o, a),
        a.intensity !== void 0 && (o.intensity = a.intensity),
        (o.name = t.createUniqueName(a.name || `light_` + e)),
        (r = Promise.resolve(o)),
        t.cache.add(n, r),
        r
      );
    }
    getDependency(e, t) {
      if (e === `light`) return this._loadLight(t);
    }
    createNodeAttachment(e) {
      let t = this,
        n = this.parser,
        r = n.json.nodes[e],
        i = ((r.extensions && r.extensions[this.name]) || {}).light;
      return i === void 0 ?
        null :
        this._loadLight(i).then(function(e) {
          return n._getNodeRef(t.cache, i, e);
        });
    }
  },
  cn = class {
    constructor() {
      this.name = L.KHR_MATERIALS_UNLIT;
    }
    getMaterialType() {
      return C;
    }
    extendParams(e, t, n) {
      let r = [];
      ((e.color = new b(1, 1, 1)), (e.opacity = 1));
      let i = t.pbrMetallicRoughness;
      if (i) {
        if (Array.isArray(i.baseColorFactor)) {
          let t = i.baseColorFactor;
          (e.color.setRGB(t[0], t[1], t[2], T), (e.opacity = t[3]));
        }
        i.baseColorTexture !== void 0 && r.push(n.assignTexture(e, `map`, i.baseColorTexture, m));
      }
      return Promise.all(r);
    }
  },
  ln = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_EMISSIVE_STRENGTH));
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      return (
        n === null || (n.emissiveStrength !== void 0 && (t.emissiveIntensity = n.emissiveStrength)),
        Promise.resolve()
      );
    }
  },
  un = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_CLEARCOAT));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      if (
        (n.clearcoatFactor !== void 0 && (t.clearcoat = n.clearcoatFactor),
          n.clearcoatTexture !== void 0 &&
          r.push(this.parser.assignTexture(t, `clearcoatMap`, n.clearcoatTexture)),
          n.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = n.clearcoatRoughnessFactor),
          n.clearcoatRoughnessTexture !== void 0 &&
          r.push(this.parser.assignTexture(t, `clearcoatRoughnessMap`, n.clearcoatRoughnessTexture)),
          n.clearcoatNormalTexture !== void 0 &&
          (r.push(this.parser.assignTexture(t, `clearcoatNormalMap`, n.clearcoatNormalTexture)),
            n.clearcoatNormalTexture.scale !== void 0))
      ) {
        let e = n.clearcoatNormalTexture.scale;
        t.clearcoatNormalScale = new y(e, e);
      }
      return Promise.all(r);
    }
  },
  dn = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_DIFFUSE_ROUGHNESS));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        (t.diffuseRoughness = n.diffuseRoughnessFactor === void 0 ? 0 : n.diffuseRoughnessFactor),
        n.diffuseRoughnessTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `diffuseRoughnessMap`, n.diffuseRoughnessTexture)),
        Promise.all(r)
      );
    }
  },
  er = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_DISPERSION));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      return (
        n === null || (t.dispersion = n.dispersion === void 0 ? 0 : n.dispersion),
        Promise.resolve()
      );
    }
  },
  tr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_IRIDESCENCE));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.iridescenceFactor !== void 0 && (t.iridescence = n.iridescenceFactor),
        n.iridescenceTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `iridescenceMap`, n.iridescenceTexture)),
        n.iridescenceIor !== void 0 && (t.iridescenceIOR = n.iridescenceIor),
        n.iridescenceThicknessMinimum !== void 0 &&
        (t.iridescenceThicknessMinimum = n.iridescenceThicknessMinimum),
        n.iridescenceThicknessMaximum !== void 0 &&
        (t.iridescenceThicknessMaximum = n.iridescenceThicknessMaximum),
        n.iridescenceThicknessTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `iridescenceThicknessMap`, n.iridescenceThicknessTexture)),
        Promise.all(r)
      );
    }
  },
  nr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_SHEEN));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      if (
        ((t.sheenColor = new b(0, 0, 0)),
          (t.sheenRoughness = 0),
          (t.sheen = 1),
          n.sheenColorFactor !== void 0)
      ) {
        let e = n.sheenColorFactor;
        t.sheenColor.setRGB(e[0], e[1], e[2], T);
      }
      return (
        n.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = n.sheenRoughnessFactor),
        n.sheenColorTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `sheenColorMap`, n.sheenColorTexture, m)),
        n.sheenRoughnessTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `sheenRoughnessMap`, n.sheenRoughnessTexture)),
        Promise.all(r)
      );
    }
  },
  rr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_TRANSMISSION));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.transmissionFactor !== void 0 && (t.transmission = n.transmissionFactor),
        n.transmissionTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `transmissionMap`, n.transmissionTexture)),
        Promise.all(r)
      );
    }
  },
  ir = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_VOLUME));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      ((t.thickness = n.thicknessFactor === void 0 ? 0 : n.thicknessFactor),
        n.thicknessTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `thicknessMap`, n.thicknessTexture)),
        (t.attenuationDistance = n.attenuationDistance || 1 / 0));
      let i = n.attenuationColor || [1, 1, 1];
      return ((t.attenuationColor = new b().setRGB(i[0], i[1], i[2], T)), Promise.all(r));
    }
  },
  ar = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_IOR));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      return (
        n === null || ((t.ior = n.ior === void 0 ? 1.5 : n.ior), t.ior === 0 && (t.ior = 1e3)),
        Promise.resolve()
      );
    }
  },
  or = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_SPECULAR));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      ((t.specularIntensity = n.specularFactor === void 0 ? 1 : n.specularFactor),
        n.specularTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `specularIntensityMap`, n.specularTexture)));
      let i = n.specularColorFactor || [1, 1, 1];
      return (
        (t.specularColor = new b().setRGB(i[0], i[1], i[2], T)),
        n.specularColorTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `specularColorMap`, n.specularColorTexture, m)),
        Promise.all(r)
      );
    }
  },
  sr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.EXT_MATERIALS_BUMP));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        (t.bumpScale = n.bumpFactor === void 0 ? 1 : n.bumpFactor),
        n.bumpTexture !== void 0 && r.push(this.parser.assignTexture(t, `bumpMap`, n.bumpTexture)),
        Promise.all(r)
      );
    }
  },
  cr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_MATERIALS_ANISOTROPY));
    }
    getMaterialType(e) {
      return I(this.parser, e, this.name) === null ? null : w;
    }
    extendMaterialParams(e, t) {
      let n = I(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.anisotropyStrength !== void 0 && (t.anisotropy = n.anisotropyStrength),
        n.anisotropyRotation !== void 0 && (t.anisotropyRotation = n.anisotropyRotation),
        n.anisotropyTexture !== void 0 &&
        r.push(this.parser.assignTexture(t, `anisotropyMap`, n.anisotropyTexture)),
        Promise.all(r)
      );
    }
  },
  lr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.KHR_TEXTURE_BASISU));
    }
    loadTexture(e) {
      let t = this.parser,
        n = t.json,
        r = n.textures[e];
      if (!r.extensions || !r.extensions[this.name]) return null;
      let i = r.extensions[this.name],
        a = t.options.ktx2Loader;
      if (!a) {
        if (n.extensionsRequired && n.extensionsRequired.indexOf(this.name) >= 0)
          throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);
        return null;
      }
      return t.loadTextureImage(e, i.source, a);
    }
  },
  ur = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.EXT_TEXTURE_WEBP));
    }
    loadTexture(e) {
      let t = this.name,
        n = this.parser,
        r = n.json,
        i = r.textures[e];
      if (!i.extensions || !i.extensions[t]) return null;
      let a = i.extensions[t],
        o = r.images[a.source],
        s = n.textureLoader;
      if (o.uri) {
        let e = n.options.manager.getHandler(o.uri);
        e !== null && (s = e);
      }
      return n.loadTextureImage(e, a.source, s);
    }
  },
  dr = class {
    constructor(e) {
      ((this.parser = e), (this.name = L.EXT_TEXTURE_AVIF));
    }
    loadTexture(e) {
      let t = this.name,
        n = this.parser,
        r = n.json,
        i = r.textures[e];
      if (!i.extensions || !i.extensions[t]) return null;
      let a = i.extensions[t],
        o = r.images[a.source],
        s = n.textureLoader;
      if (o.uri) {
        let e = n.options.manager.getHandler(o.uri);
        e !== null && (s = e);
      }
      return n.loadTextureImage(e, a.source, s);
    }
  },
  R = class {
    constructor(e, t) {
      ((this.name = t), (this.parser = e));
    }
    loadBufferView(e) {
      let t = this.parser.json,
        n = t.bufferViews[e];
      if (n.extensions && n.extensions[this.name]) {
        let e = n.extensions[this.name],
          r = this.parser.getDependency(`buffer`, e.buffer),
          i = this.parser.options.meshoptDecoder;
        if (!i || !i.supported) {
          if (t.extensionsRequired && t.extensionsRequired.indexOf(this.name) >= 0)
            throw Error(
              `THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`,
            );
          return null;
        }
        return r.then(function(t) {
          let n = e.byteOffset || 0,
            r = e.byteLength || 0,
            a = e.count,
            o = e.byteStride,
            s = new Uint8Array(t, n, r);
          return i.decodeGltfBufferAsync ?
            i.decodeGltfBufferAsync(a, o, s, e.mode, e.filter).then(function(e) {
              return e.buffer;
            }) :
            i.ready.then(function() {
              let t = new ArrayBuffer(a * o);
              return (i.decodeGltfBuffer(new Uint8Array(t), a, o, s, e.mode, e.filter), t);
            });
        });
      }
      return null;
    }
  },
  ei = class {
    constructor(e) {
      ((this.name = L.EXT_MESH_GPU_INSTANCING), (this.parser = e));
    }
    createNodeMesh(e) {
      let n = this.parser.json,
        i = n.nodes[e];
      if (!i.extensions || !i.extensions[this.name] || i.mesh === void 0) return null;
      let a = n.meshes[i.mesh];
      for (let e of a.primitives)
        if (
          e.mode !== U.TRIANGLES &&
          e.mode !== U.TRIANGLE_STRIP &&
          e.mode !== U.TRIANGLE_FAN &&
          e.mode !== void 0
        )
          return null;
      let o = i.extensions[this.name].attributes,
        s = [],
        c = {};
      for (let e in o)
        s.push(this.parser.getDependency(`accessor`, o[e]).then((t) => ((c[e] = t), c[e])));
      return s.length < 1 ?
        null :
        (s.push(this.parser.createNodeMesh(e)),
          Promise.all(s).then((e) => {
            let n = e.pop(),
              i = n.isGroup ? n.children : [n],
              a = e[0].count,
              o = [];
            for (let e of i) {
              let n = new D(),
                i = new t(),
                s = new E(),
                l = new t(1, 1, 1),
                u = new re(e.geometry, e.material, a);
              for (let e = 0; e < a; e++)
                (c.TRANSLATION && i.fromBufferAttribute(c.TRANSLATION, e),
                  c.ROTATION && s.fromBufferAttribute(c.ROTATION, e),
                  c.SCALE && l.fromBufferAttribute(c.SCALE, e),
                  u.setMatrixAt(e, n.compose(i, s, l)));
              let d = null;
              for (let e in c)
                if (e === `_COLOR_0`) {
                  let t = c[e];
                  u.instanceColor = new r(t.array, t.itemSize, t.normalized);
                } else if (e !== `TRANSLATION` && e !== `ROTATION` && e !== `SCALE`) {
                if (d === null) {
                  let e = u.geometry;
                  ((d = new M()), (d.name = e.name));
                  for (let t in e.attributes) d.setAttribute(t, e.attributes[t]);
                  for (let t in e.morphAttributes) d.morphAttributes[t] = e.morphAttributes[t];
                  (e.index !== null && d.setIndex(e.index),
                    (d.morphTargetsRelative = e.morphTargetsRelative));
                  for (let t of e.groups) d.addGroup(t.start, t.count, t.materialIndex);
                  (e.boundingBox !== null && (d.boundingBox = e.boundingBox.clone()),
                    e.boundingSphere !== null && (d.boundingSphere = e.boundingSphere.clone()),
                    (d.drawRange.start = e.drawRange.start),
                    (d.drawRange.count = e.drawRange.count),
                    (d.userData = Object.assign({}, e.userData)),
                    (u.geometry = d));
                }
                let t = c[e];
                d.setAttribute(e, new r(t.array, t.itemSize, t.normalized));
              }
              (P.prototype.copy.call(u, e), this.parser.assignFinalMaterial(u), o.push(u));
            }
            return n.isGroup ? (n.clear(), n.add(...o), n) : o[0];
          }));
    }
  },
  z = `glTF`,
  B = 12,
  V = {
    JSON: 0x4e4f534a,
    BIN: 5130562
  },
  ti = class {
    constructor(e) {
      ((this.name = L.KHR_BINARY_GLTF), (this.content = null), (this.body = null));
      let t = new DataView(e, 0, B),
        n = new TextDecoder();
      if (
        ((this.header = {
            magic: n.decode(new Uint8Array(e.slice(0, 4))),
            version: t.getUint32(4, !0),
            length: t.getUint32(8, !0),
          }),
          this.header.magic !== z)
      )
        throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);
      if (this.header.version < 2) throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);
      let r = this.header.length - B,
        i = new DataView(e, B),
        a = 0;
      for (; a < r;) {
        let t = i.getUint32(a, !0);
        a += 4;
        let r = i.getUint32(a, !0);
        if (((a += 4), r === V.JSON)) {
          let r = new Uint8Array(e, B + a, t);
          this.content = n.decode(r);
        } else if (r === V.BIN) {
          let n = B + a;
          this.body = e.slice(n, n + t);
        }
        a += t;
      }
      if (this.content === null) throw Error(`THREE.GLTFLoader: JSON content not found.`);
    }
  },
  ni = class {
    constructor(e, t) {
      if (!t) throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);
      ((this.name = L.KHR_DRACO_MESH_COMPRESSION),
        (this.json = e),
        (this.dracoLoader = t),
        this.dracoLoader.preload());
    }
    decodePrimitive(e, t) {
      let n = this.json,
        r = this.dracoLoader,
        i = e.extensions[this.name].bufferView,
        a = e.extensions[this.name].attributes,
        o = {},
        s = {},
        c = {};
      for (let e in a) {
        let t = q[e] || e.toLowerCase();
        o[t] = a[e];
      }
      for (let t in e.attributes) {
        let r = q[t] || t.toLowerCase();
        if (a[t] !== void 0) {
          let i = n.accessors[e.attributes[t]];
          ((c[r] = W[i.componentType].name), (s[r] = i.normalized === !0));
        }
      }
      return t.getDependency(`bufferView`, i).then(function(e) {
        return new Promise(function(t, n) {
          r.decodeDracoFile(
            e,
            function(e) {
              for (let t in e.attributes) {
                let n = e.attributes[t],
                  r = s[t];
                r !== void 0 && (n.normalized = r);
              }
              t(e);
            },
            o,
            c,
            T,
            n,
          );
        });
      });
    }
  },
  ri = class {
    constructor() {
      this.name = L.KHR_TEXTURE_TRANSFORM;
    }
    extendTexture(e, t) {
      if (
        (t.texCoord === void 0 || t.texCoord === e.channel) &&
        t.offset === void 0 &&
        t.rotation === void 0 &&
        t.scale === void 0
      )
        return e;
      if (
        ((e = e.clone()),
          t.texCoord !== void 0 && (e.channel = t.texCoord),
          t.offset !== void 0 && e.offset.fromArray(t.offset),
          t.rotation !== void 0 && (e.rotation = t.rotation),
          t.scale !== void 0 && e.repeat.fromArray(t.scale),
          t.rotation !== void 0)
      ) {
        let t = Math.cos(e.rotation),
          n = Math.sin(e.rotation);
        (e.matrix.set(
            e.repeat.x * t,
            e.repeat.y * n,
            e.offset.x,
            -e.repeat.x * n,
            e.repeat.y * t,
            e.offset.y,
            0,
            0,
            1,
          ),
          (e.matrixAutoUpdate = !1));
      }
      return ((e.needsUpdate = !0), e);
    }
  },
  ii = class {
    constructor() {
      this.name = L.KHR_MESH_QUANTIZATION;
    }
  },
  H = class extends g {
    constructor(e, t, n, r) {
      super(e, t, n, r);
    }
    copySampleValue_(e) {
      let t = this.resultBuffer,
        n = this.sampleValues,
        r = this.valueSize,
        i = e * r * 3 + r;
      for (let e = 0; e !== r; e++) t[e] = n[i + e];
      return t;
    }
    interpolate_(e, t, n, r) {
      let i = this.resultBuffer,
        a = this.sampleValues,
        o = this.valueSize,
        s = o * 2,
        c = o * 3,
        l = r - t,
        u = (n - t) / l,
        d = u * u,
        f = d * u,
        p = e * c,
        m = p - c,
        h = -2 * f + 3 * d,
        g = f - d,
        _ = 1 - h,
        v = g - d + u;
      for (let e = 0; e !== o; e++) {
        let t = a[m + e + o],
          n = a[m + e + s] * l,
          r = a[p + e + o],
          c = a[p + e] * l;
        i[e] = _ * t + v * n + h * r + g * c;
      }
      return i;
    }
  },
  ai = new E(),
  oi = class extends H {
    interpolate_(e, t, n, r) {
      let i = super.interpolate_(e, t, n, r);
      return (ai.fromArray(i).normalize().toArray(i), i);
    }
  },
  U = {
    FLOAT: 5126,
    FLOAT_MAT3: 35675,
    FLOAT_MAT4: 35676,
    FLOAT_VEC2: 35664,
    FLOAT_VEC3: 35665,
    FLOAT_VEC4: 35666,
    LINEAR: 9729,
    REPEAT: 10497,
    SAMPLER_2D: 35678,
    POINTS: 0,
    LINES: 1,
    LINE_LOOP: 2,
    LINE_STRIP: 3,
    TRIANGLES: 4,
    TRIANGLE_STRIP: 5,
    TRIANGLE_FAN: 6,
    UNSIGNED_BYTE: 5121,
    UNSIGNED_SHORT: 5123,
  },
  W = {
    5120: Int8Array,
    5121: Uint8Array,
    5122: Int16Array,
    5123: Uint16Array,
    5125: Uint32Array,
    5126: Float32Array,
  },
  G = {
    9728: nt,
    9729: ut,
    9984: ce,
    9985: lt,
    9986: et,
    9987: at
  },
  si = {
    33071: en,
    33648: it,
    10497: d
  },
  K = {
    SCALAR: 1,
    VEC2: 2,
    VEC3: 3,
    VEC4: 4,
    MAT2: 4,
    MAT3: 9,
    MAT4: 16
  },
  q = {
    POSITION: `position`,
    NORMAL: `normal`,
    TANGENT: `tangent`,
    TEXCOORD_0: `uv`,
    TEXCOORD_1: `uv1`,
    TEXCOORD_2: `uv2`,
    TEXCOORD_3: `uv3`,
    COLOR_0: `color`,
    WEIGHTS_0: `skinWeight`,
    JOINTS_0: `skinIndex`,
  },
  J = {
    scale: `scale`,
    translation: `position`,
    rotation: `quaternion`,
    weights: `morphTargetInfluences`,
  },
  ci = {
    CUBICSPLINE: void 0,
    LINEAR: h,
    STEP: st
  },
  Y = {
    OPAQUE: `OPAQUE`,
    MASK: `MASK`,
    BLEND: `BLEND`
  };

function li(e) {
  return (
    e.DefaultMaterial === void 0 &&
    (e.DefaultMaterial = new k({
      color: 0xffffff,
      emissive: 0,
      metalness: 1,
      roughness: 1,
      transparent: !1,
      depthTest: !0,
      side: 0,
    })),
    e.DefaultMaterial
  );
}

function X(e, t, n) {
  for (let r in n.extensions)
    e[r] === void 0 &&
    ((t.userData.gltfExtensions = t.userData.gltfExtensions || {}),
      (t.userData.gltfExtensions[r] = n.extensions[r]));
}

function Z(e, t) {
  t.extras !== void 0 &&
    (typeof t.extras == `object` ?
      Object.assign(e.userData, t.extras) :
      console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, ` + t.extras));
}

function ui(e, t, n) {
  let r = !1,
    i = !1,
    a = !1;
  for (let e = 0, n = t.length; e < n; e++) {
    let n = t[e];
    if (
      (n.POSITION !== void 0 && (r = !0),
        n.NORMAL !== void 0 && (i = !0),
        n.COLOR_0 !== void 0 && (a = !0),
        r && i && a)
    )
      break;
  }
  if (!r && !i && !a) return Promise.resolve(e);
  let o = [],
    s = [],
    c = [];
  for (let l = 0, u = t.length; l < u; l++) {
    let u = t[l];
    if (r) {
      let t = u.POSITION === void 0 ? e.attributes.position : n.getDependency(`accessor`, u.POSITION);
      o.push(t);
    }
    if (i) {
      let t = u.NORMAL === void 0 ? e.attributes.normal : n.getDependency(`accessor`, u.NORMAL);
      s.push(t);
    }
    if (a) {
      let t = u.COLOR_0 === void 0 ? e.attributes.color : n.getDependency(`accessor`, u.COLOR_0);
      c.push(t);
    }
  }
  return Promise.all([Promise.all(o), Promise.all(s), Promise.all(c)]).then(function(t) {
    let n = t[0],
      o = t[1],
      s = t[2];
    return (
      r && (e.morphAttributes.position = n),
      i && (e.morphAttributes.normal = o),
      a && (e.morphAttributes.color = s),
      (e.morphTargetsRelative = !0),
      e
    );
  });
}

function di(e, t) {
  if ((e.updateMorphTargets(), t.weights !== void 0))
    for (let n = 0, r = t.weights.length; n < r; n++) e.morphTargetInfluences[n] = t.weights[n];
  if (t.extras && Array.isArray(t.extras.targetNames)) {
    let n = t.extras.targetNames;
    if (e.morphTargetInfluences.length === n.length) {
      e.morphTargetDictionary = {};
      for (let t = 0, r = n.length; t < r; t++) e.morphTargetDictionary[n[t]] = t;
    } else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`);
  }
}

function ea(e) {
  let t,
    n = e.extensions && e.extensions[L.KHR_DRACO_MESH_COMPRESSION];
  if (
    ((t = n ?
        `draco:` + n.bufferView + `:` + n.indices + `:` + Q(n.attributes) :
        e.indices + `:` + Q(e.attributes) + `:` + e.mode),
      e.targets !== void 0)
  )
    for (let n = 0, r = e.targets.length; n < r; n++) t += `:` + Q(e.targets[n]);
  return t;
}

function Q(e) {
  let t = ``,
    n = Object.keys(e).sort();
  for (let r = 0, i = n.length; r < i; r++) t += n[r] + `:` + e[n[r]] + `;`;
  return t;
}

function $(e) {
  switch (e) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`);
  }
}

function ta(e) {
  return e.search(/\.jpe?g($|\?)/i) > 0 || e.search(/^data\:image\/jpeg/) === 0 ?
    `image/jpeg` :
    e.search(/\.webp($|\?)/i) > 0 || e.search(/^data\:image\/webp/) === 0 ?
    `image/webp` :
    e.search(/\.ktx2($|\?)/i) > 0 || e.search(/^data\:image\/ktx2/) === 0 ?
    `image/ktx2` :
    `image/png`;
}
var na = new D(),
  ra = class {
    constructor(e = {}, t = {}) {
      ((this.json = e),
        (this.extensions = {}),
        (this.plugins = {}),
        (this.options = t),
        (this.cache = new on()),
        (this.associations = new Map()),
        (this.primitiveCache = {}),
        (this.nodeCache = {}),
        (this.meshCache = {
          refs: {},
          uses: {}
        }),
        (this.cameraCache = {
          refs: {},
          uses: {}
        }),
        (this.lightCache = {
          refs: {},
          uses: {}
        }),
        (this.sourceCache = {}),
        (this.textureCache = {}),
        (this.nodeNamesUsed = new Map()));
      let n = !1,
        r = -1,
        i = !1,
        a = -1;
      if (typeof navigator < `u` && navigator.userAgent !== void 0) {
        let e = navigator.userAgent;
        n = /^((?!chrome|android).)*safari/i.test(e) === !0;
        let t = e.match(/Version\/(\d+)/);
        ((r = n && t ? parseInt(t[1], 10) : -1),
          (i = e.indexOf(`Firefox`) > -1),
          (a = i ? e.match(/Firefox\/([0-9]+)\./)[1] : -1));
      }
      (typeof createImageBitmap > `u` || (n && r < 17) || (i && a < 98) ?
        ((this.textureLoader = new ct(this.options.manager)),
          this.textureLoader.setPriority(this.options.priority),
          this.textureLoader.setCache(this.options.cache)) :
        ((this.textureLoader = new nn(this.options.manager)),
          this.textureLoader.setPriority(this.options.priority),
          this.textureLoader.setCache(this.options.cache)),
        this.textureLoader.setCrossOrigin(this.options.crossOrigin),
        this.textureLoader.setWithCredentials(this.options.withCredentials),
        this.textureLoader.setRequestHeader(this.options.requestHeader),
        (this.fileLoader = new v(this.options.manager)),
        this.fileLoader.setPriority(this.options.priority),
        this.fileLoader.setCache(this.options.cache),
        this.fileLoader.setResponseType(`arraybuffer`),
        (this.options.withCredentials || this.options.crossOrigin === `use-credentials`) &&
        this.fileLoader.setWithCredentials(!0));
    }
    setExtensions(e) {
      this.extensions = e;
    }
    setPlugins(e) {
      this.plugins = e;
    }
    parse(e, t) {
      let n = this,
        r = this.json,
        i = this.extensions;
      (this.cache.removeAll(),
        (this.nodeCache = {}),
        this._invokeAll(function(e) {
          return e._markDefs && e._markDefs();
        }),
        Promise.all(
          this._invokeAll(function(e) {
            return e.beforeRoot && e.beforeRoot();
          }),
        )
        .then(function() {
          return Promise.all([
            n.getDependencies(`scene`),
            n.getDependencies(`animation`),
            n.getDependencies(`camera`),
          ]);
        })
        .then(function(t) {
          let a = {
            scene: t[0][r.scene || 0],
            scenes: t[0],
            animations: t[1],
            cameras: t[2],
            asset: r.asset,
            parser: n,
            userData: {},
          };
          return (
            X(i, a, r),
            Z(a, r),
            Promise.all(
              n._invokeAll(function(e) {
                return e.afterRoot && e.afterRoot(a);
              }),
            ).then(function() {
              for (let e of a.scenes) e.updateMatrixWorld();
              e(a);
            })
          );
        })
        .catch(t));
    }
    _markDefs() {
      let e = this.json.nodes || [],
        t = this.json.skins || [],
        n = this.json.meshes || [];
      for (let n = 0, r = t.length; n < r; n++) {
        let r = t[n].joints;
        for (let t = 0, n = r.length; t < n; t++) e[r[t]].isBone = !0;
      }
      for (let t = 0, r = e.length; t < r; t++) {
        let r = e[t];
        (r.mesh !== void 0 &&
          (this._addNodeRef(this.meshCache, r.mesh),
            r.skin !== void 0 && (n[r.mesh].isSkinnedMesh = !0)),
          r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera));
      }
    }
    _addNodeRef(e, t) {
      t !== void 0 && (e.refs[t] === void 0 && (e.refs[t] = e.uses[t] = 0), e.refs[t]++);
    }
    _getNodeRef(e, t, n) {
      if (e.refs[t] <= 1) return n;
      let r = n.clone(),
        i = (e, t) => {
          let n = this.associations.get(e);
          n != null && this.associations.set(t, n);
          for (let [n, r] of e.children.entries()) i(r, t.children[n]);
        };
      return (i(n, r), (r.name += `_instance_` + e.uses[t]++), r);
    }
    _invokeOne(e) {
      let t = Object.values(this.plugins);
      t.push(this);
      for (let n = 0; n < t.length; n++) {
        let r = e(t[n]);
        if (r) return r;
      }
      return null;
    }
    _invokeAll(e) {
      let t = Object.values(this.plugins);
      t.unshift(this);
      let n = [];
      for (let r = 0; r < t.length; r++) {
        let i = e(t[r]);
        i && n.push(i);
      }
      return n;
    }
    getDependency(e, t) {
      let n = e + `:` + t,
        r = this.cache.get(n);
      if (!r) {
        switch (e) {
          case `scene`:
            r = this.loadScene(t);
            break;
          case `node`:
            r = this._invokeOne(function(e) {
              return e.loadNode && e.loadNode(t);
            });
            break;
          case `mesh`:
            r = this._invokeOne(function(e) {
              return e.loadMesh && e.loadMesh(t);
            });
            break;
          case `accessor`:
            r = this.loadAccessor(t);
            break;
          case `bufferView`:
            r = this._invokeOne(function(e) {
              return e.loadBufferView && e.loadBufferView(t);
            });
            break;
          case `buffer`:
            r = this.loadBuffer(t);
            break;
          case `material`:
            r = this._invokeOne(function(e) {
              return e.loadMaterial && e.loadMaterial(t);
            });
            break;
          case `texture`:
            r = this._invokeOne(function(e) {
              return e.loadTexture && e.loadTexture(t);
            });
            break;
          case `skin`:
            r = this.loadSkin(t);
            break;
          case `animation`:
            r = this._invokeOne(function(e) {
              return e.loadAnimation && e.loadAnimation(t);
            });
            break;
          case `camera`:
            r = this.loadCamera(t);
            break;
          default:
            if (
              !(r = this._invokeOne(function(n) {
                return n != this && n.getDependency && n.getDependency(e, t);
              }))
            )
              throw Error(`Unknown type: ` + e);
        }
        this.cache.add(n, r);
      }
      return r;
    }
    getDependencies(e) {
      let t = this.cache.get(e);
      if (!t) {
        let n = this,
          r = this.json[e + (e === `mesh` ? `es` : `s`)] || [];
        ((t = Promise.all(
            r.map(function(t, r) {
              return n.getDependency(e, r);
            }),
          )),
          this.cache.add(e, t));
      }
      return t;
    }
    loadBuffer(e) {
      let t = this.json.buffers[e],
        n = this.fileLoader;
      if (t.type && t.type !== `arraybuffer`)
        throw Error(`THREE.GLTFLoader: ` + t.type + ` buffer type is not supported.`);
      if (t.uri === void 0 && e === 0) return Promise.resolve(this.extensions[L.KHR_BINARY_GLTF].body);
      let r = this.options;
      return new Promise(function(e, i) {
        n.load(O.resolveURL(t.uri, r.path), e, void 0, function() {
          i(Error(`THREE.GLTFLoader: Failed to load buffer "` + t.uri + `".`));
        });
      });
    }
    loadBufferView(e) {
      let t = this.json.bufferViews[e];
      return this.getDependency(`buffer`, t.buffer).then(function(e) {
        let n = t.byteLength || 0,
          r = t.byteOffset || 0;
        return e.slice(r, r + n);
      });
    }
    loadAccessor(e) {
      let t = this,
        n = this.json,
        r = this.json.accessors[e];
      if (r.bufferView === void 0 && r.sparse === void 0) {
        let e = K[r.type],
          t = W[r.componentType],
          n = r.normalized === !0,
          i = new t(r.count * e);
        return Promise.resolve(new x(i, e, n));
      }
      let i = [];
      return (
        r.bufferView === void 0 ? i.push(null) : i.push(this.getDependency(`bufferView`, r.bufferView)),
        r.sparse !== void 0 &&
        (i.push(this.getDependency(`bufferView`, r.sparse.indices.bufferView)),
          i.push(this.getDependency(`bufferView`, r.sparse.values.bufferView))),
        Promise.all(i).then(function(e) {
          let i = e[0],
            a = K[r.type],
            o = W[r.componentType],
            s = o.BYTES_PER_ELEMENT,
            c = s * a,
            l = r.byteOffset || 0,
            u = r.bufferView === void 0 ? void 0 : n.bufferViews[r.bufferView].byteStride,
            d = r.normalized === !0,
            p,
            m;
          if (u && u !== c) {
            let e = Math.floor(l / u),
              n = `InterleavedBuffer:` + r.bufferView + `:` + r.componentType + `:` + e + `:` + r.count,
              c = t.cache.get(n);
            (c || ((p = new o(i, e * u, (r.count * u) / s)), (c = new ae(p, u / s)), t.cache.add(n, c)),
              (m = new f(c, a, (l % u) / s, d)));
          } else
            ((p = i === null ? new o(r.count * a) : new o(i, l, r.count * a)), (m = new x(p, a, d)));
          if (r.sparse !== void 0) {
            let t = K.SCALAR,
              n = W[r.sparse.indices.componentType],
              s = r.sparse.indices.byteOffset || 0,
              c = r.sparse.values.byteOffset || 0,
              l = new n(e[1], s, r.sparse.count * t),
              u = new o(e[2], c, r.sparse.count * a);
            (i !== null && (m = new x(m.array.slice(), m.itemSize, m.normalized)), (m.normalized = !1));
            for (let e = 0, t = l.length; e < t; e++) {
              let t = l[e];
              if (
                (m.setX(t, u[e * a]),
                  a >= 2 && m.setY(t, u[e * a + 1]),
                  a >= 3 && m.setZ(t, u[e * a + 2]),
                  a >= 4 && m.setW(t, u[e * a + 3]),
                  a >= 5)
              )
                throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`);
            }
            m.normalized = d;
          }
          return m;
        })
      );
    }
    loadTexture(e) {
      let t = this.json,
        n = this.options,
        r = t.textures[e].source,
        i = t.images[r],
        a = this.textureLoader;
      if (i.uri) {
        let e = n.manager.getHandler(i.uri);
        e !== null && (a = e);
      }
      return this.loadTextureImage(e, r, a);
    }
    loadTextureImage(e, t, n) {
      let r = this,
        i = this.json,
        a = i.textures[e],
        o = i.images[t],
        s = (o.uri || o.bufferView) + `:` + a.sampler;
      if (this.textureCache[s]) return this.textureCache[s];
      let c = this.loadImageSource(t, n)
        .then(function(t) {
          ((t.flipY = !1),
            (t.name = a.name || o.name || ``),
            t.name === `` &&
            typeof o.uri == `string` &&
            o.uri.startsWith(`data:image/`) === !1 &&
            (t.name = o.uri));
          let n = (i.samplers || {})[a.sampler] || {};
          return (
            (t.magFilter = G[n.magFilter] || 1006),
            (t.minFilter = G[n.minFilter] || 1008),
            (t.wrapS = si[n.wrapS] || 1e3),
            (t.wrapT = si[n.wrapT] || 1e3),
            (t.generateMipmaps = !t.isCompressedTexture && t.minFilter !== 1003 && t.minFilter !== 1006),
            r.associations.set(t, {
              textures: e
            }),
            t
          );
        })
        .catch(function() {
          return null;
        });
      return ((this.textureCache[s] = c), c);
    }
    loadImageSource(e, t) {
      let n = this,
        r = this.json,
        i = this.options;
      if (this.sourceCache[e] !== void 0) return this.sourceCache[e].then((e) => e.clone());
      let a = r.images[e],
        o = self.URL || self.webkitURL,
        s = a.uri || ``,
        c = !1,
        l;
      if (t.isKTX2Loader === !0 && a.bufferView !== void 0)
        l = n.getDependency(`bufferView`, a.bufferView).then(function(e) {
          return new Promise(function(n, r) {
            t.parse(e, n, r);
          });
        });
      else {
        if (a.bufferView !== void 0)
          s = n.getDependency(`bufferView`, a.bufferView).then(function(e) {
            c = !0;
            let t = new Blob([e], {
              type: a.mimeType
            });
            return (s = o.createObjectURL(t));
          });
        else if (a.uri === void 0)
          throw Error(`THREE.GLTFLoader: Image ` + e + ` is missing URI and bufferView`);
        l = Promise.resolve(s).then(function(e) {
          return new Promise(function(n, r) {
            let a = n;
            (t.isImageBitmapLoader === !0 &&
              (a = function(e) {
                let t = new _(e);
                ((t.needsUpdate = !0), n(t));
              }),
              t.load(O.resolveURL(e, i.path), a, void 0, r));
          });
        });
      }
      let u = l
        .then(function(e) {
          return (
            c === !0 && o.revokeObjectURL(s),
            Z(e, a),
            (e.userData.mimeType = a.mimeType || ta(a.uri)),
            e
          );
        })
        .catch(function(e) {
          throw (console.error(`THREE.GLTFLoader: Couldn't load texture`, s), e);
        });
      return ((this.sourceCache[e] = u), u);
    }
    assignTexture(e, t, n, r) {
      let i = this;
      return this.getDependency(`texture`, n.index).then(function(a) {
        if (!a) return null;
        if (
          (n.texCoord !== void 0 && n.texCoord > 0 && ((a = a.clone()), (a.channel = n.texCoord)),
            i.extensions[L.KHR_TEXTURE_TRANSFORM])
        ) {
          let e = n.extensions === void 0 ? void 0 : n.extensions[L.KHR_TEXTURE_TRANSFORM];
          if (e) {
            let t = i.associations.get(a);
            ((a = i.extensions[L.KHR_TEXTURE_TRANSFORM].extendTexture(a, e)), i.associations.set(a, t));
          }
        }
        return (r !== void 0 && (a.colorSpace = r), (e[t] = a), a);
      });
    }
    assignFinalMaterial(e) {
      let t = e.geometry,
        n = e.material,
        r = t.attributes.tangent === void 0,
        i = t.attributes.color !== void 0,
        a = t.attributes.normal === void 0;
      if (e.isPoints) {
        let e = `PointsMaterial:` + n.uuid,
          t = this.cache.get(e);
        (t ||
          ((t = new c()),
            A.prototype.copy.call(t, n),
            t.color.copy(n.color),
            (t.map = n.map),
            (t.sizeAttenuation = !1),
            this.cache.add(e, t)),
          (n = t));
      } else if (e.isLine) {
        let e = `LineBasicMaterial:` + n.uuid,
          t = this.cache.get(e);
        (t ||
          ((t = new te()),
            A.prototype.copy.call(t, n),
            t.color.copy(n.color),
            (t.map = n.map),
            this.cache.add(e, t)),
          (n = t));
      }
      if (r || i || a) {
        let e = `ClonedMaterial:` + n.uuid + `:`;
        (r && (e += `derivative-tangents:`), i && (e += `vertex-colors:`), a && (e += `flat-shading:`));
        let t = this.cache.get(e);
        (t ||
          ((t = n.clone()),
            i && (t.vertexColors = !0),
            a && (t.flatShading = !0),
            r &&
            (t.normalScale && (t.normalScale.y *= -1),
              t.clearcoatNormalScale && (t.clearcoatNormalScale.y *= -1)),
            this.cache.add(e, t),
            this.associations.set(t, this.associations.get(n))),
          (n = t));
      }
      e.material = n;
    }
    getMaterialType() {
      return k;
    }
    loadMaterial(e) {
      let t = this,
        n = this.json,
        r = this.extensions,
        i = n.materials[e],
        a,
        o = {},
        s = i.extensions || {},
        c = [];
      if (s[L.KHR_MATERIALS_UNLIT]) {
        let e = r[L.KHR_MATERIALS_UNLIT];
        ((a = e.getMaterialType()), c.push(e.extendParams(o, i, t)));
      } else {
        let n = i.pbrMetallicRoughness || {};
        if (((o.color = new b(1, 1, 1)), (o.opacity = 1), Array.isArray(n.baseColorFactor))) {
          let e = n.baseColorFactor;
          (o.color.setRGB(e[0], e[1], e[2], T), (o.opacity = e[3]));
        }
        (n.baseColorTexture !== void 0 && c.push(t.assignTexture(o, `map`, n.baseColorTexture, m)),
          (o.metalness = n.metallicFactor === void 0 ? 1 : n.metallicFactor),
          (o.roughness = n.roughnessFactor === void 0 ? 1 : n.roughnessFactor),
          n.metallicRoughnessTexture !== void 0 &&
          (c.push(t.assignTexture(o, `metalnessMap`, n.metallicRoughnessTexture)),
            c.push(t.assignTexture(o, `roughnessMap`, n.metallicRoughnessTexture))),
          (a = this._invokeOne(function(t) {
            return t.getMaterialType && t.getMaterialType(e);
          })),
          c.push(
            Promise.all(
              this._invokeAll(function(t) {
                return t.extendMaterialParams && t.extendMaterialParams(e, o);
              }),
            ),
          ));
      }
      i.doubleSided === !0 && (o.side = 2);
      let l = i.alphaMode || Y.OPAQUE;
      if (
        (l === Y.BLEND ?
          ((o.transparent = !0), (o.depthWrite = !1)) :
          ((o.transparent = !1),
            l === Y.MASK && (o.alphaTest = i.alphaCutoff === void 0 ? 0.5 : i.alphaCutoff)),
          i.normalTexture !== void 0 &&
          a !== C &&
          (c.push(t.assignTexture(o, `normalMap`, i.normalTexture)),
            (o.normalScale = new y(1, 1)),
            i.normalTexture.scale !== void 0))
      ) {
        let e = i.normalTexture.scale;
        o.normalScale.set(e, e);
      }
      if (
        (i.occlusionTexture !== void 0 &&
          a !== C &&
          (c.push(t.assignTexture(o, `aoMap`, i.occlusionTexture)),
            i.occlusionTexture.strength !== void 0 && (o.aoMapIntensity = i.occlusionTexture.strength)),
          i.emissiveFactor !== void 0 && a !== C)
      ) {
        let e = i.emissiveFactor;
        o.emissive = new b().setRGB(e[0], e[1], e[2], T);
      }
      return (
        i.emissiveTexture !== void 0 &&
        a !== C &&
        c.push(t.assignTexture(o, `emissiveMap`, i.emissiveTexture, m)),
        Promise.all(c).then(function() {
          let n = new a(o);
          return (
            i.name && (n.name = i.name),
            Z(n, i),
            t.associations.set(n, {
              materials: e
            }),
            i.extensions && X(r, n, i),
            n
          );
        })
      );
    }
    createUniqueName(e) {
      let t = ee.sanitizeNodeName(e || ``);
      if (this.nodeNamesUsed.has(t)) {
        let e = this.nodeNamesUsed.get(t) + 1;
        return (this.nodeNamesUsed.set(t, e), t + `_` + e);
      }
      return (this.nodeNamesUsed.set(t, 0), t);
    }
    loadGeometries(e) {
      let t = this,
        n = this.extensions,
        r = this.primitiveCache;

      function i(e) {
        return n[L.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e, t).then(function(n) {
          return aa(n, e, t);
        });
      }
      let a = [];
      for (let n = 0, o = e.length; n < o; n++) {
        let o = e[n],
          s = ea(o),
          c = r[s];
        if (c) a.push(c.promise);
        else {
          let e;
          ((e = o.extensions && o.extensions[L.KHR_DRACO_MESH_COMPRESSION] ? i(o) : aa(new M(), o, t)),
            o.mode === U.TRIANGLE_STRIP ?
            (e = e.then((e) => S(e, 1))) :
            o.mode === U.TRIANGLE_FAN && (e = e.then((e) => S(e, 2))),
            (r[s] = {
              primitive: o,
              promise: e
            }),
            a.push(e));
        }
      }
      return Promise.all(a);
    }
    loadMesh(t) {
      let n = this,
        r = this.json,
        i = this.extensions,
        a = r.meshes[t],
        o = a.primitives,
        s = [];
      for (let e = 0, t = o.length; e < t; e++) {
        let t =
          o[e].material === void 0 ? li(this.cache) : this.getDependency(`material`, o[e].material);
        s.push(t);
      }
      return (
        s.push(n.loadGeometries(o)),
        Promise.all(s).then(async function(r) {
          let s = r.slice(0, r.length - 1),
            c = r[r.length - 1],
            d = [];
          for (let r = 0, u = c.length; r < u; r++) {
            let u = c[r],
              f = o[r],
              p,
              m = s[r];
            if (
              f.mode === U.TRIANGLES ||
              f.mode === U.TRIANGLE_STRIP ||
              f.mode === U.TRIANGLE_FAN ||
              f.mode === void 0
            ) {
              let e = a.isSkinnedMesh === !0,
                t = u.hasAttribute(`skinIndex`) && u.hasAttribute(`skinWeight`);
              (e &&
                t === !1 &&
                console.warn(
                  `THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`,
                ),
                (p = e && t ? new ie(u, m) : new dt(u, m)),
                p.isSkinnedMesh === !0 && p.normalizeSkinWeights());
            } else if (f.mode === U.LINES) p = new de(u, m);
            else if (f.mode === U.LINE_STRIP) p = new se(u, m);
            else if (f.mode === U.LINE_LOOP) p = new e(u, m);
            else if (f.mode === U.POINTS) p = new l(u, m);
            else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: ` + f.mode);
            (Object.keys(p.geometry.morphAttributes).length > 0 && di(p, a),
              (p.name = n.createUniqueName(a.name || `mesh_` + t)),
              Z(p, a),
              f.extensions && X(i, p, f),
              n.assignFinalMaterial(p),
              d.push(p));
          }
          for (let e = 0, r = d.length; e < r; e++)
            n.associations.set(d[e], {
              meshes: t,
              primitives: e
            });
          if (d.length === 1) return (a.extensions && X(i, d[0], a), d[0]);
          let f = new u();
          (a.extensions && X(i, f, a), n.associations.set(f, {
            meshes: t
          }));
          for (let e = 0, t = d.length; e < t; e++) f.add(d[e]);
          return f;
        })
      );
    }
    loadCamera(e) {
      let t,
        n = this.json.cameras[e],
        r = n[n.type];
      if (!r) console.warn(`THREE.GLTFLoader: Missing camera parameters.`);
      else
        return (
          n.type === `perspective` ?
          (t = new o(ue.radToDeg(r.yfov), r.aspectRatio || 1, r.znear || 1, r.zfar || 2e6)) :
          n.type === `orthographic` &&
          (t = new tn(-r.xmag, r.xmag, r.ymag, -r.ymag, r.znear, r.zfar)),
          n.name && (t.name = this.createUniqueName(n.name)),
          Z(t, n),
          Promise.resolve(t)
        );
    }
    loadSkin(e) {
      let t = this.json.skins[e],
        n = [];
      for (let e = 0, r = t.joints.length; e < r; e++) n.push(this._loadNodeShallow(t.joints[e]));
      return (
        t.inverseBindMatrices === void 0 ?
        n.push(null) :
        n.push(this.getDependency(`accessor`, t.inverseBindMatrices)),
        Promise.all(n).then(function(e) {
          let n = e.pop(),
            r = e,
            a = [],
            o = [];
          for (let e = 0, i = r.length; e < i; e++) {
            let i = r[e];
            if (i) {
              a.push(i);
              let t = new D();
              (n !== null && t.fromArray(n.array, e * 16), o.push(t));
            } else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`, t.joints[e]);
          }
          return new i(a, o);
        })
      );
    }
    loadAnimation(e) {
      let t = this.json,
        n = this,
        r = t.animations[e],
        i = r.name ? r.name : `animation_` + e,
        a = [],
        o = [],
        s = [],
        c = [],
        l = [];
      for (let e = 0, t = r.channels.length; e < t; e++) {
        let t = r.channels[e],
          n = r.samplers[t.sampler],
          i = t.target,
          u = i.node,
          d = r.parameters === void 0 ? n.input : r.parameters[n.input],
          f = r.parameters === void 0 ? n.output : r.parameters[n.output];
        i.node !== void 0 &&
          (a.push(this.getDependency(`node`, u)),
            o.push(this.getDependency(`accessor`, d)),
            s.push(this.getDependency(`accessor`, f)),
            c.push(n),
            l.push(i));
      }
      return Promise.all([
        Promise.all(a),
        Promise.all(o),
        Promise.all(s),
        Promise.all(c),
        Promise.all(l),
      ]).then(function(e) {
        let t = e[0],
          a = e[1],
          o = e[2],
          s = e[3],
          c = e[4],
          l = [];
        for (let e = 0, r = t.length; e < r; e++) {
          let r = t[e],
            i = a[e],
            u = o[e],
            d = s[e],
            f = c[e];
          if (r === void 0) continue;
          r.updateMatrix && r.updateMatrix();
          let p = n._createAnimationTracks(r, i, u, d, f);
          if (p)
            for (let e = 0; e < p.length; e++) l.push(p[e]);
        }
        let u = new ot(i, void 0, l);
        return (Z(u, r), u);
      });
    }
    createNodeMesh(e) {
      let t = this.json,
        n = this,
        r = t.nodes[e];
      return r.mesh === void 0 ?
        null :
        n.getDependency(`mesh`, r.mesh).then(function(e) {
          let t = n._getNodeRef(n.meshCache, r.mesh, e);
          return (
            r.weights !== void 0 &&
            t.traverse(function(e) {
              if (e.isMesh)
                for (let t = 0, n = r.weights.length; t < n; t++)
                  e.morphTargetInfluences[t] = r.weights[t];
            }),
            t
          );
        });
    }
    loadNode(e) {
      let n = this.json,
        r = this,
        i = n.nodes[e],
        a = r._loadNodeShallow(e),
        o = [],
        s = i.children || [];
      for (let e = 0, t = s.length; e < t; e++) o.push(r.getDependency(`node`, s[e]));
      let c = i.skin === void 0 ? Promise.resolve(null) : r.getDependency(`skin`, i.skin);
      return Promise.all([a, Promise.all(o), c]).then(function(e) {
        let n = e[0],
          r = e[1],
          i = e[2];
        i !== null &&
          n.traverse(function(e) {
            e.isSkinnedMesh && e.bind(i, na);
          });
        for (let e = 0, t = r.length; e < t; e++) n.add(r[e]);
        if (n.userData.pivot !== void 0 && r.length > 0) {
          let e = n.userData.pivot,
            i = r[0];
          ((n.pivot = new t().fromArray(e)),
            (n.position.x -= e[0]),
            (n.position.y -= e[1]),
            (n.position.z -= e[2]),
            i.position.set(0, 0, 0),
            delete n.userData.pivot);
        }
        return n;
      });
    }
    _loadNodeShallow(e) {
      let t = this.json,
        n = this.extensions,
        r = this;
      if (this.nodeCache[e] !== void 0) return this.nodeCache[e];
      let i = t.nodes[e],
        a = i.name ? r.createUniqueName(i.name) : ``,
        o = [],
        s = r._invokeOne(function(t) {
          return t.createNodeMesh && t.createNodeMesh(e);
        });
      return (
        s && o.push(s),
        i.camera !== void 0 &&
        o.push(
          r.getDependency(`camera`, i.camera).then(function(e) {
            return r._getNodeRef(r.cameraCache, i.camera, e);
          }),
        ),
        r
        ._invokeAll(function(t) {
          return t.createNodeAttachment && t.createNodeAttachment(e);
        })
        .forEach(function(e) {
          o.push(e);
        }),
        (this.nodeCache[e] = Promise.all(o).then(function(t) {
          let o;
          if (
            (o =
              i.isBone === !0 ? new rt() : t.length > 1 ? new u() : t.length === 1 ? t[0] : new P()) !==
            t[0]
          )
            for (let e = 0, n = t.length; e < n; e++) o.add(t[e]);
          if (
            (i.name && ((o.userData.name = i.name), (o.name = a)),
              Z(o, i),
              i.extensions && X(n, o, i),
              i.matrix !== void 0)
          ) {
            let e = new D();
            (e.fromArray(i.matrix), o.applyMatrix4(e));
          } else
            (i.translation !== void 0 && o.position.fromArray(i.translation),
              i.rotation !== void 0 && o.quaternion.fromArray(i.rotation),
              i.scale !== void 0 && o.scale.fromArray(i.scale));
          if (!r.associations.has(o)) r.associations.set(o, {});
          else if (i.mesh !== void 0 && r.meshCache.refs[i.mesh] > 1) {
            let e = r.associations.get(o);
            r.associations.set(o, {
              ...e
            });
          }
          return ((r.associations.get(o).nodes = e), o);
        })),
        this.nodeCache[e]
      );
    }
    loadScene(e) {
      let t = this.extensions,
        n = this.json.scenes[e],
        r = this,
        i = new u();
      (n.name && (i.name = r.createUniqueName(n.name)), Z(i, n), n.extensions && X(t, i, n));
      let a = n.nodes || [],
        o = [];
      for (let e = 0, t = a.length; e < t; e++) o.push(r.getDependency(`node`, a[e]));
      return Promise.all(o).then(function(e) {
        for (let t = 0, n = e.length; t < n; t++) {
          let n = e[t];
          n.parent === null ? i.add(n) : i.add(rn(n));
        }
        return (
          (r.associations = ((e) => {
            let t = new Map();
            for (let [e, n] of r.associations)(e instanceof A || e instanceof _) && t.set(e, n);
            return (
              e.traverse((e) => {
                let n = r.associations.get(e);
                n != null && t.set(e, n);
              }),
              t
            );
          })(i)),
          i
        );
      });
    }
    _createAnimationTracks(e, t, r, i, a) {
      let o = [],
        s = e.name ? e.name : e.uuid,
        c = [],
        l;

      function u(e) {
        e.morphTargetInfluences && c.push(e.name ? e.name : e.uuid);
      }
      switch (
        (J[a.path] === J.weights ? (u(e), e.isGroup && e.children.forEach(u)) : c.push(s), J[a.path])
      ) {
        case J.weights:
          l = N;
          break;
        case J.rotation:
          l = n;
          break;
        case J.translation:
        case J.scale:
          l = j;
          break;
        default:
          l = r.itemSize === 1 ? N : j;
      }
      let d = i.interpolation === void 0 ? h : ci[i.interpolation],
        f = this._getArrayFromAccessor(r);
      for (let e = 0, n = c.length; e < n; e++) {
        let n = new l(c[e] + `.` + J[a.path], t.array, f, d);
        (i.interpolation === `CUBICSPLINE` && this._createCubicSplineTrackInterpolant(n), o.push(n));
      }
      return o;
    }
    _getArrayFromAccessor(e) {
      let t = e.array;
      if (e.normalized) {
        let e = $(t.constructor),
          n = new Float32Array(t.length);
        for (let r = 0, i = t.length; r < i; r++) n[r] = t[r] * e;
        t = n;
      }
      return t;
    }
    _createCubicSplineTrackInterpolant(e) {
      ((e.createInterpolant = function(e) {
          return new(this instanceof n ? oi : H)(this.times, this.values, this.getValueSize() / 3, e);
        }),
        (e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0));
    }
  };

function ia(e, n, r) {
  let i = n.attributes,
    a = new tt();
  if (i.POSITION !== void 0) {
    let e = r.json.accessors[i.POSITION],
      n = e.min,
      o = e.max;
    if (n !== void 0 && o !== void 0) {
      if ((a.set(new t(n[0], n[1], n[2]), new t(o[0], o[1], o[2])), e.normalized)) {
        let t = $(W[e.componentType]);
        (a.min.multiplyScalar(t), a.max.multiplyScalar(t));
      }
    } else {
      console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);
      return;
    }
  } else return;
  let o = n.targets;
  if (o !== void 0) {
    let e = new t(),
      n = new t();
    for (let t = 0, i = o.length; t < i; t++) {
      let i = o[t];
      if (i.POSITION !== void 0) {
        let t = r.json.accessors[i.POSITION],
          a = t.min,
          o = t.max;
        if (a !== void 0 && o !== void 0) {
          if (
            (n.setX(Math.max(Math.abs(a[0]), Math.abs(o[0]))),
              n.setY(Math.max(Math.abs(a[1]), Math.abs(o[1]))),
              n.setZ(Math.max(Math.abs(a[2]), Math.abs(o[2]))),
              t.normalized)
          ) {
            let e = $(W[t.componentType]);
            n.multiplyScalar(e);
          }
          e.max(n);
        } else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);
      }
    }
    a.expandByVector(e);
  }
  e.boundingBox = a;
  let s = new p();
  (a.getCenter(s.center), (s.radius = a.min.distanceTo(a.max) / 2), (e.boundingSphere = s));
}

function aa(e, t, n) {
  let r = t.attributes,
    i = [];

  function o(t, r) {
    return n.getDependency(`accessor`, t).then(function(t) {
      e.setAttribute(r, t);
    });
  }
  for (let t in r) {
    let n = q[t] || t.toLowerCase();
    n in e.attributes || i.push(o(r[t], n));
  }
  if (t.indices !== void 0 && !e.index) {
    let r = n.getDependency(`accessor`, t.indices).then(function(t) {
      e.setIndex(t);
    });
    i.push(r);
  }
  return (
    a.workingColorSpace !== `srgb-linear` &&
    `COLOR_0` in r &&
    console.warn(
      `THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${a.workingColorSpace}" not supported.`,
    ),
    Z(e, t),
    ia(e, t, n),
    Promise.all(i).then(function() {
      return t.targets === void 0 ? e : ui(e, t.targets, n);
    })
  );
}
var oa = (function() {
  var e = new Uint8Array([
      0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 3, 2, 0, 0, 5, 3, 1, 0, 1, 12, 1, 0, 10, 22, 2,
      12, 0, 65, 0, 65, 0, 65, 0, 252, 10, 0, 0, 11, 7, 0, 65, 0, 253, 15, 26, 11,
    ]),
    t = new Uint8Array([
      32, 0, 65, 2, 1, 106, 34, 33, 3, 128, 11, 4, 13, 64, 6, 253, 10, 7, 15, 116, 127, 5, 8, 12, 40, 16,
      19, 54, 20, 9, 27, 255, 113, 17, 42, 67, 24, 23, 146, 148, 18, 14, 22, 45, 70, 69, 56, 114, 101,
      21, 25, 63, 75, 136, 108, 28, 118, 29, 73, 115,
    ]);
  if (typeof WebAssembly != `object`) return {
    supported: !1
  };
  var n = WebAssembly.validate(e) ?
    a(
      `b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb`,
    ) :
    a(
      `b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb`,
    ),
    r,
    i = WebAssembly.instantiate(n, {}).then(function(e) {
      (r = e.instance).exports.__wasm_call_ctors();
    });

  function a(e) {
    for (var n = new Uint8Array(e.length), r = 0; r < e.length; ++r) {
      var i = e.charCodeAt(r);
      n[r] = i > 96 ? i - 97 : i > 64 ? i - 39 : i + 4;
    }
    for (var a = 0, r = 0; r < e.length; ++r) n[a++] = n[r] < 60 ? t[n[r]] : (n[r] - 60) * 64 + n[++r];
    return n.buffer.slice(0, a);
  }

  function o(e, t, n, r, i, a, o) {
    var s = e.exports.sbrk,
      c = (r + 3) & -4,
      l = s(c * i),
      u = s(a.length),
      d = new Uint8Array(e.exports.memory.buffer);
    d.set(a, u);
    var f = t(l, r, i, u, a.length);
    if ((f == 0 && o && o(l, c, i), n.set(d.subarray(l, l + r * i)), s(l - s(0)), f != 0))
      throw Error(`Malformed buffer data: ` + f);
  }
  var s = {
      NONE: ``,
      OCTAHEDRAL: `meshopt_decodeFilterOct`,
      QUATERNION: `meshopt_decodeFilterQuat`,
      EXPONENTIAL: `meshopt_decodeFilterExp`,
      COLOR: `meshopt_decodeFilterColor`,
    },
    c = {
      ATTRIBUTES: `meshopt_decodeVertexBuffer`,
      TRIANGLES: `meshopt_decodeIndexBuffer`,
      INDICES: `meshopt_decodeIndexSequence`,
    },
    l = [],
    u = 0;

  function d(e) {
    var t = {
      object: new Worker(e),
      pending: 0,
      requests: {}
    };
    return (
      (t.object.onmessage = function(e) {
        var n = e.data;
        ((t.pending -= n.count), t.requests[n.id][n.action](n.value), delete t.requests[n.id]);
      }),
      t
    );
  }

  function f(e) {
    for (
      var t =
        `self.ready = WebAssembly.instantiate(new Uint8Array([` +
        new Uint8Array(n) +
        `]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = ` +
        m.name +
        `;` +
        o.toString() +
        m.toString(),
        r = new Blob([t], {
          type: `text/javascript`
        }),
        i = URL.createObjectURL(r),
        a = l.length; a < e;
      ++a
    )
      l[a] = d(i);
    for (var a = e; a < l.length; ++a) l[a].object.postMessage({});
    ((l.length = e), URL.revokeObjectURL(i));
  }

  function p(e, t, n, r, i) {
    for (var a = l[0], o = 1; o < l.length; ++o) l[o].pending < a.pending && (a = l[o]);
    return new Promise(function(o, s) {
      var c = new Uint8Array(n),
        l = ++u;
      ((a.pending += e),
        (a.requests[l] = {
          resolve: o,
          reject: s
        }),
        a.object.postMessage({
          id: l,
          count: e,
          size: t,
          source: c,
          mode: r,
          filter: i
        }, [c.buffer]));
    });
  }

  function m(e) {
    var t = e.data;
    self.ready.then(function(e) {
      if (!t.id) return self.close();
      try {
        var n = new Uint8Array(t.count * t.size);
        (o(e, e.exports[t.mode], n, t.count, t.size, t.source, e.exports[t.filter]),
          self.postMessage({
            id: t.id,
            count: t.count,
            action: `resolve`,
            value: n
          }, [n.buffer]));
      } catch (e) {
        self.postMessage({
          id: t.id,
          count: t.count,
          action: `reject`,
          value: e
        });
      }
    });
  }
  return {
    ready: i,
    supported: !0,
    useWorkers: function(e) {
      f(e);
    },
    decodeVertexBuffer: function(e, t, n, i, a) {
      o(r, r.exports.meshopt_decodeVertexBuffer, e, t, n, i, r.exports[s[a]]);
    },
    decodeIndexBuffer: function(e, t, n, i) {
      o(r, r.exports.meshopt_decodeIndexBuffer, e, t, n, i);
    },
    decodeIndexSequence: function(e, t, n, i) {
      o(r, r.exports.meshopt_decodeIndexSequence, e, t, n, i);
    },
    decodeGltfBuffer: function(e, t, n, i, a, l) {
      o(r, r.exports[c[a]], e, t, n, i, r.exports[s[l]]);
    },
    decodeGltfBufferAsync: function(e, t, n, a, u) {
      return l.length > 0 ?
        p(e, t, n, c[a], s[u]) :
        i.then(function() {
          var i = new Uint8Array(e * t);
          return (o(r, r.exports[c[a]], i, e, t, n, r.exports[s[u]]), i);
        });
    },
  };
})();
export {
  an as n, oa as t
};