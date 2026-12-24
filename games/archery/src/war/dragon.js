// Bow spirits. One dynamic batch for the spectral wings and the flying arrow.
// Positions are world-space, so cover can occlude them like the arrow itself.
import THREE from '../shared/three.js';
import { comfort } from '../fx/comfort.js';
import { createUltimateFx, ULTIMATE_ARROW_SCALE } from './ultimate-vfx.js';

// World metres behind the tip and seconds of fading after contact.
export const WAKE_LENGTH = 54, WAKE_FADE = .21;

// Dark enamel, saturated edge and ivory glint. One palette per silhouette.
const palettes = {
  hunting:[0x183783,0x24bfff,0xffedb7],
  long:[0xb44209,0xffb51c,0xfffee1],
  recurve:[0x351072,0xab52ff,0xffecff],
  heavy:[0x771016,0xff5011,0xffdf73],
  frost:[0x126aa9,0x70e5ff,0xffffff],
  wild:[0x125539,0x70e949,0xffed91],
  storm:[0x0d206e,0x17d8ff,0xedffff],
  void:[0x220c40,0xec35a9,0xffda8d]
};
const clamp = v => Math.max(0, Math.min(1, v));
const smooth = t => t * t * (3 - 2 * t);
// 2 sides × 40 segments × 3 strips × 6 vertices. Even a simultaneous
// six-archer volley can show the bow, flight and impact in one batch.
const shapeSize = 1440, capacity = 18 * shapeSize;
const radii = [.68, .44, .28, .15];
const inks = new Map(Object.values(palettes).flat().map(c => [c,new THREE.Color(c)]));

export function createDragon(scene, camera) {
  const magic = createUltimateFx(scene,camera);
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(capacity * 3), 3);
  const col = new THREE.BufferAttribute(new Float32Array(capacity * 4), 4);
  geo.setAttribute('position', pos.setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', col.setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true,
    side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false });
  mat.forceSinglePass = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Bow spirits'; mesh.frustumCulled = false; mesh.visible = false;
  mesh.renderOrder = 4; scene.add(mesh);
  const origin = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0,1,0);
  // Each shot inherits its own bow's roll. The training yard shares one
  // dummy mesh between projectiles so keep the snapshot with the shot.
  const heldUp = new WeakMap(), fpUp = new THREE.Vector3();
  function releaseUp(held, fp=false) {
    const axis = fp ? fpUp : heldUp.get(held);
    return axis?.lengthSq() ? axis.clone() : undefined;
  }
  function cameraFrame() {
    right.setFromMatrixColumn(camera.matrixWorld,0);
    up.setFromMatrixColumn(camera.matrixWorld,1);
    forward.setFromMatrixColumn(camera.matrixWorld,2);
  }
  // Local +Z of a spirit points back along the shaft. Project the limb
  // onto the plane perpendicular to the shaft to retain its actual cant.
  function shotFrame(limb) {
    right.crossVectors(limb || worldUp,forward);
    if (right.lengthSq()<1e-8) {
      if (Math.abs(forward.x)<.9) right.set(1,0,0);
      else right.set(0,1,0);
      right.cross(forward);
    }
    right.normalize();
    up.crossVectors(forward,right);
  }
  // Two reusable cross sections. Never allocate new points in the inner loops.
  const rows = Array.from({length:2}, () => Array.from({length:4}, () => new THREE.Vector3()));
  const rear = new THREE.Vector3(), across = new THREE.Vector3(), normal = new THREE.Vector3();
  const folded = new THREE.Vector3();
  let count = 0, clock = 0, scale = 1, opacity = 1;
  let id, deep, edge, white, strength, powered;
  const impacts = [], releases = [];
  let squeeze = 0, surge = 0, gleam = 0;
  function select(bow, power, ultimate, local) {
    squeeze = surge = gleam = 0; powered = ultimate;
    id = bow || 'hunting';
    [deep,edge,white] = palettes[id] || palettes.hunting;
    const intensity = ultimate ? 1 : .70 + .15*clamp(power);
    // Size and opacity both use strength. Keep distant silhouettes legible.
    strength = (local ? 1 : ultimate ? .68 : .9) * intensity;
  }
  function vertex({x,y,z}, color, alpha) {
    const tint = inks.get(color);
    pos.setXYZ(count, origin.x + scale * (x*right.x + y*up.x + z*forward.x),
      origin.y + scale * (x*right.y + y*up.y + z*forward.y),
      origin.z + scale * (x*right.z + y*up.z + z*forward.z));
    const shine = gleam * (color === deep ? .23 : .8);
    col.setXYZW(count++, tint.r + shine, tint.g + shine, tint.b + shine, opacity * alpha);
  }
  // A tapered strip with separate root and tip colours.
  function strip(a, b, c, d, from, to, k, end) {
    if (count + 6 > capacity) return;
    vertex(a, from, k); vertex(b, from, k); vertex(c, to, end);
    vertex(c, to, end); vertex(b, from, k); vertex(d, to, end);
  }
  // Four tapered vanes per side. Their ridges follow different paths while
  // open, then use the projectile frame for the fold and flight.
  function vane(side,j,t,spread,sweep,row) {
    const b = t*(1-t), sin = Math.sin, cos = Math.cos;
    let x,y,z = -.36*b - .1*j*t, w, angle = 0;
    switch (id) {
      case 'storm': {
        // Split arrowheads with a sharp return at the elbow of each fork.
        angle=(j-1.5)*.57;
        const r=t*(j===1 || j===2 ? 1.13 : .81);
        const zig=(t<.45 ? -.39*t : .55*(1-t))*(j%2 ? 1 : -1);
        x=r*cos(angle)-zig*sin(angle); y=r*sin(angle)+zig*cos(angle);
        w=b*(t<.6 ? .59 : .34); break;
      }
      case 'void': {
        // Coiling gold ribbons fall towards the same dark centre.
        const a=(t-.48)*2.62 + .14*sin(clock*2) + .54*j;
        const r=.13+(.94-.14*j)*(1-t);
        x=r*cos(a); y=side*r*sin(a);
        angle=side*a + Math.PI/2;
        z+=.17*sin(a); w=b*(.68-.08*j); break;
      }
      case 'long': { // Solar corona, four rays of alternating length
        angle = (j-1.5)*.77 + .035*sin(clock*2);
        const r = .16 + t*(j===1 || j===2 ?  .86 : .81);
        x = r*cos(angle); y = r*sin(angle);
        w = b*(1.45-t); break;
      }
      case 'recurve': { // paired, nested crescent blades
        const a = (t-.5)*3.1 + side*.28*sin(clock*3);
        const r = .88-j*.21;
        x = r*cos(a); y = r*sin(a);
        angle = a-Math.PI/2;
        w = b*b*(j===0 ? 4.4 : .74); break;
      }
      case 'heavy': { // swept horns, brow, cheek and closing mandible
        x = t*(1.24-j*.16);
        y = j===0 ? t*t*1.31 : j===1 ? t*.73+.65*b :
            j===2 ? t*.45-.52*b : -t*(.26+.25*spread)+.72*b;
        w = b*(j===1 ? 1.68 : 1.05);
        break;
      }
      case 'frost': { // fractured crystal blades with a hard bevel
        angle = (j-1.5)*.91;
        const r = t*(1.16-.16*((j+1)%2));
        x = r*cos(angle); y = r*sin(angle);
        w = .32*Math.min(t*1.7,(1-t)*2.43); break;
      }
      case 'wild': { // curling briars with pointed leaves
        const a = t*2.55 + .21*sin(clock*2+t*3);
        x = .73*sin(a)+t*.35;
        y = t*1.14-.13*sin(t*4);
        angle = Math.PI/2;
        if (j) {
          const u = .25*j;
          x = .73*sin(u*2.55+.21*sin(clock*2+u*3))+u*.35 + t*(j===2 ? -.57 : .52);
          y = u*1.14-.13*sin(u*4)+t*.38+.35*b;
          angle = j===2 ? 2.6 : .55;
        }
        w = j ? b*.85 : .12*(1-t*t); break;
      }
      default:
        x = (1.30-j*.14)*(.35*t+.65*t*t);
        y = (1.02-j*.19)*(t+.64*b)+.077*sin(6.28*t)*t;
        w = b*(.68-j*.09);
    }
    // Each outline loads against the string in a different direction.
    if (squeeze) {
      switch (id) {
        case 'storm': y*=1-.25*squeeze; break;
        case 'void': x*=1-.18*squeeze; y*=1-.18*squeeze; break;
        case 'heavy': y += squeeze*t*(j === 3 ? .36 : -.20); break;
        case 'recurve': {
          const a = .38*squeeze, oldX = x;
          x = x*cos(a)-y*sin(a); y = oldX*sin(a)+y*cos(a); angle += a; break;
        }
        case 'long': x *= 1-.22*squeeze; y *= 1-.22*squeeze; break;
        case 'frost': y *= 1-(j%2 ? .19 : .32)*squeeze; break;
        case 'wild': x *= 1-.29*squeeze*y; break;
        default: y += .23*squeeze*x*x;
      }
      z += .14*squeeze*t;
      w *= 1+.23*squeeze;
    }
    const dx = w*sin(angle), dy = -w*cos(angle);
    for (let n=0;n<4;n++) {
      const k = n===0 ? -.09 : n===1 ? 0 : n===2 ? .27 : 1;
      row[n].set(side*(x+dx*k)*spread, y+dy*k+sweep*x*x,z-.22*x*(1-spread)-.04*k);
    }
  }
  function wing(side, spread, sweep, fold = 0, stretch = 0, bloom = 0) {
    const blades = id === 'recurve' ? 2 : 4;
    const steps = 40 / blades;
    for (let j=0;j<blades;j++) {
      let prev;
      for (let i=0;i<=steps;i++) {
        const t=i/steps, row=rows[i%2];
        vane(side,j,t,spread,sweep,row);
        if (bloom) {
          // Peel the individual vanes away in sequence. Leave the roots at
          // the contact and bend the tips out into free space.
          const lift = bloom * (.16 + .08*j) * t;
          for (const point of row) {
            point.z = Math.abs(point.z) + lift;
            if (id === 'frost') point.multiplyScalar(1 + bloom*(j%2 ? .32 : .04));
            if (id === 'hunting') point.y += (.85 - .36*j)*bloom*t;
            if (id === 'wild') point.y += lift;
          }
        }
        if (fold > 0) {
          // The same four vanes become the facets of a barbed arrowhead.
          // Root first, then the tips. The outer feathers lag along the flight axis.
          const k = smooth(clamp(fold * 1.42 - .42*t));
          const twist = id==='wild' || id==='recurve' || id==='void' ? t*3.8+clock*12 : 0;
          const radius = radii[j]*t*(id==='long' ? .36 : id==='heavy' ? 1.24 : id==='frost' ? .65 : 1);
          const depth = t * ((id==='long' || id==='frost' ? 2.8 : 1.64) - j*.18);
          const ridge = (.17 - j*.11)*t;
          for (let n = 0; n < 4; n++) {
            const a = n === 0 ? 1.05 : n === 1 ? 1 : n === 2 ? .76 : .16;
            folded.copy(rear).multiplyScalar(depth * (.62+.38*a))
              .addScaledVector(across,side*radius*a*Math.cos(twist)).addScaledVector(normal,side*radius*a*Math.sin(twist)+ridge + (1-a)*.1*t);
            row[n].lerp(folded,k).addScaledVector(rear,stretch*t*t*(1-k));
          }
        }
        if (prev) {
          // A highlight travels down each ridge toward the nock.
          gleam = squeeze * Math.max(0, 1-Math.abs(t-surge)*4);
          const taper = (1-fold)*(bloom ? .32 : 1);
          const fade = 1 - taper*t*t*t, prevFade = 1 - taper*(t-1/steps)**3;
          strip(prev[2],prev[3],row[2],row[3],deep,deep,.54*prevFade,.54*fade);
          strip(prev[1],prev[2],row[1],row[2],edge,edge,.93*prevFade,.93*fade);
          strip(prev[0],prev[1],row[0],row[1],white,white,prevFade,fade);
        }
        prev = row;
      }
    }
  }
  function wings(f, hold, fp) {
    const open = smooth(clamp(f/.88));
    opacity = (.3+.7*open)*strength;
    if (opacity < .02) return;
    // Overshoot, load inward, then quicken the pulse while held. This
    // clock drives geometry only and never moves the camera or launch.
    const load = smooth(clamp((f-.65)/.35));
    const phase = hold*2.6 - .55*(1-Math.exp(-hold*2.4));
    surge = 1-(phase%1);
    const beat = Math.sin(Math.PI*phase)**4;
    const tremor = .016*Math.sin(hold*58) + .01*Math.sin(hold*83);
    squeeze = load*(.42 + .29*smooth(clamp(hold/.12)) + .29*beat + tremor);
    scale = (fp ? .23 : 1)*strength*(.70 + .55*open - .23*squeeze);
    opacity = Math.min(1, opacity*(1+.28*squeeze));
    if (powered) scale *= ULTIMATE_ARROW_SCALE * (fp ? 1.08 : 1.26);
    const sweep = .045*Math.sin(clock*4)*(1-load) + .06*squeeze;
    for (const side of [-1,1]) wing(side, .45 + open*.55 - .18*squeeze, sweep);
  }
  function fly(arrow, age, speed, close, bow, power, ultimate=false, local=true, launchUp) {
    if (count + (local ? 1 : 3)*shapeSize > capacity) return;
    select(bow,power,ultimate,local);
    if (comfort.reduced) return;
    // Keep the tip on the interpolated projectile, including its bow offset.
    // Express the arrow's own axes in the same frame as the held wings.
    origin.copy(arrow.position);
    forward.set(0,0,-1).applyQuaternion(arrow.quaternion);
    shotFrame(launchUp);
    rear.set(0,0,1);
    across.set(1,0,0);
    normal.set(0,1,0);
    const fold = clamp(age / (ultimate ? .105 : .065));
    const beat = Math.sin(Math.PI*fold);
    const arrowScale = ultimate ? ULTIMATE_ARROW_SCALE : 1;
    const drag = Math.min(age*speed*.74, 8) * arrowScale;
    // Avoid filling the screen when the shoulder camera collapses against cover.
    const near = close ? smooth(clamp(age / .065)) : 1;
    scale = strength * (1.06 + .48*beat) * (.2 + .8*near);
    if (ultimate) scale *= 1.22 * arrowScale;
    // Incoming wings contract just as they pass through the camera.
    const clearance = local ? 1 : smooth(clamp((origin.distanceTo(camera.position)-.55)/2.1));
    if (clearance < .02) return;
    scale *= clearance;
    opacity = strength * clearance;
    const sweep = .055*Math.sin(clock*4) - .77*beat;
    for (const side of [-1,1]) wing(side,1+.6*beat,sweep,fold,drag*near*strength/scale);
  }
  // The yard uses instanced arrows. Draw its short, tapered wake in this
  // same batch, with an inner glint and a translucent coloured edge.
  function trail(arrow, distance, bow, fade, launch) {
    if (comfort.reduced || distance <= 0 || fade <= 0) return;
    cameraFrame();
    select(bow,1,false,true);
    scale = 1; opacity = fade;
    origin.copy(arrow.position);
    rear.set(0,0,-1).applyQuaternion(arrow.quaternion);
    rear.set(rear.dot(right),rear.dot(up),rear.dot(forward));
    // A fresh shot still has its tail at the first-person arrow rest.
    if (launch && distance > 0) {
      folded.copy(launch.origin).add(launch.delta).sub(origin);
      rear.set(folded.dot(right),folded.dot(up),folded.dot(forward)).divideScalar(distance);
    }
    across.set(rear.y,-rear.x,0);
    if (across.lengthSq() < .00001) across.set(1,0,0);
    across.normalize();
    const [a,b,c,d] = rows[0];
    // Keep some colour up to the last two metres. With only one triangle
    // the near tip dominates perspective interpolation and hides the wake.
    const [tail] = rows[1];
    const length = Math.min(WAKE_LENGTH, distance) * (.84 + .16 * fade);
    tail.copy(rear).multiplyScalar(length);
    for (const ink of [edge, white]) {
      const alpha = ink === edge ? .76 : .55;
      a.copy(across).multiplyScalar(ink === edge ? .062 : .014);
      b.copy(a).negate();
      c.copy(rear).multiplyScalar(Math.max(0, length - 2));
      d.copy(c).addScaledVector(b, .25);
      c.addScaledVector(a, .25);
      strip(a,b,c,d,ink,ink,alpha,alpha*.6);
      strip(c,d,tail,tail,ink,ink,alpha*.6,0);
    }
  }
  function begin(dt) {
    count = 0; clock += dt; magic.begin(dt);
    cameraFrame();
    // Arrows travel 15 metres per tick. Keep a short, bow-specific snap
    // at the grip even if a tap and its impact arrived in one packet.
    for (let i=releases.length-1;i>=0;i--) {
      const cue = releases[i];
      cue.age += dt;
      if (cue.age >= .18 || comfort.reduced) { releases.splice(i,1); continue; }
      renderRelease(cue);
    }
    for (let i=impacts.length-1;i>=0;i--) {
      const hit = impacts[i];
      hit.age += dt;
      const duration = hit.ultimate ? .56 : .21;
      if (hit.age >= duration || comfort.reduced) { impacts.splice(i,1); continue; }
      origin.copy(hit.point);
      const d = origin.distanceTo(camera.position);
      if (d<1 || (!hit.local && count + 3*shapeSize > capacity)) continue;
      select(hit.bow,hit.power,hit.ultimate,hit.local);
      const t = hit.age/duration;
      scale = strength*(.25+1.65*(1-(1-t)**3));
      opacity = (1-t)**2*strength;
      // Impact echoes the open silhouette, expanding from the contact.
      if (id==='long') scale *= 1.24;
      if (hit.ultimate) {
        const bloom = 1-(1-t)**4, distance = origin.distanceTo(camera.position);
        if (hit.face) {
          forward.copy(hit.face);
          shotFrame(worldUp);
          origin.addScaledVector(forward,.12);
        }
        // The same shape seen on the bow opens again at the point of
        // contact. Crescents rotate, jaws snap and the sun spins out.
        const turn = id==='void' ? 4.8*t : id==='recurve' ? 2.1*bloom : id==='long' ? -.76*bloom : 0;
        if (turn) {
          right.applyAxisAngle(forward,turn);
          up.applyAxisAngle(forward,turn);
        }
        scale = strength * Math.min(distance*.26, 3.8) * (.09 + .91*bloom);
        if(id==='void') scale *= 1.24*(1-smooth(clamp(t/.72)));
        opacity = strength * (1-smooth(clamp((t-.18)/.82)));
        const sweep = id==='heavy' ? .22-.86*bloom : id==='hunting' ? -.42*bloom : -.08*t;
        for (const side of [-1,1]) wing(side,.78+.52*bloom,sweep,0,0,bloom);
        cameraFrame();
      } else {
        if (!hit.local) {
          scale *= Math.min(.8, d*.12);
          opacity *= .83;
        }
        for (const side of [-1,1]) wing(side,1+t*.3,id==='heavy' ? -.6*t : -.15*t);
      }
    }
  }
  function renderRelease(cue) {
    if (count + 3*shapeSize > capacity) return;
    origin.copy(cue.point);
    const clearance = smooth(clamp((origin.distanceTo(camera.position)-.8)/2.4));
    if (!clearance) return;
    cameraFrame();
    select(cue.bow,cue.power,cue.ultimate,false);
    const t = cue.age/.18, open = 1-(1-t)**3;
    scale = (.42 + .72*open)*(.74+.26*cue.power)*clearance;
    opacity = (.92-.28*open)*(1-t*t)*clearance;
    for (const side of [-1,1]) wing(side, .68+.48*open, -.38*open, 0, 0, open*.48);
  }
  // Called after updating the pose, between begin() and finish().
  function release(prop,bow,power=1,ultimate=false) {
    if (comfort.reduced || !prop) return;
    const cue = {point:prop.getWorldPosition(new THREE.Vector3()),bow,power,ultimate,age:0};
    if (releases.length===6) releases.shift();
    releases.push(cue);
    renderRelease(cue);
  }
  function impact(x,y,z,bow,power=1,ultimate=false,local=true,face=null) {
    if (comfort.reduced) return;
    if (ultimate) magic.impact(x,y,z,bow,local,face);
    if (impacts.length===6) {
      const ordinary = impacts.findIndex(h => !h.local && !h.ultimate);
      if (ordinary<0 && !local && !ultimate) return;
      impacts.splice(Math.max(0,ordinary),1);
    }
    impacts.push({point:new THREE.Vector3(x,y,z),age:0,bow,power,ultimate,local,face});
  }
  function draw(arrow,f,hold,bow,ultimate=false,local=true,fp=false,prop) {
    if (comfort.reduced || !arrow?.visible || f<=.01 || count + (local ? 1 : 3)*shapeSize > capacity) return;
    select(bow,f,ultimate,local);
    arrow.getWorldPosition(origin);
    if (!local) strength *= smooth(clamp((origin.distanceTo(camera.position)-.55)/1.9));
    // Use matrix columns, since the camera prop and character skeleton
    // each have a reflection. The Ranger socket's upper limb is local -Y.
    forward.setFromMatrixColumn(arrow.matrixWorld,2).normalize().negate();
    const socket = fp ? arrow.parent : prop;
    if (socket) {
      socket.updateWorldMatrix(true,false);
      up.setFromMatrixColumn(socket.matrixWorld,1);
      if (!fp) up.negate();
    } else up.copy(worldUp);
    shotFrame(up);
    if (fp) fpUp.copy(up);
    else if (heldUp.has(arrow)) heldUp.get(arrow).copy(up);
    else heldUp.set(arrow,up.clone());
    wings(f,hold,fp);
    if (ultimate) magic.charge(origin,forward,up,bow,f,hold,fp,local);
  }
  function finish() {
    magic.finish();
    mesh.visible = count > 0;
    if (count) {
      geo.setDrawRange(0,count);
      for (const attr of [pos,col]) {
        attr.clearUpdateRanges(); attr.addUpdateRange(0,count*attr.itemSize); attr.needsUpdate = true;
      }
    }
  }
  function clear() { magic.clear(); impacts.length = releases.length = 0; count = 0; mesh.visible = false; fpUp.set(0,0,0); }
  return { begin, draw, release, releaseUp, fly, trail, impact, finish, clear, arc: magic.arc, ultimateWake: magic.wake };
}
