import { DepthTexture, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// Short focus falloff for the miniature look, in one pass on the high preset.
// The depth is real camera depth, so the car and road remain sharp on slopes.
export function miniatureLens(renderer, camera, scene, msaa) {
  const target = new WebGLRenderTarget(1, 1, {
    depthTexture: new DepthTexture(1, 1),
    samples: msaa ? 2 : 0,
  });
  const size = new Vector2();
  const uniforms = {
    picture: { value: target.texture },
    zmap: { value: target.depthTexture },
    px: { value: new Vector2() },
    focus: { value: 8 },
    clip: { value: new Vector2(camera.near, camera.far) },
  };
  const shader = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      uniform sampler2D picture,zmap;
      uniform vec2 px,clip;
      uniform float focus;
      varying vec2 coord;
      void main(){
        float z=texture2D(zmap,coord).x;
        float metres=clip.x*clip.y/(clip.y+(clip.x-clip.y)*z);
        float blur=smoothstep(focus*1.35,focus*6.,metres)*2.1
                   + (1.-smoothstep(.42*focus,.78*focus,metres))*1.65;
        vec2 ray=vec2(blur,0.);
        vec3 base=texture2D(picture,coord).rgb;
        vec3 sum=base*1.5;
        for(int i=0;i<8;i++){
          ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
          sum+=texture2D(picture,coord+px*ray*(.49+.074*float(i))).rgb;
        }
        vec3 image=sum/9.5;
        image=1.05*(image-.22)+.22;
        image+=vec3(.008,.009,.014)*(1.-image);
        float dist2=dot(coord-.5,coord-.5);
        image*=1.-.56*dist2*dist2-.13*dist2;
        gl_FragColor=vec4(max(vec3(0.),image),1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const quad = new FullScreenQuad(shader);
  function render(focus) {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.focus.value = focus;
    uniforms.px.value.set(1 / size.x, 1 / size.y);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    quad.render(renderer);
  }
  render.dispose = () => {
    target.dispose();
    shader.dispose();
    quad.dispose();
  };
  return render;
}
