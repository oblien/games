import * as THREE from 'three';
import { SOMA_SKELETON_INFO } from 'three-motionbricks';

/**
 * Original sci-fi football athlete rig mounted directly on NVIDIA MotionBricks'
 * 77-joint SOMA skeleton (Y-up, metres). Every frame's joint transforms come
 * verbatim from MotionBricks SOMA neural inference via setPose(pose).
 */
export class AetherStrikerRig {
  constructor({
    shadows = true,
    primaryColor = '#edf4ff',
    secondaryColor = '#163c84',
    undersuitColor = '#141c28',
    accentColor = '#2ae6ff',
    skinColor = '#d8a684',
    hairColor = '#1b2436',
    isKeeper = false,
  } = {}) {
    this.object = new THREE.Group();
    this.object.name = isKeeper ? 'RivalKeeper_SOMA' : 'AetherStriker_SOMA';

    const k = SOMA_SKELETON_INFO;
    this.joints = k.names.map((name) => {
      const o = new THREE.Object3D();
      o.name = name;
      return o;
    });
    k.parents.forEach((p, j) => {
      (p < 0 ? this.object : this.joints[p]).add(this.joints[j]);
    });

    this.setPose(k.referencePose());
    this.object.updateMatrixWorld(true);

    const matPrimary = new THREE.MeshStandardMaterial({
      color: primaryColor,
      roughness: 0.36,
      metalness: 0.12,
    });
    const matSecondary = new THREE.MeshStandardMaterial({
      color: secondaryColor,
      roughness: 0.42,
      metalness: 0.18,
    });
    const matUndersuit = new THREE.MeshStandardMaterial({
      color: undersuitColor,
      roughness: 0.52,
      metalness: 0.25,
    });
    this.matAccent = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: new THREE.Color(accentColor),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
    });
    const matSkin = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.62,
      metalness: 0.02,
    });
    const matHair = new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.55,
      metalness: 0.15,
    });
    const matCleat = new THREE.MeshStandardMaterial({
      color: isKeeper ? '#12221a' : '#101827',
      roughness: 0.35,
      metalness: 0.35,
    });

    this.materials = [matPrimary, matSecondary, matUndersuit, this.matAccent, matSkin, matHair, matCleat];

    const world = (name) => this.joints[k.index(name)].getWorldPosition(new THREE.Vector3());
    const attach = (name, obj, at, alignQuat = null) => {
      const joint = this.joints[k.index(name)];
      joint.worldToLocal(obj.position.copy(at));
      if (alignQuat) {
        obj.quaternion.copy(alignQuat);
      }
      obj.quaternion.premultiply(joint.getWorldQuaternion(new THREE.Quaternion()).invert());
      joint.add(obj);
      return obj;
    };

    const addLimb = (from, to, rTop, rBot, mat, extraLen = 0) => {
      const a = world(from);
      const b = world(to);
      const dir = b.clone().sub(a);
      const len = Math.max(0.02, dir.length() + extraLen);
      const geom = new THREE.CapsuleGeometry((rTop + rBot) * 0.5, Math.max(0.01, len - (rTop + rBot) * 0.65), 8, 16);
      const mesh = new THREE.Mesh(geom, mat);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return attach(from, mesh, a.clone().add(b).multiplyScalar(0.5), q);
    };

    // Torso: athletic sci-fi jersey with chest core, shoulder yoke & glowing Flux spine conduit
    addLimb('Hips', 'Spine1', 0.125, 0.115, matSecondary);
    addLimb('Spine1', 'Spine2', 0.12, 0.125, matPrimary);
    addLimb('Spine2', 'Chest', 0.135, 0.13, matPrimary);
    addLimb('Chest', 'Neck1', 0.135, 0.08, matSecondary);
    addLimb('Neck1', 'Head', 0.052, 0.048, matSkin);

    // Sculpted athletic chest shell & Flux core emblem (rounded aerodynamic silhouette)
    const chestPos = world('Chest');
    const spine2Pos = world('Spine2');
    const torsoMid = chestPos.clone().lerp(spine2Pos, 0.35);

    const chestArmor = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), matPrimary);
    chestArmor.scale.set(1.08, 0.92, 0.72);
    attach('Chest', chestArmor, torsoMid.clone().add(new THREE.Vector3(0, 0.015, 0.005)));

    const chestStripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.14, 6, 12), matSecondary);
    chestStripe.scale.set(1.1, 1.0, 0.55);
    attach('Chest', chestStripe, torsoMid.clone().add(new THREE.Vector3(0, 0.01, 0.088)));

    const coreEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), this.matAccent);
    coreEmblem.scale.set(1.0, 1.35, 0.42);
    attach('Chest', coreEmblem, torsoMid.clone().add(new THREE.Vector3(0, 0.03, 0.122)));

    const backConduit = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.19, 6, 10), this.matAccent);
    attach('Spine2', backConduit, spine2Pos.clone().add(new THREE.Vector3(0, 0.06, -0.105)));

    // Shorts / pelvis wrap
    const hipsPos = world('Hips');
    const pelvisWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.15, 0.16, 16), matPrimary);
    attach('Hips', pelvisWrap, hipsPos.clone().add(new THREE.Vector3(0, -0.02, 0)));

    // Shoulder pads & Arms
    for (const side of ['Left', 'Right']) {
      const sign = side === 'Left' ? 1 : -1;
      addLimb(`${side}Shoulder`, `${side}Arm`, 0.055, 0.052, matSecondary);
      addLimb(`${side}Arm`, `${side}ForeArm`, 0.052, 0.044, matPrimary);
      addLimb(`${side}ForeArm`, `${side}Hand`, 0.042, 0.034, matUndersuit);

      // Stylized sci-fi shoulder cap + glowing trim
      const armPos = world(`${side}Arm`);
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12), matSecondary);
      pad.scale.set(1.15, 0.85, 1.05);
      attach(`${side}Arm`, pad, armPos.clone().add(new THREE.Vector3(sign * 0.015, 0.02, 0)));

      const armBand = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.008, 8, 18), this.matAccent);
      armBand.rotation.x = Math.PI / 2;
      attach(`${side}Arm`, armBand, armPos.clone().lerp(world(`${side}ForeArm`), 0.45));

      // Elbow joint guard
      attach(`${side}ForeArm`, new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), matUndersuit), world(`${side}ForeArm`));

      // Gloves / Hands (larger padded keeper gloves for Rival Keeper)
      const hand = world(`${side}Hand`);
      const tip = world(`${side}HandMiddleEnd`);
      const handMat = isKeeper ? this.matAccent : matUndersuit;
      const gloveSize = isKeeper ? [0.058, 0.18, 0.11] : [0.044, 0.155, 0.088];
      const glove = new THREE.Mesh(new THREE.BoxGeometry(...gloveSize), handMat);
      const hq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(hand).normalize());
      attach(`${side}Hand`, glove, hand.clone().lerp(tip, 0.45), hq);
    }

    // Legs, shin guards & futuristic football cleats
    for (const side of ['Left', 'Right']) {
      addLimb(`${side}Leg`, `${side}Shin`, 0.078, 0.062, matPrimary);
      addLimb(`${side}Shin`, `${side}Foot`, 0.058, 0.046, matSecondary);

      // Knee pad
      const knee = world(`${side}Shin`);
      const kneeGuard = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), matUndersuit);
      attach(`${side}Shin`, kneeGuard, knee);

      // Shin guard accent plate
      const ankle = world(`${side}Foot`);
      const shinMid = knee.clone().lerp(ankle, 0.48);
      const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.21, 0.04), matPrimary);
      attach(`${side}Shin`, shinPlate, shinMid.clone().add(new THREE.Vector3(0, 0, 0.045)));
      const shinStrip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.19, 0.015), this.matAccent);
      attach(`${side}Shin`, shinStrip, shinMid.clone().add(new THREE.Vector3(0, 0, 0.064)));

      // Futuristic Cleat
      const toe = world(`${side}ToeBase`);
      const along = toe.clone().sub(ankle).setY(0).normalize();
      const fq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along);
      const cleatGroup = new THREE.Group();
      const bootBody = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.078, 0.255), matCleat);
      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.018, 0.26), this.matAccent);
      bootSole.position.y = -0.032;
      const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), matPrimary);
      bootToe.scale.set(1.0, 0.72, 1.15);
      bootToe.position.set(0, -0.005, 0.105);
      cleatGroup.add(bootBody, bootSole, bootToe);
      attach(`${side}Foot`, cleatGroup, ankle.clone().addScaledVector(along, 0.055).setY(0.042), fq);
    }

    // Stylized Head + Athletic Hair Crest + Sci-Fi Visor Band
    const head = world('Head');
    const headTop = world('HeadEnd');
    const headCenter = head.clone().lerp(headTop, 0.44);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.104, 22, 18), matSkin);
    skull.scale.set(0.9, 1.08, 0.98);
    attach('Head', skull, headCenter);

    // Swept aerodynamic hair / crest (original silhouette)
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.111, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    hairCap.scale.set(0.94, 1.06, 1.04);
    attach('Head', hairCap, headCenter.clone().add(new THREE.Vector3(0, 0.018, -0.01)));

    const hairCrest = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 6), matHair);
    hairCrest.rotation.x = -Math.PI * 0.38;
    attach('Head', hairCrest, headCenter.clone().add(new THREE.Vector3(0, 0.09, -0.04)));

    // Sleek luminous sports visor
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.102, 0.102, 0.032, 18, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
      this.matAccent,
    );
    attach('Head', visor, headCenter.clone().add(new THREE.Vector3(0, 0.015, 0.006)));

    // Flux Aura Shell (hidden until Flux Surge is active)
    this.fluxGroup = new THREE.Group();
    this.fluxGroup.visible = false;
    const auraMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.fluxRings = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36 + i * 0.11, 0.016, 8, 32), auraMat);
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.28;
      ring.position.y = (i - 1) * 0.26;
      this.fluxGroup.add(ring);
      this.fluxRings.push(ring);
    }
    const coreHalo = new THREE.Mesh(new THREE.SphereGeometry(0.58, 18, 14), new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    coreHalo.scale.set(0.85, 1.35, 0.85);
    this.fluxGroup.add(coreHalo);
    attach('Spine2', this.fluxGroup, spine2Pos.clone().add(new THREE.Vector3(0, 0.05, 0)));

    this.object.traverse((o) => {
      if (o.isMesh && o.parent !== this.fluxGroup) {
        o.castShadow = shadows;
        o.receiveShadow = shadows;
      }
    });
  }

  /** Apply a 77-joint SOMA pose straight from MotionBricksController. */
  setPose(pose) {
    for (let j = 0; j < this.joints.length; j++) {
      const o = this.joints[j];
      const base = j * 7;
      o.position.set(pose[base], pose[base + 1], pose[base + 2]);
      o.quaternion.set(pose[base + 3], pose[base + 4], pose[base + 5], pose[base + 6]);
    }
  }

  /** Drive dynamic Flux energy visuals without altering MotionBricks skeleton poses. */
  setFluxVisual(active, intensity, timeSec) {
    this.fluxGroup.visible = active && intensity > 0.02;
    this.matAccent.emissiveIntensity = active ? 2.4 + Math.sin(timeSec * 14) * 0.7 : 1.35;
    if (this.fluxGroup.visible) {
      this.fluxRings.forEach((ring, i) => {
        ring.rotation.z = timeSec * (3.2 + i * 1.4) * (i % 2 === 0 ? 1 : -1);
        ring.rotation.y = timeSec * (1.8 - i * 0.5);
        const pulse = 0.92 + Math.sin(timeSec * 12 + i * 1.7) * 0.14;
        ring.scale.setScalar(pulse * (0.75 + 0.35 * intensity));
      });
    }
  }
}
