// The one material of a person: skin, hair, cloth, teeth and eyes in one draw call.
// The attribute `kind` says what a corner belongs to. Skin lets light through a little, hair
// has a soft band of light, and the eyes are painted here, so that they are always sharp and
// can look anywhere.
import { Color, MeshLambertMaterial, Vector2, Vector3 } from './three.js';

export const KIND = { skin: 0, cloth: 1, hair: 2, eye: 3, wet: 4, plain: 5 };

// The colour of a corner is multiplied, so the second colour is stored in relation to the first.
const ratio = (a, b) => { const x = new Color(a), y = new Color(b); return new Vector3(x.r / Math.max(0.004, y.r), x.g / Math.max(0.004, y.g), x.b / Math.max(0.004, y.b)); };
const PATTERNS = ['', 'stripes', 'band', 'jersey'];

// first, second: the two colours of a pattern. arm: where the arms begin (x, y) and how high the
// middle of the chest is.
export function flesh({ iris = '#4a2a14', iris2 = '#a0662f', pattern = '', first = '#ffffff', second = '#ffffff', arm = [0.15, 1.1, 1.1], share } = {}) {
  const m = new MeshLambertMaterial({ vertexColors: true });
  // share: the numbers of another material, so that both change together.
  const u = (m.userData.u = share ?? {
    gazeL: { value: new Vector2() }, gazeR: { value: new Vector2() }, pupil: { value: 0.42 }, irisSize: { value: 0.54 },
    iris: { value: new Color(iris) }, iris2: { value: new Color(iris2) },
    tint: { value: new Vector3(1, 1, 1) }, red: { value: 0 }, rim: { value: new Color('#ffd2a0').multiplyScalar(0.5) },
    pattern: { value: Math.max(0, PATTERNS.indexOf(pattern)) }, second: { value: ratio(second, first) }, arm: { value: new Vector3(...arm) },
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'attribute float kind;\nattribute vec3 spot;\nvarying float vKind;\nvarying vec3 vSpot;\nvarying vec3 vRest;\nvoid main() {\nvKind = kind; vSpot = spot; vRest = position;');
    s.fragmentShader = `varying float vKind; varying vec3 vSpot; varying vec3 vRest;
      uniform vec2 gazeL, gazeR; uniform float pupil, irisSize, red, pattern; uniform vec3 iris, iris2, tint, rim, second, arm;
      bool isSkin, isHair, isEye;
      ${s.fragmentShader}`
      .replace('void main() {', 'void main() {\nisSkin = vKind < 0.5; isHair = vKind > 1.5 && vKind < 2.5; isEye = vKind > 2.5 && vKind < 3.5;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if ( pattern > 0.5 && vSpot.x > 0.5 && vKind > 0.5 && vKind < 1.5 ) {
          float ax = abs( vRest.x ), on = 0.0;
          bool sleeve = ax > arm.x * 1.04 && vRest.y > arm.z - 0.12;
          float along = sleeve ? length( vec2( ax - arm.x, vRest.y - arm.y ) ) : vRest.y, soft = fwidth( along ) * 0.8;
          if ( pattern < 1.5 ) { float t = fract( along / 0.045 ) * 0.045; on = smoothstep( 0.0, soft, t - 0.026 ) * ( 1.0 - smoothstep( 0.0, soft, t - 0.045 + soft ) ); if ( sleeve ? along < 0.055 : vRest.y > arm.y - 0.03 ) on = 0.0; }
          else if ( pattern < 2.5 ) { float t = abs( along - arm.z ) - 0.034; on = sleeve ? 0.0 : 1.0 - smoothstep( -soft, soft, t ); }
          else if ( !sleeve ) { float w = fwidth( vRest.x ) * 0.8, t = abs( fract( vRest.x / 0.07 + 0.5 ) - 0.5 ) * 0.07 - 0.0175; on = 1.0 - smoothstep( -w, w, t ); }
          diffuseColor.rgb *= mix( vec3( 1.0 ), second, on );
        }
        if ( isSkin ) { diffuseColor.rgb *= tint; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.75, 0.13, 0.08 ), red * vSpot.z ); }
        else if ( isEye ) {
          // spot.xy: the place on the eye, -1 … 1. spot.z: which eye.
          vec2 p = vSpot.xy - ( vSpot.z > 0.0 ? gazeL : gazeR );
          float r = length( p ) / irisSize, w = fwidth( r ) * 1.2;
          vec3 c = mix( vec3( 0.93, 0.9, 0.88 ), vec3( 0.8, 0.68, 0.64 ), smoothstep( 0.5, 1.15, length( vSpot.xy ) ) );
          float ray = 0.9 + 0.1 * sin( atan( p.y, p.x ) * 22.0 );
          vec3 i = mix( iris2 * ray, iris, smoothstep( 0.35, 0.95, r ) );
          i *= 1.0 + 0.9 * smoothstep( 0.2, -0.9, p.y / irisSize );
          i = mix( i, iris * 0.18, smoothstep( 0.8, 1.0, r ) );
          i = mix( vec3( 0.006 ), i, smoothstep( pupil - w, pupil + w, r ) );
          c = mix( i, c, smoothstep( 1.0 - w, 1.0 + w, r ) );
          diffuseColor.rgb = c;
        }`,
      )
      .replace(
        '#include <lights_lambert_pars_fragment>',
        `varying vec3 vViewPosition;
        struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
        void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
          float d = dot( geometryNormal, directLight.direction );
          vec3 light;
          if ( isSkin ) { vec3 wrap = vec3( 0.42, 0.18, 0.12 ); light = clamp( ( vec3( d ) + wrap ) / ( 1.0 + wrap ), 0.0, 1.0 ); }
          else if ( vKind > 3.5 && vKind < 4.5 ) light = vec3( clamp( ( d + 0.7 ) / 1.7, 0.0, 1.0 ) );
          else if ( isHair ) light = vec3( clamp( ( d + 0.3 ) / 1.3, 0.0, 1.0 ) );
          else light = vec3( clamp( ( d + 0.12 ) / 1.12, 0.0, 1.0 ) );
          reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );
          vec3 h = normalize( directLight.direction + geometryViewDir );
          float n = clamp( dot( geometryNormal, h ), 0.0, 1.0 ), up = clamp( d * 3.0, 0.0, 1.0 );
          float s = isSkin ? pow( n, 22.0 ) * 0.05 : isHair ? pow( n, 34.0 ) * 0.11 : vKind > 3.5 && vKind < 4.5 ? pow( n, 60.0 ) * 0.4 : 0.0;
          reflectedLight.directSpecular += s * up * directLight.color;
        }
        void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
          reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
        }
        #define RE_Direct RE_Direct_Lambert
        #define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`,
      )
      .replace(
        '#include <opaque_fragment>',
        `outgoingLight += reflectedLight.directSpecular;
        float edge = 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 );
        if ( !isEye ) outgoingLight += rim * edge * edge * edge * ( 0.4 + 0.6 * clamp( normal.y + 0.4, 0.0, 1.0 ) ) * ( 0.25 + diffuseColor.rgb );
        else {
          // Two small lamps in every eye make it alive.
          float a = length( vSpot.xy - vec2( -0.2, 0.26 ) ), b = length( vSpot.xy - vec2( 0.2, -0.24 ) );
          outgoingLight += vec3( 0.95 ) * smoothstep( 0.135, 0.105, a ) + vec3( 0.28 ) * smoothstep( 0.09, 0.06, b );
        }
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'flesh';
  return m;
}
