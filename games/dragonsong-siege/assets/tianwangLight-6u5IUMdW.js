function t(e) {
  e.fragmentShader = e.fragmentShader
    .replace(
      '#include <normal_fragment_maps>',
      `
    #include <normal_fragment_maps>
    // Preserve the intermediate values on an imported metallic map.
    float gilt = smoothstep(.12,.59,metalnessFactor);
    // MSAA edge samples can extrapolate vertex occlusion beyond [0,1].
    diffuseColor.rgb=clamp(diffuseColor.rgb,vec3(0.),vec3(1.));
    vec3 dye = diffuseColor.rgb;
    float textureY = dot(dye,vec3(.26,.64,.1));
    #ifndef USE_NORMALMAP
    // Only infer fine relief on the painted atlases. On the fitted
    // bodies Three has already transformed the tangent-space normal.
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 tx = cross(dy,normal), ty = cross(normal,dx);
    float area = dot(dx,tx);
    vec3 chisel = sign(area)*(dFdx(textureY)*tx+dFdy(textureY)*ty)/max(1.e-7,abs(area));
    normal = normalize(normal-clamp(chisel*mix(.00022,.00089,gilt),vec3(-.14),vec3(.14)));
    #endif
  `,
    )
    .replace(
      '#include <opaque_fragment>',
      `
    vec3 eye = normalize(vViewPosition);
    vec3 softbox = normalize(vec3(-.57,.61,.73));
    float key = smoothstep(-.46,1.,dot(normal,softbox));
    float glint = max(dot(normal,normalize(eye+softbox)),0.);
    float hairline = pow(1.-clamp(dot(eye,normal),0.,1.),3.3);
    float backlight = max(dot(normal,normalize(vec3(.77,.38,-.33))),0.);
    float cavity = smoothstep(.011,.23,textureY);
    vec3 lacquer = mix(vec3(1.),sqrt(dye),.62*gilt);
    outgoingLight *= .71;
    dye = mix(dye,vec3(textureY),.18*gilt);
    outgoingLight += dye*(.19+(.97+.24*gilt)*key)*vec3(.99,1.005,1.065);
    outgoingLight += sqrt(dye)*(.017+.037*key);
    float gloss=1.-smoothstep(.28,.87,roughnessFactor);
    outgoingLight += lacquer*(.021+.053*gloss+.91*gilt)*(.07+.93*cavity)*pow(glint,18.+49.*gloss);
    outgoingLight += lacquer*vec3(.77,.86,1.)*(.031+.43*gilt)*pow(backlight,5.);
    outgoingLight += vec3(.61,.76,1.)*(.062+.215*gilt)*hairline;
    // Roll off the brightest channel so ivory cloth and grey hair retain
    // their folds and colour under the studio lights and skill flashes.
    float strength=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    if(strength>.57)outgoingLight*=(.57+.46*(1.-exp(-2.17*(strength-.57))))/strength;
    outgoingLight = clamp(outgoingLight,vec3(0.),vec3(1.64));
    #include <opaque_fragment>
  `,
    );
}
export { t as w };
