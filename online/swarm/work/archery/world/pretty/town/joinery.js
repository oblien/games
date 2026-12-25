// Architectural details share the existing scene builder's material batches.
import T from '../shared/three.js';
import {
  stoneFace,
  stoneFaceUV
} from '../shared/oldcity.js';
import {
  comfort
} from '../fx/comfort.js';
const tint = s => new T.Color(s).toArray();
const honey = tint('#ffdb94'),
  oak = tint('#b99673'),
  slate = tint('#8799ad'),
  ash = tint('#fff0d0');
const metal = tint('#c38b42'),
  deep = tint('#3c4855'),
  bone = tint('#ead8b4');
const pi = Math.PI;

function beam(B, key, from, to, w, d, col) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to),
    dir = b.clone().sub(a);
  const shape = new T.BoxGeometry(w, dir.length(), d);
  shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()));
  B.geo(key, shape, ...a.lerp(b, .5).toArray(), 0, col);
  shape.dispose();
}

function brass(B, x, y, z, r) {
  const g = new T.OctahedronGeometry(r);
  g.scale(1, 1, .55);
  B.geo('plain', g, x, y, z, 0, honey);
  g.dispose();
}

// The front sits partway up the roof. The ridge and cheeks run back into
// the main pitch, so there's no gap at the sides from a low street camera.
function dormer(B, x, y, z, roof) {
  B.push().sub(x, y, z);
  const timber = tint('#8d6247'),
    stone = tint('#f5d9a8');
  B.box('wood', -.82, -.12, -1.3, .82, 1.34, 0, {
    su: 1.6,
    col: timber,
    top: false
  });
  B.quad('pane', [-.55, .16, .02], [.55, .16, .02], [.55, 1.2, .02], [-.55, 1.2, .02]);
  B.box('wood', -.035, .13, .02, .035, 1.23, .09, {
    col: honey
  });
  B.box('wood', -.58, .67, .02, .58, .73, .09, {
    col: honey
  });
  B.box('stone', -.88, .02, -.1, .88, .17, .19, {
    col: ash,
    bottom: true
  });
  B.tri('plain', [-.83, 1.31, .01], [.83, 1.31, .01], [0, 2.22, .01], [0, 0], [1, 0], [.5, 1], stone);
  B.push().sub(0, 0, -.84, pi / 2);
  B.gable('roof', 0, 0, 2.34, 1.04, 1.22, .82, roof);
  B.pop();
  for (const s of [-1, 1]) {
    B.box('wood', s * .62 - .07, .15, 0, s * .62 + .07, 1.32, .095, {
      col: oak
    });
    beam(B, 'wood', [s * 1.06, 1.13, .34], [0, 2.28, .34], .14, .14, oak);
    beam(B, 'plain', [s * 1.06, 1.17, .42], [0, 2.32, .42], .035, .022, metal);
    brass(B, s * .81, 1.39, .44, .071);
  }
  B.box('wood', -.87, 1.19, .01, .87, 1.33, .17, {
    col: honey,
    bottom: true
  });
  brass(B, 0, 1.63, .065, .166);
  B.pop();
}

export function streets(B, houses) {
  for (const [i, h] of houses.entries()) {
    if (h.lantern === false || h.z > 60) continue;
    const x = h.w / 2,
      z = h.d / 2,
      face = z + .3,
      bays = Math.round(h.w / 2.4);
    const roofY = 3.22 + 2.8 * h.floors - .55 * Math.tan(.95);
    B.frame(h.x, (h.ground ?? 3) - 3, h.z, h.rot);
    const rise = 1.36;
    const ridgeY = roofY + (face + .55) * Math.tan(.95);
    const cx = h.chimneyX ?? x - 1,
      cz = -face * .35;
    if (h.chimney !== false) {
      // Pair of banded terracotta chimney pots above the limestone cap.
      for (const s of [-1, 1]) {
        const pot = new T.CylinderGeometry(.136, .174, .47, 8);
        B.geo('plain', pot, cx + s * .237, ridgeY + 1.43, cz, 0, tint('#a65632'));
        pot.dispose();
        const lip = new T.CylinderGeometry(.193, .182, .09, 8);
        B.geo('plain', lip, cx + s * .237, ridgeY + 1.66, cz, 0, tint('#cb784d'));
        lip.dispose();
        const hole = new T.CircleGeometry(.121, 8).rotateX(-pi / 2);
        B.geo('plain', hole, cx + s * .237, ridgeY + 1.71, cz, 0, deep);
        hole.dispose();
      }
    }
    if (h.dormer || i < 10) {
      const atticZ = face + .55 - rise / Math.tan(.95);
      const xs = h.dormer || h.floors === 2 ? [-x * .46, x * .46] : [h.dormerX];
      for (const dx of xs) dormer(B, dx, roofY + rise, atticZ, h.roof);
    }
    // Copper ridge roll and a dark verge board cap the slate edges.
    B.box('plain', -x - .41, ridgeY + .15, -.058, x + .41, ridgeY + .21, .058, {
      col: metal
    });
    for (const s of [-1, 1]) {
      const edge = s * (x + .36);
      beam(B, 'wood', [edge, roofY - .05, face + .58], [edge, ridgeY, 0], .15, .17, oak);
      brass(B, edge, roofY - .12, face + .64, .096);
    }
    // Project the frame beyond the plaster. Position each post on a UV bay seam.
    for (let j = 0; j <= bays; j++) {
      const u = -x + h.w * j / bays;
      B.box('wood', u - .097, 3.15, face - .02, u + .097, roofY, face + .105, {
        col: oak,
        su: 1.8
      });
      B.box('wood', u - .13, 2.86, z - .02, u + .13, 3.11, face + .19, {
        col: honey,
        bottom: true
      });
      if (!h.shop) beam(B, 'wood', [u, 2.38, z], [u, 2.94, face + .11], .135, .135, oak);
      B.box('wood', u - .094, roofY - .21, face, u + .094, roofY - .05, face + .61, {
        col: honey,
        bottom: true
      });
    }
    B.box('wood', -x - .37, roofY - .22, face + .46, x + .37, roofY - .11, face + .61, {
      col: oak,
      bottom: true
    });
    B.box('plain', -x - .36, roofY - .11, face + .574, x + .36, roofY - .069, face + .608, {
      col: metal
    });
    if (h.floors === 2) B.box('wood', -x, 5.89, face, x, 6.16, face + .096, {
      col: oak,
      bottom: true
    });
    for (let j = 0; j < bays; j++) {
      const u = -x + h.w * (j + .5) / bays;
      B.box('wood', u - .53, 4.18, face, u + .53, 4.28, face + .23, {
        bottom: true,
        col: honey
      });
      B.box('wood', u - .55, 5.52, face, u + .55, 5.61, face + .18, {
        bottom: true,
        col: oak
      });
      if (!comfort.coarse && i < 10) {
        for (const s of [-1, 1]) B.box('wood', u + s * .385 - .041, 4.26, face, u + s * .385 + .041, 5.54, face + .11, {
          col: oak
        });
      }
    }
    if (!h.shop && (h.floors === 2 || i % 3 === 1) && h.z < 46) {
      const u = (i % 2 ? 1 : -1) * h.w * (bays === 4 ? .125 : 0),
        half = h.sign ? 2.55 : 1.57;
      const y = h.floors === 2 && i % 3 === 0 ? 6.11 : 3.31;
      B.push().sub(u, y, face, 0);
      B.box('wood', -half, -.15, 0, half, 0, 1.04, {
        col: oak,
        bottom: true
      });
      B.box('wood', -half - .04, -.17, .99, half + .04, .024, 1.11, {
        col: honey,
        bottom: true
      });
      for (const side of [-1, 1]) {
        const q = side * (half - .14);
        beam(B, 'wood', [q, -.8, -.29], [q, -.11, .94], .145, .15, oak);
        B.box('wood', q - .065, 0, 0, q + .065, .085, 1.0, {
          col: honey
        });
        B.box('wood', q - .055, .8, 0, q + .055, .89, 1.07, {
          col: honey,
          bottom: true
        });
        B.box('wood', q - .085, -.02, .89, q + .085, 1.05, 1.06, {
          col: oak
        });
        brass(B, q, 1.1, .98, .13);
        for (const f of [.22, .49, .74]) B.box('iron', q - .022, .06, f - .023, q + .022, .81, f + .023);
      }
      for (const v of [.1, .8]) B.box('wood', -half, v, .93, half, v + .09, 1.045, {
        col: honey,
        bottom: true
      });
      const panels = h.sign ? 6 : 4,
        step = 2 * (half - .14) / panels;
      for (let j = 0; j < panels; j++) {
        const a = -half + .14 + j * step;
        for (const dy of [0, 1]) beam(B, 'wood', [a, .16 + .67 * dy, .98], [a + step, .83 - .67 * dy, .98], .067, .07, oak);
        brass(B, a + step / 2, .495, 1.03, .071);
      }
      B.pop();
    }
    if (h.shop || h.z > 32) continue;
    for (const wx of h.windows) {
      for (const s of [-1, 1]) {
        const sx = wx + s * 1.09;
        for (const y of [1.12, 1.93]) {
          B.box('wood', sx - .29, y, z + .077, sx + .29, y + .092, z + .112, {
            col: oak
          });
          for (const dx of [-.19, .19]) brass(B, sx + dx, y + .045, z + .123, .032);
        }
        beam(B, 'wood', [sx - s * .19, 1.19, z + .105], [sx + s * .19, 1.96, z + .105], .07, .04, oak);
      }
      B.box('wood', wx - .84, 2.12, z + .06, wx + .84, 2.26, z + .22, {
        col: oak,
        bottom: true
      });
      B.box('plain', wx - .8, .84, z + .36, wx + .8, .874, z + .375, {
        col: metal
      });
    }
    // Deep door frames, hinge straps, hammered nails and a cast ring pull.
    B.push().sub(h.door, 0, z, 0);
    for (const side of [-1, 1]) {
      B.box('stone', side * .729 - .089, .15, .015, side * .729 + .089, 2.31, .18, {
        col: ash,
        su: 1.2
      });
      for (const v of [.19, 2.12]) B.box('stone', side * .729 - .131, v, .01, side * .729 + .131, v + .155, .236, {
        col: bone
      });
    }
    for (const v of [.62, 1.86]) {
      B.box('iron', -.65, v, .102, .12, v + .084, .135);
      if (!comfort.coarse)
        for (const u of [-.56, -.31, .045]) brass(B, u, v + .042, .142, .039);
    }
    const pull = new T.TorusGeometry(.084, .019, 5, 14);
    B.geo('plain', pull, .424, 1.21, .168, 0, metal);
    pull.dispose();
    brass(B, .424, 1.3, .151, .08);
    B.pop();
  }
  B.frame();
}

// Circular brass openwork set into a recessed dark ground.
function sunDial(B, x, y, z, r) {
  const plate = new T.CylinderGeometry(r, r, .11, 24);
  plate.rotateX(pi / 2);
  B.geo('plain', plate, x, y, z, 0, deep);
  plate.dispose();
  for (const radius of [r * .95, r * .68]) {
    const edge = new T.TorusGeometry(radius, .041, 5, 32);
    B.geo('plain', edge, x, y, z + .075, 0, honey);
    edge.dispose();
  }
  for (let j = 0; j < 16; j++) {
    const a = j * pi / 8;
    const p = (k, b) => [x + Math.cos(b) * k * r, y + Math.sin(b) * k * r, z + .09];
    const mid = [x + r * .37 * Math.cos(a), y + r * .37 * Math.sin(a), z + .19];
    const tip = p(j % 2 ? .56 : .82, a),
      left = p(.24, a + .19),
      right = p(.24, a - .19);
    B.tri('plain', right, tip, mid, [0, 0], [0, 1], [1, 1], metal);
    B.tri('plain', mid, tip, left, [0, 0], [0, 1], [1, 1], honey);
  }
  const jewel = new T.IcosahedronGeometry(r * .245, 0);
  B.geo('plain', jewel, x, y, z + .135, 0, tint('#57b3bb'));
  jewel.dispose();
}
// Cut the vault out of the front wall. Continue the blocks all the way
// back to the wood, shading their undersides towards the recessed doors.
function gateArch(B, g, wallCol) {
  const r = g.openingHalf,
    spring = g.archY - .38,
    top = g.wallH + 1,
    count = 19;
  const p = (i, dr, z) => [(r + dr) * Math.cos(i * pi / count), spring + (1.66 + dr) * Math.sin(i * pi / count), z];
  const joint = tint('#816446'),
    shade = tint('#765b48'),
    trim = tint('#ffdda6');
  const uv = a => [a[0] / 2, a[1] / 2];

  function wall(a, b) {
    const c = [b[0], top, 1.2],
      d = [a[0], top, 1.2];
    B.tri('stone', a, b, c, uv(a), uv(b), uv(c), wallCol);
    B.tri('stone', a, c, d, uv(a), uv(c), uv(d), wallCol);
  }
  wall([-g.towerX + 1.2, spring, 1.2], p(count, 0, 1.2));
  wall(p(0, 0, 1.2), [g.towerX - 1.2, spring, 1.2]);
  for (let i = 0; i < count; i++) {
    wall(p(i + 1, 0, 1.2), p(i, 0, 1.2));
    B.quad('stone', p(i + 1, 0, .15), p(i, 0, .15), p(i, 0, 1.31), p(i + 1, 0, 1.31), stoneFaceUV, shade, bone);
    const key = i === (count - 1) / 2,
      depth = key ? 1.49 : 1.39;
    const wedge = (d, inset) => [p(i + inset, 0, d), p(i + inset, .48, d), p(i + 1 - inset, .48, d), p(i + 1 - inset, 0, d)];
    const base = wedge(1.2, 0),
      face = wedge(depth, .025);
    const col = key ? honey : i % 2 ? bone : ash;
    B.quad('stone', ...face, stoneFaceUV, col);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      B.quad('stone', base[k], base[j], face[j], face[k], stoneFaceUV, joint, col);
    }
    B.quad('plain', p(i, -.11, 1.28), p(i, 0, 1.28), p(i + 1, 0, 1.28), p(i + 1, -.11, 1.28), undefined, trim);
    B.quad('iron', p(i, -.26, .23), p(i, -.11, .23), p(i + 1, -.11, .23), p(i + 1, -.26, .23));
    brass(B, ...p(i + .5, -.185, .25), .052);
  }
  for (const s of [-1, 1]) {
    const x = s * (r + .20);
    for (let j = 0; j < 8; j++) B.box('stone', x - .22, j * .53, .15, x + .22, j * .53 + .52, 1.4, {
      col: j % 2 ? ash : bone
    });
    for (const [y, h, w] of [
        [.03, .32, .33],
        [.36, .115, .27],
        [3.95, .15, .275],
        [4.10, .18, .36]
      ])
      B.box('stone', x - w, y, .12, x + w, y + h, 1.49, {
        col: ash,
        bottom: true
      });
    B.box('plain', s * r - .105, .3, 1.22, s * r + .105, 4.1, 1.29, {
      col: trim
    });
    B.box('iron', s * (r - .19) - .075, 0, .15, s * (r - .19) + .075, spring, .23);
    for (const y of [.88, 2.38, 3.88]) {
      const d = s * .28;
      B.box('iron', d - .135, y - .135, .19, d + .135, y + .135, .217);
    }
    const plate = new T.CylinderGeometry(.17, .17, .046, 8).rotateX(pi / 2);
    B.geo('iron', plate, s * .55, 1.985, .185);
    plate.dispose();
  }
}
export function gateHouse(B, g, wallCol) {
  B.frame(0, 0, g.z, 0);
  gateArch(B, g, wallCol);
  const warm = tint('#d5b997');
  for (const side of [-1, 1]) {
    const x = g.towerX * side,
      r = g.towerR;
    // Align the mouldings with the tower's 14 facets. Only the footing has mortar joints.
    for (const [y, w, h, col, courses] of [
        [.42, .31, .84, warm, true],
        [.95, .29, .18, ash],
        [4.21, .21, .22, bone],
        [8.68, .22, .22, bone],
        [9.36, .4, .28, ash],
        [10.1, .73, .14, warm]
      ]) {
      const geo = new T.CylinderGeometry(r + w, r + w - .062, h, 28);
      if (!courses) stoneFace(geo);
      else {
        const uv = geo.attributes.uv,
          wraps = Math.round(pi * (r + w));
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * wraps, uv.getY(k) * .5);
      }
      B.geo('stone', geo, x, y, 0, 0, col);
      geo.dispose();
    }
    for (let j = -4; j <= 4; j++) {
      B.push().sub(x, 0, 0, j * pi / 8);
      B.box('stone', -.139, 8.75, r - .12, .139, 9.26, r + .24, {
        col: bone,
        bottom: true
      });
      B.box('stone', -.178, 9.15, r - .1, .178, 9.36, r + .33, {
        col: ash,
        bottom: true
      });
      if (j % 2 !== 0) {
        B.box('plain', -.135, 5.53, r + .067, .135, 6.86, r + .094, {
          col: deep
        });
        for (const sx of [-1, 1]) B.box('stone', sx * .19 - .053, 5.51, r + .03, sx * .19 + .053, 6.88, r + .147, {
          col: ash
        });
        B.box('stone', -.29, 5.39, r + .01, .29, 5.56, r + .22, {
          col: bone
        });
        B.box('stone', -.29, 6.86, r + .01, .29, 7.03, r + .2, {
          col: bone
        });
      }
      B.pop();
    }
    for (const bracket of [-.59, .59]) {
      B.box('iron', x + bracket - .04, 7.55, r - .16, x + bracket + .04, 7.67, r + .25);
      brass(B, x + bracket, 7.63, r + .25, .075);
    }
    for (const v of [.88, 2.38, 3.88]) {
      for (let j = 0; j < 6; j++) brass(B, side * (.28 + .54 * j), v, .22, .071);
    }
    const handle = new T.TorusGeometry(.23, .044, 6, 18);
    B.geo('plain', handle, side * .55, 1.74, .294, 0, metal);
    handle.dispose();
    brass(B, side * .55, 1.985, .226, .16);
  }
  B.box('stone', -3.6, 6.71, 1.13, 3.6, 6.98, 1.56, {
    col: ash,
    su: 2,
    bottom: true
  });
  for (let i = -5; i <= 5; i++) B.box('stone', i * .59 - .115, 6.42, 1.15, i * .59 + .115, 6.75, 1.43, {
    col: bone,
    bottom: true
  });
  sunDial(B, 0, 6.25, 1.65, .81);
  B.frame();
}

export function tournamentStone(B, walls) {
  for (const w of walls) {
    if (w.ht < 2.1) continue;
    const x = w.x + w.w / 2,
      z = w.y + w.h / 2,
      h = w.ht;
    const tall = h >= 3;
    B.frame(x, 0, z, 0);
    const u = w.w / 2,
      v = w.h / 2;
    // Stepped cornices and recessed metal courses under the existing coping.
    for (const [lo, hi, out, col] of [
        [.04, .24, .095, slate],
        [.25, .32, .075, bone],
        [h - .33, h - .245, .069, slate],
        [h - .24, h - .12, .089, ash]
      ]) {
      B.box('stone', -u - out, lo, -v - out, u + out, hi, v + out, {
        su: 2,
        col
      });
    }
    if (!tall) continue;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const q = sx * (u - .09),
          b = sz * (v - .09);
        B.box('stone', q - .174, .35, b - .174, q + .174, h - .25, b + .174, {
          su: 1.45,
          col: bone
        });
        for (const [y, r, d] of [
            [.28, .223, .29],
            [.57, .2, .087],
            [h - .57, .2, .11],
            [h - .46, .226, .179]
          ]) {
          B.box('stone', q - r, y, b - r, q + r, y + d, b + r, {
            su: 1.2,
            col: ash,
            bottom: true
          });
        }
      }
    for (let j = 0; j < 4; j++) {
      const width = j % 2 ? w.h : w.w,
        depth = j % 2 ? u : v;
      if (width < 1.5) continue;
      B.push().sub(0, 0, 0, j * pi / 2);
      const span = Math.min(width * .415, h * .28);
      B.box('iron', -span, h * .82, depth + .025, span, h * .82 + .061, depth + .107, {
        bottom: true
      });
      for (const sign of [-1, 1]) {
        brass(B, span * sign, h * .82 + .03, depth + .068, .096);
        const q = sign * (width * .5 - .49);
        if (q * sign < .6) continue;
        B.box('stone', q - .1, h - .56, depth, q + .1, h - .2, depth + .17, {
          su: 1.4,
          col: bone,
          bottom: true
        });
      }
      B.pop();
    }
  }
  B.frame();
}