import * as T from 'three';
import { span, shearX, shearZ } from './sun-shade.js';
import { terrain, random, clamp } from './island.js';

export function lighting() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 2048, 2048);
  ctx.setTransform(2048 / 432, 0, 0, 2048 / 432, 1024, 1024);
  const shadows = new T.CanvasTexture(canvas);
  shadows.flipY = false;
  function shadow(x, z, rx, rz = rx, alpha = 0.72, direction = 0.7) {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(direction);
    ctx.scale(rx, rz);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,' + alpha + ')');
    g.addColorStop(0.76, 'rgba(0,0,0,' + alpha * 0.83 + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  const rng = random(827);
  const bytes = new Uint8Array(512 * 512 * 4);
  for (let i = 0; i < 512 * 512; i++) {
    const h = terrain((i % 512) / 4 - 64, Math.floor(i / 512) / 4 - 64);
    bytes[i * 4] = rng() * 255;
    bytes[i * 4 + 1] = clamp(h + 4, 0, 8) * 31.875;
    bytes[i * 4 + 2] = rng() * 255;
    const u = ((i % 512) - 256) * 0.84375,
      v = (Math.floor(i / 512) - 256) * 0.84375;
    bytes[i * 4 + 3] = Math.hypot(u, v) > 65 ? clamp(terrain(u, v) + 4, 0, 8) * 31.875 : 0;
  }
  const noise = new T.DataTexture(bytes, 512, 512);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.minFilter = noise.magFilter = T.LinearFilter;
  noise.needsUpdate = true;
  const uniforms = {
    lamps: { value: new T.Vector4() },
    breathGlow: { value: new T.Vector4() },
    breathColor: { value: new T.Vector3() },
    clearView: { value: 0 },
    viewport: { value: new T.Vector2(1, 1) },
    aurora: { value: 0 },
    time: { value: 0 },
    pixelScale: { value: 700 },
    shadow: { value: shadows },
    sunDepth: { value: null },
    noiseMap: { value: noise },
    lightAll: { value: 0 },
    night: { value: 0 },
    dusk: { value: 0 },
  };
  const common = `
   varying vec3 world;
   varying vec3 colorInk;
   varying float depth;
   uniform sampler2D noiseMap;
   uniform sampler2D shadow,sunDepth;
   uniform float pixelScale, clearView;
   uniform vec2 viewport;
   uniform float time;
   uniform float lightAll;
   uniform float night;uniform float dusk;
   uniform vec4 lamps;
   uniform vec4 breathGlow;uniform vec3 breathColor;
   uniform float aurora;
 `;
  const vs =
    common +
    `
   attribute vec3 ink;
   #ifdef LEAF
   attribute float diameter;
   varying float radius;
   #endif
   void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     colorInk=ink;
     #ifdef LEAF
       radius=diameter;
       world.x+=.048*sin(1.38*time+world.x*.83+world.z*.41);
       world.z+=.038*cos(time+world.y+world.x);
     #endif
     #ifdef GRASS
       float wind=sin(world.z*.75+world.x*.33+time*1.52)*.09;
       float gust=sin(world.z*.31-time*1.95)+.56*sin(world.x*.61+time*2.87);
       world.x+=(wind+.059*gust)*step(.42,colorInk.g);
       world.z+=wind*.43;
     #endif
     vec4 mv=viewMatrix*vec4(world,1.);
     depth=-mv.z;
     gl_Position=projectionMatrix*mv;
     #ifdef LEAF
     gl_PointSize=clamp(pixelScale*diameter/max(.1,depth),.65,68.);
     #endif
   }
 `;
  const air = `
   vec3 sunDirection(){ return normalize(mix(vec3(-.53,.39,-.91),vec3(.82,.19,-.53),dusk)); }
   float n(vec2 p){return texture2D(noiseMap,p/512.).r;}
   float sunlight(vec2 p){
     vec2 q=p*.086+vec2(time*.061,time*.019);
     float occlusion=n(q)*.65+n(q*2.13)*.35;
     return smoothstep(.34,.675,occlusion);
   }
   float lightAt(vec2 xz){
     return texture2D(shadow,xz/432.+.5).r;
   }
   float castShade(){
     if(depth>82.||dot(world.xz,world.xz)>3700.||night>.98)return 0.;
     vec2 uv=(world.xz+world.y*vec2(${shearX},${shearZ}))/${span}.+.5;
     float height=texture2D(sunDepth,uv).r*25.5-1.;
     return smoothstep(.16,.67,height-world.y)*(1.-smoothstep(54.,82.,depth))*(1.-night);
   }
   vec3 grade(vec3 col){
     vec3 dir=normalize(world-cameraPosition);
     float sunDot=max(0.,dot(dir,sunDirection()));
     float rim=pow(sunDot,9.);
     float air=1.-exp(-.0049*max(depth-7.,0.)-.000049*depth*depth);
     vec3 haze=mix(vec3(.58,.805,.917),vec3(1.,.875,.664),rim);
     float facing=pow(max(0.,dot(dir,normalize(vec3(.82,.19,-.53)))),5.);
     haze=mix(haze,mix(vec3(.81,.645,.735),vec3(1.,.615,.343),facing),dusk);
     col=mix(col,col*vec3(1.13,.91,.77)+vec3(.037,.009,.06),dusk);
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
     vec3 result=mix(col,haze,air)+vec3(1.,.74,.34)*rim*(.037+.18*smoothstep(8.,74.,depth));
     result+=dusk*facing*vec3(.215,.082,.021)*smoothstep(3.,58.,depth);
     #ifndef GLOW
      vec3 moonlight=mix(col*vec3(.31,.44,.69)+vec3(.025,.025,.13),vec3(.185,.189,.405),air);
      result=mix(result,moonlight,night);
      // A single projected pair of headlights bends with the terrain.
      // No extra draw calls, dynamic lights, or per-car shadow maps.
      #if defined(LAND) || defined(COUNTY) || defined(OBJECT)
        if(night>.01 && depth<68.){
          vec2 offset=world.xz-lamps.xy;
          float d=dot(offset,lamps.zw);
          if(d>1.91 && d<29.){
            float across=abs(dot(offset,vec2(-lamps.w,lamps.z)));
            float penumbra=.44+.254*d;
            float spot=1.-smoothstep(.14,1.,abs(across-.76-.071*d)/penumbra);
            float light=night*spot*smoothstep(1.91,2.77,d)*(1.-smoothstep(5.,29.,d));
            result+=light*(col*.58+vec3(.225,.151,.049));
          }
        }
      #endif
     #endif
     if(breathGlow.w>0.){
       vec3 offset=world-breathGlow.xyz;
       result+=breathColor*breathGlow.w*max(0.,1.-dot(offset,offset)*.006);
     }
     // A gentle contrast curve keeps warm highlights on the sunny side.
     result+=.136*result*(1.-result)*(2.*result-1.);
     return result+grain*.012;
   }
 `;
  function material(defines = {}) {
    return new T.ShaderMaterial({
      uniforms,
      defines,
      side: T.DoubleSide,
      vertexShader: vs,
      fragmentShader:
        common +
        air +
        `
    #ifdef LEAF
      varying float radius;
    #endif
    void main(){
      vec3 c=colorInk;
      #if defined(LEAF) || defined(TREE)
      // Trees may overlap the follow camera, especially during takeoff.
      // Dither just the foreground canopy before it hides the rider.
      if(depth<clearView){
        vec2 screen=(gl_FragCoord.xy-viewport*vec2(.5,.455))/viewport.y;
        screen.x*=.88;
        float center=1.-smoothstep(.055,.242,dot(screen,screen));
        float cutoff=mix(min(1.75,clearView),clearView,center);
        if(depth<cutoff){
          float opacity=smoothstep(cutoff-1.33,cutoff,depth);
          if(opacity<.01 || fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)))>opacity)discard;
        }
      }
      #endif
      #ifdef LEAF
        vec2 p=gl_PointCoord-.5;
        if(dot(p,p)>.24 || abs(p.x+p.y)>.54)discard;
        c*=1.056-p.y*.27;
        c+=vec3(.106,.068,.011)*max(0.,dot(p,vec2(-.83,-.93)));
        if(depth<1.)discard;
      #else
        vec3 norm=normalize(cross(dFdx(world),dFdy(world)));
        float lit=max(dot(norm,sunDirection()),0.);
        #ifdef COUNTY
          float r=length(world.xz);
          float angle=atan(world.x,world.z);
          float loop=min(abs(c.x),abs(c.y));
          float spur=min(c.z,max(abs(world.x+2.),max(68.-world.z,world.z-89.)));
          float dist=min(loop,spur);
          float d=n(world.xz*.19)*.32+n(world.xz*1.67)*.1+n(world.xz*5.)*.053;
          float vign=.45+.23*sin(world.x*.055+world.z*.062)+.12*sin(world.z*.38);
          vec3 field=mix(vec3(.26,.59,.32),vec3(.86,.87,.40),vign+d-.16);
          field=mix(field,vec3(.94,.64,.26),.65*smoothstep(0.,.55,cos(angle*4.-3.3)));
          field=mix(field,vec3(.21,.56,.46),.42*smoothstep(.22,.96,-sin(angle*3.)));
          field=mix(field,vec3(.61,.45,.37),smoothstep(.19,.62,1.-norm.y)*.87);
          field=mix(vec3(.99,.835,.56),field,smoothstep(.17,1.3,world.y));
          field*=.90+.22*lit;
          float inside=1.-smoothstep(4.63,4.81,dist);
          float center=1.-smoothstep(.054,.13,dist);
          float mark=step(0.,sin(angle*(abs(c.x)<abs(c.y)?116.:80.)));
          if (spur<loop)mark=step(0.,sin(r*.88));
          float edge=1.-smoothstep(.055,.126,abs(dist-4.12));
          float fade=smoothstep(4.66,6.,max(loop,spur))*(1.-smoothstep(40.,105.,depth));
          vec3 road=mix(vec3(.51,.428,.404),vec3(.39,.355,.37),.24+.52*cos(dist*3.2))+d*.16;
          road=mix(road,vec3(1.,.78,.37),mark*center*fade);
          road=mix(road,vec3(1.,.96,.81),edge*fade);
          vec3 gravel=mix(vec3(.96,.747,.47),field,smoothstep(5.1,6.12,dist+d));
          road+=vec3(.25,.135,.044)*dusk*smoothstep(.22,.96,dot(normalize(world-cameraPosition),sunDirection()))*(.55+d);
          c=mix(gravel,road,inside);
        #endif
        #ifdef LAND
          float detail=n(world.xz*1.9)*.055+n(world.xz*12.)*.038+n(world.xz*.31)*.055;
          float tufts=n(world.xz*4.5+vec2(time*.24,0.))-.5;
          float cloud=sunlight(world.xz);
          c*=(.89+lit*.27)+(detail-.07);
          c*=mix(vec3(.861,.943,1.),vec3(1.104,1.049,.996),cloud);
          c+=vec3(.083,.074,.032)*tufts*(1.-smoothstep(8.,24.,depth));
          c+=vec3(.12,.066,.028)*max(0.,1.-norm.y);
          c=mix(c,vec3(.15,.55,.49),1.-smoothstep(-2.2,-.01,world.y));
        #endif
        #ifdef OBJECT
          float edge=1.-abs(dot(norm,normalize(cameraPosition-world)));
          float coat=smoothstep(.35,.91,edge);
          c*=mix(vec3(.746,.831,.958),vec3(1.18,1.101,.997),lit);
          c+=vec3(.108,.083,.061)*coat*(.53+.66*lit);
          c+=vec3(.039,.038,.057)*max(norm.y,0.);
          #ifdef TREE
            c*=mix(vec3(.85,.93,1.),vec3(1.06,1.04,1.04),sunlight(world.xz));
            c+=vec3(.047,.036,.012)*n(world.xz*3.+world.yy);
          #endif
        #endif
      #endif
      #if defined(LAND) || defined(GRASS) || defined(COUNTY)
        float sunlit=lightAt(world.xz);
        float leafLight=n(world.xz*1.56+vec2(time*.24,0.));
        float lace=(1.-sunlit)*sunlit;
        sunlit=clamp(sunlit+(leafLight-.5)*lace*.93,0.,1.);
        c=mix(c*vec3(.31,.487,.721)+vec3(.012,.036,.09),c,sunlit);
      #endif
      #ifdef OBJECT
        if(depth<.85)discard;
      #endif
      #if defined(OBJECT) || defined(LAND) || defined(GRASS) || defined(LEAF)
        c*=vec3(1.)-vec3(.29,.215,.106)*castShade();
      #endif
      #ifdef LAMP
        c*=mix(vec3(1.,.97,.83),vec3(1.48,1.24,.94),night);
      #endif
      gl_FragColor=vec4(grade(c),1.);
    }`,
    });
  }
  const sky = new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: vs,
    fragmentShader:
      common +
      air +
      `
   void main(){
     vec3 d=normalize(world-cameraPosition);
     float s=max(0.,dot(d,sunDirection()));
     vec3 col=mix(vec3(.866,.971,.99),vec3(.078,.566,.852),smoothstep(-.046,.56,d.y));
     col=mix(col,vec3(.08,.38,.76),smoothstep(.54,1.,d.y));
     vec2 q=d.xz/max(.06,d.y)*2.65+vec2(time*.013,0.);
     float f=n(q)*.55+n(q*2.7)*.29+n(q*6.8)*.115+n(q*15.3)*.045;
     float billow=n(q+vec2(.078,.126))*.61+n(q*2.7+vec2(.27,.342))*.39;
     vec3 clouds=mix(vec3(.671,.788,.928),vec3(1.,.98,.914),smoothstep(.42,.64,billow));
     clouds+=vec3(.248,.156,.085)*smoothstep(.037,.193,f-billow);
     col=mix(col,clouds,smoothstep(.485,.596,f)*smoothstep(.028,.22,d.y));
     col+=vec3(.33,.209,.067)*pow(s,6.)+vec3(.36,.31,.16)*pow(s,90.)+smoothstep(.9982,.9988,s);
     float sunset=max(dot(d,normalize(vec3(.82,.19,-.53))),0.);
     vec3 rose=mix(vec3(1.,.77,.62),vec3(.42,.56,.76),smoothstep(.03,.62,d.y));
     rose=mix(rose,vec3(1.,.832,.704),smoothstep(.49,.65,f)*smoothstep(.055,.18,d.y));
     rose+=vec3(.21,.128,.021)*pow(sunset,6.)+vec3(.5,.31,.16)*pow(sunset,90.)+smoothstep(.9976,.9985,sunset);
     col=mix(col,rose,dusk);
     float arch=1.-smoothstep(.012,.06,abs(length(d.xy-vec2(.08,-.14))-.62));
     col+=lightAll*arch*(.10+.08*cos(d.y*118.+vec3(0.,2.,4.)));
     vec3 evening=mix(vec3(.33,.255,.51),vec3(.035,.047,.18),smoothstep(.0,.56,d.y));
     vec2 stars=d.xz/max(.06,d.y+.17)*98.;
     float star=smoothstep(.957,1.,n(floor(stars)+.5))*(1.-smoothstep(.025,.165,length(fract(stars)-.5)));
     evening+=star*smoothstep(.04,.25,d.y)*(1.+.32*cos(time*2.+stars.x));
     evening+=vec3(.06,.6,.51)*exp(-17.*abs(d.y-.43+.075*sin(d.x*7.+time*.29)+.046*sin(d.z*10.+time*.17)));
     evening+=vec3(.9,.95,1.)*smoothstep(.9976,.9981,s)+vec3(.29,.55,.88)*pow(s,80.);
     evening+=vec3(.081,.046,.16)*smoothstep(.52,.65,f)*smoothstep(.028,.22,d.y);
     float north=smoothstep(183.,247.,-cameraPosition.z);
     vec3 heaven=mix(vec3(1.,.693,.518),vec3(.196,.156,.441),smoothstep(.0,.56,d.y));
     float halo=max(0.,dot(d,normalize(vec3(-.25,.285,-1.))));
     heaven+=pow(halo,8.)*vec3(.32,.213,.053)+pow(halo,90.)*vec3(.37,.45,.17);
     heaven=mix(heaven,vec3(1.,.77,.54),smoothstep(.52,.71,f)*smoothstep(.13,.5,d.y)*.71);
     heaven+=vec3(.6,.65,.31)*smoothstep(.994,.995,halo);
     col=mix(col,heaven,north);
     vec3 skyCol=mix(col,evening,night);
     if(aurora>0.&&north>.1){
       float wave=d.y+.094*sin(d.x*7.+time*.42)+.074*sin(d.z*9.+time*.35);
       skyCol+=north*exp(-11.*abs(wave-.43))*vec3(.083,.61,.41)*(.82+.18*cos(d.x*64.));
       skyCol+=north*exp(-17.*abs(wave-.54))*vec3(.52,.098,.53);
     }
     gl_FragColor=vec4(skyCol,1.);
   }`,
  });
  const water = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: vs,
    fragmentShader:
      common +
      air +
      `
   void main(){
     vec2 p=world.xz;
     float bed=texture2D(noiseMap,p/128.+.5).g*8.-4.;
     bed=mix(bed,texture2D(noiseMap,p/432.+.5).a*8.-4.,smoothstep(60.,65.,length(p)));
     bed=mix(bed,-4.,smoothstep(201.,212.,length(p)));
     float shallow=smoothstep(-3.3,.03,bed);
     vec2 q=p*vec2(1.4,6.);
     float ripple=n(q+vec2(time*.83,time*.54))*.61+n(q*.46-vec2(time*.41,time*.55))*.39;
     vec3 deep=mix(vec3(.028,.29,.47),vec3(.035,.67,.734),smoothstep(-4.,-1.6,bed));
     vec3 col=mix(deep,vec3(.49,.936,.78),shallow*.88);
     col+=vec3(.08,.14,.12)*(ripple-.35);
     vec3 viewDir=normalize(cameraPosition-world);
     vec2 w=vec2(sin(p.x*2.73+p.y*.92-time*1.39),cos(p.y*3.1-p.x*.71+time*1.16));
     float wave=(w.x*.68+w.y*.32)*.073;
     float fresnel=pow(1.-clamp(abs(viewDir.y),0.,1.),3.);
     float shade=lightAt(p+w*.073)*(1.-.49*castShade());
     vec3 normal=normalize(vec3(w.x*.047+ripple*.123-.054,1.,w.y*.068+ripple*.196-.087));
     float sheen=max(dot(reflect(-viewDir,normal),sunDirection()),0.);
     vec3 horizon=mix(vec3(.22,.764,.914),vec3(.862,.982,1.),fresnel);
     col=mix(col,horizon,.41*fresnel);
     col*=mix(vec3(.34,.62,.759),vec3(1.),shade);
     float lace=(.5+.5*cos((bed+wave)*24.+time*2.+ripple*4.4))*shallow;
     col+=vec3(.083,.073,.095)*smoothstep(.38,.9,lace);
     col+=vec3(1.,.932,.7)*pow(sheen,136.)*.86;
     float foam=smoothstep(-.23,-.04,bed+wave+.21*(ripple-.54));
     float sunlit=pow(max(0.,dot(normalize(world-cameraPosition),normalize(vec3(-.52,-.18,-.9)))),9.);
     float glint=smoothstep(.81-sunlit*.17,.895-sunlit*.145,ripple);
     col=mix(col,vec3(.91,1.,.953),clamp(foam+glint,0.,1.));
     col+=vec3(.238,.16,.054)*sunlit*shade;
     // Streaks of lit spray along the sand and beneath the bridge.
     float band=1.-smoothstep(.035,.136,abs(bed+.47+wave*1.65+.35*(ripple-.57)));
     col=mix(col,vec3(.841,1.,.979),band*.67*smoothstep(.29,.72,ripple));
     gl_FragColor=vec4(grade(col),1.);
   }`,
  });
  return {
    uniforms,
    shadow,
    sky,
    water,
    land: material({ LAND: 1 }),
    county: material({ COUNTY: 1 }),
    leaf: material({ LEAF: 1 }),
    solid: material({ OBJECT: 1 }),
    grove: material({ OBJECT: 1, TREE: 1 }),
    grass: material({ GRASS: 1 }),
    flat: material({ GLOW: 1 }),
    lantern: material({ GLOW: 1, LAMP: 1 }),
  };
}
