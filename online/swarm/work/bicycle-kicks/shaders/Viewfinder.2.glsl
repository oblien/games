#version 300 es

precision highp float;
precision highp int;

struct Pose {
    vec4 fit;
    vec4 turns;
    vec4 lean;
    vec4 display;
    vec4 motion;
    vec4 tape;
    vec4 strip[36];
    vec4 finger;
    vec4 keys;
};
struct Surface {
    vec4 clip;
    vec3 normal;
    vec4 pigment;
    vec3 local;
    vec2 field;
};
layout(std140) uniform Pose_block_0Fragment { Pose _group_0_binding_0_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec4 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

void main() {
    Surface i = Surface(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    bool skin = (abs((i.pigment.w - 1.5)) <= 1.0);
    vec3 ink = (skin ? vec3(0.226, 0.113, 0.122) : vec3(0.088, 0.082, 0.139));
    float sun = smoothstep(0.54, 0.87, dot(i.normal, vec3(-0.53, -0.8, 0.2)));
    float _e37 = _group_0_binding_0_fs.display.z;
    vec3 gold = mix(vec3(1.0, 0.74, 0.37), vec3(0.36, 0.83, 0.96), _e37);
    _fs2p_location0 = vec4(mix(ink, gold, sun), 1.0);
    return;
}

