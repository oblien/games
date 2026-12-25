// Materials of sand and rock, colours of the corals. From the original (moteur 32737 to 32848), names translated, code unchanged.
import { DoubleSide } from 'three';
import { surface } from './surface.js';
import { KINDS } from './corals.js';

const sandMaterial = surface(
    'P=position;Pp=P;N=normal;vAO=aAO;',
    `
  #ifndef OMBRE
  float D=length(uCam-vP);vec2 p=vP.xz;float pres=smoothstep(7.,1.5,D);
  float w=fbm(p*.55,3)*7.+p.x*.6;float ri=sin(p.y*9.+w*2.2+1.6*vn(p*1.3));float r1=.5+.5*ri;r1=pow(r1,1.6);float mou=smoothstep(.30,.62,vn(p*.28+5.));
  float g=vn(p*170.),g2=vn(p*61.+9.);float h=r1*.026*mou*smoothstep(16.,4.,D)+fbm(p*4.,3)*.030+g*.0016*pres;
  vec3 c=mix(vec3(.60,.52,.40),vec3(.80,.73,.60),fbm(p*2.1,3)*.8+.25*g2);c*=.86+.22*g*pres+.10*r1*mou;
  float co=smoothstep(.80,.86,vn(p*33.+vn(p*7.)*3.))*pres;c=mix(c,mix(vec3(.86,.80,.74),vec3(.52,.30,.30),h21(floor(p*33.))),co*.7);h+=co*.004;
  float de=smoothstep(.55,.0,vAO)*(.5+.6*vn(p*9.));c=mix(c,vec3(.33,.30,.22),de*.75);
  vec3 n=bosse(normalize(vN),h,1.);put(c,n,.92,mix(.35,1.,smoothstep(0.,.55,vAO)),0.,0,0.);
  #endif`,
    { decl: 'in float aAO;out float vAO;', fdecl: 'in float vAO;', side: DoubleSide },
  ),
  rockMaterial = surface(
    'P=position;Pp=P;N=normal;',
    `
  #ifndef OMBRE
  vec3 n0=normalize(vN);float D=length(uCam-vP);float pres=smoothstep(6.,1.,D);
  float a=vn3(vP*1.15+3.),b=vn3(vP*2.7+17.),d=vn3(vP*7.),e=vn3(vP*23.),f=vn3(vP*88.);float ha=n0.y*.5+.5;
  float re=d*.034+e*.010+f*.0014*pres;
  vec3 c=mix(vec3(.17,.14,.11),vec3(.40,.35,.28),d*.6+e*.4);
  float ro=smoothstep(.50,.60,a+.20*(d-.5));c=mix(c,mix(vec3(.38,.115,.215),vec3(.60,.27,.40),e)*(.75+.5*f),ro*.80);
  float ga=smoothstep(.42,.72,b+.45*(ha-.5)+.25*(d-.5));vec3 mo=mix(vec3(.085,.080,.030),vec3(.27,.23,.085),e*.7+f*.5);mo=mix(mo,vec3(.105,.135,.050)*(.7+.9*f),smoothstep(.45,.7,vn3(vP*.7+60.)));c=mix(c,mo,ga*smoothstep(.40,.75,ha)*.85);re+=ga*f*.0016;
  float ep=smoothstep(.665,.70,vn3(vP*1.9+41.)+.05*(e-.5));vec3 ec=mix(vec3(.80,.30,.035),vec3(.62,.12,.10),step(.5,vn3(vP*.4+9.)));ec=mix(ec,vec3(.80,.62,.10),step(.68,vn3(vP*.5+77.)));c=mix(c,ec*(.65+.6*f),ep*smoothstep(.80,.45,ha));re+=ep*.012;
  float po=smoothstep(.48,.86,vn3(vP*13.+5.))*.7;c*=1.-.45*po;re-=po*.016;
  float creux=smoothstep(.22,.62,d*.55+e*.45);for(int i=0;i<4;i++)c*=mix(.03,1.,smoothstep(.055,.135,length(vP-uTrous[i])+(e-.5)*.05));
  vec3 n;float lo=smoothstep(26.,5.,D);
  if(D<5.){vec3 X=dFdx(vP),Y=dFdy(vP);float r0=grain(vP);n=bosse3(n0,(grain(vP+X)-r0)*lo,(grain(vP+Y)-r0)*lo);}else n=bosse(n0,re*lo,1.);
  put(c*(.72+.40*creux),n,.86,mix(.55,1.,creux)*mix(.62,1.,smoothstep(.05,.45,ha)),0.,0,0.);
  #endif`,
    {
      side: DoubleSide,
      fdecl: `uniform vec3 uTrous[4];
#ifndef OMBRE
float grain(vec3 p){return vn3(p*7.)*.034+vn3(p*23.)*.010+vn3(p*88.)*.0013-smoothstep(.48,.86,vn3(p*13.+5.))*.0112;}
#endif
`,
    },
  ),
  HOME = 'maison';
KINDS[HOME] = { ...KINDS.anemone };
const PALETTE = {
    ramure: [
      [0.62, 0.4, 0.16],
      [0.24, 0.26, 0.62],
      [0.7, 0.46, 0.44],
      [0.5, 0.52, 0.16],
      [0.52, 0.24, 0.55],
      [0.72, 0.58, 0.3],
    ],
    table: [
      [0.42, 0.3, 0.17],
      [0.3, 0.36, 0.2],
      [0.46, 0.27, 0.36],
      [0.28, 0.3, 0.46],
    ],
    cerveau: [
      [0.52, 0.5, 0.17],
      [0.34, 0.5, 0.24],
      [0.62, 0.38, 0.24],
      [0.6, 0.44, 0.5],
    ],
    gorgone: [
      [0.62, 0.055, 0.1],
      [0.46, 0.1, 0.52],
      [0.86, 0.36, 0.05],
      [0.8, 0.55, 0.12],
    ],
    eponge: [
      [0.46, 0.18, 0.56],
      [0.82, 0.56, 0.08],
      [0.78, 0.24, 0.08],
      [0.3, 0.42, 0.56],
    ],
    doigts: [
      [0.44, 0.5, 0.24],
      [0.66, 0.54, 0.36],
      [0.62, 0.4, 0.52],
    ],
    plume: [
      [0.9, 0.2, 0.42],
      [0.95, 0.38, 0.1],
      [0.62, 0.18, 0.66],
      [0.92, 0.62, 0.2],
    ],
    laitue: [
      [0.44, 0.34, 0.16],
      [0.26, 0.42, 0.3],
      [0.52, 0.28, 0.44],
    ],
    anemone: [
      [0.52, 0.46, 0.24],
      [0.34, 0.48, 0.28],
      [0.6, 0.42, 0.46],
    ],
    herbe: [
      [0.22, 0.42, 0.075],
      [0.32, 0.46, 0.09],
    ],
    etoile: [
      [0.8, 0.16, 0.05],
      [0.12, 0.22, 0.72],
      [0.85, 0.46, 0.1],
    ],
    oursin: [[0.1, 0.1, 0.1]],
    galet: [
      [0.5, 0.44, 0.36],
      [0.42, 0.36, 0.34],
      [0.6, 0.54, 0.46],
    ],
  };

export { sandMaterial, rockMaterial, HOME, PALETTE };
